// Local persistence (localStorage) with versioning, export/import.
const KEY = 'opic-al-coach';
export const SCHEMA_VERSION = 1;

export function defaultState() {
  return {
    version: SCHEMA_VERSION,
    profile: { level: 'NH', target: 'AL', name: '', createdAt: Date.now(), lastBackupAt: 0 },
    settings: { rate: 0.95, voice: '', autoplay: true, showKo: true },
    srs: {},            // cardId -> { ef, interval, reps, due, lapses }
    checklist: {},      // checklistItemId -> true
    grammar: {},        // lessonId -> { done, best }
    listening: {},      // itemId -> { best, tries }
    speaking: {},       // itemId -> { best, tries }
    dialogs: {},        // dialogId -> { done, best }
    mocks: [],          // { date, answers:[{qid, transcript, seconds, wpm, selfScore}] }
    activity: {},       // 'YYYY-MM-DD' -> xp
    favorites: {},      // itemId -> true
    myScripts: {},      // questionId -> personal script text
  };
}

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return migrate(JSON.parse(raw));
  } catch { return defaultState(); }
}

export function migrate(s) {
  const d = defaultState();
  const out = { ...d, ...s };
  for (const k of Object.keys(d)) {
    if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) out[k] = { ...d[k], ...(s[k] || {}) };
  }
  out.version = SCHEMA_VERSION;
  return out;
}

export const getState = () => state;
export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((f) => f(state));
}
export function update(fn) { fn(state); save(); }
export const subscribe = (f) => (listeners.add(f), () => listeners.delete(f));

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

export function addXP(n) {
  update((s) => { const t = today(); s.activity[t] = (s.activity[t] || 0) + n; });
}

export function streak(activity = state.activity) {
  let n = 0; const d = new Date();
  if (!activity[today(d)]) d.setDate(d.getDate() - 1); // today not done yet: count from yesterday
  while (activity[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function exportJSON() {
  return JSON.stringify({ app: 'opic-al-coach', exportedAt: new Date().toISOString(), data: state }, null, 2);
}

export function importJSON(text) {
  const obj = JSON.parse(text);
  const data = obj.data || obj;
  if (typeof data !== 'object' || !data.profile) throw new Error('올바른 백업 파일이 아닙니다.');
  state = migrate(data);
  save();
}

export function resetAll() { state = defaultState(); save(); }
