// A test the student sits end to end: pick topics, answer under a timer, then
// see the score, a per-topic breakdown and every missed question explained.
// Separate from Exam mode, which is a quick 25-question run with no timer.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, Button, Go, Header, Ring, Seg } from '../components/ui';
import { QUESTIONS, topics } from '../content/questions';
import type { Question } from '../content/types';
import { gradeFor, pickQuestions, summarise, type QuizSpec } from '../lib/quiz';
import { activity, makeId, record, useData } from '../store/data';
import { score } from '../lib/study';
import { useStudySession } from '../lib/use-study-session';

const counts = [20, 30, 40] as const;
const minutesFor = (count: number) => Math.max(10, Math.round(count * 0.75));

type Response = { picked: string; correct: boolean };

function isCorrect(q: Question, value: string): boolean {
 if (q.type === 'fill-label') return value.trim().toLowerCase() === String(q.answer).toLowerCase();
 if (q.type === 'order') return JSON.stringify(value.split('\n')) === JSON.stringify(q.answer);
 if (q.type === 'match') return JSON.stringify(value.split('\n')) === JSON.stringify(q.answer);
 return value === String(q.options?.[q.answer as number] ?? q.answer);
}

export function TestSetup() {
 const data = useData(s => s.data);
 const [picked, setPicked] = useState<string[]>(topics);
 const [count, setCount] = useState<number>(20);
 const toggle = (topic: string) => setPicked(current => current.includes(topic) ? (current.length > 1 ? current.filter(t => t !== topic) : current) : [...current, topic]);
 const spec: QuizSpec = { topics: picked, levels: [], count };
 const available = pickQuestions(QUESTIONS, spec, [], Math.random, 0).length;
 const query = new URLSearchParams({ topics: picked.join(','), count: String(Math.min(count, available)) }).toString();
 const history = (data.progress.tests ?? []).slice(-3).reverse();
 return <div className="page"><Header title="Test"/><p className="caption">Pick your topics. You answer every question before you see your score.</p>
  <h2>Topics</h2><div className="pill-row">{topics.map(t => <button key={t} type="button" className={`chip ${picked.includes(t) ? 'active' : ''}`} aria-pressed={picked.includes(t)} onClick={() => toggle(t)}>{t}</button>)}</div>
  <h2>How many questions</h2><Seg label="How many questions" value={count} values={counts} set={setCount} labels={['20', '30', '40']}/>
  <div className="card"><div className="row-between"><span>Time allowed</span><strong>{minutesFor(count)} minutes</strong></div><p className="caption mt-1">No hints and no answers until you finish. Unanswered questions count as wrong.</p></div>
  <p className="caption" role="status">{available < count ? `${available} question${available === 1 ? '' : 's'} match these topics, so the test will have ${available}.` : `${available} questions ready for this test.`}</p>
  <Go to={`/practice/quiz/test?${query}`} className="btn-block">Start test</Go>
  {history.length > 0 && <><h2>Recent tests</h2>{history.map(t => <div className="card row-between" key={t.id}><span>{t.score} of {t.total} correct</span><span className="caption">{score(t.score, t.total)}% · {Math.round(t.seconds / 60)} min</span></div>)}</>}
 </div>;
}

export function TestRun({ spec }: { spec: QuizSpec }) {
 const change = useData(s => s.change);
 const navigate = useNavigate();
 const questions = useMemo(() => pickQuestions(QUESTIONS, spec, useData.getState().data.answers), [spec.topics.join(','), spec.count]);
 const [index, setIndex] = useState(0);
 const [responses, setResponses] = useState<Record<number, Response>>({});
 const [flags, setFlags] = useState<number[]>([]);
 const [draft, setDraft] = useState('');
 const [seconds, setSeconds] = useState(0);
 const [done, setDone] = useState(false);
 // The whole test counts as study, including a run he leaves before the timer ends.
 useStudySession(!done);
 const [inspect, showInspect] = useState(false);
 const limit = minutesFor(spec.count) * 60;
 const started = useRef(Date.now());
 const finished = useRef(false);
 const live = useRef(responses);
 live.current = responses;
 const q = questions[index];
 const order = useMemo(() => (q?.options ?? []).map((_, i) => i), [q]);
 const pairOptions = useMemo(() => (q?.pairs ?? []).map(([, second]) => second), [q]);

 const finish = () => {
  if (finished.current) return;
  finished.current = true;
  const elapsed = Math.round((Date.now() - started.current) / 1000);
  const marked = questions.map((question, at) => ({ question, correct: live.current[at]?.correct ?? false }));
  const summary = summarise(marked);
  change(d => {
   let v = activity(d, 0, 0);
   for (const m of marked) v = record(v, m.question.id, m.question.topic, m.correct, m.question.difficulty);
   const tests = [...(d.progress.tests ?? []), { id: makeId(), when: Date.now(), score: summary.right, total: summary.total, seconds: elapsed, topics: summary.topics.map(t => t.topic) }].slice(-20);
   return { ...v, progress: { ...v.progress, tests } };
  });
  setSeconds(elapsed);
  setDone(true);
 };
 const finishRef = useRef(finish);
 finishRef.current = finish;

 useEffect(() => {
  if (done) return;
  const timer = setInterval(() => {
   const gone = Math.floor((Date.now() - started.current) / 1000);
   setSeconds(gone);
   if (gone >= limit) finishRef.current();
  }, 500);
  return () => clearInterval(timer);
 }, [done, limit]);

 const answer = (picked: string, correct: boolean) => setResponses(current => ({ ...current, [index]: { picked, correct } }));
 const clearDraft = () => setDraft('');
 const goTo = (to: number) => { if (to < 0 || to >= questions.length) return; setIndex(to); setDraft(responses[to]?.picked.split('\n')[0] ?? ''); document.getElementById('main')?.scrollTo(0, 0); };
 const toggleFlag = () => setFlags(current => current.includes(index) ? current.filter(f => f !== index) : [...current, index]);
 const answered = Object.keys(responses).length;

 if (done) {
  const marked = questions.map((question, at) => ({ question, correct: responses[at]?.correct ?? false, picked: responses[at]?.picked ?? 'Not answered' }));
  const summary = summarise(marked);
  const missed = marked.filter(m => !m.correct);
  return <div className="page"><Header title="Test results"/><div className="result-top center"><p className="caption">Your score</p><h2>{gradeFor(summary.percent)}</h2><div className="result-ring"><Ring size={124} value={summary.percent} label={`Score: ${summary.right} of ${summary.total}`}/><strong>{summary.right}/{summary.total}</strong></div></div>
   <div className="result-stats"><div className="card"><strong>{summary.percent}%</strong>Score</div><div className="card"><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</strong>Time</div><div className="card"><strong>{answered}</strong>Answered</div></div>
   <h2>By topic</h2><div className="screen-section">{summary.topics.map(t => <div className="card" key={t.topic}><div className="row-between"><strong>{t.topic}</strong><span className="caption">{t.right} of {t.total}</span></div><Bar value={t.percent} label={`${t.topic}: ${t.percent}%`}/></div>)}</div>
   <Button kind="secondary" onClick={() => showInspect(!inspect)}>{inspect ? 'Hide questions' : `Review ${missed.length ? `${missed.length} missed` : 'answers'}`}</Button>
   {inspect && missed.map(m => <div key={m.question.id} className="card feedback wrong"><strong>{m.question.prompt}</strong><p className="caption">Your answer: {m.picked}</p><p>Correct answer: {String(m.question.type === 'fill-label' ? m.question.answer : (m.question.options?.[m.question.answer as number] ?? m.question.answer))}</p><p>{m.question.explain}</p></div>)}
   <Go to={`/practice/quiz/test?${new URLSearchParams({ topics: spec.topics.join(','), count: String(spec.count) })}`} kind="secondary">Take it again</Go>
   <Button kind="ghost" onClick={() => navigate('/practice')}>Back to Practice</Button></div>;
 }

 if (!q) return <div className="page"><Header title="Test"/><p>This test has no questions. Pick a topic and try again.</p><Go to="/practice/test">Set up a test</Go></div>;
 const remaining = Math.max(0, limit - seconds);
 const response = responses[index];
 const flag = (at: number) => flags.includes(at);

 return <div className="page question-page"><Header title={`Question ${index + 1} of ${questions.length}`} right={<span className={`chip ${remaining < 60 ? 'accent' : ''}`}>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</span>}/>
  <Bar value={Math.round(answered / questions.length * 100)} label="Answered"/>
  <div className="test-palette" role="group" aria-label="Questions in this test">{questions.map((_, at) => <button key={at} type="button" aria-label={`Question ${at + 1}${responses[at] ? ', answered' : ''}${flag(at) ? ', flagged' : ''}`} aria-current={at === index} className={`test-dot ${at === index ? 'current' : ''} ${responses[at] ? 'answered' : ''} ${flag(at) ? 'flagged' : ''}`} onClick={() => goTo(at)}>{at + 1}</button>)}</div>
  <p className="caption">{q.topic} · {answered} of {questions.length} answered</p>
  <div className="question-text card"><h2>{q.prompt.split('\n')[0]}</h2>{q.prompt.includes('\n') && <pre className="question-bracket">{q.prompt.split('\n').slice(1).join('\n')}</pre>}</div>
  {q.type === 'fill-label' ? <label className="label-block">Phrase label<input className="input" value={draft} maxLength={18} onChange={e => { setDraft(e.target.value); answer(e.target.value, isCorrect(q, e.target.value)); }} placeholder="Enter a label"/></label>
   : q.type === 'match' ? <div className="screen-section match-questions">{q.pairs!.map(([term], i) => <details key={term} className="card match-item"><summary><strong>{term}</strong><span className="caption">{response?.picked.split('\n')[i] || 'Choose a definition'}</span></summary><div role="group" aria-label={`Definitions for ${term}`} className="screen-section mt-2">{pairOptions.map(o => <button type="button" key={o} className={`option ${response?.picked.split('\n')[i] === o ? 'selected' : ''}`} onClick={() => { const current = (response?.picked ?? '').split('\n'); current[i] = o; const value = current.join('\n'); answer(value, isCorrect(q, value)); }}>{o}</button>)}</div></details>)}</div>
   : q.type === 'order' ? <><div className="card" aria-live="polite">{response?.picked ? response.picked.split('\n').join(' ') : 'Tap the items in order.'}</div><div className="pill-row">{order.map(i => <button type="button" className="chip" key={i} onClick={() => { const words = response?.picked ? response.picked.split('\n') : []; if (words.includes(q.options![i])) return; const value = [...words, q.options![i]].join('\n'); answer(value, isCorrect(q, value)); }}>{q.options![i]}</button>)}</div><Button kind="ghost" type="button" onClick={() => { const words = (response?.picked ?? '').split('\n'); words.pop(); const value = words.join('\n'); answer(value, isCorrect(q, value)); }}>Undo last</Button></>
   : order.map((j, i) => <button key={j} type="button" aria-pressed={response?.picked === q.options![j]} className={`option ${response?.picked === q.options![j] ? 'selected' : ''}`} onClick={() => answer(String(q.options![j]), j === q.answer)}><span className="option-letter">{'ABCD'[i] ?? i + 1}</span>{q.type === 'choose-tree' ? <code className="question-bracket">{q.options![j]}</code> : q.options![j]}</button>)}
  <div className="row-between"><Button kind="ghost" type="button" onClick={() => goTo(index - 1)} disabled={index === 0}>Previous</Button><Button kind="ghost" type="button" onClick={toggleFlag}>{flag(index) ? 'Remove flag' : 'Flag for later'}</Button></div>
  {index + 1 === questions.length ? <Button onClick={finish}>Finish test</Button> : <Button onClick={() => { clearDraft(); goTo(index + 1); }}>Next question</Button>}
  <p className="caption">You can change an answer any time before you finish.</p>
 </div>;
}
