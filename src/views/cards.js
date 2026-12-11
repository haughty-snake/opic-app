import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { buildQueue, review, isDue, isLearned, retention } from '../lib/srs.js';
import { speak } from '../lib/speech.js';
import { normalize } from '../lib/text.js';
import { $, esc, header, chips, shuffle, toast } from '../lib/ui.js';

export default function cards(root) {
  let deck = 'vocab';   // vocab | idioms | fav
  let topic = 'ALL';
  let mode = 'study';   // study | auto | quiz | cloze | browse
  let urgentOnly = false;
  let query = '';
  let queue = [];
  let idx = 0;
  let flipped = false;
  let autoTimer = null;
  let autoSec = 3;
  let autoRunning = false;

  const stopAuto = () => {
    clearTimeout(autoTimer);
    autoTimer = null;
    autoRunning = false;
  };

  const pool = () => {
    const s = getState();
    let list = deck === 'vocab' ? content.vocab : deck === 'idioms' ? content.idioms : [...content.vocab, ...content.idioms].filter((x) => s.favorites[x.id]);
    if (topic !== 'ALL') list = list.filter((x) => x.topic === topic);
    if (mode === 'browse' && query) {
      const q = query.toLowerCase();
      list = list.filter((x) => (x.en + x.ko + (x.topic || '')).toLowerCase().includes(q));
    }
    return list;
  };

  function startSession() {
    stopAuto();
    const s = getState();
    queue = buildQueue(pool(), s.srs, { newLimit: 15, urgentOnly });
    idx = 0; flipped = false;
    render();
  }

  function render() {
    const s = getState();
    const list = pool();
    const topics = ['ALL', ...new Set((deck === 'idioms' ? content.idioms : content.vocab).map((x) => x.topic).filter(Boolean))];
    const dueCnt = list.filter((x) => s.srs[x.id] && isDue(s.srs[x.id])).length;
    const urgentCnt = list.filter((x) => s.srs[x.id] && retention(s.srs[x.id]) <= 70).length;
    const learnedCnt = list.filter((x) => isLearned(s.srs[x.id])).length;

    const item = queue[idx];
    root.innerHTML = `
      ${header('단어·숙어 망각곡선 암기 (SRS)', '에빙하우스 망각곡선(기억 유지율) 기반 간격반복 + 자동 재생·4지선다·빈칸 타이핑 모드를 지원합니다.')}
      <div class="row" style="justify-content:space-between">
        ${chips([['vocab', `단어 (${content.vocab.length})`], ['idioms', `숙어·구동사 (${content.idioms.length})`], ['fav', '★ 즐겨찾기']], deck, 'data-deck')}
        <button id="urgent-btn" class="chip ${urgentOnly ? 'on' : ''}">🔥 망각곡선 긴급복습 (${urgentCnt})</button>
      </div>
      ${chips([
        ['study', '🃏 플래시카드'],
        ['auto', '⚡ 자동 재생 암기'],
        ['quiz', '🎯 4지선다'],
        ['cloze', '✍️ 빈칸 타이핑'],
        ['browse', '📋 전체 목록'],
      ], mode, 'data-mode')}
      ${chips(topics.slice(0, 18).map((t) => [t, t === 'ALL' ? '전체 주제' : t]), topic, 'data-topic')}
      ${mode === 'browse' ? `<input type="text" id="card-q" placeholder="단어·숙어·뜻 검색..." value="${esc(query)}" style="margin-bottom:10px" />` : ''}

      <div class="row small muted" style="margin-bottom:12px">
        <span>총 ${list.length}개</span> · <span>복습 대기 ${dueCnt}개</span> · <span>완전 암기 ${learnedCnt}개</span>
      </div>

      ${mode === 'browse' ? renderBrowse(list, s)
        : mode === 'auto' ? renderAuto(item, s)
        : mode === 'quiz' ? renderQuiz(item, list)
        : mode === 'cloze' ? renderCloze(item)
        : renderStudy(item, s)}
    `;

    if ($('#card-q', root)) $('#card-q', root).oninput = (e) => { query = e.target.value; render(); $('#card-q', root).focus(); };
    $('#urgent-btn', root).onclick = () => { urgentOnly = !urgentOnly; startSession(); };
    root.querySelectorAll('[data-deck]').forEach((b) => (b.onclick = () => { deck = b.dataset.deck; topic = 'ALL'; startSession(); }));
    root.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode; stopAuto(); flipped = false; render(); }));
    root.querySelectorAll('[data-topic]').forEach((b) => (b.onclick = () => { topic = b.dataset.topic; startSession(); }));
    root.querySelectorAll('[data-say]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); speak(b.dataset.say); }));
    root.querySelectorAll('[data-fav]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const id = b.dataset.fav;
      update((st) => { if (st.favorites[id]) delete st.favorites[id]; else st.favorites[id] = true; });
      render();
    }));

    if ($('#restart', root)) $('#restart', root).onclick = startSession;
    bindModeEvents(item, list, s);
  }

  function bindModeEvents(item, list, s) {
    if (!item) return;

    if (mode === 'study') {
      const cardEl = $('#flash', root);
      if (cardEl) cardEl.onclick = () => { flipped = !flipped; cardEl.classList.toggle('flip', flipped); $('#grade-box', root).style.visibility = flipped ? 'visible' : 'hidden'; };
      root.querySelectorAll('[data-grade]').forEach((b) => {
        b.onclick = () => {
          const g = Number(b.dataset.grade);
          update((st) => { st.srs[item.id] = review(st.srs[item.id], g); });
          addXP(g === 0 ? 2 : 5);
          if (g === 0) queue.push(item);
          idx++; flipped = false;
          render();
          if (queue[idx] && getState().settings.autoplay) speak(queue[idx].en);
        };
      });
      if (!flipped && s.settings.autoplay) speak(item.en);
    }

    if (mode === 'auto') {
      root.querySelectorAll('[data-asec]').forEach((b) => (b.onclick = () => { autoSec = Number(b.dataset.asec); render(); }));
      $('#auto-toggle', root).onclick = () => {
        if (autoRunning) { stopAuto(); render(); return; }
        autoRunning = true;
        const step = () => {
          if (!autoRunning || !queue[idx]) { stopAuto(); render(); return; }
          if (!flipped) {
            speak(queue[idx].en);
            autoTimer = setTimeout(() => { flipped = true; render(); step(); }, autoSec * 1000);
          } else {
            autoTimer = setTimeout(() => {
              addXP(2);
              idx++; flipped = false;
              if (idx >= queue.length) { stopAuto(); }
              render();
              if (autoRunning) step();
            }, autoSec * 1000);
          }
        };
        render();
        step();
      };
    }

    if (mode === 'quiz') {
      root.querySelectorAll('[data-ans]').forEach((b) => {
        b.onclick = () => {
          const ok = b.dataset.ans === item.id;
          update((st) => { st.srs[item.id] = review(st.srs[item.id], ok ? 2 : 0); });
          addXP(ok ? 6 : 2);
          toast(ok ? '정답입니다! +6 XP' : `아쉬워요! 정답: ${item.ko}`);
          if (!ok) queue.push(item);
          idx++;
          render();
        };
      });
      if (s.settings.autoplay) speak(item.en);
    }

    if (mode === 'cloze') {
      const checkCloze = () => {
        const val = normalize($('#cloze-in', root).value);
        const target = normalize(item.en);
        const ok = val === target;
        update((st) => { st.srs[item.id] = review(st.srs[item.id], ok ? 2 : 0); });
        addXP(ok ? 8 : 2);
        $('#cloze-fb', root).innerHTML = ok
          ? `<div class="ok"><b>✓ 정답!</b> (${esc(item.en)}) +8 XP</div>`
          : `<div class="miss"><b>정답:</b> ${esc(item.en)}</div>`;
        if (!ok) queue.push(item);
        $('#cloze-next', root).style.display = 'inline-flex';
        speak(item.ex);
      };
      $('#cloze-chk', root).onclick = checkCloze;
      $('#cloze-in', root).onkeydown = (e) => { if (e.key === 'Enter') checkCloze(); };
      $('#cloze-next', root).onclick = () => { idx++; render(); };
    }
  }

  const emptyDone = () => `<div class="card" style="text-align:center;padding:40px">
    <div style="font-size:3rem">🎉</div>
    <h2>오늘의 세션을 완료했습니다!</h2>
    <p class="muted">망각곡선 복습 일정이 저장되었습니다. 새 카드를 더 공부하려면 아래 버튼을 누르세요.</p>
    <button id="restart" class="btn primary">새 카드 더 불러오기</button>
  </div>`;

  function retentionBadge(card) {
    if (!card || !card.reps) return '<span class="tag">신규</span>';
    const r = retention(card);
    return `<span class="tag cyan">기억률 ${r}%</span>`;
  }

  function renderStudy(item, s) {
    if (!item) return emptyDone();
    const fav = !!s.favorites[item.id];
    const prog = Math.round((idx / Math.max(queue.length, 1)) * 100);
    return `
      <div class="bar" style="margin-bottom:14px"><i style="width:${prog}%"></i></div>
      <div class="row small muted" style="justify-content:space-between;margin-bottom:8px">
        <span>${idx + 1} / ${queue.length}</span>
        <span>${retentionBadge(s.srs[item.id])}<span class="tag">${esc(item.level)}</span><span class="tag cyan">${esc(item.topic || '일반')}</span></span>
      </div>
      <div id="flash" class="flash ${flipped ? 'flip' : ''}">
        <div class="flash-inner">
          <div class="face front">
            <div class="big">${esc(item.en)}</div>
            <div class="row" style="margin-top:18px">
              <button class="btn" data-say="${esc(item.en)}">🔊 발음 듣기</button>
              <button class="btn ghost" data-fav="${esc(item.id)}">${fav ? '★ 저장됨' : '☆ 즐겨찾기'}</button>
            </div>
            <p class="muted small" style="margin-top:16px">카드를 눌러 뜻과 예문 확인</p>
          </div>
          <div class="face back">
            <div class="big" style="font-size:1.5rem">${esc(item.ko)}</div>
            <p class="en" style="margin:14px 0 4px">"${esc(item.ex)}"</p>
            <p class="ko" style="margin:0 0 14px">${esc(item.exKo)}</p>
            <button class="btn" data-say="${esc(item.ex)}">🔊 예문 듣기</button>
          </div>
        </div>
      </div>
      <div id="grade-box" class="grades" style="margin-top:16px;visibility:${flipped ? 'visible' : 'hidden'}">
        <button class="btn g0" data-grade="0"><b>다시</b><small>10분 뒤</small></button>
        <button class="btn g1" data-grade="1"><b>어려움</b><small>짧게</small></button>
        <button class="btn g2" data-grade="2"><b>알맞음</b><small>보통</small></button>
        <button class="btn g3" data-grade="3"><b>쉬움</b><small>길게</small></button>
      </div>
    `;
  }

  function renderAuto(item, s) {
    if (!item) return emptyDone();
    return `
      <div class="card stack" style="text-align:center;padding:28px">
        <div class="row" style="justify-content:space-between">
          <span class="small muted">${idx + 1} / ${queue.length}</span>
          <div class="row">
            <span class="small muted">전환 간격</span>
            ${[2, 3, 5].map((sec) => `<button class="chip ${autoSec === sec ? 'on' : ''}" data-asec="${sec}">${sec}초</button>`).join('')}
          </div>
        </div>
        <div style="padding:24px 0">
          <div style="font-size:2rem;font-weight:800">${esc(item.en)}</div>
          <div style="font-size:1.35rem;color:var(--p2);margin-top:10px;opacity:${flipped ? 1 : 0.08};transition:.3s">${esc(item.ko)}</div>
          <div class="small muted" style="margin-top:8px;opacity:${flipped ? 1 : 0};transition:.3s">"${esc(item.ex)}"</div>
        </div>
        <div class="row" style="justify-content:center">
          <button id="auto-toggle" class="btn primary lg">${autoRunning ? '⏸ 일시정지' : '▶ 자동 재생 시작'}</button>
          <button class="btn" data-say="${esc(item.en)}">🔊 듣기</button>
        </div>
      </div>
    `;
  }

  function renderQuiz(item, list) {
    if (!item) return emptyDone();
    const others = shuffle(list.filter((x) => x.id !== item.id)).slice(0, 3);
    const opts = shuffle([item, ...others]);
    return `
      <div class="card stack">
        <div class="row" style="justify-content:space-between">
          <span class="small muted">${idx + 1} / ${queue.length}</span>
          <button class="btn small" data-say="${esc(item.en)}">🔊 다시 듣기</button>
        </div>
        <div style="text-align:center;padding:18px 0">
          <div style="font-size:2rem;font-weight:800">${esc(item.en)}</div>
          <div class="small muted" style="margin-top:6px">알맞은 뜻을 고르세요</div>
        </div>
        <div class="stack">
          ${opts.map((o) => `<button class="btn" style="justify-content:flex-start;padding:14px" data-ans="${esc(o.id)}">${esc(o.ko)}</button>`).join('')}
        </div>
      </div>
    `;
  }

  function renderCloze(item) {
    if (!item) return emptyDone();
    const blanked = item.ex.replace(new RegExp(item.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____');
    return `
      <div class="card stack">
        <div class="row" style="justify-content:space-between">
          <span class="small muted">${idx + 1} / ${queue.length}</span>
          <button class="btn small" data-say="${esc(item.ex)}">🔊 예문 듣기</button>
        </div>
        <div class="en" style="font-size:1.2rem;line-height:1.6">${esc(blanked)}</div>
        <div class="ko">${esc(item.exKo)} (힌트: ${esc(item.ko)})</div>
        <input type="text" id="cloze-in" placeholder="빈칸에 들어갈 영어 단어/숙어를 입력하세요..." autocomplete="off" />
        <div class="row">
          <button id="cloze-chk" class="btn primary">정답 확인</button>
          <button id="cloze-next" class="btn" style="display:none">다음 문제 ➜</button>
        </div>
        <div id="cloze-fb"></div>
      </div>
    `;
  }

  function renderBrowse(list, s) {
    return `<div class="card">
      ${list.slice(0, 150).map((it) => `
        <div class="list-item">
          <button class="btn" data-say="${esc(it.en)}">🔊</button>
          <div style="flex:1">
            <div><b>${esc(it.en)}</b> <span class="muted">— ${esc(it.ko)}</span> ${retentionBadge(s.srs[it.id])} <span class="tag">${esc(it.level)}</span></div>
            <div class="small muted">${esc(it.ex)} <button class="btn ghost small" style="padding:2px 6px" data-say="${esc(it.ex)}">🔊</button></div>
            <div class="small muted">${esc(it.exKo)}</div>
          </div>
          <button class="btn ghost" data-fav="${esc(it.id)}">${s.favorites[it.id] ? '★' : '☆'}</button>
        </div>
      `).join('')}
      ${list.length > 150 ? `<p class="muted small" style="text-align:center">상위 150개만 표시됩니다. 검색창이나 주제 필터를 사용해 보세요.</p>` : ''}
    </div>`;
  }

  startSession();
  return stopAuto;
}
