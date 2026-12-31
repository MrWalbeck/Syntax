import { useEffect, useState } from 'react';
import { BookOpen, Flame, GitBranch, Lightbulb, List, Network, Search, Target, PanelsTopLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, Button, MenuButton, Ring } from '../components/ui';
import { appVersion } from '../content/about';
import { windowsDesktop } from '../lib/desktop';
import { LESSONS } from '../content/lessons';
import { updateNoticeFor, updateNoticeKey } from '../lib/update-notice';
import { tipFor } from '../content/help';
import { currentStreak, daysAgo, levelFor, localDay, score } from '../lib/study';
import { greetingNameSize } from '../lib/greeting';
import { useData } from '../store/data';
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
 return <section className="card update-notice"><h2>Updated to Syntax {appVersion}</h2><p className="caption">Your lessons, progress, notes and settings carried over. This update is about access: the closed side menu no longer takes keyboard focus, screen readers hear every tab, locked lessons meet the contrast line, and pinch zoom works.</p><div className="split"><Link to="/profile/news" onClick={dismiss}>See what's new</Link><Button kind="ghost" onClick={dismiss}>Dismiss</Button></div></section>;
}
function GreetingName({name}:{name:string}){
 return <h1 style={{fontSize:`calc(${greetingNameSize(name)}px * var(--font-scale))`}}>{name}</h1>;
}
export function HomeScreen(){const d=useData(s=>s.data);const g=d.progress;const min=Math.floor((g.seconds[localDay()]??0)/60);const progress=score(min,d.profile.goal);const now=new Date().getHours();const greeting=now<12?'Good morning':now<18?'Good afternoon':'Good evening'; const lesson=LESSONS.find(l=>l.id===g.lastLesson)??LESSONS.find(l=>!g.completed.includes(l.id))??LESSONS[0];const section=(g.positions[lesson.id]??0)+1;
 const q=[['/tools/visualizer',Network,'Visualizer'],['/practice/flashcards',PanelsTopLeft,'Flashcards'],['/library/glossary',List,'Glossary'],['/practice/quiz/quick',Target,'Quiz']] as const;
 return <div className="page page-home"><header className="row-between home-hello"><div className="row home-hello-start"><MenuButton/><div className="home-hello-name"><span className="caption">{greeting}</span><GreetingName name={d.profile.name}/></div></div><span className="chip accent"><Flame size={14}/>{currentStreak(g.days)} day streak</span></header>
 {!windowsDesktop&&<UpdateNotice/>}
 <section className="card home-goal row"><Ring value={progress}/><div><h2>Daily goal</h2><p className="caption">{min} of {d.profile.goal} minutes done. {progress>=100?'Goal met!':'Keep going!'}</p></div></section>
 <section className="card home-continue"><h2>Unit {lesson.unit} · {lesson.title}</h2><Bar value={g.completed.includes(lesson.id)?100:g.positions[lesson.id]?score(section,lesson.sections.length):0}/><div className="row-between"><span className="caption">Section {section} of {lesson.sections.length}</span><Link to={`/learn/${lesson.id}`}>{g.positions[lesson.id]?'Resume':'Start'}</Link></div></section>
 <div className="grid-2 home-duo"><Link to="/practice/quiz/daily" className="card"><Target size={19}/><div><strong>Daily challenge</strong><p className="caption">{g.daily.includes(localDay())?'Completed today':'5 questions'}</p></div></Link><div className="card"><Lightbulb size={19}/><div><strong>Today's tip</strong><p className="caption">{tipFor()}</p></div></div></div>
 <h2>Quick actions</h2><div className="grid-4 home-quick">{q.map(([to,Icon,label])=><Link className="card" key={to} to={to}><Icon size={21}/>{label}</Link>)}<Link className="card home-blank-tree" to="/tools/builder/blank"><GitBranch size={21}/>Blank Tree</Link></div>
 <section className="screen-section home-secondary"><div className="row-between"><h2>Recent activity</h2><Link to="/library/search" className="icon-btn" aria-label="Search Syntax"><Search size={21}/></Link></div><div className="card row"><BookOpen className="accent" size={20}/><div><strong>Level {levelFor(g.xp)} · {g.xp.toLocaleString()} XP</strong><p className="caption">{g.completed.length} lesson{g.completed.length===1?'':'s'} completed · {d.answers.length} answers</p></div></div><div className="card"><h3>This week</h3><MiniBars values={Array.from({length:7},(_,i)=>g.seconds[daysAgo(6-i)]??0)} label="Study time this week"/></div></section>
 </div>;
}
