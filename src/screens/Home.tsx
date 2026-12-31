import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookOpen, ChartNoAxesColumn, Flame, GitBranch, GraduationCap, Lightbulb, List, Network, NotebookPen, Pencil, PanelsTopLeft, ScanText, Search, Target, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, Button, Dialog, MenuButton, Ring } from '../components/ui';
import { appVersion } from '../content/about';
import { windowsDesktop } from '../lib/desktop';
import { LESSONS } from '../content/lessons';
import { updateNoticeFor, updateNoticeKey } from '../lib/update-notice';
import { tipFor } from '../content/help';
import { currentStreak, daysAgo, levelFor, localDay, score } from '../lib/study';
import { fitGreetingSize } from '../lib/greeting';
import { useToday } from '../lib/today';
import { defaultQuick, useData, type QuickId } from '../store/data';
export function MiniBars({values,label}:{values:number[];label:string}){
 const max=Math.max(...values,60);return <div className="mini-bars" role="img" aria-label={`${label}: ${values.map(v=>Math.round(v/60)).join(', ')} minutes`}>
 {values.map((v,i)=><div key={i}><i style={{height:`${Math.max(3,v/max*62)}px`,opacity:v?1:.23}}/><small>{values.length===7?new Date(Date.now()-(6-i)*86400000).toLocaleDateString('en',{weekday:'narrow'}):i+1}</small></div>)}</div>;
}
function UpdateNotice(){const returning=useData(s=>!s.firstRun);const [show,setShow]=useState(false);
 useEffect(()=>{let seen:string|null=null;try{seen=localStorage.getItem(updateNoticeKey);}catch{return;}
  const state=updateNoticeFor(seen,appVersion,returning);
  if(state==='mark'){try{localStorage.setItem(updateNoticeKey,appVersion);}catch{/* The notice simply appears on a later launch. */}}
  if(state==='show')setShow(true);
 },[returning]);
 const dismiss=()=>{try{localStorage.setItem(updateNoticeKey,appVersion);}catch{/* A repeated note is harmless. */}setShow(false);};
 if(!show)return null;
 return <section className="card update-notice"><h2>Updated to Syntax {appVersion}</h2><p className="caption">Your lessons, progress, notes and settings carried over. The side menu fits the screen again, with Settings at the foot instead of below the edge. The bottom bar has one soft highlight that encloses the tab it sits on and follows your thumb. Dragging the menu no longer leaves ghosted text or stray lines, and the bar stays put.</p><div className="split"><Link to="/profile/news" onClick={dismiss}>See what's new</Link><Button kind="ghost" onClick={dismiss}>Dismiss</Button></div></section>;
}
// Everything the quick actions row can hold. The first six are the default.
const destinations: readonly [QuickId, LucideIcon, string, string][] = [
 ['visualizer', Network, 'Visualizer', '/tools/visualizer'],
 ['blank-tree', GitBranch, 'Blank Tree', '/tools/builder/blank'],
 ['quiz', Target, 'Quiz', '/practice/quiz/quick'],
 ['test', GraduationCap, 'Test', '/practice/test'],
 ['flashcards', PanelsTopLeft, 'Flashcards', '/practice/flashcards'],
 ['glossary', List, 'Glossary', '/library/glossary'],
 ['learn', BookOpen, 'Learn', '/learn'],
 ['practice', Target, 'Practice', '/practice'],
 ['progress', ChartNoAxesColumn, 'Progress', '/progress'],
 ['notes', NotebookPen, 'Notes', '/library/notes'],
 ['search', Search, 'Search', '/library/search'],
 ['builder', Network, 'Tree Builder', '/tools/builder'],
 ['analysis', ScanText, 'Analysis', '/tools/analysis'],
];
const destination = new Map(destinations.map(item => [item[0], item]));

// Six equal tiles he can arrange himself: add, remove and reorder, kept in the
// saved data so the order survives updates and backups.
function QuickActions(){
 const data = useData(s => s.data), change = useData(s => s.change);
 const [draft, setDraft] = useState<QuickId[] | null>(null);
 const chosen = data.quick ?? defaultQuick;
 const move = (at: number, by: number) => setDraft(list => { if (!list) return list; const next = [...list]; const to = at + by; if (to < 0 || to >= next.length) return list; [next[at], next[to]] = [next[to], next[at]]; return next; });
 return <>
  <div className="row-between home-quick-head"><h2>Quick actions</h2><button type="button" className="icon-btn" aria-label="Edit quick actions" onClick={() => setDraft([...chosen])}><Pencil size={17}/></button></div>
  <div className="home-quick">{chosen.map(id => { const item = destination.get(id); if (!item) return null; const [, Icon, label, to] = item; return <Link className="quick-tile" key={id} to={to}><span className="quick-icon"><Icon size={19}/></span><span>{label}</span></Link>; })}</div>
  {draft && <Dialog title="Quick actions" close={() => setDraft(null)}>
   <p className="caption">Up to six tiles. They show on Home in this order.</p>
   {draft.length ? draft.map((id, at) => { const item = destination.get(id); if (!item) return null; const [, Icon, label] = item; return <div className="list-item quick-row" key={id}><span className="item-icon"><Icon size={16}/></span><span className="grow"><strong>{label}</strong></span><button type="button" className="icon-btn" aria-label={`Move ${label} up`} disabled={at === 0} onClick={() => move(at, -1)}>↑</button><button type="button" className="icon-btn" aria-label={`Move ${label} down`} disabled={at === draft.length - 1} onClick={() => move(at, 1)}>↓</button><button type="button" className="icon-btn" aria-label={`Remove ${label}`} onClick={() => setDraft(list => list?.filter(entry => entry !== id) ?? null)}>✕</button></div>; }) : <p className="caption">No tiles. Add one below.</p>}
   <h3>Add</h3>
   {destinations.filter(([id]) => !draft.includes(id)).map(([id, Icon, label]) => <button type="button" className="list-item" key={id} disabled={draft.length >= 6} onClick={() => setDraft(list => list && list.length < 6 ? [...list, id] : list)}><span className="item-icon"><Icon size={16}/></span><span className="grow"><strong>{label}</strong></span><span className="caption">Add</span></button>)}
   <div className="split"><Button kind="secondary" onClick={() => setDraft(null)}>Cancel</Button><Button onClick={() => { change(d => ({ ...d, quick: draft.length ? draft : undefined })); setDraft(null); }}>Save</Button></div>
  </Dialog>}
 </>;
}

// The name is measured against the room it actually has, so it shrinks to stay
// on one line on a narrow phone with a large system text size. Only a name that
// cannot fit at the smallest size is allowed to wrap.
function GreetingName({name,scale}:{name:string;scale:string}){
 const ref=useRef<HTMLHeadingElement>(null);
 useLayoutEffect(()=>{
  const el=ref.current;
  if(!el)return;
  const fit=()=>{
   const room=el.parentElement?.clientWidth||el.clientWidth;
   if(!room)return;
   const factor=Number(getComputedStyle(document.documentElement).getPropertyValue('--font-scale'))||1;
   el.style.whiteSpace='nowrap';
   const fits=(size:number)=>{el.style.fontSize=`${size*factor}px`;return el.scrollWidth<=room+1;};
   const size=fitGreetingSize(fits);
   el.style.whiteSpace=fits(size)?'nowrap':'normal';
   el.style.fontSize=`${size*factor}px`;
  };
  fit();
  const parent=el.parentElement;
  if(!parent||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(fit);
  observer.observe(parent);
  return()=>observer.disconnect();
 },[name,scale]);
 return <h1 ref={ref}>{name}</h1>;
}
export function HomeScreen(){const d=useData(s=>s.data);const now=useToday();const today=localDay(now);const g=d.progress;const min=Math.floor((g.seconds[today]??0)/60);const progress=score(min,d.profile.goal);const hour=now.getHours();const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'; const lesson=LESSONS.find(l=>l.id===g.lastLesson)??LESSONS.find(l=>!g.completed.includes(l.id))??LESSONS[0];const section=(g.positions[lesson.id]??0)+1;
 return <div className="page page-home"><header className="row-between home-hello"><div className="row home-hello-start"><MenuButton/><div className="home-hello-name"><span className="caption">{greeting}</span><GreetingName name={d.profile.name} scale={d.settings.size}/></div></div><span className="chip accent"><Flame size={14}/>{currentStreak(g.days,now)} day streak</span></header>
 {!windowsDesktop&&<UpdateNotice/>}
 <section className="card home-goal row"><Ring value={progress}/><div><h2>Daily goal</h2><p className="caption">{min} of {d.profile.goal} minutes done. {progress>=100?'Goal met!':'Keep going!'}</p></div></section>
 <section className="card home-continue"><h2>Unit {lesson.unit} · {lesson.title}</h2><Bar value={g.completed.includes(lesson.id)?100:g.positions[lesson.id]?score(section,lesson.sections.length):0}/><div className="row-between"><span className="caption">Section {section} of {lesson.sections.length}</span><Link to={`/learn/${lesson.id}`}>{g.positions[lesson.id]?'Resume':'Start'}</Link></div></section>
 <div className="grid-2 home-duo"><Link to="/practice/quiz/daily" className="card"><Target size={19}/><div><strong>Daily challenge</strong><p className="caption">{g.daily.includes(today)?'Completed today':'5 questions'}</p></div></Link><div className="card"><Lightbulb size={19}/><div><strong>Today's tip</strong><p className="caption">{tipFor()}</p></div></div></div>
 <QuickActions/>
 <section className="screen-section home-secondary"><div className="row-between"><h2>Recent activity</h2><Link to="/library/search" className="icon-btn" aria-label="Search Syntax"><Search size={21}/></Link></div><div className="card row"><BookOpen className="accent" size={20}/><div><strong>Level {levelFor(g.xp)} · {g.xp.toLocaleString()} XP</strong><p className="caption">{g.completed.length} lesson{g.completed.length===1?'':'s'} completed · {d.answers.length} answers</p></div></div><div className="card"><h3>This week</h3><MiniBars values={Array.from({length:7},(_,i)=>g.seconds[daysAgo(6-i)]??0)} label="Study time this week"/></div></section>
 </div>;
}
