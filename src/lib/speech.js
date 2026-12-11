// Speech services. Priority: native device engine (Capacitor plugin) -> Web Speech API -> graceful fallback.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { getState } from './store.js';

const native = Capacitor.isNativePlatform();
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
const WebSR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

// ---------- TTS ----------
let voices = [];
function loadVoices() { if (synth) voices = synth.getVoices().filter((v) => v.lang.startsWith('en')); }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
export const listVoices = () => voices;

export async function speak(text, { rate, lang = 'en-US' } = {}) {
  const s = getState().settings;
  const r = rate ?? s.rate;
  await stopSpeaking();
  if (native) {
    try { await TextToSpeech.speak({ text, lang, rate: r, pitch: 1, volume: 1, category: 'playback' }); return; }
    catch (e) { console.warn('native TTS failed', e); }
  }
  if (!synth) return;
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = r;
    const v = voices.find((x) => x.name === s.voice) || voices.find((x) => x.lang === lang);
    if (v) u.voice = v;
    u.onend = u.onerror = () => resolve();
    synth.speak(u);
  });
}

export async function stopSpeaking() {
  if (native) { try { await TextToSpeech.stop(); } catch {} }
  if (synth) synth.cancel();
}

// ---------- STT ----------
export const sttSupported = () => native || !!WebSR;

/**
 * Listen once. Returns a controller { promise, stop }.
 * onPartial(text) receives interim text where supported.
 */
export function listen({ lang = 'en-US', continuous = false, onPartial } = {}) {
  if (native) return listenNative({ lang, onPartial });
  if (!WebSR) return { promise: Promise.reject(new Error('이 브라우저는 음성 인식을 지원하지 않습니다. (Chrome/Edge 권장)')), stop() {} };
  const rec = new WebSR();
  rec.lang = lang; rec.interimResults = true; rec.continuous = continuous; rec.maxAlternatives = 1;
  let finalText = '';
  const promise = new Promise((resolve, reject) => {
    rec.onresult = (e) => {
      let interim = '';
      finalText = '';
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t + ' '; else interim += t;
      }
      onPartial && onPartial((finalText + interim).trim());
    };
    rec.onerror = (e) => (e.error === 'no-speech' || e.error === 'aborted') ? resolve(finalText.trim()) : reject(new Error(e.error));
    rec.onend = () => resolve(finalText.trim());
  });
  rec.start();
  return { promise, stop: () => rec.stop() };
}

function listenNative({ lang, onPartial }) {
  let last = '';
  let handle;
  const promise = (async () => {
    const { available } = await SpeechRecognition.available();
    if (!available) throw new Error('기기에서 음성 인식을 사용할 수 없습니다.');
    const perm = await SpeechRecognition.requestPermissions();
    if (perm.speechRecognition !== 'granted') throw new Error('마이크 권한이 필요합니다.');
    handle = await SpeechRecognition.addListener('partialResults', (d) => {
      last = (d.matches && d.matches[0]) || last;
      onPartial && onPartial(last);
    });
    await new Promise((resolve) => {
      SpeechRecognition.addListener('listeningState', (s) => { if (s.status === 'stopped') resolve(); });
      SpeechRecognition.start({ language: lang, partialResults: true, popup: false, maxResults: 1 }).catch(resolve);
    });
    await SpeechRecognition.removeAllListeners();
    return last.trim();
  })();
  return { promise, stop: () => SpeechRecognition.stop().catch(() => {}) };
}

// ---------- Recorder (for self-review in mock tests) ----------
export async function startRecorder() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return null;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream); const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.start();
    return {
      stop: () => new Promise((res) => {
        rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); res(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }))); };
        rec.stop();
      }),
    };
  } catch { return null; }
}
