import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { speak, listen, sttSupported, startRecorder } from '../lib/speech.js';
import { compare } from '../lib/text.js';
import { $, esc, header, chips, marksHTML, shuffle, toast } from '../lib/ui.js';

export default function speaking(root) {
  let lv = 'ALL';
  let list = [];
  let idx = 0;
  let rec = null;
  let audioRec = null;
  let audioUrl = null;

  function load() {
    const src = [
      ...content.listening.map((x) => ({ id: x.id, level: x.level, en: x.text, ko: x.ko })),
      ...content.patterns.flatMap((p) => (p.examples || []).slice(0, 1).map((e, i) => ({ id: `${p.id}-${i}`, level: p.level, en: e.en, ko: e.ko }))),
    ];
    list = shuffle(src.filter((x) => lv === 'ALL' || x.level === lv));
    idx = 0; audioUrl = null;
    render();
  }

  function render() {
    const it = list[idx];
    const levels = ['ALL', 'NH', 'IL', 'IM1', 'IM2', 'IM3', 'IH', 'AL'];
    const canSTT = sttSupported();

    root.innerHTML = `
      ${header('쉐도잉·따라말하기', '원어민 음성을 듣고 바로 따라 말하세요. STT로 정확도를 즉시 채점합니다.')}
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

    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { lv = b.dataset.lv; load(); }));
    if (!it) return;
    $('#play', root).onclick = () => speak(it.en);
    $('#slow', root).onclick = () => speak(it.en, { rate: 0.72 });
    $('#next', root).onclick = () => { if (rec) rec.stop(); idx = (idx + 1) % list.length; audioUrl = null; render(); };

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

  load();
  return () => {
    if (rec) rec.stop();
    if (audioRec) { audioRec.stop().catch(() => {}); audioRec = null; }
  };
}
