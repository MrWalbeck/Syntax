import { LESSONS } from '../src/content/lessons';
import { QUESTIONS } from '../src/content/questions';
import { GLOSSARY } from '../src/content/glossary';
import { TIPS, FAQ } from '../src/content/help';
import { ALL_EXAMPLE_TREES } from '../src/content/examples';
import { BADGES } from '../src/content/badges';
import { parseBracket, sentenceOf, toBracket, validateTree } from '../src/lib/tree';
import { tokenize } from '../src/lib/parser';
import { strict as assert } from 'node:assert';
const unique=(a:string[],label:string)=>assert.equal(new Set(a).size,a.length,`Duplicate ${label}`);
for(const [label,actual,min] of [['lessons',LESSONS.length,12],['questions',QUESTIONS.length,300],['terms',GLOSSARY.length,150],['tips',TIPS.length,100],['trees',ALL_EXAMPLE_TREES.length,100],['achievements',BADGES.length,25],['FAQ entries',FAQ.length,15]] as const){assert.ok(actual>=min,`Need ${min} ${label}`);}
unique(LESSONS.map(l=>l.id),'lesson ids');unique(QUESTIONS.map(q=>q.id),'question ids');unique(QUESTIONS.map(q=>q.prompt.toLowerCase()),'question prompts');unique(GLOSSARY.map(t=>t.term.toLowerCase()),'glossary terms');unique(TIPS,'tips');unique(ALL_EXAMPLE_TREES.map(t=>t.id),'tree ids');unique(ALL_EXAMPLE_TREES.map(t=>t.sentence.toLowerCase()),'tree sentences');
assert.equal(new Set(LESSONS.map(l=>l.unit)).size,4);
for(const lesson of LESSONS){assert.ok(lesson.sections.length>=6&&lesson.sections.length<=10,lesson.title);assert.ok(lesson.practice.length>=3&&lesson.practice.length<=5,lesson.title);for(const id of lesson.treeIds)assert.ok(ALL_EXAMPLE_TREES.some(t=>t.id===id),id);}
for(const t of ALL_EXAMPLE_TREES){const root=parseBracket(t.bracket);assert.equal(root.label,'S',t.id);assert.deepEqual(validateTree(root),[],t.id);assert.equal(tokenize(sentenceOf(root)).join(' ').toLowerCase(),tokenize(t.sentence).join(' ').toLowerCase(),t.id);assert.equal(toBracket(root),t.bracket,t.id);}
for(const q of QUESTIONS){assert.ok(q.prompt.trim()&&q.explain.trim()&&q.topic.trim(),q.id);assert.ok(q.difficulty>=1&&q.difficulty<=3,q.id);
 if(q.type==='match'){const pairs=q.pairs!;assert.ok(pairs.length>1,q.id);unique(pairs.map(x=>x[0]),q.id);unique(pairs.map(x=>x[1]),q.id);assert.equal(q.answer,JSON.stringify(pairs.map(x=>x[1])),q.id);}
 else if(q.type==='order'){assert.ok(q.options!.length>1,q.id);unique(q.options!,q.id);assert.equal(q.answer,JSON.stringify(q.options),q.id);}
 else if(q.type==='fill-label'){assert.match(String(q.answer),/^(NP|VP|PP|AdjP|AdvP|CP)$/);}
 else{assert.ok(q.options&&typeof q.answer==='number'&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,q.id);unique(q.options,q.id);if(q.type==='choose-tree'){const options=q.options.map(parseBracket), yields=options.map(t=>tokenize(sentenceOf(t)).join(' ').toLowerCase());assert.ok(yields.every(y=>y===yields[0])&&options.every(t=>t.label==='S'&&!validateTree(t).length),q.id);const structure=(t:typeof options[number]):string=>t.children?'('+t.children.map(structure).join('')+')':'w';assert.ok(new Set(options.map(structure)).size>=2,q.id);}}
}
for(const t of GLOSSARY)assert.ok(t.term&&t.definition&&t.example&&t.related.length>=2,t.term);
console.log(`${LESSONS.length} lessons, ${QUESTIONS.length} questions, ${GLOSSARY.length} glossary terms, ${TIPS.length} tips, ${ALL_EXAMPLE_TREES.length} example trees, ${BADGES.length} achievements, ${FAQ.length} FAQ entries validated. Seven question types: ${[...new Set(QUESTIONS.map(q=>q.type))].join(', ')}.`);
