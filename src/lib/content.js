// Loads all reference data from /content/*.json (bundled at build time; missing files are tolerated).
const files = import.meta.glob('../../content/*.json', { eager: true, import: 'default' });

function get(name) {
  const key = Object.keys(files).find((k) => k.endsWith(`/${name}.json`));
  return key ? files[key] : null;
}
const items = (name) => (get(name)?.items) || [];

export const LEVELS = ['NH', 'IL', 'IM1', 'IM2', 'IM3', 'IH', 'AL'];
export const levelIndex = (l) => {
  const i = LEVELS.indexOf(l);
  if (i >= 0) return i;
  if (l === 'IM') return 3;
  return 0;
};

export const content = {
  get curriculum() { return get('curriculum')?.levels || []; },
  get vocab() { return items('vocab'); },
  get idioms() { return items('idioms'); },
  get patterns() { return items('patterns'); },
  get grammar() { return items('grammar'); },
  get questions() { return items('opic_questions'); },
  get templates() { return items('templates'); },
  get dialogs() { return items('dialogs'); },
  get listening() { return items('listening'); },
};

export const QTYPE = {
  intro: '자기소개', describe: '묘사', routine: '루틴/습관', past: '과거 경험',
  compare: '비교/변화', roleplay: '롤플레이', issue: '이슈/의견',
};
