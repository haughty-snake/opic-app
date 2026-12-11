import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { speak, listen, sttSupported } from '../lib/speech.js';
import { compare } from '../lib/text.js';
import { $, esc, header, marksHTML, toast } from '../lib/ui.js';

export default function dialog(root) {
  let curId = null;
  let lv = 'ALL';
  let rec = null;

  function renderList() {
    const s = getState();
    const list = lv === 'ALL' ? content.dialogs : lv === 'BASIC' ? content.dialogs.filter((d) => d.level === 'NH' || d.level === 'IL') : content.dialogs.filter((d) => d.level !== 'NH' && d.level !== 'IL');
    root.innerHTML = `
      ${header('대화 롤플레이 시뮬레이션', '중·고등 일상 기본 대화부터 OPIc 롤플레이까지, 상대방(A)의 말을 듣고 B 역할로 직접 대답해 보세요.')}
      <div class="chips">
        <button class="chip ${lv === 'ALL' ? 'on' : ''}" data-lv="ALL">전체 (${content.dialogs.length})</button>
        <button class="chip ${lv === 'BASIC' ? 'on' : ''}" data-lv="BASIC">중·고등 기본 회화 (NH~IL)</button>
        <button class="chip ${lv === 'OPIC' ? 'on' : ''}" data-lv="OPIC">중·고급 실전 (IM~AL)</button>
      </div>
      <div class="grid">
        ${list.map((d) => {
          const st = s.dialogs[d.id];
          return `
            <div class="card link" data-open="${esc(d.id)}">
              <div class="row" style="justify-content:space-between">
                <span class="tag">${esc(d.level)}</span>
                <span class="small ${st?.done ? 'ok' : 'muted'}">${st?.done ? `완료 ✓ (${st.best}%)` : `${d.lines.length}턴`}</span>
              </div>
              <h3 style="margin-top:8px">${esc(d.title)}</h3>
              <p class="muted small">${esc(d.lines[0]?.en || '')}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
    root.querySelectorAll('[data-lv]').forEach((el) => (el.onclick = () => { lv = el.dataset.lv; renderList(); }));
    root.querySelectorAll('[data-open]').forEach((el) => (el.onclick = () => { curId = el.dataset.open; startDialog(); }));
  }

  function startDialog() {
    const d = content.dialogs.find((x) => x.id === curId);
    let step = 0;
    const history = [];
    const scores = [];

    async function advance() {
      while (step < d.lines.length && d.lines[step].who === 'A') {
        const line = d.lines[step];
        history.push({ ...line });
        step++;
        renderChat();
        await speak(line.en);
      }
      renderChat();
    }

    function renderChat() {
      const done = step >= d.lines.length;
      const expected = !done ? d.lines[step] : null;
      root.innerHTML = `
        <button id="back" class="btn ghost" style="margin-bottom:10px">← 대화 목록</button>
        <div class="row" style="justify-content:space-between;margin-bottom:12px">
          <h2>${esc(d.title)} <span class="tag">${esc(d.level)}</span></h2>
          <span class="muted small">${Math.min(step, d.lines.length)} / ${d.lines.length}</span>
        </div>

        <div class="card chat" style="min-height:260px;margin-bottom:14px">
          ${history.map((h) => `
            <div class="bubble ${h.who === 'A' ? 'a' : 'b'}">
              <div><b>${h.who === 'A' ? '상대방' : '나'}:</b> ${h.marks ? `<span class="diff">${marksHTML(h.marks)}</span>` : esc(h.en)}</div>
              ${h.ko ? `<div class="small muted">${esc(h.ko)}</div>` : ''}
              ${h.score != null ? `<div class="small">정확도 ${h.score}%</div>` : ''}
            </div>
          `).join('')}
          ${expected ? `
            <div class="bubble b hint">
              <div class="small muted">내 차례 (힌트 보고 말하기):</div>
              <div><b>${esc(expected.ko)}</b></div>
              <details style="margin-top:6px"><summary>영어 힌트 보기</summary><div class="en" style="margin-top:4px">${esc(expected.en)}</div></details>
            </div>
          ` : ''}
        </div>

        ${done ? `
          <div class="card" style="text-align:center">
            <h2>🎉 대화 완료!</h2>
            <p class="muted">평균 정확도 ${scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 100}%</p>
            <button id="finish" class="btn primary">저장하고 목록으로 (+25 XP)</button>
          </div>
        ` : `
          <div class="card stack">
            <input type="text" id="reply" placeholder="영어로 대답을 입력하거나 마이크를 눌러 말하세요" />
            <div class="row">
              <button id="mic" class="btn primary" ${sttSupported() ? '' : 'disabled'}>🎙️ 말해서 대답</button>
              <button id="send" class="btn">전송</button>
              <button id="hear" class="btn ghost">🔊 예시 발음 듣기</button>
              <button id="skip" class="btn ghost">예시대로 넘어가기</button>
            </div>
          </div>
        `}
      `;

      $('#back', root).onclick = () => { if (rec) rec.stop(); curId = null; renderList(); };
      if (done) {
        $('#finish', root).onclick = () => {
          const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 100;
          update((st) => {
            const prev = st.dialogs[d.id]?.best || 0;
            st.dialogs[d.id] = { done: true, best: Math.max(prev, avg) };
          });
          addXP(25);
          toast('대화 롤플레이 완료! +25 XP');
          curId = null; renderList();
        };
        return;
      }

      const submit = (said) => {
        const r = compare(expected.en, said || expected.en);
        scores.push(r.score);
        history.push({ who: 'B', en: said || expected.en, ko: expected.ko, marks: r.marks, score: r.score });
        step++;
        advance();
      };

      $('#hear', root).onclick = () => speak(expected.en);
      $('#skip', root).onclick = () => submit(expected.en);
      $('#send', root).onclick = () => submit($('#reply', root).value.trim());
      $('#reply', root).onkeydown = (e) => { if (e.key === 'Enter') submit($('#reply', root).value.trim()); };
      $('#mic', root).onclick = async () => {
        const btn = $('#mic', root);
        if (rec) { rec.stop(); rec = null; btn.classList.remove('rec'); return; }
        btn.classList.add('rec');
        rec = listen({ onPartial: (t) => { $('#reply', root).value = t; } });
        try { const t = await rec.promise; if (t) submit(t); } catch (e) { toast(e.message); }
        rec = null; btn.classList.remove('rec');
      };
    }

    advance();
  }

  renderList();
  return () => { if (rec) rec.stop(); };
}
