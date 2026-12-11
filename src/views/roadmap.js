import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { esc, header, toast } from '../lib/ui.js';

export default function roadmap(root) {
  const s = getState();
  const levels = content.curriculum;

  root.innerHTML = `
    ${header('NH → AL 성장 로드맵', '각 등급에서 요구하는 말하기 능력과 체크리스트를 하나씩 완료해 보세요.')}
    <div class="stack">
      ${levels.map((lv) => {
        const done = lv.checklist.filter((c) => s.checklist[c.id]).length;
        const pct = lv.checklist.length ? Math.round((done / lv.checklist.length) * 100) : 0;
        const isCurrent = s.profile.level === lv.id;
        return `
          <div class="card" style="${isCurrent ? 'border-color:var(--p1);box-shadow:0 0 0 1px rgba(124,92,255,.35)' : ''}">
            <div class="row" style="justify-content:space-between">
              <div>
                <span class="tag">${esc(lv.id)}</span>
                ${isCurrent ? '<span class="tag cyan">현재 나의 단계</span>' : ''}
                <span class="muted small">권장 ${lv.weeks}주</span>
                <h2 style="margin-top:6px">${esc(lv.name)}</h2>
              </div>
              <button class="btn small" data-setcur="${esc(lv.id)}">${isCurrent ? '현재 단계 ✓' : '현재 단계로 지정'}</button>
            </div>
            <p class="muted small">${esc(lv.desc)}</p>
            <p class="small"><b>핵심 목표:</b> ${esc(lv.goal)}</p>
            <div class="row" style="margin:8px 0">${(lv.focus || []).map((f) => `<span class="tag cyan">${esc(f)}</span>`).join('')}</div>
            <div class="row" style="margin:10px 0">
              <div class="bar" style="flex:1"><i style="width:${pct}%"></i></div>
              <span class="small muted">${done}/${lv.checklist.length} (${pct}%)</span>
            </div>
            <details ${isCurrent ? 'open' : ''}>
              <summary>실천 체크리스트 (${done}/${lv.checklist.length})</summary>
              <div style="margin-top:8px">
                ${lv.checklist.map((c) => `
                  <label class="check">
                    <input type="checkbox" data-chk="${esc(c.id)}" ${s.checklist[c.id] ? 'checked' : ''} />
                    <span>${esc(c.text)}</span>
                  </label>
                `).join('')}
              </div>
            </details>
          </div>
        `;
      }).join('')}
    </div>
  `;

  root.querySelectorAll('[data-chk]').forEach((el) => {
    el.onchange = () => {
      const id = el.dataset.chk;
      update((st) => { st.checklist[id] = el.checked; });
      if (el.checked) addXP(15);
      roadmap(root);
    };
  });
  root.querySelectorAll('[data-setcur]').forEach((el) => {
    el.onclick = () => {
      update((st) => { st.profile.level = el.dataset.setcur; });
      toast(`현재 단계를 ${el.dataset.setcur}로 변경했습니다.`);
      roadmap(root);
    };
  });
}
