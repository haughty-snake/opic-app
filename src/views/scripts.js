import { content, QTYPE } from '../lib/content.js';
import { speak } from '../lib/speech.js';
import { $, esc, header, chips } from '../lib/ui.js';

export default function scripts(root) {
  let tab = 'questions'; // questions | templates
  let type = 'ALL';
  let topic = 'ALL';

  function render() {
    const topics = ['ALL', ...new Set(content.questions.map((q) => q.topic).filter(Boolean))];
    const types = ['ALL', ...Object.keys(QTYPE)];
    const list = content.questions.filter((q) => (type === 'ALL' || q.type === type) && (topic === 'ALL' || q.topic === topic));

    root.innerHTML = `
      ${header('OPIc 문제은행 & 답변 템플릿', 'IM 답변과 AL 답변의 차이를 비교하며 내 스토리의 뼈대를 잡아보세요.')}
      ${chips([['questions', `📚 문제은행 (${content.questions.length})`], ['templates', `🧱 유형별 답변 템플릿 (${content.templates.length})`]], tab, 'data-tab')}

      ${tab === 'templates' ? `
        <div class="stack">
          ${content.templates.map((t) => `
            <div class="card stack">
              <div><span class="tag">${esc(t.type)}</span><h2 style="margin-top:6px">${esc(t.name)} 템플릿</h2></div>
              ${(t.frame || []).map((f, i) => `
                <div class="list-item" style="padding:8px 0">
                  <span class="tag cyan">${i + 1}. ${esc(f.step)}</span>
                  <div style="flex:1">
                    <div class="small"><b>${esc(f.ko)}</b></div>
                    <div class="small muted">${(f.examples || []).map((e) => `• ${esc(e)} <button class="btn ghost small" style="padding:1px 5px" data-say="${esc(e)}">🔊</button>`).join('<br/>')}</div>
                  </div>
                </div>
              `).join('')}
              ${t.fillers?.length ? `<div class="small"><b>추천 필러:</b> ${t.fillers.map((f) => `<span class="tag">${esc(f)}</span>`).join('')}</div>` : ''}
            </div>
          `).join('')}
        </div>
      ` : `
        ${chips(types.map((t) => [t, t === 'ALL' ? '전체 유형' : QTYPE[t]]), type, 'data-type')}
        ${chips(topics.slice(0, 14).map((t) => [t, t === 'ALL' ? '전체 주제' : t]), topic, 'data-topic')}
        <div class="stack">
          ${list.map((q) => `
            <div class="card stack">
              <div class="row" style="justify-content:space-between">
                <span><span class="tag">${esc(QTYPE[q.type] || q.type)}</span><span class="tag cyan">${esc(q.topic)}</span><span class="tag">${esc(q.level)}</span></span>
                <button class="btn small" data-say="${esc(q.q)}">🔊 Eva 질문 듣기</button>
              </div>
              <div class="en" style="font-weight:600">${esc(q.q)}</div>
              ${q.tips?.length ? `<div class="small muted">💡 ${q.tips.map(esc).join(' · ')}</div>` : ''}
              <details>
                <summary>모범답변 비교 (IM vs AL)</summary>
                <div class="grid two" style="margin-top:10px">
                  <div class="card" style="padding:12px">
                    <div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="tag">IM 모범답변</span><button class="btn ghost small" data-say="${esc(q.sample?.IM || '')}">🔊</button></div>
                    <div class="small" style="line-height:1.6">${esc(q.sample?.IM || '')}</div>
                  </div>
                  <div class="card" style="padding:12px;border-color:rgba(34,211,238,.35)">
                    <div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="tag cyan">AL 모범답변</span><button class="btn ghost small" data-say="${esc(q.sample?.AL || '')}">🔊</button></div>
                    <div class="small" style="line-height:1.6">${esc(q.sample?.AL || '')}</div>
                  </div>
                </div>
              </details>
            </div>
          `).join('')}
        </div>
      `}
    `;

    root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; render(); }));
    root.querySelectorAll('[data-type]').forEach((b) => (b.onclick = () => { type = b.dataset.type; render(); }));
    root.querySelectorAll('[data-topic]').forEach((b) => (b.onclick = () => { topic = b.dataset.topic; render(); }));
    root.querySelectorAll('[data-say]').forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  }

  render();
}
