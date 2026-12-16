import { describe, expect, it } from 'vitest';
import { cases } from '../../scripts/parser-fixtures';
import { parseSentence, tokenize } from './parser';
import { parseBracket, sentenceOf, toBracket, validateTree } from './tree';
import { ALL_EXAMPLE_TREES } from '../content/examples';
import { bestStreak, currentStreak, gradeXp, levelFor, schedule, score } from './study';
import { decode, encode, fresh } from '../store/data';

describe('unseen rule-parser examples',()=>{
 it.each(cases)('%s gives %s and retains each word',(s,pattern)=>{const p=parseSentence(s);expect(p.curated).toBe(false);expect(p.pattern).toBe(pattern);expect(sentenceOf(p.tree)).toBe(s.replace(/[.,?]/g,''));expect(validateTree(p.tree)).toEqual([]);});
 it('reports inverted and implicit subjects',()=>{expect(parseSentence('Did you find the key?').subject).toBe('you');const p=parseSentence('Close the gate.');expect(p.subject).toBe('(you)');expect(p.kind).toBe('Imperative');expect(parseSentence('Do not open the box.').kind).toBe('Imperative');});
 it('counts coordinated and subordinate clauses',()=>{expect(parseSentence('He laughed and she cried.').clauses).toBe(2);expect(parseSentence('If it snows, we will stay inside.').clauses).toBe(2);expect(parseSentence('We think that Jo is right.').clauses).toBe(2);});
 it('does not confuse a fronted temporal clause with a question',()=>{for(const s of ['When it rains, we stay inside.','When the bell rings, we leave.']){const parsed=parseSentence(s);expect(parsed.kind).toBe('Declarative');expect(parsed.clauses).toBe(2);}expect(parseSentence('When will we leave?').kind).toBe('Interrogative');});
 it('distinguishes subject-wh from object-wh questions',()=>{const subject=parseSentence('Who called?'),object=parseSentence('Who did she call?');expect(subject.kind).toBe('Interrogative');expect(subject.subject).toBe('Who');expect(subject.object).toBe('');expect(object.kind).toBe('Interrogative');expect(object.subject).toBe('she');expect(object.object).toBe('Who');expect(object.pattern).toBe('SVO');});
 it('keeps the copula in inverted classroom trees',()=>{const result=parseSentence('Is the shop open?');expect(result.verb.toLowerCase()).toBe('is');expect(result.pattern).toBe('SVC');expect(result.tree.children?.[0]?.label).toBe('Aux');});
 it('rejects bad input without removing valid words',()=>{expect(()=>parseSentence('')).toThrow(/Enter/);expect(()=>parseSentence('!!!')).toThrow(/English/);expect(()=>parseSentence('word '.repeat(60))).toThrow(/55/);});
});
describe('tree format',()=>{
 it('round trips every course tree with exact yield',()=>{for(const ex of ALL_EXAMPLE_TREES){const n=parseBracket(ex.bracket);expect(toBracket(n)).toBe(ex.bracket);expect(tokenize(sentenceOf(n)).join(' ').toLowerCase()).toBe(tokenize(ex.sentence).join(' ').toLowerCase());expect(validateTree(n)).toEqual([]);}});
 it('rejects missing brackets and invalid phrase leaves',()=>{expect(()=>parseBracket('[S [NP]')).toThrow();expect(validateTree(parseBracket('[S mistake]'))).toHaveLength(1);});
});
describe('study data and schedule',()=>{
 it('calculates score, XP and level',()=>{expect(score(8,10)).toBe(80);expect(score(0,0)).toBe(0);expect(gradeXp(true,3)).toBe(15);expect(gradeXp(false,3)).toBe(0);expect(levelFor(499)).toBe(2);});
 it('handles midnight and duplicate days',()=>{const days=['2026-05-01','2026-05-01','2026-05-02','2026-05-03','2026-05-08'];expect(currentStreak(days,new Date(2026,4,4,10))).toBe(3);expect(currentStreak(days,new Date(2026,4,6))).toBe(0);expect(bestStreak(days)).toBe(3);});
 it('keeps scheduling intervals and ease bounded',()=>{expect(schedule(undefined,'Again',0).due).toBe(60000);expect(schedule(undefined,'Hard',0).due).toBe(600000);expect(schedule(undefined,'Good',0).interval).toBe(1);expect(schedule(undefined,'Easy',0).interval).toBe(4);expect(schedule(schedule(undefined,'Good',0),'Good',0).interval).toBe(6);});
 it('round trips and migrates snapshots',()=>{const state=fresh();state.notes=[{id:'a',body:'A saved note.',title:'Notes',updated:100}];expect(decode(encode(state))).toEqual(state);const old=JSON.parse(encode(state));old.schema=0;delete old.data.settings.reminder;delete old.data.progress.built;expect(decode(JSON.stringify(old))).toEqual(state);});
 it('rejects wrong app, corrupt shape, and unrecognized scheme',()=>{expect(()=>decode('{')).toThrow();expect(()=>decode('{}')).toThrow();const bad=JSON.parse(encode(fresh()));bad.data.profile.goal=1000;expect(()=>decode(JSON.stringify(bad))).toThrow(/invalid/);bad.schema=83;expect(()=>decode(JSON.stringify(bad))).toThrow(/supported/);});
});
