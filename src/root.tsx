import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BookOpen, ChartNoAxesColumn, Check, Home, PanelLeft, UserRound, Search, Settings, Target, TriangleAlert, Flame } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Bar, Button, Go, Ring, Seg } from './components/ui';
import { flush, initialize, useData, type Theme } from './store/data';
import { developer, supportUrl } from './content/about';
import { syncAppearance, syncWidgets } from './lib/widget-sync';
import { dismissFullscreenVideo } from './lib/video-back';
import { LESSONS } from './content/lessons';
import { useDesktopLayout, windowsDesktop } from './lib/desktop';
import { onOpenMenu } from './lib/menu';
import { HomeScreen } from './screens/Home';
const Learn = lazy(()=>import('./screens/Learn'));
const Practice = lazy(()=>import('./screens/Practice'));
const Tools = lazy(()=>import('./screens/Tools'));
const Library = lazy(()=>import('./screens/Library'));
const Profile = lazy(()=>import('./screens/Profile'));
const sidebarKey='syntax.windows.sidebar';
const tabs = [['/',Home,'Home'],['/learn',BookOpen,'Learn'],['/practice',Target,'Practice'],['/progress',ChartNoAxesColumn,'Progress'],['/profile',UserRound,'Profile']] as const;
const entryCopy = [['Understand every sentence','Short lessons, interactive trees and practice quizzes. Works fully offline.'],['Learn step by step','Four units, from parts of speech to complex clauses.'],['Practice and track progress','Quizzes, flashcards, streaks and achievements keep you going.']] as const;
const startTime=performance.now();
let dataModules:Promise<unknown>|undefined;
const warmLearning=()=>dataModules??=import('./content/questions');
class Boundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<ErrorPage/>:this.props.children;}
}
function ErrorPage(){return <div className="entry intro error-screen"><span className="error-mark"><TriangleAlert size={39} className="accent"/></span><h2>Something went wrong</h2><p className="muted">Restart the app, and if this keeps happening, let us know.</p><Button onClick={()=>{window.location.hash='/';window.location.reload();}}>Restart</Button><a className="linkline" href={supportUrl}>Contact support</a></div>;}
function Launch({full}:{full:boolean}){const reduce=useData(s=>s.data.settings.motion);const [t,setT]=useState(0);useEffect(()=>{const timer=setInterval(()=>setT(performance.now()-startTime),70);return()=>clearInterval(timer);},[]);const msgs=['Preparing lessons...','Loading practice sets...','Almost ready...'];return <div className={`entry intro ${full?'intro-full':'intro-short'}`} role="status" aria-label="Syntax loading">{full?<><div className="intro-trace"><img src={reduce?'./logo-mark.svg':'./syntax-logo-draw.svg'} alt=""/></div><h1>Syntax</h1><p className="muted">Learn. Analyze. Excel.</p></>:<img src="./logo-mark.svg" alt="Syntax"/>}<Bar value={Math.min(97,Math.round(t/(full?25:10)))} label="Loading"/>{full&&<><p className="caption" aria-live="polite">{msgs[Math.min(2,Math.floor(t/800))]}</p><p className="caption credit">Developed by {developer}</p></>}</div>;}
function Onboard(){const [step,setStep]=useState(0), [name,setName]=useState(''), [level,setLevel]=useState('Beginner'),[goal,setGoal]=useState(10),[theme,setTheme]=useState<Theme>('dark');const update=useData(s=>s.change), move=useNavigate();
 if(step<3){const [title,desc]=entryCopy[step];return <main className={`entry welcome welcome-step-${step+1}`}><div className="row-between"><span/><Button className="skip-intro" kind="ghost" onClick={()=>setStep(3)}>Skip</Button></div><motion.div key={step} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>{step===0?<div className="welcome-mark"><img src="./logo-mark.svg" alt=""/></div>:step===1?<div className="card visual visual-course" aria-label="Preview of the learning path">{['Parts of speech','Noun phrases','Verb phrases'].map((name,i)=><div key={name} className="row"><span className={`course-num ${i===0?'is-done':''}`}>{i===0?<Check size={15}/>:i+1}</span>{name}</div>)}</div>:<div className="card visual visual-streak" aria-label="Example of a study streak"><div className="row"><Ring size={69} value={65}/><div><strong><Flame size={15}/> 5 day streak</strong><p className="caption">Level 4 · 1,240 XP</p></div></div><Bar value={65}/></div>}<h1>{title}</h1><p className="muted">{desc}</p></motion.div><div><p className="sr-only" aria-live="polite">Step {step+1} of 3</p><div className="dots" aria-hidden="true">{entryCopy.map((x,i)=><i className={i===step?'current':''} key={x[0]}/>)}</div><Button className="btn-block" onClick={()=>setStep(step+1)}>{step===2?'Get started':'Next'}</Button></div></main>;}
 return <main><form className="entry setup" onSubmit={e=>{e.preventDefault();if(!name.trim())return;update(d=>({...d,profile:{...d.profile,name:name.trim(),level,goal,setup:true},settings:{...d.settings,theme}}));move('/',{replace:true});}}><h1>Let's set you up</h1><p className="muted">You can change all of this later in Settings.</p><label className="label-block mt-4">What should we call you?<input className="input" required maxLength={48} placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/></label><strong>Your level</strong><Seg label="Level" value={level} values={['Beginner','Intermediate','Advanced']} set={setLevel}/><strong>Daily goal</strong><Seg label="Daily goal" value={goal} values={[5,10,20]} labels={['5 min','10 min','20 min']} set={setGoal}/><strong>Theme</strong><Seg label="Theme" value={theme} values={['system','light','dark']} labels={['System','Light','Dark']} set={v=>{setTheme(v);document.documentElement.dataset.theme=v==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):v;}}/><Button className="btn-block mt-4 setup-continue" type="submit">Continue</Button></form></main>;
}
function Shell(){const location=useLocation(), navigate=useNavigate(), content=useRef<HTMLElement>(null), drawer=useRef<HTMLElement>(null), shell=useRef<HTMLDivElement>(null), menuReturn=useRef<HTMLElement|null>(null), lastBack=useRef(0), firstRoute=useRef(true);
 const layout=useDesktopLayout();
 const [exit,setExit]=useState(false), problem=useData(s=>s.problem), [notice,setNotice]=useState(true);
 useEffect(()=>{content.current?.scrollTo({top:0,behavior:'instant'});},[location.pathname,location.search]);
 useEffect(()=>{if(firstRoute.current){firstRoute.current=false;return;}
 // Move focus to the new screen, unless the screen already focused something inside it.
 const frame=window.requestAnimationFrame(()=>{const active=document.activeElement;if(active&&active!==document.body&&content.current?.contains(active))return;content.current?.focus({preventScroll:true});});
 return()=>window.cancelAnimationFrame(frame);},[location.pathname]);
 useEffect(()=>{if(!Capacitor.isNativePlatform())return;const sub=App.addListener('backButton',()=>{if(dismissFullscreenVideo())return;if(document.querySelector('.drawer.open')){setMenuOpen(false);return;}const dialog=document.querySelector<HTMLDialogElement>('dialog[open]:not(.offline-video)');if(dialog){dialog.dispatchEvent(new Event('cancel',{cancelable:true}));return;}
  if(location.pathname!=='/'){if(window.history.state?.idx>0)navigate(-1);else navigate('/',{replace:true});return;}
  if(Date.now()-lastBack.current<1900){void flush().finally(()=>App.exitApp());return;}lastBack.current=Date.now();setExit(true);setTimeout(()=>setExit(false),1900);
 });return()=>{void sub.then(s=>s.remove());};},[location.pathname,navigate]);
 useEffect(()=>{if(!Capacitor.isNativePlatform())return;
 let active=true;
 const scheme=App.getInfo().then(({id})=>id==='com.rameez.syntax.qa'?'syntax-qa':id==='com.rameez.syntax'?'syntax':null).catch(()=>null);
 const open=(url:string)=>{void scheme.then(value=>{if(active&&value&&(url===`${value}://practice`||url===`${value}://practice/`))navigate('/practice');});};
 const sub=App.addListener('appUrlOpen',({url})=>open(url));void App.getLaunchUrl().then(value=>{if(value?.url)open(value.url);}).catch(()=>{});
 return()=>{active=false;void sub.then(s=>s.remove());};},[navigate]);
 useEffect(()=>{
  if(!windowsDesktop)return;
  function onKey(event: KeyboardEvent){
   if(event.defaultPrevented||event.isComposing||event.repeat||document.querySelector('dialog[open]'))return;
   if(!event.ctrlKey||event.altKey||event.shiftKey||event.metaKey)return;
   const lower=event.key.toLowerCase();
   const destination=lower==='k'?'/library/search':lower===','?'/profile/settings':/^[1-5]$/.test(lower)?tabs[Number(lower)-1][0]:null;
   if(!destination)return;
   event.preventDefault();
   if(lower==='k'){
    const search=document.getElementById('global-search');
    if(search){search.focus();return;}
    navigate(destination);return;
   }
   navigate(destination);requestAnimationFrame(()=>content.current?.focus({preventScroll:true}));
  }
  window.addEventListener('keydown',onKey);
  return()=>window.removeEventListener('keydown',onKey);
 },[navigate]);
 const [menuOpen,setMenuOpen]=useState(false);
 const [compact,setCompact]=useState(false);
 const tabbar=useRef<HTMLElement>(null);
 const [scrub,setScrub]=useState<number|null>(null);
 const activeTab=Math.max(0,tabs.findIndex(([path])=>path==='/'?location.pathname==='/':location.pathname===path||location.pathname.startsWith(`${path}/`)));
 const [collapsed,setCollapsed]=useState(()=>{try{return localStorage.getItem(sidebarKey)==='collapsed';}catch{return false;}});
 // Remember what had focus so closing the drawer puts it back there.
 const openDrawer=()=>{const active=document.activeElement;menuReturn.current=active instanceof HTMLElement?active:null;setMenuOpen(true);};
 const closeMenu=()=>{setMenuOpen(false);const back=menuReturn.current;menuReturn.current=null;if(back&&document.contains(back))window.setTimeout(()=>back.focus({preventScroll:true}),0);};
 useEffect(()=>onOpenMenu(openDrawer),[]);
 // The phone tab bar shrinks while the page is scrolled, so it gives the content back a few pixels.
 useEffect(()=>{
  const scroller=content.current;
  if(!scroller||windowsDesktop)return;
  const onScroll=()=>setCompact(Math.max(scroller.scrollTop,window.scrollY,document.documentElement.scrollTop)>24);
  onScroll();
  scroller.addEventListener('scroll',onScroll,{passive:true});
  // The lesson and quiz screens scroll the window in some builds, so listen there too.
  window.addEventListener('scroll',onScroll,{passive:true});
  return()=>{scroller.removeEventListener('scroll',onScroll);window.removeEventListener('scroll',onScroll);};
 },[windowsDesktop]);
 // A thumb slid across the tab bar carries the highlight with it, and the tab it
 // is released over opens: the bar behaves like one control, not five buttons.
 useEffect(()=>{
  const bar=tabbar.current;
  if(!bar||windowsDesktop)return;
  const indexAt=(x:number)=>{const rect=bar.getBoundingClientRect(),step=(rect.width-12)/tabs.length;return Math.max(0,Math.min(tabs.length-1,Math.floor((x-rect.left-6)/step)));};
  let tracking=false,index=-1;
  const onStart=(event:TouchEvent)=>{
   if(event.touches.length!==1)return;
   const touch=event.touches[0],rect=bar.getBoundingClientRect();
   if(touch.clientY<rect.top-8||touch.clientY>rect.bottom+8)return;
   tracking=true;index=indexAt(touch.clientX);setScrub(index);
  };
  const onMove=(event:TouchEvent)=>{
   if(!tracking)return;
   const touch=event.touches[0];if(!touch)return;
   const next=indexAt(touch.clientX);
   if(next!==index){
    index=next;setScrub(next);
    // A light tick per tab under the finger, the way a native tab bar feels.
    if(Capacitor.isNativePlatform()&&useData.getState().data.settings.haptics)void Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});
   }
  };
  const onEnd=(event:TouchEvent)=>{
   if(!tracking)return;
   tracking=false;
   const target=index;
   setScrub(null);
   // The tab is chosen here, so the delayed click on the link must not fire twice.
   if(event.cancelable)event.preventDefault();
   if(target>=0)navigate(tabs[target][0]);
  };
  bar.addEventListener('touchstart',onStart,{passive:true});
  bar.addEventListener('touchmove',onMove,{passive:true});
  bar.addEventListener('touchend',onEnd);
  bar.addEventListener('touchcancel',onEnd);
  return()=>{bar.removeEventListener('touchstart',onStart);bar.removeEventListener('touchmove',onMove);bar.removeEventListener('touchend',onEnd);bar.removeEventListener('touchcancel',onEnd);};
 },[navigate,location.pathname]);

 // The page itself follows the finger: a drag from the left edge pushes it right
 // as a rounded card, revealing the menu behind it, and it settles open or
 // closed from where it is let go. Same feel as the ChatGPT and Claude drawers.
 useEffect(()=>{
  if(windowsDesktop)return;
  const edge=24,slop=8;
  let phase:'idle'|'watch'|'drag'='idle',startX=0,startY=0,lastX=0,lastTime=0,speed=0,x=0;
  const width=()=>Math.min(window.innerWidth*.82,304);
  const blocked=(target:EventTarget|null)=>{
   if(!(target instanceof Element)||document.querySelector('dialog[open]'))return true;
   // Leave a horizontal scroller (glossary letters, blank tree) its own gesture.
   for(let node:Element|null=target;node&&node!==document.body;node=node.parentElement){
    const style=getComputedStyle(node);
    if((style.overflowX==='auto'||style.overflowX==='scroll')&&node.scrollWidth>node.clientWidth+2)return true;
   }
   return false;
  };
  // Paint straight to the element: a React state update per touch move would stutter.
  const paint=(next:number)=>{
   const frame=shell.current;if(!frame)return;
   x=next;
   frame.classList.add('dragging');
   frame.style.setProperty('--drawer-x',`${next}px`);
   frame.style.setProperty('--drawer-p',String(Math.max(0,Math.min(1,next/width()))));
  };
  const settle=(open:boolean)=>{
   const frame=shell.current;
   if(frame){
    frame.classList.remove('dragging');
    // Let the transition run from the released position to the settled one.
    window.requestAnimationFrame(()=>{frame.style.removeProperty('--drawer-x');frame.style.removeProperty('--drawer-p');});
   }
   if(open){
    if(!menuOpen&&Capacitor.isNativePlatform()&&useData.getState().data.settings.haptics)void Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});
    openDrawer();
   }else if(menuOpen)closeMenu();
  };
  const onStart=(event:TouchEvent)=>{
   if(event.touches.length!==1)return;
   const touch=event.touches[0];
   if(!menuOpen&&(touch.clientX>edge||blocked(event.target)))return;
   if(menuOpen&&blocked(event.target))return;
   startX=touch.clientX;startY=touch.clientY;lastX=touch.clientX;lastTime=performance.now();speed=0;phase='watch';
  };
  const onMove=(event:TouchEvent)=>{
   if(phase==='idle')return;
   const touch=event.touches[0];if(!touch){phase='idle';return;}
   const dx=touch.clientX-startX,dy=touch.clientY-startY;
   if(phase==='watch'){
    if(Math.abs(dx)<slop&&Math.abs(dy)<slop)return;
    // Only a sideways drag counts: up or down is a scroll, not the drawer.
    if(Math.abs(dy)>Math.abs(dx)||(menuOpen?dx>0:dx<0)){phase='idle';return;}
    phase='drag';
   }
   if(event.cancelable)event.preventDefault();
   const now=performance.now(),span=now-lastTime;
   if(span>0){speed=(touch.clientX-lastX)/span;lastX=touch.clientX;lastTime=now;}
   paint(Math.max(0,Math.min(width(),(menuOpen?width():0)+dx)));
  };
  const onEnd=()=>{
   if(phase!=='drag'){phase='idle';return;}
   phase='idle';
   const open=x>width()*.5||speed>.35;
   settle(open);
  };
  window.addEventListener('touchstart',onStart,{passive:true});
  window.addEventListener('touchmove',onMove,{passive:false});
  window.addEventListener('touchend',onEnd);
  window.addEventListener('touchcancel',onEnd);
  return()=>{window.removeEventListener('touchstart',onStart);window.removeEventListener('touchmove',onMove);window.removeEventListener('touchend',onEnd);window.removeEventListener('touchcancel',onEnd);};
 },[menuOpen]);
 useEffect(()=>{setMenuOpen(false);},[location.pathname]);
 useEffect(()=>{
  const panel=drawer.current;
  if(!panel)return;
  const focusables=[...panel.querySelectorAll<HTMLElement>('a[href],button')];
  const page=content.current?.parentElement;
  if(menuOpen){
   page?.setAttribute('inert','');
   panel.removeAttribute('inert');
   focusables.forEach(node=>node.removeAttribute('tabindex'));
   const timer=window.setTimeout(()=>panel.querySelector<HTMLElement>('.nav-toggle')?.focus({preventScroll:true}),30);
   return()=>window.clearTimeout(timer);
  }
  // A closed drawer must not take focus: it is aria-hidden and off-screen.
  page?.removeAttribute('inert');
  panel.setAttribute('inert','');
  focusables.forEach(node=>node.setAttribute('tabindex','-1'));
 }, [menuOpen]);
 useEffect(()=>{if(!menuOpen)return;const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')closeMenu();};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[menuOpen]);
 useEffect(()=>{if(!menuOpen)return;const before=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=before;};},[menuOpen]);
 const toggleSidebar=()=>setCollapsed(open=>{const next=!open;try{localStorage.setItem(sidebarKey,next?'collapsed':'open');}catch{ /* the layout simply reopens next launch */ }return next;});
 const navList=(kind:'sidebar'|'drawer')=><nav className="app-nav" aria-label="Main navigation">
  <div className="nav-brand"><img src="./logo-mark.svg" alt=""/><strong>Syntax</strong><button type="button" className="nav-toggle" aria-label={kind==='sidebar'?(collapsed?'Show sidebar':'Hide sidebar'):'Close menu'} aria-expanded={kind==='sidebar'?!collapsed:menuOpen} onClick={kind==='sidebar'?toggleSidebar:closeMenu}><PanelLeft size={18}/></button></div>
  <NavLink className="nav-search" to="/library/search"><Search size={16}/><span>Search</span></NavLink>
  <div className="nav-list">{tabs.map(([path,Icon,label],index)=><NavLink key={path} className={({isActive})=>`nav-item ${isActive?'active':''}`} end={path==='/'} to={path} aria-keyshortcuts={windowsDesktop?`Control+${index+1}`:undefined} onClick={()=>{closeMenu();if(Capacitor.isNativePlatform()&&useData.getState().data.settings.haptics)void Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});}}><Icon size={18}/><span>{label}</span>{windowsDesktop&&<kbd aria-hidden="true">Ctrl {index+1}</kbd>}</NavLink>)}</div>
  <div className="nav-list nav-extra"><NavLink to="/profile/settings" aria-keyshortcuts={windowsDesktop?"Control+,":undefined} className="nav-item"><Settings size={18}/><span>Settings</span>{windowsDesktop&&<kbd aria-hidden="true">Ctrl ,</kbd>}</NavLink></div>
 </nav>;
 return <div ref={shell} className={`app-shell${windowsDesktop?' syntax-desktop':''}${!windowsDesktop&&menuOpen?' drawer-open':''}`} data-desktop-layout={windowsDesktop?layout:undefined} data-sidebar={windowsDesktop?(collapsed?'collapsed':'open'):undefined}>
  <a className="desktop-skip" href="#main" onClick={event=>{event.preventDefault();content.current?.focus();}}>Skip to content</a>
  {windowsDesktop&&(collapsed?<aside className="sidebar-rail"><button type="button" className="nav-toggle" aria-label="Show sidebar" onClick={toggleSidebar}><PanelLeft size={18}/></button><img src="./logo-mark.svg" alt=""/></aside>:<aside className="sidebar">{navList('sidebar')}</aside>)}
  <aside ref={drawer} className={`drawer ${menuOpen?'open':''}`} aria-hidden={!menuOpen}>{navList('drawer')}</aside>
  {exit&&<div role="status" className="toast-local">Press back again to exit</div>}
  <div className="app-column" onClick={menuOpen?closeMenu:undefined}>
   <main ref={content} className="app-content" id="main" tabIndex={-1}>{notice&&problem&&<div role="alert" className="card alert mt-4">{problem}<Button kind="ghost" onClick={()=>setNotice(false)}>Dismiss</Button></div>}<Suspense fallback={<p className="caption mt-6" role="status">Loading…</p>}><Routes>
   <Route path="/" element={<HomeScreen/>}/><Route path="/learn/*" element={<Learn/>}/><Route path="/practice/*" element={<Practice/>}/><Route path="/tools/*" element={<Tools/>}/><Route path="/library/*" element={<Library/>}/><Route path="/progress/*" element={<Profile/>}/><Route path="/profile/*" element={<Profile/>}/><Route path="/error" element={<ErrorPage/>}/><Route path="*" element={<div className="page"><h1>Screen not found</h1><Go to="/">Home</Go></div>}/>
   </Routes></Suspense></main>
  </div>
  {!windowsDesktop&&<nav ref={tabbar} className={`tabbar${compact?' compact':''}${scrub!==null?' scrubbing':''}`} aria-label="Main sections"><span className="tabbar-glide" aria-hidden="true" style={{transform:`translateX(calc(${scrub??activeTab} * (100% + 8px)))${scrub!==null?' scale(1.04)':''}`}}/>{tabs.map(([path,Icon,label])=><NavLink key={path} to={path} end={path==='/'} className={({isActive})=>`tabbar-item ${isActive?'active':''}`}><Icon size={22}/><span className="tabbar-label">{label}</span></NavLink>)}</nav>}
 </div>;
}
export function Root(){const {ready,firstRun,settings,setup}=useData(s=>({ready:s.ready,firstRun:s.firstRun,settings:s.data.settings,setup:s.data.profile.setup}));const [elapsed,setElapsed]=useState(0),[loaded,setLoaded]=useState(false),[loadError,setLoadError]=useState(false);const [systemDark,setSystemDark]=useState(()=>matchMedia('(prefers-color-scheme: dark)').matches);
 useEffect(()=>{let active=true;void Promise.all([initialize(),warmLearning()]).then(()=>{if(active){setLoaded(true);syncWidgets(useData.getState().data,LESSONS.length);}}).catch(()=>{if(active)setLoadError(true);});const un=useData.subscribe((next,prev)=>{if(next.savedAt!==prev.savedAt)syncWidgets(next.data,LESSONS.length);});const media=matchMedia('(prefers-color-scheme: dark)');const handler=()=>setSystemDark(media.matches);media.addEventListener('change',handler);return()=>{active=false;media.removeEventListener('change',handler);un();};},[]);
 useEffect(()=>{const short=setTimeout(()=>setElapsed(320),Math.max(0,320-(performance.now()-startTime)));const long=setTimeout(()=>setElapsed(2500),Math.max(0,2500-(performance.now()-startTime)));return()=>{clearTimeout(short);clearTimeout(long);};},[]);
 useLayoutEffect(()=>{if(!ready)return;const theme=settings.theme==='system'?(systemDark?'dark':'light'):settings.theme;Object.assign(document.documentElement.dataset,{theme,fontScale:settings.size,reduceMotion:settings.motion?'1':'0'});try{localStorage.setItem('syntax.theme.hint',settings.theme);}catch{ /* preferences remain the source of truth */ }document.querySelector('meta[name=theme-color]')?.setAttribute('content',theme==='dark'?'#1F1D1A':'#FAF7F2');syncAppearance(theme==='dark');if(Capacitor.isNativePlatform()){void StatusBar.setStyle({style:theme==='dark'?Style.Dark:Style.Light}).catch(()=>{});}},[ready,settings.theme,settings.size,settings.motion,systemDark]);
 let body:ReactNode;
 if(loadError)body=<ErrorPage/>;
 else if(!ready||!loaded&&!(firstRun&&elapsed<2500))body=elapsed<320?<Launch full={false}/>:<div className="entry intro" role="status">Loading local data…</div>;
 else if(firstRun&&elapsed<2500)body=<Launch full/>;
 else if(!loaded)body=<div className="entry intro" role="status">Loading local data…</div>;
 else if(!setup)body=<Onboard/>;
 else body=<Shell/>;
 return <Boundary><MotionConfig reducedMotion={settings.motion?'always':'user'}>{body}</MotionConfig></Boundary>;
}
