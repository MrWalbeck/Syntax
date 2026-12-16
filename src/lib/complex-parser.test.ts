import { describe, expect, it } from 'vitest';
import { parseSentence, tokenize } from './parser';
import { leaves, validateTree } from './tree';

const cases = [
 ['The actor who smiled thanked the crowd.', 'The actor who smiled', 'thanked', 'the crowd', '', 'SVO', 'Declarative', 2],
 ['The girl who fixed the lamp found a key.', 'The girl who fixed the lamp', 'found', 'a key', '', 'SVO', 'Declarative', 2],
 ['The actor who had been smiling thanked the crowd.', 'The actor who had been smiling', 'thanked', 'the crowd', '', 'SVO', 'Declarative', 2],
 ['The lamp that the engineer fixed looks new.', 'The lamp that the engineer fixed', 'looks', '', 'new', 'SVC', 'Declarative', 2],
 ['The book I borrowed fell.', 'The book I borrowed', 'fell', '', '', 'SV', 'Declarative', 2],
 ['I saw the dog that chased the cat.', 'I', 'saw', 'the dog that chased the cat', '', 'SVO', 'Declarative', 2],
 ['I noticed she left.', 'I', 'noticed', 'she left', '', 'SVO', 'Declarative', 2],
 ['We know that the dog barked because it was hungry.', 'We', 'know', 'that the dog barked because it was hungry', '', 'SVO', 'Declarative', 3],
 ['Mina asked whether Leo remembered that the room was locked.', 'Mina', 'asked', 'whether Leo remembered that the room was locked', '', 'SVO', 'Declarative', 3],
 ['I know that she said he was tired.', 'I', 'know', 'that she said he was tired', '', 'SVO', 'Declarative', 3],
 ['I wonder where she went.', 'I', 'wonder', 'where she went', '', 'SVO', 'Declarative', 2],
 ['I wonder whether she left.', 'I', 'wonder', 'whether she left', '', 'SVO', 'Declarative', 2],
 ['The student told me that she was ready.', 'The student', 'told', 'me · that she was ready', '', 'SVOO', 'Declarative', 2],
 ['Although the door was open, we stayed outside.', 'we', 'stayed', '', '', 'SV', 'Declarative', 2],
 ['We stayed outside because the door was open.', 'We', 'stayed', '', '', 'SV', 'Declarative', 2],
 ['When we arrived the lights went out.', 'the lights', 'went', '', '', 'SV', 'Declarative', 2],
 ['Because the singer waved and the crowd cheered, we stayed.', 'we', 'stayed', '', '', 'SV', 'Declarative', 3],
 ['Which path did you take?', 'you', 'take', 'Which path', '', 'SVO', 'Interrogative', 1],
 ['Who opened the door?', 'Who', 'opened', 'the door', '', 'SVO', 'Interrogative', 1],
 ['Who is coming?', 'Who', 'coming', '', '', 'SV', 'Interrogative', 1],
 ['Has she been writing a report?', 'she', 'writing', 'a report', '', 'SVO', 'Interrogative', 1],
 ['Have you decided where you will travel?', 'you', 'decided', 'where you will travel', '', 'SVO', 'Interrogative', 2],
 ['How difficult was the exam?', 'the exam', 'was', '', 'How difficult', 'SVC', 'Interrogative', 1],
 ['Where is the museum?', 'the museum', 'is', '', 'Where', 'SVA', 'Interrogative', 1],
 ['What they saw surprised them.', 'What they saw', 'surprised', 'them', '', 'SVO', 'Declarative', 2],
 ['The cat might have been sleeping.', 'The cat', 'sleeping', '', '', 'SV', 'Declarative', 1],
] as const;

describe('complex sentences outside the curated course examples', () => {
 it.each(cases)('%s identifies the matrix clause and keeps the original words', (sentence, subject, verb, object, complement, pattern, kind, clauses) => {
  const parsed=parseSentence(sentence);
  expect(parsed.curated).toBe(false);
  expect(parsed).toMatchObject({subject,verb,object,complement,pattern,kind,clauses});
  expect(leaves(parsed.tree)).toEqual(tokenize(sentence));
  expect(validateTree(parsed.tree)).toEqual([]);
 });
});
