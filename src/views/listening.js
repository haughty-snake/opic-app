import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { speak } from '../lib/speech.js';
import { compare } from '../lib/text.js';
import { $, esc, header, chips, marksHTML, shuffle, toast } from '../lib/ui.js';

export default function listening(root) {
  let lv = 'ALL';
  let list = [];
  let idx = 0;
  let rate = getState().settings.rate || 0.95;

  function load() {
    list = content.listening.filter((x) => lv === 'ALL' || x.level === lv);
    list = shuffle(list);
    idx = 0;
    render();
  }

  function render() {
    const it = list[idx];
    const levels = ['ALL', 'NH', 'IL', 'IM1', 'IM2', 'IM3', 'IH', 'AL'];
    root.innerHTML = `
      ${header('듣기·받아쓰기 (딕테이션)', '원어민 속도로 듣고 받아 적으며 연음과 문장 구조를 귀에 익힙니다.')}
      ${chips(levels.map((l) => [l, l === 'ALL' ? '전체' : l]), lv, 'data-lv')}
      ${!it ? `<div class="card">해당 레벨의 문장이 없습니다.</div>` : `
        <div class="card stack">
          <div class="row" style="justify-content:space-between">
            <span><span class="tag">${esc(it.level)}</span> <span class="muted small">${idx + 1} / ${list.length}</span></span>
            <div class="row">
              <span class="small muted">속도</span>
              ${[0.75, 0.95, 1.15].map((r) => `<button class="chip ${Math.abs(rate - r) < 0.05 ? 'on' : ''}" data-rate="${r}">${r}x</button>`).join('')}
            </div>
          </div>

          <div class="row" style="justify-content:center;padding:18px 0">
            <button id="play" class="btn primary lg">🔊 문장 듣기</button>
            <button id="slow" class="btn lg">🐢 천천히 (0.7x)</button>
          </div>

          <textarea id="inp" placeholder="들은 영어 문장을 그대로 입력하세요..."></textarea>
          <div class="row">
            <button id="chk" class="btn primary">채점하기</button>
            <button id="show" class="btn ghost">정답·해석 보기</button>
            <span class="spacer"></span>
            <button id="next" class="btn">다음 문장 ➜</button>
          </div>
          <div id="res"></div>
        </div>
      `}
    `;

    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { lv = b.dataset.lv; load(); }));
    root.querySelectorAll('[data-rate]').forEach((b) => (b.onclick = () => { rate = Number(b.dataset.rate); render(); }));

    if (!it) return;
    $('#play', root).onclick = () => speak(it.text, { rate });
    $('#slow', root).onclick = () => speak(it.text, { rate: 0.7 });
    $('#next', root).onclick = () => { idx = (idx + 1) % list.length; render(); };
    $('#show', root).onclick = () => {
      $('#res', root).innerHTML = `<div class="transcript"><div class="en"><b>${esc(it.text)}</b></div><div class="ko">${esc(it.ko)}</div></div>`;
    };
    const grade = () => {
      const val = $('#inp', root).value.trim();
      const r = compare(it.text, val);
      update((st) => {
        const cur = st.listening[it.id] || { best: 0, tries: 0 };
        st.listening[it.id] = { best: Math.max(cur.best, r.score), tries: cur.tries + 1 };
      });
      addXP(r.score >= 80 ? 15 : 8);
      $('#res', root).innerHTML = `
        <div class="row" style="justify-content:space-between;align-items:center">
          <div>
            <div class="diff">${marksHTML(r.marks)}</div>
            <div class="ko" style="margin-top:6px">${esc(it.ko)}</div>
          </div>
          <div class="score">${r.score}%</div>
        </div>
      `;
      if (r.score >= 90) toast('완벽합니다! +15 XP');
    };
    $('#chk', root).onclick = grade;
    if (getState().settings.autoplay) speak(it.text, { rate });
  }

  load();
}
