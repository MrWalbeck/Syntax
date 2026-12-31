// Choosing questions for a custom quiz or a test. Pure functions so the rules
// can be tested without a browser, and so both screens pick questions the same way.
import type { Question } from '../content/types';

export type QuizSpec = { topics: string[]; levels: (1 | 2 | 3)[]; count: number };
export type AnswerLike = { id: string };

const shuffle = <T,>(items: readonly T[], rng: () => number): T[] => {
 const copy = [...items];
 for (let i = copy.length - 1; i > 0; i--) {
  const j = Math.floor(rng() * (i + 1));
  [copy[i], copy[j]] = [copy[j], copy[i]];
 }
 return copy;
};

// Questions from the chosen topics and levels, newest-first avoided: anything
// answered in the last `recent` answers goes to the back of the queue, so a
// custom quiz does not repeat what the learner just did unless it has to.
export function pickQuestions(questions: readonly Question[], spec: QuizSpec, answers: readonly AnswerLike[], rng: () => number = Math.random, recent = 35): Question[] {
 const topics = spec.topics.length ? new Set(spec.topics) : null;
 const levels = spec.levels.length ? new Set(spec.levels) : null;
 const pool = questions.filter(q => (!topics || topics.has(q.topic)) && (!levels || levels.has(q.difficulty)));
 const seen = new Set(answers.slice(-recent).map(a => a.id));
 const fresh = pool.filter(q => !seen.has(q.id));
 const rest = pool.filter(q => seen.has(q.id));
 return [...shuffle(fresh, rng), ...shuffle(rest, rng)].slice(0, Math.max(0, spec.count));
}

// What the screen can promise before it starts: how many questions the spec can
// really fill, so it can say so plainly instead of silently giving fewer.
export function availableQuestions(questions: readonly Question[], spec: Omit<QuizSpec, 'count'>): number {
 const topics = spec.topics.length ? new Set(spec.topics) : null;
 const levels = spec.levels.length ? new Set(spec.levels) : null;
 return questions.filter(q => (!topics || topics.has(q.topic)) && (!levels || levels.has(q.difficulty))).length;
}

export type Marked = { question: Question; correct: boolean };

// Score a finished quiz or test: overall, and per topic for the results screen.
export function summarise(marked: readonly Marked[]) {
 const total = marked.length;
 const right = marked.filter(m => m.correct).length;
 const byTopic = new Map<string, { right: number; total: number }>();
 for (const m of marked) {
  const row = byTopic.get(m.question.topic) ?? { right: 0, total: 0 };
  row.total += 1;
  if (m.correct) row.right += 1;
  byTopic.set(m.question.topic, row);
 }
 return {
  total,
  right,
  percent: total ? Math.round((right / total) * 100) : 0,
  topics: [...byTopic.entries()].map(([topic, row]) => ({ topic, ...row, percent: Math.round((row.right / row.total) * 100) })),
 };
}

export const gradeFor = (percent: number): string => percent >= 90 ? 'Excellent' : percent >= 75 ? 'Good' : percent >= 50 ? 'Getting there' : 'Keep practising';
