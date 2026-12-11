import { describe, it, expect, beforeEach } from 'vitest';
import { review, newCard, isDue, buildQueue } from '../src/lib/srs.js';
import { compare, analyze, estimateLevel } from '../src/lib/text.js';

// Mock localStorage for node test environment
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
};

const { getState, addXP, streak, exportJSON, importJSON, resetAll, today } = await import('../src/lib/store.js');

describe('SM-2 SRS', () => {
  it('advances interval on Good and resets on Again', () => {
    const now = 1_700_000_000_000;
    let c = review(newCard(), 2, now);
    expect(c.reps).toBe(1);
    expect(c.interval).toBe(1);
    expect(isDue(c, now + 1000)).toBe(false);

    c = review(c, 2, now);
    expect(c.reps).toBe(2);
    expect(c.interval).toBe(4);

    c = review(c, 0, now);
    expect(c.reps).toBe(0);
    expect(c.lapses).toBe(1);
    expect(c.interval).toBe(0);
  });

  it('prioritizes due cards before new cards in buildQueue', () => {
    const now = 1_700_000_000_000;
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const srs = { b: { ef: 2.5, interval: 1, reps: 1, due: now - 1000, lapses: 0 } };
    const q = buildQueue(items, srs, { newLimit: 1, now });
    expect(q.map((x) => x.id)).toEqual(['b', 'a']);
  });
});

describe('Text comparison & speaking metrics', () => {
  it('computes exact match as 100 and partial match accurately', () => {
    expect(compare('I commute to work by subway.', 'I commute to work by subway').score).toBe(100);
    const r = compare('I usually go to the park on weekends', 'I usually go to park weekends');
    expect(r.score).toBe(75);
    expect(r.marks.filter((m) => !m.ok).map((m) => m.w)).toEqual(['the', 'on']);
  });

  it('analyzes WPM, connectors, fillers, and estimates level', () => {
    const sample = 'Well, actually I have been living in Seoul for five years because I got a job here. First, I love my neighborhood since it is super quiet, and after that I usually walk to the park. Also, last weekend I went to a cafe and I will visit again soon.';
    const m = analyze(sample, 25);
    expect(m.words).toBeGreaterThan(40);
    expect(m.wpm).toBeGreaterThan(90);
    expect(m.connectors).toBeGreaterThanOrEqual(4);
    expect(m.tenses.past).toBeGreaterThan(0);
    expect(m.tenses.perfect).toBeGreaterThan(0);
    expect(estimateLevel(m)).not.toBe('NH');
  });
});

describe('Store persistence & Export/Import', () => {
  beforeEach(() => resetAll());

  it('tracks XP, streak, and round-trips export/import', () => {
    addXP(30);
    expect(getState().activity[today()]).toBe(30);
    expect(streak()).toBe(1);

    const backup = exportJSON();
    resetAll();
    expect(getState().activity[today()]).toBeUndefined();

    importJSON(backup);
    expect(getState().activity[today()]).toBe(30);
  });

  it('rejects invalid backup JSON', () => {
    expect(() => importJSON('{"hello":"world"}')).toThrow();
  });
});
