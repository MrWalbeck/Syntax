import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright-core';

const dist=path.resolve('dist'),host='https://syntax.local',out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-qa-v14';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
await fs.mkdir(out,{recursive:true});const checks=[],errors=[],outside=[];
const ctx=await browser.newContext({viewport:{width:393,height:851},isMobile:true,hasTouch:true,offline:true,colorScheme:'dark'});
await ctx.route('**/*',async route=>{
 const url=new URL(route.request().url());if(url.origin!==host){outside.push(url.href);return route.abort();}
 try{
  const name=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname),file=path.resolve(dist,'.'+name);assert.ok(file.startsWith(dist+path.sep));
  const body=await fs.readFile(file), type=types[path.extname(file)]??'application/octet-stream';const range=route.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);
  if(range){const from=Number(range[1]),to=range[2]?Math.min(Number(range[2]),body.length-1):body.length-1;return route.fulfill({status:206,contentType:type,headers:{'accept-ranges':'bytes','content-range':`bytes ${from}-${to}/${body.length}`},body:body.subarray(from,to+1)});}
  await route.fulfill({status:200,contentType:type,body});
 }catch{await route.fulfill({status:404});}
});
await ctx.addInitScript(()=>{
 const completed=[4,5,5,4].flatMap((count,unit)=>Array.from({length:count},(_,i)=>`u${unit+1}l${i+1}`));
 const data={profile:{name:'Demo learner',level:'Beginner',goal:10,avatar:0,setup:true},settings:{theme:'dark',size:'m',haptics:false,motion:true,sound:false,reminder:''},progress:{xp:50,completed,positions:{},lastLesson:'',seconds:{},days:[],streakBest:0,daily:[],built:[]},notes:[],bookmarks:[],history:[],favorites:[],custom:[],reviews:{},answers:[]};
 const disk=new Map([['syntax.data',JSON.stringify({appName:'Syntax',schema:1,version:'1.3.0',data,exportedAt:new Date().toISOString()})],['syntax.hasLaunched','1']]);
 const listeners=new Map();let last=0;
 window.androidBridge={};
 const promises=(name,methods)=>({name,methods:methods.map(name=>({name,rtype:'promise'}))});
 window.Capacitor={PluginHeaders:[{name:'App',methods:[{name:'addListener',rtype:'callback'},{name:'removeListener',rtype:'callback'},...promises('App',['getInfo','getLaunchUrl','exitApp']).methods]},promises('Preferences',['get','set']),promises('WidgetBridge',['appearance','updateWidgets']),promises('StatusBar',['setStyle'])],
  nativePromise:async(plugin,method,options)=>{if(plugin==='Preferences'){if(method==='get')return {value:disk.get(options.key)??null};disk.set(options.key,options.value);}
    if(plugin==='App'&&method==='getInfo')return {id:'com.rameez.syntax.qa',name:'Syntax',version:'1.5.1',build:'6'};return undefined;},
  nativeCallback:(plugin,method,options,callback)=>{if(method==='addListener'){const key=String(++last);listeners.set(key,{plugin,event:options.eventName,callback});return key;}if(method==='removeListener')listeners.delete(options.callbackId);return String(++last);}
 };
 window.__syntaxAndroidBack=()=>{const handles=[...listeners.values()].filter(x=>x.plugin==='App'&&x.event==='backButton');handles.forEach(h=>h.callback({canGoBack:true}));return handles.length;};
});
const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
const btn=(name)=>page.getByRole('button',{name,exact:true});
const back=()=>page.evaluate(()=>window.__syntaxAndroidBack());
const full=page.locator('.offline-video[data-video-fullscreen=true][open]');
const video=page.locator('video');
const shot=async(name)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(280);await page.screenshot({path:`${out}/${name}.png`,animations:'disabled'});};
try{
 await page.goto(`${host}/#/learn`);await btn('Unit 3').click();await page.getByRole('link',{name:/Drawing a Tree Step by Step/}).click();
 await page.getByText('Watch lesson video',{exact:true}).click();await video.waitFor();assert.equal(await video.getAttribute('controlslist'),'nofullscreen noremoteplayback');
 await page.getByRole('button',{name:'Urdu',exact:true}).click();await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
 await video.evaluate(e=>{e.currentTime=e.duration-7;window.__sameVideo=e;});
 await btn('Fullscreen').click();await full.waitFor();assert.equal(await full.evaluate(d=>d.matches(':modal')),true);await btn('Exit fullscreen').waitFor();
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v?.paused&&!v.seeking&&v.currentTime>35&&v.readyState>=2;});
 await video.click();if(await video.evaluate(v=>v.paused))await video.evaluate(v=>v.play());
 const start=await video.evaluate(v=>v.currentTime);await page.waitForFunction(t=>{const v=document.querySelector('video');return v&&v.currentTime>=t+.8&&v.readyState>=2;},start);await video.evaluate(v=>v.pause());await shot('fullscreen-urdu-worked-example');
 const before=await video.evaluate(v=>({t:v.currentTime,hash:location.hash}));assert.equal(await back(),1);await full.waitFor({state:'detached'});await btn('Fullscreen').waitFor();
 assert.equal(await video.evaluate(v=>window.__sameVideo===v&&location.hash==='\u0023/learn/u3l2'),true);
 assert.ok(Math.abs((await video.evaluate(v=>v.currentTime))-before.t)<.12);assert.equal(await page.getByRole('button',{name:'Urdu',exact:true}).getAttribute('aria-pressed'),'true');await shot('same-lesson-after-android-back');
 checks.push('First Capacitor Android backButton event closes fullscreen, preserves lesson, video element, position and Urdu choice');
 await btn('Fullscreen').click();await full.waitFor();await video.click();if(await video.evaluate(v=>v.paused))await video.evaluate(v=>v.play());
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&v.getVideoPlaybackQuality().totalVideoFrames>0;});
 const playingTime=await video.evaluate(v=>v.currentTime);assert.equal(await back(),1);await full.waitFor({state:'detached'});
 assert.ok(await video.evaluate((v,t)=>window.__sameVideo===v&&!v.paused&&v.currentTime>=t-.08,playingTime));await video.evaluate(v=>v.pause());
 checks.push('Exiting fullscreen during active playback keeps the same media playing in the lesson');
 assert.equal(await back(),1);await page.waitForURL('**/#/learn');checks.push('Second Android Back follows normal lesson history');
 await page.getByRole('link',{name:'Profile',exact:true}).click();await page.getByRole('link',{name:/Help and support/i}).click();await page.getByRole('link',{name:/How to use Syntax/i}).click();await video.waitFor();
 await btn('Fullscreen').click();await full.waitFor();await page.keyboard.press('Escape');await full.waitFor({state:'detached'});assert.match(page.url(),/profile\/tutorial/);
 // Normal Back must not mistake the inline video dialog for a modal.
 await btn('Fullscreen').click();await full.waitFor();assert.equal(await back(),1);await full.waitFor({state:'detached'});assert.match(page.url(),/profile\/tutorial/);
 assert.equal(await back(),1);await page.waitForURL('**/#/profile/support');checks.push('Walkthrough also exits fullscreen before its route; browser Escape works');
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log(checks.join('\n'));
 await fs.writeFile(`${out}/fullscreen-back.json`,JSON.stringify({offline:true,bridge:'simulated Capacitor listener in Chrome, not a real Android handset',checks,errors,outside},null,2));
}finally{await browser.close();}
