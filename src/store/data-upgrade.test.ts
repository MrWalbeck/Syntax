import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const disk=vi.hoisted(()=>({values:new Map<string,string>(),rejectWrite:false,rejectRead:false}));
vi.mock('@capacitor/preferences',()=>({Preferences:{get:async({key}:{key:string})=>{if(disk.rejectRead)throw new Error('read failed');return {value:disk.values.get(key)??null};},set:async({key,value}:{key:string,value:string})=>{if(disk.rejectWrite&&key==='syntax.data')throw new Error('storage full');disk.values.set(key,value);}}}));
vi.mock('@capacitor/core',()=>({Capacitor:{isNativePlatform:()=>true}}));
vi.mock('@capacitor/app',()=>({App:{addListener:async()=>({remove:async()=>{}})}}));

beforeEach(()=>{vi.resetModules();vi.useFakeTimers();disk.values.clear();disk.rejectWrite=false;disk.rejectRead=false;const events={addEventListener:vi.fn()};vi.stubGlobal('window',events);vi.stubGlobal('document',events);});
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});

async function fixture(){
 const storage=await import('./data');const data=storage.fresh();
 data.profile={name:'Demo learner',avatar:2,level:'Advanced',goal:20,setup:true};
 data.settings={theme:'light',size:'l',motion:true,haptics:false,sound:true,reminder:'15:30'};
 data.progress={xp:123,completed:['u1l1'],positions:{u1l1:3},lastLesson:'u1l1',seconds:{'2026-12-15':75},days:['2026-12-15'],streakBest:4,daily:['2026-12-15'],built:['t001']};
 data.notes=[{id:'note-1',title:'Example',body:'A private note',lesson:'u1l1',updated:1700000000000}];
 data.bookmarks=['u1l1'];data.history=['An example sentence.'];data.favorites=['t001'];
 data.custom=[{id:'flash-1',front:'Front',back:'Back'}];data.reviews={'flash-1':{due:1700000000000,interval:1,ease:2.5,repetitions:1}};
 data.answers=[{id:'u1l1q1',topic:'phrases',correct:true,when:1700000000000}];
 const raw=JSON.stringify({appName:'Syntax',version:'1.0.0',schema:1,exportedAt:'2026-12-15T00:00:00.000Z',data});
 return {storage,data,raw};
}

describe('preservation of local Syntax data across app versions',()=>{
 it('opens old schema-1 Preferences in place without rewriting anything on startup',async()=>{
  const {storage,data,raw}=await fixture();disk.values.set('syntax.data',raw);disk.values.set('syntax.hasLaunched','1');
  await storage.initialize();await storage.flush();
  expect(storage.useData.getState()).toMatchObject({firstRun:false,data});expect(disk.values.get('syntax.data')).toBe(raw);
 });
 it('reads a valid newer 1.0.0 localStorage fallback instead of older native Preferences',async()=>{
  const {storage,data,raw}=await fixture();const older={...data,profile:{...data.profile,name:'Old native copy'}};
  disk.values.set('syntax.data',storage.encode(older,new Date('2026-12-14T00:00:00Z')));
  vi.stubGlobal('localStorage',{getItem:(key:string)=>key==='syntax.data'?raw:null});
  await storage.initialize();expect(storage.useData.getState().data).toEqual(data);
  storage.useData.getState().change(d=>({...d,bookmarks:[...d.bookmarks,'u1l2']}));await storage.flush();
  expect(storage.decode(disk.values.get('syntax.data')!).bookmarks).toEqual(['u1l1','u1l2']);
 });
 it('loads the legacy local copy on startup even when native Preferences cannot be read',async()=>{
  const {storage,data,raw}=await fixture();disk.rejectRead=true;
  vi.stubGlobal('localStorage',{getItem:(key:string)=>key==='syntax.data'?raw:null});
  await storage.initialize();expect(storage.useData.getState().data).toEqual(data);
  storage.useData.getState().change(d=>({...d,history:['A temporary entry']}));await storage.flush();
  expect(storage.useData.getState().problem).toMatch(/Could not save/);expect(disk.values.size).toBe(0);
 });
 it('validates and writes old backups before updating the screen, then reloads every field',async()=>{
  const {storage,data,raw}=await fixture();await storage.initialize();const oldCurrent={...data,profile:{...data.profile,name:'Before restore'}};
  await storage.restoreData(oldCurrent);await storage.restoreData(storage.decode(raw));
  expect(storage.useData.getState().data).toEqual(data);expect((await storage.snapshots())[0]?.raw).toMatch('Before restore');
  vi.resetModules(); const restarted=await import('./data');await restarted.initialize();expect(restarted.useData.getState().data).toEqual(data);
 });
 it('leaves disk and displayed state untouched when backup restore cannot be saved',async()=>{
  const {storage,data,raw}=await fixture();disk.values.set('syntax.data',raw);await storage.initialize();disk.rejectWrite=true;
  const next={...data,profile:{...data.profile,name:'New profile'}};
  await expect(storage.restoreData(next)).rejects.toThrow('storage full');expect(disk.values.get('syntax.data')).toBe(raw);
  expect(storage.useData.getState().data).toEqual(data);
 });
 it('never replaces unreadable stored data with defaults unless a backup restore is confirmed',async()=>{
  const {storage,data}=await fixture();const corrupted='{"appName":"Syntax","schema":999}';disk.values.set('syntax.data',corrupted);
  await storage.initialize();storage.useData.getState().change(d=>({...d,history:['A temporary session']}));await storage.flush();
  expect(disk.values.get('syntax.data')).toBe(corrupted);expect(storage.useData.getState().problem).toMatch(/will not replace/);
  await storage.restoreData(data);expect(storage.decode(disk.values.get('syntax.data')!)).toEqual(data);
 });
});
