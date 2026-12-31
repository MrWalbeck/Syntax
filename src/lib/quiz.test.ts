import { describe, expect, it } from 'vitest';
import { availableQuestions, gradeFor, pickQuestions, summarise } from './quiz';
import type { Question } from '../content/types';

const q = (id: string, topic: string, difficulty: 1 | 2 | 3): Question => ({ id, type: 'mcq', topic, difficulty, prompt: id, options: ['a', 'b'], answer: 0, explain: '' });
const bank = [
 q('a1', 'Foundations', 1), q('a2', 'Foundations', 2), q('a3', 'Foundations', 3),
 q('b1', 'Trees', 1), q('b2', 'Trees', 2), q('b3', 'Trees', 3),
 q('c1', 'Phrase structure', 2), q('c2', 'Phrase structure', 3),
];
const seed = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const rng = seed();

describe('custom quiz question picking', () => {
 it('takes the requested number from the chosen topics', () => {
  const picked = pickQuestions(bank, { topics: ['Trees'], levels: [], count: 2 }, [], rng);
  expect(picked).toHaveLength(2);
  for (const item of picked) expect(item.topic).toBe('Trees');
 });

 it('honours the difficulty filter', () => {
  const picked = pickQuestions(bank, { topics: [], levels: [3], count: 5 }, [], rng);
  expect(picked.map(p => p.id).sort()).toEqual(['a3', 'b3', 'c2']);
 });

 it('never returns more questions than the filter holds', () => {
  expect(pickQuestions(bank, { topics: ['Trees'], levels: [1], count: 10 }, [], rng)).toHaveLength(1);
  expect(availableQuestions(bank, { topics: ['Trees'], levels: [1] })).toBe(1);
 });

 it('puts questions answered recently at the back', () => {
  const answers = [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }];
  const picked = pickQuestions(bank, { topics: ['Foundations'], levels: [], count: 2 }, answers, rng);
  expect(picked.map(p => p.id).sort()).toEqual(['a1', 'a2']);
 });

 it('is stable for the same random seed and different for another', () => {
  const spec = { topics: [], levels: [] as (1 | 2 | 3)[], count: 4 };
  const first = pickQuestions(bank, spec, [], seed()).map(p => p.id);
  const again = pickQuestions(bank, spec, [], seed()).map(p => p.id);
  expect(first).toEqual(again);
  expect(pickQuestions(bank, spec, [], Math.random).map(p => p.id)).not.toEqual(first);
 });
});

describe('quiz results', () => {
 const marked = [
  { question: bank[0], correct: true }, { question: bank[1], correct: true }, { question: bank[2], correct: false },
  { question: bank[3], correct: true }, { question: bank[4], correct: false },
 ];

 it('scores overall and per topic', () => {
  const result = summarise(marked);
  expect(result.total).toBe(5);
  expect(result.right).toBe(3);
  expect(result.percent).toBe(60);
  expect(result.topics).toEqual([
   { topic: 'Foundations', right: 2, total: 3, percent: 67 },
   { topic: 'Trees', right: 1, total: 2, percent: 50 },
  ]);
 });

 it('handles an empty run and names the grade plainly', () => {
  expect(summarise([]).percent).toBe(0);
  expect(gradeFor(92)).toBe('Excellent');
  expect(gradeFor(80)).toBe('Good');
  expect(gradeFor(60)).toBe('Getting there');
  expect(gradeFor(20)).toBe('Keep practising');
 });
});
