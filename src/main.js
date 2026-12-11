import './styles.css';
import { stopSpeaking } from './lib/speech.js';
import { subscribe } from './lib/store.js';
import { autoBackupSilent } from './lib/backup.js';
import home from './views/home.js';
import roadmap from './views/roadmap.js';
import cards from './views/cards.js';
import patterns from './views/patterns.js';
import grammar from './views/grammar.js';
import listening from './views/listening.js';
import speaking from './views/speaking.js';
import mock from './views/mock.js';
import scripts from './views/scripts.js';
import dialog from './views/dialog.js';
import settings from './views/settings.js';
import manual from './views/manual.js';

export const ROUTES = [
  { path: 'home', label: '홈', ico: '🏠', view: home, group: '학습', tab: true },
  { path: 'roadmap', label: '로드맵', ico: '🗺️', view: roadmap, group: '학습' },
  { path: 'manual', label: '매뉴얼·학습법', ico: '📖', view: manual, group: '학습' },
  { path: 'cards', label: '단어·숙어', ico: '🧠', view: cards, group: '기초 체력', tab: true },
  { path: 'patterns', label: '회화 패턴', ico: '🧩', view: patterns, group: '기초 체력' },
  { path: 'grammar', label: '말하기 문법', ico: '🏗️', view: grammar, group: '기초 체력' },
  { path: 'listening', label: '듣기·받아쓰기', ico: '🎧', view: listening, group: '훈련', tab: true },
  { path: 'speaking', label: '쉐도잉·4/3/2', ico: '🎙️', view: speaking, group: '훈련' },
  { path: 'dialog', label: '대화 롤플레이', ico: '💬', view: dialog, group: '훈련' },
  { path: 'scripts', label: '문제은행·템플릿', ico: '📚', view: scripts, group: 'OPIc 실전' },
  { path: 'mock', label: '모의고사', ico: '⏱️', view: mock, group: 'OPIc 실전', tab: true },
  { path: 'settings', label: '설정·백업', ico: '⚙️', view: settings, group: '기타' },
];

function renderNav(active) {
  let html = `<div class="brand"><img src="./icon.svg" alt=""/><span>OPIc AL Coach</span></div><nav class="nav">`;
  let g = '';
  for (const r of ROUTES) {
    if (r.group !== g) { g = r.group; html += `<div class="nav-group">${g}</div>`; }
    html += `<a href="#/${r.path}" id="nav-${r.path}" class="${r.path === active ? 'on' : ''}">${r.ico} ${r.label}</a>`;
  }
  document.getElementById('sidebar').innerHTML = html + '</nav>';

  let topbar = document.getElementById('topbar');
  if (!topbar) {
    topbar = document.createElement('header');
    topbar.id = 'topbar';
    topbar.className = 'topbar';
    document.getElementById('app').prepend(topbar);
  }
  const cur = ROUTES.find((r) => r.path === active) || ROUTES[0];
  topbar.innerHTML = `
    ${active !== 'home' ? `<a href="#/home" class="top-btn" aria-label="홈으로">‹</a>` : `<img src="./icon.svg" class="top-ico" alt=""/>`}
    <div class="top-title">${cur.label}</div>
    <a href="#/settings" class="top-btn" aria-label="설정">⚙️</a>
  `;

  document.getElementById('tabbar').innerHTML = ROUTES.filter((r) => r.tab)
    .map((r) => `<a href="#/${r.path}" id="tab-${r.path}" class="${r.path === active ? 'on' : ''}"><b>${r.ico}</b><span>${r.label.split('·')[0]}</span></a>`).join('')
    + `<button id="tab-more" type="button"><b>☰</b><span>전체</span></button>`;

  let drawer = document.getElementById('mobile-drawer');
  let backdrop = document.getElementById('mobile-backdrop');
  if (!drawer) {
    backdrop = document.createElement('div');
    backdrop.id = 'mobile-backdrop';
    backdrop.className = 'drawer-backdrop';
    drawer = document.createElement('div');
    drawer.id = 'mobile-drawer';
    drawer.className = 'drawer';
    document.body.append(backdrop, drawer);
  }
  drawer.innerHTML = `<div class="sheet-handle"></div><div class="row" style="justify-content:space-between;margin-bottom:12px"><b>전체 메뉴</b><button id="drawer-close" class="btn ghost small">닫기 ✕</button></div>
    <div class="drawer-grid">${ROUTES.map((r) => `<a href="#/${r.path}" class="${r.path === active ? 'on' : ''}"><b>${r.ico}</b><span>${r.label}</span></a>`).join('')}</div>`;
  const toggle = (open) => { drawer.classList.toggle('open', open); backdrop.classList.toggle('open', open); };
  toggle(false);
  document.getElementById('tab-more').onclick = () => toggle(!drawer.classList.contains('open'));
  backdrop.onclick = () => toggle(false);
  document.getElementById('drawer-close').onclick = () => toggle(false);
}

let cleanup = null;
function route() {
  const [path, qs] = (location.hash.slice(2) || 'home').split('?');
  const r = ROUTES.find((x) => x.path === path) || ROUTES[0];
  if (typeof cleanup === 'function') cleanup();
  stopSpeaking();
  renderNav(r.path);
  const root = document.getElementById('view');
  root.style.animation = 'none'; void root.offsetWidth; root.style.animation = '';
  cleanup = r.view(root, new URLSearchParams(qs || ''));
  window.scrollTo(0, 0);
  document.title = `${r.label} · OPIc AL Coach`;
}

window.addEventListener('hashchange', route);
subscribe(() => autoBackupSilent());
route();

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.match(/localhost|127\.0\.0\.1/)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
