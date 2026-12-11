import { getState, update, addXP } from '../lib/store.js';
import { content } from '../lib/content.js';
import { buildQueue, review, isDue, isLearned } from '../lib/srs.js';
import { speak } from '../lib/speech.js';
import { $, esc, header, chips, toast } from '../lib/ui.js';

export default function cards(root) {
  let deck = 'vocab'; // vocab | idioms | fav
  let topic = 'ALL';
  let mode = 'study'; // study | browse
  let queue = [];
  let idx = 0;
  let flipped = false;

  const pool = () => {
    const s = getState();
    let list = deck === 'vocab' ? content.vocab : deck === 'idioms' ? content.idioms : [...content.vocab, ...content.idioms].filter((x) => s.favorites[x.id]);
    if (topic !== 'ALL') list = list.filter((x) => x.topic === topic);
    return list;
  };

  function startSession() {
    const s = getState();
    queue = buildQueue(pool(), s.srs, { newLimit: 15 });
    idx = 0; flipped = false;
    render();
  }

  function render() {
    const s = getState();
    const list = pool();
    const topics = ['ALL', ...new Set((deck === 'idioms' ? content.idioms : content.vocab).map((x) => x.topic).filter(Boolean))];
    const dueCnt = list.filter((x) => s.srs[x.id] && isDue(s.srs[x.id])).length;
    const learnedCnt = list.filter((x) => isLearned(s.srs[x.id])).length;

    const item = queue[idx];
    root.innerHTML = `
      ${header('단어·숙어 간격반복 (SRS)', 'Anki SM-2 알고리즘으로 잊어버릴 타이밍에 다시 꺼내 복습합니다.')}
      <div class="row" style="justify-content:space-between">
        ${chips([['vocab', `단어 (${content.vocab.length})`], ['idioms', `숙어·구동사 (${content.idioms.length})`], ['fav', '★ 즐겨찾기']], deck, 'data-deck')}
        ${chips([['study', '🃏 암기 세션'], ['browse', '📋 전체 목록']], mode, 'data-mode')}
      </div>
      ${chips(topics.slice(0, 18).map((t) => [t, t === 'ALL' ? '전체 주제' : t]), topic, 'data-topic')}

      <div class="row small muted" style="margin-bottom:12px">
        <span>총 ${list.length}개</span> · <span>복습 대기 ${dueCnt}개</span> · <span>완전 암기 ${learnedCnt}개</span>
      </div>

      ${mode === 'browse' ? renderBrowse(list, s) : renderStudy(item, s)}
    `;

    root.querySelectorAll('[data-deck]').forEach((b) => (b.onclick = () => { deck = b.dataset.deck; topic = 'ALL'; startSession(); }));
    root.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode; render(); }));
    root.querySelectorAll('[data-topic]').forEach((b) => (b.onclick = () => { topic = b.dataset.topic; startSession(); }));
    root.querySelectorAll('[data-say]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); speak(b.dataset.say); }));
    root.querySelectorAll('[data-fav]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const id = b.dataset.fav;
      update((st) => { if (st.favorites[id]) delete st.favorites[id]; else st.favorites[id] = true; });
      render();
    }));

    if (mode === 'study' && item) {
      const cardEl = $('#flash', root);
      cardEl.onclick = () => { flipped = !flipped; cardEl.classList.toggle('flip', flipped); $('#grade-box', root).style.visibility = flipped ? 'visible' : 'hidden'; };
      root.querySelectorAll('[data-grade]').forEach((b) => {
        b.onclick = () => {
          const g = Number(b.dataset.grade);
          update((st) => { st.srs[item.id] = review(st.srs[item.id], g); });
          addXP(g === 0 ? 2 : 5);
          if (g === 0) queue.push(item); // re-ask in same session
          idx++; flipped = false;
          render();
          if (queue[idx] && getState().settings.autoplay) speak(queue[idx].en);
        };
      });
      if (!flipped && s.settings.autoplay) speak(item.en);
    } else if (mode === 'study' && $('#restart', root)) {
      $('#restart', root).onclick = startSession;
    }
  }

  function renderStudy(item, s) {
    if (!item) {
      return `<div class="card" style="text-align:center;padding:40px">
        <div style="font-size:3rem">🎉</div>
        <h2>오늘의 세션을 완료했습니다!</h2>
        <p class="muted">간격반복 일정이 저장되었습니다. 새 카드를 더 공부하려면 아래 버튼을 누르세요.</p>
        <button id="restart" class="btn primary">새 카드 더 불러오기</button>
      </div>`;
    }
    const fav = !!s.favorites[item.id];
    const prog = Math.round(((idx) / Math.max(queue.length, 1)) * 100);
    return `
      <div class="bar" style="margin-bottom:14px"><i style="width:${prog}%"></i></div>
      <div class="row small muted" style="justify-content:space-between;margin-bottom:8px">
        <span>${idx + 1} / ${queue.length}</span>
        <span><span class="tag">${esc(item.level)}</span><span class="tag cyan">${esc(item.topic || '일반')}</span></span>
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

  function renderBrowse(list, s) {
    return `<div class="card">
      ${list.slice(0, 120).map((it) => `
        <div class="list-item">
          <button class="btn" data-say="${esc(it.en)}">🔊</button>
          <div style="flex:1">
            <div><b>${esc(it.en)}</b> <span class="muted">— ${esc(it.ko)}</span> <span class="tag">${esc(it.level)}</span></div>
            <div class="small muted">${esc(it.ex)} <button class="btn ghost small" style="padding:2px 6px" data-say="${esc(it.ex)}">🔊</button></div>
            <div class="small muted">${esc(it.exKo)}</div>
          </div>
          <button class="btn ghost" data-fav="${esc(it.id)}">${s.favorites[it.id] ? '★' : '☆'}</button>
        </div>
      `).join('')}
      ${list.length > 120 ? `<p class="muted small" style="text-align:center">상위 120개만 표시됩니다. 주제 필터를 사용해 보세요.</p>` : ''}
    </div>`;
  }

  startSession();
}
