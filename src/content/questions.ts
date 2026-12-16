import type { Question } from './types';
import { LESSONS } from './lessons';
import authoredBank from './question-bank.json';

export const labelNames: Record<string, string> = {
  S: 'Clause', NP: 'Noun phrase', VP: 'Verb phrase', PP: 'Prepositional phrase',
  AdjP: 'Adjective phrase', AdvP: 'Adverb phrase', CP: 'Complementizer phrase',
  Det: 'Determiner', N: 'Noun', V: 'Main verb', Aux: 'Auxiliary', P: 'Preposition',
  Pron: 'Pronoun', Adj: 'Adjective', Adv: 'Adverb', Conj: 'Coordinator',
  Comp: 'Clause marker', Neg: 'Negation marker', Num: 'Numeral',
};
export const topics = ['Foundations', 'Phrase structure', 'Trees', 'Clauses and patterns'];

const questionTypes: readonly Question['type'][] = ['mcq', 'truefalse', 'label-node', 'choose-tree', 'fill-label', 'match', 'order'];
function isQuestionType(type: string): type is Question['type'] {
  return questionTypes.some(t => t === type);
}

// JSON import widens literal types. Validate and narrow the few constrained fields here.
const bank: Question[] = authoredBank.map(({ type, difficulty, pairs, ...rest }) => {
  if (!isQuestionType(type) || (difficulty !== 1 && difficulty !== 2 && difficulty !== 3)) {
    throw new Error(`Invalid question format or difficulty: ${rest.id}`);
  }
  const item: Question = { ...rest, type, difficulty };
  if (pairs) {
    item.pairs = pairs.map((pair): [string, string] => {
      if (pair.length !== 2) throw new Error(`Invalid matching pair: ${rest.id}`);
      return [pair[0], pair[1]];
    });
  }
  return item;
});

export const QUESTIONS: Question[] = [
  ...LESSONS.flatMap(l => l.practice.map((q, i): Question => ({
    id: `${l.id}-q${i + 1}`, type: 'mcq', topic: l.unitTitle,
    difficulty: l.unit === 1 ? 1 : l.unit === 4 ? 3 : 2,
    prompt: q.q, options: q.options, answer: q.answer, explain: q.explain,
  }))),
  ...bank,
];
