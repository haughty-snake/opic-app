import { getState, update, addXP } from '../lib/store.js';
import { content, QTYPE } from '../lib/content.js';
import { speak, stopSpeaking, listen, sttSupported, startRecorder } from '../lib/speech.js';
import { analyze, estimateLevel } from '../lib/text.js';
import { $, esc, header, shuffle, toast } from '../lib/ui.js';

export default function mock(root) {
  let phase = 'setup'; // setup | exam | report
  let mode = 5;        // 5 (mini) or 15 (full)
  let selectedTopics = new Set(['집', '음악감상', '영화', '공원', '운동', '카페']);
  let qs = [];
  let idx = 0;
  let replays = 0;
  let answers = [];
  let rec = null;
  let audioRec = null;
  let timer = null;
  let secs = 0;

  function pickQuestions() {
    const all = content.questions;
    const intro = all.find((q) => q.type === 'intro') || all[0];
    const pool = all.filter((q) => q.id !== intro?.id && (selectedTopics.size === 0 || selectedTopics.has(q.topic)));
    const rest = shuffle(pool.length >= mode - 1 ? pool : all.filter((q) => q.id !== intro?.id)).slice(0, mode - 1);
    return [intro, ...rest].filter(Boolean);
  }

  function renderSetup() {
    const topics = [...new Set(content.questions.map((q) => q.topic).filter((t) => t && t !== '자기소개'))];
    const past = getState().mocks;
    root.innerHTML = `
      ${header('OPIc 실전 모의고사', 'Background Survey를 선택하고 Eva의 질문을 들으며 실전처럼 답변해 보세요.')}
      <div class="card stack" style="margin-bottom:16px">
        <h2>1. 모의고사 분량</h2>
        <div class="row">
          <button class="chip ${mode === 5 ? 'on' : ''}" data-mode="5">⚡ 미니 모의고사 (5문항 · 10분)</button>
          <button class="chip ${mode === 15 ? 'on' : ''}" data-mode="15">🏆 실전 모의고사 (15문항 · 35분)</button>
        </div>

        <h2 style="margin-top:10px">2. Background Survey (관심 주제 선택)</h2>
        <div class="chips">
          ${topics.map((t) => `<button class="chip ${selectedTopics.has(t) ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>

        <div class="row">
          <button id="start" class="btn primary lg">모의고사 시작하기 ➜</button>
          <span class="muted small">질문은 실전과 동일하게 최대 2회까지 들을 수 있습니다.</span>
        </div>
      </div>

      ${past.length ? `
        <div class="card stack">
          <h3>최근 모의고사 기록 (${past.length}회)</h3>
          ${past.slice(-5).reverse().map((m) => `
            <div class="list-item">
              <div style="flex:1">
                <b>${new Date(m.date).toLocaleDateString('ko-KR')}</b> · ${m.answers.length}문항 · 추정 <span class="tag cyan">${esc(m.estimated)}</span>
                <div class="small muted">평균 WPM ${m.avgWpm} · 총 단어 ${m.totalWords}개</div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    root.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { mode = Number(b.dataset.mode); renderSetup(); }));
    root.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => {
      const t = b.dataset.t;
      if (selectedTopics.has(t)) selectedTopics.delete(t); else selectedTopics.add(t);
      renderSetup();
    }));
    $('#start', root).onclick = () => {
      qs = pickQuestions(); idx = 0; answers = []; phase = 'exam';
      startQuestion();
    };
  }

  function startQuestion() {
    replays = 0; secs = 0;
    const q = qs[idx];
    let transcript = '';
    let recording = false;

    const renderExam = () => {
      root.innerHTML = `
        <div class="row" style="justify-content:space-between;margin-bottom:12px">
          <span class="tag">Q ${idx + 1} / ${qs.length}</span>
          <span><span class="tag cyan">${esc(QTYPE[q.type] || q.type)}</span><span class="tag">${esc(q.topic)}</span></span>
          <button id="quit" class="btn ghost small">중단</button>
        </div>

        <div class="card stack" style="align-items:center;text-align:center;padding:28px 18px">
          <div id="eva" class="eva">👩‍🏫</div>
          <div class="small muted">Eva가 질문을 읽어줍니다 (다시 듣기 ${replays}/2)</div>
          <div class="row" style="justify-content:center">
            <button id="replay" class="btn" ${replays >= 2 ? 'disabled' : ''}>🔊 질문 듣기 (${2 - replays}회 남음)</button>
            <button id="showq" class="btn ghost">질문 텍스트 보기</button>
          </div>
          <div id="qtxt" class="transcript" style="display:none;width:100%;text-align:left">${esc(q.q)}</div>

          <div class="timer" id="tm">${fmtTime(secs)}</div>
          <button id="recbtn" class="btn primary lg ${recording ? 'rec' : ''}">${recording ? '⏹ 답변 완료' : '🎙️ 답변 시작'}</button>

          <textarea id="ta" placeholder="음성 인식이 자동으로 기록됩니다. STT가 안 되는 환경에서는 직접 요약을 입력할 수도 있습니다.">${esc(transcript)}</textarea>
          <div class="row" style="width:100%;justify-content:flex-end">
            <button id="nextq" class="btn primary">${idx + 1 < qs.length ? '다음 문제 ➜' : '결과 분석 보기 ✓'}</button>
          </div>
        </div>
      `;

      $('#quit', root).onclick = () => { stopAll(); phase = 'setup'; renderSetup(); };
      $('#showq', root).onclick = () => { const el = $('#qtxt', root); el.style.display = el.style.display === 'none' ? 'block' : 'none'; };
      $('#replay', root).onclick = () => playEva();
      $('#ta', root).oninput = (e) => { transcript = e.target.value; };

      $('#recbtn', root).onclick = async () => {
        if (!recording) {
          stopSpeaking();
          recording = true; secs = 0;
          $('#recbtn', root).classList.add('rec');
          $('#recbtn', root).textContent = '⏹ 답변 완료';
          timer = setInterval(() => { secs++; const t = $('#tm', root); if (t) t.textContent = fmtTime(secs); }, 1000);
          audioRec = await startRecorder();
          if (sttSupported()) {
            rec = listen({ continuous: true, onPartial: (t) => { transcript = t; const ta = $('#ta', root); if (ta) ta.value = t; } });
            rec.promise.then((t) => { if (t) { transcript = t; const ta = $('#ta', root); if (ta) ta.value = t; } }).catch(() => {});
          }
        } else {
          await finishRec();
          $('#recbtn', root).classList.remove('rec');
          $('#recbtn', root).textContent = '🎙️ 다시 녹음';
        }
      };

      $('#nextq', root).onclick = async () => {
        const audioUrl = await finishRec();
        const metrics = analyze(transcript, Math.max(secs, 1));
        answers.push({ q, transcript, seconds: secs, metrics, audioUrl });
        if (idx + 1 < qs.length) { idx++; startQuestion(); }
        else { phase = 'report'; renderReport(); }
      };
    };

    let lastAudio = null;
    async function finishRec() {
      recording = false;
      clearInterval(timer);
      if (rec) { rec.stop(); rec = null; }
      if (audioRec) { lastAudio = await audioRec.stop(); audioRec = null; }
      return lastAudio;
    }

    async function playEva() {
      if (replays >= 2) return;
      replays++;
      const btn = $('#replay', root);
      if (btn) { btn.textContent = `🔊 질문 듣기 (${2 - replays}회 남음)`; if (replays >= 2) btn.disabled = true; }
      const eva = $('#eva', root);
      if (eva) eva.classList.add('talking');
      await speak(q.q);
      if (eva) eva.classList.remove('talking');
    }

    renderExam();
    playEva();
  }

  function renderReport() {
    const totalWords = answers.reduce((a, x) => a + x.metrics.words, 0);
    const totalSecs = answers.reduce((a, x) => a + x.seconds, 0);
    const avgWpm = totalSecs > 0 ? Math.round((totalWords / totalSecs) * 60) : 0;
    const agg = analyze(answers.map((a) => a.transcript).join(' '), Math.max(totalSecs, 1));
    const est = estimateLevel({ ...agg, words: Math.round(totalWords / Math.max(answers.length, 1)) });

    update((st) => {
      st.mocks.push({
        date: Date.now(), estimated: est, avgWpm, totalWords,
        answers: answers.map((a) => ({ qid: a.q.id, seconds: a.seconds, wpm: a.metrics.wpm, words: a.metrics.words })),
      });
    });
    addXP(answers.length * 15);
    toast(`모의고사 완료! +${answers.length * 15} XP`);

    root.innerHTML = `
      ${header('모의고사 분석 리포트', 'STT 기준 자동 측정 지표입니다. 녹음을 다시 들으며 AL 모범답변과 비교해 보세요.')}
      <section class="hero">
        <div class="row" style="justify-content:space-between">
          <div><span class="tag cyan">참고 추정 등급</span><h1 style="font-size:2.4rem;margin:6px 0">${esc(est)}</h1></div>
          <div class="stats" style="margin:0">
            <div class="stat"><b>${totalWords}</b><span>총 단어 수</span></div>
            <div class="stat"><b>${avgWpm}</b><span>평균 WPM</span></div>
            <div class="stat"><b>${agg.connectors}</b><span>연결어 사용</span></div>
            <div class="stat"><b>${agg.tenses.past + agg.tenses.future + agg.tenses.perfect}</b><span>시제 변화</span></div>
          </div>
        </div>
      </section>

      <div class="stack">
        ${answers.map((a, i) => `
          <div class="card stack">
            <div class="row" style="justify-content:space-between">
              <b>Q${i + 1}. [${esc(a.q.topic)}] ${esc(QTYPE[a.q.type] || a.q.type)}</b>
              <span class="small muted">${fmtTime(a.seconds)} · ${a.metrics.words}단어 · ${a.metrics.wpm} WPM</span>
            </div>
            <div class="small muted">${esc(a.q.q)}</div>
            <div class="transcript">${esc(a.transcript || '(텍스트 없음 — 녹음으로 확인하세요)')}</div>
            ${a.audioUrl ? `<audio controls src="${a.audioUrl}" style="width:100%"></audio>` : ''}
            <details>
              <summary>AL 모범답변과 비교</summary>
              <p class="small" style="line-height:1.6">${esc(a.q.sample?.AL || '')}</p>
            </details>
          </div>
        `).join('')}
      </div>
      <div class="row" style="margin-top:18px">
        <button id="again" class="btn primary">새 모의고사 시작</button>
        <a href="#/home" class="btn">홈으로</a>
      </div>
    `;
    $('#again', root).onclick = () => { phase = 'setup'; renderSetup(); };
  }

  function stopAll() {
    clearInterval(timer);
    stopSpeaking();
    if (rec) { rec.stop(); rec = null; }
    if (audioRec) { audioRec.stop().catch(() => {}); audioRec = null; }
  }
  renderSetup();
  return stopAll;
}

const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
