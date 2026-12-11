import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { review, newCard, isDue, isLearned, retention, buildQueue } from '../src/lib/srs.js';
import { compare, analyze, estimateLevel, normalize } from '../src/lib/text.js';

// Mock localStorage for node test environment
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
};

const { getState, addXP, streak, exportJSON, importJSON, resetAll, migrate, today, SCHEMA_VERSION } = await import('../src/lib/store.js');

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

  it('marks card learned once interval >= 21 days', () => {
    const now = 1_700_000_000_000;
    let c = newCard();
    for (let i = 0; i < 4; i++) c = review(c, 3, now);
    expect(c.interval).toBeGreaterThanOrEqual(21);
    expect(isLearned(c)).toBe(true);
  });

  it('prioritizes due cards before new cards and filters urgent retention <= 70%', () => {
    const now = 1_700_000_000_000;
    const DAY = 86400000;
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const srs = {
      b: { ef: 2.5, interval: 1, reps: 1, due: now - 1000, lapses: 0 },
      c: { ef: 2.5, interval: 10, reps: 3, due: now + 9 * DAY, lapses: 0 },
    };
    expect(retention(srs.b, now)).toBeLessThan(70);
    expect(retention(srs.c, now)).toBeGreaterThan(80);
    const q = buildQueue(items, srs, { newLimit: 1, now });
    expect(q.map((x) => x.id)).toEqual(['b', 'a']);
    const urgent = buildQueue(items, srs, { now, urgentOnly: true });
    expect(urgent.map((x) => x.id)).toEqual(['b']);
  });
});

describe('Text comparison & speaking metrics', () => {
  it('normalizes punctuation and curly apostrophes', () => {
    expect(normalize("I'm into ‘jazz’, aren't you?!")).toBe("i'm into 'jazz' aren't you");
  });

  it('computes exact match as 100, empty as 0, and partial match accurately', () => {
    expect(compare('I commute to work by subway.', 'I commute to work by subway').score).toBe(100);
    expect(compare('Hello world', '').score).toBe(0);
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

describe('Store persistence, migration & Export/Import', () => {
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

  it('migrates partial state safely without losing defaults', () => {
    const m = migrate({ profile: { level: 'IM2' } });
    expect(m.version).toBe(SCHEMA_VERSION);
    expect(m.profile.level).toBe('IM2');
    expect(m.profile.target).toBe('AL');
    expect(m.settings.rate).toBe(0.95);
  });

  it('rejects invalid backup JSON', () => {
    expect(() => importJSON('{"hello":"world"}')).toThrow();
  });
});

describe('Content JSON integrity', () => {
  const readJson = (name) => JSON.parse(fs.readFileSync(path.resolve('content', name), 'utf8'));

  it('validates all 9 content files have expected schemas and minimum counts', () => {
    const curriculum = readJson('curriculum.json');
    expect(curriculum.levels.length).toBe(7);
    expect(curriculum.levels.every((l) => l.id && Array.isArray(l.checklist) && l.checklist.length > 0)).toBe(true);

    const vocab = readJson('vocab.json');
    expect(vocab.items.length).toBeGreaterThanOrEqual(1000);
    expect(vocab.items.every((v) => v.id && v.en && v.ko && v.ex && v.level)).toBe(true);

    const idioms = readJson('idioms.json');
    expect(idioms.items.length).toBeGreaterThanOrEqual(300);

    const patterns = readJson('patterns.json');
    expect(patterns.items.length).toBeGreaterThanOrEqual(240);

    const grammar = readJson('grammar.json');
    expect(grammar.items.length).toBeGreaterThanOrEqual(45);
    expect(grammar.items.every((g) => g.id && g.title && g.drills?.length >= 4)).toBe(true);

    const listening = readJson('listening.json');
    expect(listening.items.length).toBeGreaterThanOrEqual(300);

    const questions = readJson('opic_questions.json');
    expect(questions.items.length).toBeGreaterThanOrEqual(150);
    expect(questions.items.every((q) => q.id && q.q && q.sample?.IM && q.sample?.AL)).toBe(true);

    const templates = readJson('templates.json');
    expect(templates.items.length).toBeGreaterThanOrEqual(9);

    const dialogs = readJson('dialogs.json');
    expect(dialogs.items.length).toBeGreaterThanOrEqual(45);
  });
});
