import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { speak, listen, sttSupported, startRecorder } from '../lib/speech.js';
import { compare, analyze } from '../lib/text.js';
import { $, esc, header, chips, marksHTML, shuffle, toast } from '../lib/ui.js';

export default function speaking(root) {
  let tab = 'shadow'; // shadow | fluency (Paul Nation 4/3/2)
  let lv = 'ALL';
  let list = [];
  let idx = 0;
  let rec = null;
  let audioRec = null;
  let audioUrl = null;
  let timer = null;

  // 4/3/2 fluency state (adapted for OPIc: 90s -> 60s -> 45s)
  const ROUNDS = [90, 60, 45];
  let fQuestion = null;
  let fRound = 0;
  let fResults = [];

  function load() {
    const src = [
      ...content.listening.map((x) => ({ id: x.id, level: x.level, en: x.text, ko: x.ko })),
      ...content.patterns.flatMap((p) => (p.examples || []).slice(0, 1).map((e, i) => ({ id: `${p.id}-${i}`, level: p.level, en: e.en, ko: e.ko }))),
    ];
    list = shuffle(src.filter((x) => lv === 'ALL' || x.level === lv));
    idx = 0; audioUrl = null;
    if (!fQuestion) fQuestion = shuffle(content.questions)[0];
    render();
  }

  function stopMedia() {
    clearInterval(timer);
    if (rec) { rec.stop(); rec = null; }
    if (audioRec) { audioRec.stop().catch(() => {}); audioRec = null; }
  }

  function render() {
    if (tab === 'fluency') { renderFluency(); return; }
    const it = list[idx];
    const levels = ['ALL', 'NH', 'IL', 'IM1', 'IM2', 'IM3', 'IH', 'AL'];
    const canSTT = sttSupported();

    root.innerHTML = `
      ${header('쉐도잉 & 4/3/2 유창성 훈련', 'Kadota-Tamai 쉐도잉으로 연음을 체화하고, Paul Nation의 4/3/2 기법으로 말하기 속도를 끌어올립니다.')}
      ${chips([['shadow', '🎙️ 쉐도잉·따라말하기'], ['fluency', '⚡ 4/3/2 유창성 훈련 (논문 기반)']], tab, 'data-tab')}
      ${chips(levels.map((l) => [l, l === 'ALL' ? '전체' : l]), lv, 'data-lv')}
      ${!it ? `<div class="card">문장이 없습니다.</div>` : `
        <div class="card stack">
          <div class="row" style="justify-content:space-between">
            <span><span class="tag">${esc(it.level)}</span> <span class="muted small">${idx + 1} / ${list.length}</span></span>
            <button id="next" class="btn">다음 문장 ➜</button>
          </div>
          <div style="font-size:1.35rem;font-weight:700;line-height:1.5;padding:10px 0">${esc(it.en)}</div>
          <div class="ko">${esc(it.ko)}</div>

          <div class="row" style="justify-content:center;gap:16px;padding:14px 0">
            <button id="play" class="btn round" title="듣기">🔊</button>
            <button id="slow" class="btn round" title="천천히">🐢</button>
            <button id="mic" class="btn primary round" title="따라 말하기">🎙️</button>
          </div>

          <div class="small muted" style="text-align:center">
            ${canSTT ? '마이크를 누르고 문장을 끝까지 말한 뒤 다시 누르면 채점됩니다.' : '이 브라우저는 STT를 지원하지 않아 녹음 후 스스로 비교 모드로 동작합니다.'}
          </div>

          <div id="live" class="transcript" style="display:none"></div>
          <div id="res"></div>
          ${audioUrl ? `<audio controls src="${audioUrl}" style="width:100%"></audio>` : ''}
        </div>
      `}
    `;

    root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { stopMedia(); tab = b.dataset.tab; render(); }));
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { lv = b.dataset.lv; load(); }));
    if (!it) return;
    $('#play', root).onclick = () => speak(it.en);
    $('#slow', root).onclick = () => speak(it.en, { rate: 0.72 });
    $('#next', root).onclick = () => { stopMedia(); idx = (idx + 1) % list.length; audioUrl = null; render(); };

    const mic = $('#mic', root);
    mic.onclick = async () => {
      if (rec || audioRec) {
        if (rec) { rec.stop(); rec = null; }
        if (audioRec) { audioUrl = await audioRec.stop(); audioRec = null; }
        mic.classList.remove('rec');
        return;
      }
      mic.classList.add('rec');
      const live = $('#live', root);
      live.style.display = 'block';
      live.textContent = '듣고 있습니다... 말해 보세요 🎙️';
      audioRec = await startRecorder();

      if (canSTT) {
        rec = listen({ onPartial: (t) => { live.textContent = t || '듣고 있습니다...'; } });
        try {
          const said = await rec.promise;
          if (audioRec) { audioUrl = await audioRec.stop(); audioRec = null; }
          rec = null; mic.classList.remove('rec');
          live.textContent = said || '(인식된 음성이 없습니다)';
          const r = compare(it.en, said);
          update((st) => {
            const cur = st.speaking[it.id] || { best: 0, tries: 0 };
            st.speaking[it.id] = { best: Math.max(cur.best, r.score), tries: cur.tries + 1 };
          });
          addXP(r.score >= 80 ? 15 : 8);
          $('#res', root).innerHTML = `
            <div class="row" style="justify-content:space-between;align-items:center">
              <div class="diff">${marksHTML(r.marks)}</div>
              <div class="score">${r.score}%</div>
            </div>
            ${audioUrl ? `<audio controls src="${audioUrl}" style="width:100%;margin-top:10px"></audio>` : ''}
          `;
        } catch (e) {
          toast(e.message);
          rec = null; mic.classList.remove('rec');
        }
      } else {
        toast('녹음 중입니다. 끝나면 마이크 버튼을 다시 누르세요.');
      }
    };
  }

  function renderFluency() {
    const limit = ROUNDS[fRound] || 45;
    let left = limit;
    let running = false;
    let transcript = '';

    root.innerHTML = `
      ${header('쉐도잉 & 4/3/2 유창성 훈련', 'Paul Nation(1989) 4/3/2 기법: 같은 주제를 제한 시간을 줄여 3번 반복 말하면 WPM이 오르고 머뭇거림이 줄어듭니다.')}
      ${chips([['shadow', '🎙️ 쉐도잉·따라말하기'], ['fluency', '⚡ 4/3/2 유창성 훈련 (논문 기반)']], tab, 'data-tab')}

      <div class="card stack">
        <div class="row" style="justify-content:space-between">
          <span><span class="tag cyan">Round ${fRound + 1} / 3</span> <span class="tag">${limit}초 제한</span></span>
          <button id="newq" class="btn small">다른 주제 뽑기</button>
        </div>
        <div class="en" style="font-weight:600">${esc(fQuestion?.q || 'Tell me about your favorite hobby.')}</div>
        <div class="row">
          <button id="hearq" class="btn small">🔊 질문 듣기</button>
          <span class="small muted">목표: 1라운드(90초) → 2라운드(60초) → 3라운드(45초)</span>
        </div>

        <div style="text-align:center;padding:10px 0">
          <div id="ftimer" class="timer">${limit}s</div>
          <button id="fstart" class="btn primary lg" style="margin-top:8px">🎙️ Round ${fRound + 1} 시작 (${limit}초)</button>
        </div>
        <textarea id="fta" placeholder="STT가 실시간으로 기록됩니다. (직접 요약 입력 가능)"></textarea>

        ${fResults.length ? `
          <div class="stack" style="padding-top:10px;border-top:1px solid var(--line)">
            <b>라운드별 유창성 변화</b>
            ${fResults.map((r, i) => `<div class="small">Round ${i + 1} (${r.limit}초): <b>${r.words}단어</b> · <b>${r.wpm} WPM</b> · 머뭇거림(필러) ${r.fillers}회</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `;

    root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { stopMedia(); tab = b.dataset.tab; render(); }));
    $('#hearq', root).onclick = () => speak(fQuestion?.q || '');
    $('#newq', root).onclick = () => { stopMedia(); fQuestion = shuffle(content.questions)[0]; fRound = 0; fResults = []; renderFluency(); };

    const btn = $('#fstart', root);
    const finishRound = async () => {
      running = false;
      clearInterval(timer);
      if (rec) { rec.stop(); rec = null; }
      if (audioRec) { await audioRec.stop(); audioRec = null; }
      const spent = Math.max(limit - left, 1);
      const text = ($('#fta', root).value || transcript).trim();
      const m = analyze(text, spent);
      fResults.push({ limit, words: m.words, wpm: m.wpm, fillers: m.fillers });
      addXP(20);
      if (fRound < 2) {
        fRound++;
        toast(`Round ${fRound} 완료! 이제 ${ROUNDS[fRound]}초 안에 같은 내용을 더 빠르게 말해보세요.`);
      } else {
        toast('4/3/2 유창성 3라운드 완주! +20 XP');
        fRound = 0;
      }
      renderFluency();
    };

    btn.onclick = async () => {
      if (running) { await finishRound(); return; }
      running = true; left = limit; transcript = '';
      btn.classList.add('rec');
      btn.textContent = '⏹ 라운드 종료';
      audioRec = await startRecorder();
      if (sttSupported()) {
        rec = listen({ continuous: true, onPartial: (t) => { transcript = t; const ta = $('#fta', root); if (ta) ta.value = t; } });
        rec.promise.then((t) => { if (t) transcript = t; }).catch(() => {});
      }
      timer = setInterval(() => {
        left--;
        const el = $('#ftimer', root);
        if (el) el.textContent = `${left}s`;
        if (left <= 0) finishRound();
      }, 1000);
    };
  }

  load();
  return stopMedia;
}
