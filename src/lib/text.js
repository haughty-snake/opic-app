// Text similarity + speech metrics (pure functions, unit-tested)
export const normalize = (s) => (s || '').toLowerCase()
  .replace(/[‘’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

export const words = (s) => normalize(s).split(' ').filter(Boolean);

// Word-level LCS diff -> [{w, ok}] for the reference, plus score 0..100
export function compare(reference, said) {
  const a = words(reference), b = words(said);
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const marks = []; let i = 0, j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) { marks.push({ w: a[i], ok: true }); i++; j++; }
    else if (j < b.length && dp[i][j + 1] >= dp[i + 1][j]) j++;
    else { marks.push({ w: a[i], ok: false }); i++; }
  }
  const score = a.length ? Math.round((dp[0][0] / a.length) * 100) : 0;
  return { score, marks };
}

const FILLERS = ['um', 'uh', 'er', 'like', 'you know', 'i mean', 'well', 'actually', 'basically', 'kind of', 'sort of'];
const CONNECTORS = ['because', 'so', 'but', 'however', 'and then', 'after that', 'anyway', 'also', 'plus', 'while', 'although', 'when', 'which', 'that\'s why', 'on top of that', 'in the end', 'eventually', 'first', 'finally'];
const PAST = /\b(was|were|had|did|went|got|made|saw|came|took|ed)\b|\w+ed\b/g;
const FUTURE = /\b(will|going to|gonna|plan to)\b/g;
const PERFECT = /\b(have|has|had) (been|\w+ed|gone|seen|done|made|taken)\b/g;

// Speaking metrics used for the OPIc self-check (rough heuristics).
export function analyze(text, seconds) {
  const n = normalize(text);
  const w = words(text);
  const count = (list) => list.reduce((acc, f) => acc + (n.match(new RegExp(`\\b${f}\\b`, 'g')) || []).length, 0);
  const unique = new Set(w).size;
  return {
    words: w.length,
    wpm: seconds > 0 ? Math.round((w.length / seconds) * 60) : 0,
    fillers: count(FILLERS),
    connectors: count(CONNECTORS),
    variety: w.length ? Math.round((unique / w.length) * 100) : 0,
    tenses: {
      past: (n.match(PAST) || []).length,
      future: (n.match(FUTURE) || []).length,
      perfect: (n.match(PERFECT) || []).length,
    },
  };
}

// Rough level estimate from metrics (for motivation only — not official)
export function estimateLevel(m) {
  let p = 0;
  if (m.words >= 40) p++; if (m.words >= 90) p++; if (m.words >= 150) p++;
  if (m.connectors >= 3) p++; if (m.connectors >= 7) p++;
  if (m.tenses.past + m.tenses.future + m.tenses.perfect >= 3) p++;
  if (m.tenses.perfect >= 1) p++;
  if (m.variety >= 50) p++;
  if (m.wpm >= 90) p++;
  return ['NH', 'IL', 'IL', 'IM1', 'IM2', 'IM2', 'IM3', 'IH', 'IH', 'AL'][p];
}
