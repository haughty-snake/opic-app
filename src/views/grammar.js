import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { speak, listen, sttSupported } from '../lib/speech.js';
import { compare } from '../lib/text.js';
import { $, esc, header, chips, marksHTML, toast } from '../lib/ui.js';

export default function grammar(root) {
  let curId = null;
  let stage = 'ALL';
  let rec = null;

  const getStage = (g) => {
    if (g.stage) return g.stage;
    if (g.level === 'NH' || g.level === 'IL') return '중등 기초';
    if (g.level?.startsWith('IM')) return '고등 필수';
    return 'OPIc 실전';
  };

  function render() {
    const s = getState();
    const lessons = content.grammar;
    const filtered = stage === 'ALL' ? lessons : lessons.filter((g) => getStage(g) === stage);
    if (!curId) {
      root.innerHTML = `
        ${header('말하기 문법 뼈대 (중·고등 기초 ~ OPIc)', '중학교·고등학교 필수 회화 구조부터 AL 고급 표현까지 말하기 위주로 조립합니다.')}
        ${chips([['ALL', `전체 (${lessons.length})`], ['중등 기초', '중등 기초 (NH~IL)'], ['고등 필수', '고등 필수 (IM)'], ['OPIc 실전', 'OPIc 실전 (IH~AL)']], stage, 'data-stage')}
        <div class="grid">
          ${filtered.map((g, i) => {
            const st = s.grammar[g.id];
            return `
              <div class="card link" data-open="${esc(g.id)}">
                <div class="row" style="justify-content:space-between">
                  <span><span class="tag">${esc(g.level)}</span><span class="tag cyan">${esc(getStage(g))}</span></span>
                  <span class="small ${st?.done ? 'ok' : 'muted'}">${st?.done ? `완료 ✓ (${st.best}%)` : `Lesson ${i + 1}`}</span>
                </div>
                <h3 style="margin-top:8px">${esc(g.title)}</h3>
                <p class="muted small">${esc(g.summary.slice(0, 72))}...</p>
              </div>
            `;
          }).join('')}
        </div>
      `;
      root.querySelectorAll('[data-stage]').forEach((el) => (el.onclick = () => { stage = el.dataset.stage; render(); }));
      root.querySelectorAll('[data-open]').forEach((el) => (el.onclick = () => { curId = el.dataset.open; render(); }));
      return;
    }

    const g = lessons.find((x) => x.id === curId);
    let dIdx = 0;
    const scores = [];

    function renderLesson() {
      const drill = g.drills[dIdx];
      root.innerHTML = `
        <button id="back" class="btn ghost" style="margin-bottom:10px">← 전체 레슨</button>
        <div class="card stack" style="margin-bottom:16px">
          <div><span class="tag">${esc(g.level)}</span><h1 style="margin-top:6px">${esc(g.title)}</h1></div>
          <p style="white-space:pre-line;line-height:1.6">${esc(g.summary)}</p>
          <ul style="margin:0;padding-left:20px" class="small">${(g.points || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>

        <div class="card stack">
          <div class="row" style="justify-content:space-between">
            <h2 style="margin:0">스피킹 드릴 (${dIdx + 1}/${g.drills.length})</h2>
            <span class="muted small">한국어를 보고 영어로 말하거나 입력해 보세요</span>
          </div>
          <div style="font-size:1.25rem;font-weight:600;padding:10px 0">${esc(drill.ko)}</div>
          <input type="text" id="ans" placeholder="영어로 입력하거나 마이크 버튼을 눌러 말하세요" />
          <div class="row">
            <button id="mic" class="btn primary" ${sttSupported() ? '' : 'disabled'}>🎙️ 말하기</button>
            <button id="chk" class="btn">채점하기</button>
            <button id="hint" class="btn ghost">정답 보기</button>
            <button id="say" class="btn ghost">🔊 원어민 발음</button>
          </div>
          <div id="fb"></div>
        </div>
      `;

      $('#back', root).onclick = () => { if (rec) rec.stop(); curId = null; render(); };
      $('#say', root).onclick = () => speak(drill.en);
      $('#hint', root).onclick = () => { $('#fb', root).innerHTML = `<div class="transcript"><b>모범 문장:</b> ${esc(drill.en)}</div>`; speak(drill.en); };

      const grade = () => {
        const val = $('#ans', root).value.trim();
        const r = compare(drill.en, val);
        scores[dIdx] = r.score;
        $('#fb', root).innerHTML = `
          <div class="row" style="justify-content:space-between">
            <div class="diff">${marksHTML(r.marks)}</div>
            <div class="score">${r.score}%</div>
          </div>
          <div class="row" style="margin-top:10px">
            <button id="next" class="btn primary">${dIdx + 1 < g.drills.length ? '다음 문장 ➜' : '레슨 완료 ✓'}</button>
          </div>
        `;
        $('#next', root).onclick = () => {
          if (dIdx + 1 < g.drills.length) { dIdx++; renderLesson(); }
          else {
            const avg = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(scores.length, 1));
            update((st) => {
              const prev = st.grammar[g.id]?.best || 0;
              st.grammar[g.id] = { done: true, best: Math.max(prev, avg) };
            });
            addXP(25);
            toast(`레슨 완료! 평균 ${avg}% (+25 XP)`);
            curId = null; render();
          }
        };
      };

      $('#chk', root).onclick = grade;
      $('#ans', root).onkeydown = (e) => { if (e.key === 'Enter') grade(); };
      $('#mic', root).onclick = async () => {
        const btn = $('#mic', root);
        if (rec) { rec.stop(); rec = null; btn.classList.remove('rec'); return; }
        btn.classList.add('rec');
        rec = listen({ onPartial: (t) => { $('#ans', root).value = t; } });
        try { const t = await rec.promise; if (t) { $('#ans', root).value = t; grade(); } } catch (e) { toast(e.message); }
        rec = null; btn.classList.remove('rec');
      };
    }
    renderLesson();
  }

  render();
  return () => { if (rec) rec.stop(); };
}
