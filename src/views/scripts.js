import { getState, update } from '../lib/store.js';
import { content, QTYPE } from '../lib/content.js';
import { speak } from '../lib/speech.js';
import { $, esc, header, chips, toast } from '../lib/ui.js';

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
                <summary>모범답변 비교 (IM vs AL) & 내 스크립트 메모</summary>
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
                <div class="stack" style="margin-top:10px">
                  <label class="small muted">✍️ 나만의 답변 스크립트 (자동 백업 대상)</label>
                  <textarea data-myscript="${esc(q.id)}" placeholder="여기에 내 경험에 맞춘 답변 스크립트를 적어두면 Export 시 함께 백업됩니다.">${esc(getState().myScripts?.[q.id] || '')}</textarea>
                  <div class="row">
                    <button class="btn small" data-save-script="${esc(q.id)}">💾 스크립트 저장</button>
                    <button class="btn ghost small" data-say-script="${esc(q.id)}">🔊 내 스크립트 듣기</button>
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
    root.querySelectorAll('[data-save-script]').forEach((b) => (b.onclick = () => {
      const qid = b.dataset.saveScript;
      const val = root.querySelector(`[data-myscript="${qid}"]`)?.value || '';
      update((st) => { st.myScripts = st.myScripts || {}; st.myScripts[qid] = val; });
      toast('나만의 스크립트를 저장했습니다.');
    }));
    root.querySelectorAll('[data-say-script]').forEach((b) => (b.onclick = () => {
      const qid = b.dataset.sayScript;
      const val = root.querySelector(`[data-myscript="${qid}"]`)?.value?.trim();
      if (val) speak(val); else toast('먼저 스크립트를 입력하세요.');
    }));
  }

  render();
}
