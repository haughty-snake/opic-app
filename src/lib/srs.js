// SM-2 spaced repetition (Anki-style). grade: 0=Again,1=Hard,2=Good,3=Easy
const DAY = 86400000;

export function newCard() { return { ef: 2.5, interval: 0, reps: 0, due: 0, lapses: 0 }; }

export function review(card, grade, now = Date.now()) {
  const c = { ...(card || newCard()) };
  const q = [1, 3, 4, 5][grade]; // map to SM-2 quality
  if (q < 3) {
    c.reps = 0; c.lapses += 1; c.interval = 0;
    c.due = now + 10 * 60 * 1000; // relearn in 10 min
  } else {
    c.reps += 1;
    if (c.reps === 1) c.interval = grade === 3 ? 3 : 1;
    else if (c.reps === 2) c.interval = grade === 3 ? 7 : 4;
    else c.interval = Math.round(c.interval * c.ef * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
    c.due = now + c.interval * DAY;
  }
  c.ef = Math.max(1.3, c.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return c;
}

export const isDue = (card, now = Date.now()) => !card || card.due <= now;
export const isLearned = (card) => !!card && card.interval >= 21;

// Build a session: due reviews first, then up to `newLimit` unseen cards
export function buildQueue(items, srs, { newLimit = 10, now = Date.now() } = {}) {
  const due = [], fresh = [];
  for (const it of items) {
    const c = srs[it.id];
    if (!c) fresh.push(it);
    else if (c.due <= now) due.push(it);
  }
  due.sort((a, b) => srs[a.id].due - srs[b.id].due);
  return [...due, ...fresh.slice(0, newLimit)];
}
