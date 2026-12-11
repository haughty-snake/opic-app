import { addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { speak, listen, sttSupported } from '../lib/speech.js';
import { $, esc, header, chips, toast } from '../lib/ui.js';

export default function patterns(root) {
  let lv = 'ALL';
  let query = '';
  let active = null;
  let rec = null;

  function render() {
    const levels = ['ALL', 'IL', 'IM1', 'IM2', 'IM3', 'IH', 'AL'];
    const list = content.patterns.filter((p) =>
      (lv === 'ALL' || p.level === lv) &&
      (!query || (p.pattern + p.ko + p.use).toLowerCase().includes(query.toLowerCase()))
    );

    root.innerHTML = `
      ${header('회화 패턴 블록', '패턴 1개를 익히면 수십 문장을 즉흥으로 말할 수 있습니다. 내 문장을 만들어 소리 내어 말해보세요.')}
      <input type="text" id="q" placeholder="패턴·뜻·용도 검색 (예: filler, 비교, into...)" value="${esc(query)}" style="margin-bottom:10px" />
      ${chips(levels.map((l) => [l, l === 'ALL' ? '전체' : l]), lv, 'data-lv')}
      <div class="stack">
        ${list.map((p) => `
          <div class="card">
            <div class="row" style="justify-content:space-between">
              <div>
                <span class="tag">${esc(p.level)}</span>
                <span class="tag cyan">${esc(p.use || '회화')}</span>
                <h2 style="margin-top:6px">${esc(p.pattern)}</h2>
                <p class="muted" style="margin:0">${esc(p.ko)}</p>
              </div>
              <button class="btn" data-open="${esc(p.id)}">${active === p.id ? '닫기' : '연습하기'}</button>
            </div>
            <div style="margin-top:10px">
              ${(p.examples || []).map((ex) => `
                <div class="list-item" style="padding:8px 0">
                  <button class="btn" style="padding:6px 10px" data-say="${esc(ex.en)}">🔊</button>
                  <div><div class="en">${esc(ex.en)}</div><div class="ko">${esc(ex.ko)}</div></div>
                </div>
              `).join('')}
            </div>
            ${active === p.id ? `
              <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)" class="stack">
                <div class="small muted">이 패턴으로 나만의 문장을 말하거나 써보세요:</div>
                <textarea id="my-sent" placeholder="예: ${esc(p.examples?.[0]?.en || '')}"></textarea>
                <div class="row">
                  <button id="mic-btn" class="btn primary" ${sttSupported() ? '' : 'disabled'}>🎙️ 말해서 입력</button>
                  <button id="say-mine" class="btn">🔊 내 문장 들어보기</button>
                  <button id="done-btn" class="btn">✓ 연습 완료 (+10 XP)</button>
                </div>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;

    $('#q', root).oninput = (e) => { query = e.target.value; render(); $('#q', root).focus(); };
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => { lv = b.dataset.lv; render(); }));
    root.querySelectorAll('[data-say]').forEach((b) => (b.onclick = () => speak(b.dataset.say)));
    root.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { active = active === b.dataset.open ? null : b.dataset.open; render(); }));

    if (active) {
      const ta = $('#my-sent', root);
      const mic = $('#mic-btn', root);
      mic.onclick = async () => {
        if (rec) { rec.stop(); rec = null; mic.classList.remove('rec'); return; }
        mic.classList.add('rec');
        rec = listen({ onPartial: (t) => { ta.value = t; } });
        try { const txt = await rec.promise; if (txt) ta.value = txt; } catch (e) { toast(e.message); }
        rec = null; mic.classList.remove('rec');
      };
      $('#say-mine', root).onclick = () => { if (ta.value.trim()) speak(ta.value.trim()); };
      $('#done-btn', root).onclick = () => { addXP(10); toast('잘하셨어요! +10 XP'); active = null; render(); };
    }
  }

  render();
  return () => { if (rec) rec.stop(); };
}
