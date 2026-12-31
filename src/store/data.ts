import { create } from 'zustand';
import { Preferences } from '@capacitor/preferences';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { Review } from '../lib/study';
import { bestStreak, gradeXp, localDay } from '../lib/study';
import { developer, appVersion } from '../content/about';
import { blankTreeOf, type BlankTree } from '../lib/blank-tree';

export const schema = 1;
// The Home quick actions he can arrange. The first six are the default.
export const quickIds = ['visualizer','blank-tree','quiz','test','flashcards','glossary','learn','practice','progress','notes','search','builder','analysis'] as const;
export type QuickId = (typeof quickIds)[number];
export const defaultQuick: QuickId[] = ['visualizer','blank-tree','quiz','test','flashcards','glossary'];
export type Theme = 'system'|'light'|'dark';
export type TestResult = {id:string; when:number; score:number; total:number; seconds:number; topics:string[]};
export type Note = {id:string; title:string; body:string; lesson?:string; updated:number};
export type CardData = {id:string; front:string; back:string};
export type Answer = {id:string; topic:string; correct:boolean; when:number};
export type Data = {
 profile:{name:string; avatar:number; level:string; goal:number; setup:boolean};
 settings:{theme:Theme; size:'s'|'m'|'l'|'xl'; motion:boolean; haptics:boolean; sound:boolean; reminder:string};
 progress:{xp:number; completed:string[]; positions:Record<string,number>; lastLesson:string; seconds:Record<string,number>; days:string[]; streakBest:number; daily:string[]; built:string[]; tests?:TestResult[]};
 notes:Note[]; bookmarks:string[]; history:string[]; favorites:string[]; custom:CardData[]; reviews:Record<string,Review>; answers:Answer[]; blankTree?:BlankTree; quick?:QuickId[];
};
export const fresh = ():Data => ({profile:{name:'',avatar:0,level:'Beginner',goal:10,setup:false},settings:{theme:'dark',size:'m',motion:false,haptics:true,sound:false,reminder:''},progress:{xp:0,completed:[],positions:{},lastLesson:'',seconds:{},days:[],streakBest:0,daily:[],built:[]},notes:[],bookmarks:[],history:[],favorites:[],custom:[],reviews:{},answers:[]});
const obj = (x:unknown): x is Record<string,unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const s = (x: unknown): x is string => typeof x==='string';
const b = (x: unknown): x is boolean => typeof x==='boolean';
const n = (x: unknown): x is number => typeof x==='number' && Number.isFinite(x) && x>=0;
const strings = (x:unknown): x is string[] => Array.isArray(x) && x.every(s);
const nums = (x:unknown) => obj(x) && Object.values(x).every(n);
const validReview = (r:unknown) => obj(r)&&n(r.due)&&n(r.interval)&&n(r.ease)&&n(r.repetitions);
export function decode(raw:string):Data {
 if(raw.length>12000000) throw new Error('This backup is too large.');
 const root:unknown=JSON.parse(raw);
 if(!obj(root) || root.appName!=='Syntax' || !(root.schema===0||root.schema===schema) || !obj(root.data)) throw new Error('This is not a supported Syntax backup.');
 const d = root.data;
 if (root.schema===0) { if(obj(d.progress)) d.progress.built ??= []; if(obj(d.settings)) d.settings.reminder ??= ''; }
 const p=d.profile, t=d.settings, g=d.progress;
 if(!obj(p)||!s(p.name)||p.name.length>48||!n(p.avatar)||(!Number.isInteger(p.avatar)||p.avatar>5)||!['Beginner','Intermediate','Advanced'].includes(String(p.level))||!(p.goal===5||p.goal===10||p.goal===20)||!b(p.setup) ||
 !obj(t)||!['system','dark','light'].includes(String(t.theme))||!['s','m','l','xl'].includes(String(t.size))||!b(t.motion)||!b(t.haptics)||!b(t.sound)||!s(t.reminder)||(t.reminder!==''&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.reminder)) ||
 !obj(g)||!n(g.xp)||!strings(g.completed)||!nums(g.positions)||!s(g.lastLesson)||!nums(g.seconds)||!strings(g.days)||!n(g.streakBest)||!strings(g.daily)||!strings(g.built) ||
 !strings(d.bookmarks)||!strings(d.history)||!strings(d.favorites)||!Array.isArray(d.notes)||!d.notes.every(v=>obj(v)&&s(v.id)&&s(v.title)&&s(v.body)&&v.body.length<=20000&&n(v.updated)&&(v.lesson===undefined||s(v.lesson)))||
 !Array.isArray(d.custom)||!d.custom.every(v=>obj(v)&&s(v.id)&&s(v.front)&&s(v.back))||!obj(d.reviews)||!Object.values(d.reviews).every(validReview)||!Array.isArray(d.answers)||!d.answers.every(v=>obj(v)&&s(v.id)&&s(v.topic)&&b(v.correct)&&n(v.when))) throw new Error('The backup contains invalid data. Nothing was changed.');
 // Quick actions are optional: an unreadable list falls back to the default six.
 if (d.quick !== undefined) {
  const known = new Set<string>(quickIds);
  const kept = Array.isArray(d.quick) ? [...new Set(d.quick.filter((q): q is QuickId => s(q) && known.has(q)))].slice(0, 6) : [];
  if (kept.length) d.quick = kept; else delete d.quick;
 }
 // A blank tree is optional. An unreadable one is dropped rather than failing the whole backup.
 if (d.blankTree !== undefined && !blankTreeOf(d.blankTree)) delete d.blankTree;
 // Test history is optional; drop only the unreadable entries.
 const tests = (d.progress as {tests?:unknown}).tests;
 if (tests !== undefined) {
  const kept = Array.isArray(tests) ? tests.filter(t => obj(t) && s(t.id) && n(t.when) && n(t.score) && n(t.total) && n(t.seconds) && strings(t.topics)) : [];
  if (kept.length) (d.progress as {tests?:TestResult[]}).tests = kept.slice(-20) as TestResult[]; else delete (d.progress as {tests?:TestResult[]}).tests;
 }
 return d as unknown as Data;
}
export const encode = (data:Data, date = new Date()) => JSON.stringify({appName:'Syntax',version:appVersion,developer,schema,exportedAt:date.toISOString(),data});
interface State { data:Data; ready:boolean; firstRun:boolean; savedAt:number; problem:string; change:(apply:(d:Data)=>Data)=>void; }
export const useData = create<State>(set=>({data:fresh(),ready:false,firstRun:true,savedAt:0,problem:'',change:apply=>set(state=>({data:apply(state.data)}))}));
const mainKey='syntax.data', rollingKey='syntax.backups', launchKey='syntax.hasLaunched';
// Keep the native Preferences group, keys and export schema stable across releases.
// Never report a successful write to a fallback store that a later launch might not read.
async function read(key:string, startup=false) {
 let legacy:string|null=null;
 try { legacy=typeof localStorage==='undefined'?null:localStorage.getItem(key); } catch { /* Native Preferences remains available. */ }
 let primary:string|null;
 try {primary=(await Preferences.get({key})).value;} catch(error) {if(startup&&legacy)return legacy;throw error;}
 if(!legacy||key!==mainKey)return primary??legacy;
 // 1.0.0 could save to an unprefixed localStorage key if native Preferences threw.
 // Recover that data when no primary exists, or when the legacy export is clearly newer.
 try {
  decode(legacy);
  if(!primary)return legacy;
  decode(primary);
  const stamp=(raw:string)=>Date.parse(JSON.parse(raw).exportedAt);
  return stamp(legacy)>stamp(primary)?legacy:primary;
 } catch { return primary??legacy; }
}
async function write(key:string,value:string) { await Preferences.set({key,value}); }
export async function snapshots():Promise<{at:number; raw:string}[]> {try { const raw:unknown=JSON.parse((await read(rollingKey))??'[]'); return Array.isArray(raw)?raw.filter(x=>obj(x)&&n(x.at)&&s(x.raw)):[]; } catch { return []; } }
let debounce:ReturnType<typeof setTimeout> | undefined, pending=Promise.resolve(), lastDisk='', protectDisk=false;
async function preservePrevious(raw:string|null, fallbackTime:number){
 if(!raw)return;
 try {decode(raw); const older=await snapshots(); if(older[0]?.raw!==raw){const when=Date.parse(JSON.parse(raw).exportedAt);await write(rollingKey,JSON.stringify([{at:Number.isFinite(when)?when:fallbackTime,raw},...older].slice(0,3)));}} catch { /* a snapshot is best-effort; do not replace an unreadable payload automatically */ }
}
async function commit(){ const state=useData.getState(); if(!state.ready||protectDisk) return; const body=JSON.stringify(state.data); if(lastDisk===body)return;
 const now=Date.now(), raw=encode(state.data,new Date(now));
 try {await preservePrevious(await read(mainKey),now);await write(mainKey,raw); lastDisk=body;useData.setState({savedAt:now,problem:''});}
 catch {useData.setState({problem:'Could not save. Check device storage and export a backup.'});}
}
export function flush(){clearTimeout(debounce); pending=pending.then(commit,commit); return pending;}
export function restoreData(data:Data):Promise<void>{
 clearTimeout(debounce);
 const restore=async()=>{
  const now=Date.now(),raw=encode(data,new Date(now));decode(raw);
  await preservePrevious(await read(mainKey),now);
  // Commit first. A failed write must leave the previous on-screen data untouched.
  await write(mainKey,raw);
  lastDisk=JSON.stringify(data);protectDisk=false;useData.setState({data,savedAt:now,problem:''});
 };
 const result=pending.then(restore,restore);
 pending=result.catch(()=>{});
 return result;
}
let boot:Promise<void>|undefined;
export function initialize(){return boot??=(async()=>{let initial=fresh(), savedAt=0, firstRun=true, problem='';
 try {const [existing,launched]=await Promise.all([read(mainKey,true),read(launchKey,true).catch(()=>null)]); firstRun=!existing&&!launched; if(firstRun)void write(launchKey,'1').catch(()=>{}); if(existing){initial=decode(existing); savedAt=Date.parse(JSON.parse(existing).exportedAt)||0; lastDisk=JSON.stringify(initial);}} catch {protectDisk=true;problem='Saved data could not be read. New changes will not replace it. Restart the app or restore a verified backup in Settings.'; }
 useData.setState({data:initial,ready:true,firstRun,savedAt,problem});
 useData.subscribe((next,prev)=>{if(next.data!==prev.data){clearTimeout(debounce);debounce=setTimeout(()=>void flush(),200);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)void flush();}); window.addEventListener('pagehide',()=>void flush());
 if(Capacitor.isNativePlatform()){void App.addListener('pause',()=>void flush());void App.addListener('appStateChange',({isActive})=>{if(!isActive)void flush();});}
 })();}
export function activity(d:Data, seconds=0, xp=0, day=localDay()):Data {const today=day, p=d.progress; const days=p.days.includes(today)?p.days:[...p.days,today]; return {...d,progress:{...p,xp:p.xp+xp,days,streakBest:Math.max(p.streakBest,bestStreak(days)),seconds:seconds?{...p.seconds,[today]:(p.seconds[today]??0)+seconds}:p.seconds}};}
export function record(d:Data,id:string,topic:string,correct:boolean,difficulty:1|2|3, now=Date.now()):Data { const changed=activity(d,0,gradeXp(correct,difficulty)); return {...changed,answers:[...d.answers,{id,topic,correct,when:now}].slice(-20000)}; }
export const makeId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
