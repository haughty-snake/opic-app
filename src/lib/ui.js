// Tiny DOM helpers
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toast(msg, ms = 2200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
}

export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const icon = {
  play: '🔊', mic: '🎙️', stop: '⏹', next: '➜', check: '✓', star: '★',
};

export function header(title, sub = '') {
  return `<header class="page-head"><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</header>`;
}

export function chips(options, active, attr = 'data-filter') {
  return `<div class="chips">${options.map(([v, label]) => `<button class="chip ${v === active ? 'on' : ''}" ${attr}="${esc(v)}">${esc(label)}</button>`).join('')}</div>`;
}

export function marksHTML(marks) {
  return marks.map((m) => `<span class="${m.ok ? 'ok' : 'miss'}">${esc(m.w)}</span>`).join(' ');
}

export function download(filename, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
