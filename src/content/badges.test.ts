import { describe, expect, it } from 'vitest';
import { BADGES } from './badges';
import { LESSONS } from './lessons';
import { fresh, type Data } from '../store/data';
import { localDay } from '../lib/study';

const ORIGINAL = ['First tree','7-day streak','100 correct','Perfect ten','Night owl','Early bird','Flash master','Word collector','Level 5','Marathon','Goal keeper','Explorer','First step','Halfway there','Course complete','First correct','Quiz regular','Quiz expert','Tree gardener','Forest guide','Two-day streak','In rhythm','Daily debut','Week of challenges','Note keeper','Bookmark shelf','Deck maker'];
const added = BADGES.slice(ORIGINAL.length);
const badge = (title: string) => BADGES.find(b => b.title === title)!;
const start = (): Data => ({ ...fresh(), profile: { ...fresh().profile, name: 'Test', setup: true } });
const answer = (correct: boolean, when: number, topic = 'word classes') => ({ id: `q${when}${correct}`, topic, correct, when });
const day = (offset: number) => localDay(new Date(Date.UTC(2026, 0, 1 + offset, 12)));

describe('achievements', () => {
 it('keeps the original twenty-seven in order and adds twenty-seven more', () => {
  expect(BADGES.slice(0, ORIGINAL.length).map(b => b.title)).toEqual(ORIGINAL);
  expect(BADGES.map(b => b.id)).toEqual(BADGES.map((_, i) => `a${i + 1}`));
  expect(added).toHaveLength(27);
  expect(new Set(BADGES.map(b => b.id)).size).toBe(BADGES.length);
  expect(new Set(BADGES.map(b => b.title)).size).toBe(BADGES.length);
 });

 it('unlocks none of the new ones for a learner who has just set up the app', () => {
  const d = start();
  for (const b of added) expect(b.earned(d), b.title).toBe(false);
  expect(added.every(b => b.detail.length > 0)).toBe(true);
 });

 it('unlocks every new one from real progress, and nothing else is needed', () => {
  const answers = Array.from({ length: 520 }, (_, i) => answer(i >= 20, 1_700_000_000_000 + i * 4000, `topic ${i % 6}`));
  const d: Data = {
   ...start(),
   progress: {
    xp: 5000, completed: LESSONS.map(l => l.id), positions: {}, lastLesson: '',
    seconds: { [localDay()]: 36000 }, days: Array.from({ length: 50 }, (_, i) => day(i)), streakBest: 30,
    daily: Array.from({ length: 30 }, (_, i) => day(i)), built: Array.from({ length: 30 }, (_, i) => `t${i}`),
   },
   notes: Array.from({ length: 10 }, (_, i) => ({ id: `n${i}`, title: `Note ${i}`, body: 'Body', updated: 1 })),
   bookmarks: LESSONS.slice(0, 10).map(l => l.id),
   history: Array.from({ length: 50 }, (_, i) => `Sentence number ${i}.`),
   reviews: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`term-${i}`, { due: 0, interval: 1, ease: 2.5, repetitions: 1 }])),
   blankTree: { title: 'My sentence', labels: ['S', 'NP', 'VP', '', '', '', ''] },
   answers,
  };
  for (const b of added) expect(b.earned(d), b.title).toBe(true);
 });

 it('counts a run of correct answers, not just a total', () => {
  const run = (length: number): Data => {
   const answers = Array.from({ length: 40 }, (_, i) => answer(i < length, 1_700_000_000_000 + i * 60000));
   return { ...start(), answers };
  };
  expect(badge('Twenty in a row').earned(run(20))).toBe(true);
  expect(badge('Twenty in a row').earned(run(19))).toBe(false);
 });

 it('needs five correct answers inside one minute for the speed achievement', () => {
  const close = { ...start(), answers: Array.from({ length: 5 }, (_, i) => answer(true, 1_700_000_000_000 + i * 10000)) };
  const slow = { ...start(), answers: Array.from({ length: 5 }, (_, i) => answer(true, 1_700_000_000_000 + i * 120000)) };
  expect(badge('Five in a minute').earned(close)).toBe(true);
  expect(badge('Five in a minute').earned(slow)).toBe(false);
 });

 it('needs fifty answers in one day at 80% or better for a strong day', () => {
  const when = Date.UTC(2026, 0, 5, 12);
  const strong = { ...start(), answers: Array.from({ length: 50 }, (_, i) => answer(i < 40, when + i * 60000)) };
  const weak = { ...start(), answers: Array.from({ length: 50 }, (_, i) => answer(i < 35, when + i * 60000)) };
  const short = { ...start(), answers: Array.from({ length: 49 }, (_, i) => answer(true, when + i * 60000)) };
  expect(badge('Strong day').earned(strong)).toBe(true);
  expect(badge('Strong day').earned(weak)).toBe(false);
  expect(badge('Strong day').earned(short)).toBe(false);
 });

 it('finishes a unit only when every lesson in it is done', () => {
  const unit1 = LESSONS.filter(l => l.unit === 1).map(l => l.id);
  const all = { ...start(), progress: { ...start().progress, completed: unit1 } };
  const missing = { ...start(), progress: { ...start().progress, completed: unit1.slice(1) } };
  expect(badge('Unit 1 finished').earned(all)).toBe(true);
  expect(badge('Unit 1 finished').earned(missing)).toBe(false);
  expect(badge('Unit 2 finished').earned(all)).toBe(false);
 });

 it('needs a titled blank tree with labelled circles', () => {
  const titled = { ...start(), blankTree: { title: 'My sentence', labels: ['S', 'NP', 'VP', '', '', '', ''] } };
  const untitled = { ...start(), blankTree: { title: '  ', labels: ['S', 'NP', 'VP', '', '', '', ''] } };
  const unlabelled = { ...start(), blankTree: { title: 'My sentence', labels: ['S', '', '', '', '', '', ''] } };
  expect(badge('Own blank tree').earned(titled)).toBe(true);
  expect(badge('Own blank tree').earned(untitled)).toBe(false);
  expect(badge('Own blank tree').earned(unlabelled)).toBe(false);
 });

 it('keeps each new achievement tied to the milestone its description names', () => {
  const d = start();
  const near = (patch: (v: Data) => Data) => patch({ ...d, progress: { ...d.progress } });
  expect(badge('Ten study days').earned(near(v => ({ ...v, progress: { ...v.progress, days: Array.from({ length: 9 }, (_, i) => day(i)) } })))).toBe(false);
  expect(badge('Ten study days').earned(near(v => ({ ...v, progress: { ...v.progress, days: Array.from({ length: 10 }, (_, i) => day(i)) } })))).toBe(true);
  expect(badge('Five hours').earned(near(v => ({ ...v, progress: { ...v.progress, seconds: { a: 17999 } } })))).toBe(false);
  expect(badge('Five hours').earned(near(v => ({ ...v, progress: { ...v.progress, seconds: { a: 18000 } } })))).toBe(true);
  expect(badge('Hundred cards').earned(near(v => ({ ...v, reviews: Object.fromEntries(Array.from({ length: 99 }, (_, i) => [`card-${i}`, { due: 0, interval: 1, ease: 2.5, repetitions: 1 }])) })))).toBe(false);
  expect(badge('Five topics').earned(near(v => ({ ...v, answers: ['a', 'b', 'c', 'd'].map((t, i) => answer(true, 1_700_000_000_000 + i, t)) })))).toBe(false);
  expect(badge('Five topics').earned(near(v => ({ ...v, answers: ['a', 'b', 'c', 'd', 'e'].map((t, i) => answer(true, 1_700_000_000_000 + i, t)) })))).toBe(true);
 });
});
