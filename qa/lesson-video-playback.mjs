import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright-core';

const host='https://syntax.local',dist=path.resolve('dist'),out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-qa-v13';
const only=process.env.SYNTAX_ONLY_LESSONS?.split(',');
const clips=JSON.parse(await fs.readFile('src/content/lesson-videos.json','utf8')).filter(clip=>!only||only.includes(clip.lesson));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[], outside=[], checks=[];
await fs.mkdir(out,{recursive:true});
async function openContext(theme,width,completed){
 const context=await browser.newContext({viewport:{width,height:830},isMobile:true,hasTouch:true,offline:true,colorScheme:theme});const requests=[];
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.origin!==host){outside.push(url.href);return route.abort();}
  try{
   const name=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname),file=path.resolve(dist,'.'+name);assert.ok(file.startsWith(dist+path.sep));
   const body=await fs.readFile(file), type=types[path.extname(file)]??'application/octet-stream';requests.push(name);
   const range=route.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);
   if(range){const from=Number(range[1]),to=range[2]?Math.min(Number(range[2]),body.length-1):body.length-1;return route.fulfill({status:206,contentType:type,headers:{'accept-ranges':'bytes','content-range':`bytes ${from}-${to}/${body.length}`},body:body.subarray(from,to+1)});}
   await route.fulfill({status:200,contentType:type,body});
  }catch{await route.fulfill({status:404});}
 });
 await context.addInitScript(({theme,completed})=>{if(localStorage.getItem('CapacitorStorage.syntax.data'))return;const data={profile:{name:'Demo learner',level:'Beginner',goal:10,avatar:0,setup:true},settings:{theme,size:'m',haptics:false,motion:true,sound:false,reminder:''},progress:{xp:50,completed,positions:{},lastLesson:'',seconds:{},days:[],streakBest:0,daily:[],built:[]},notes:[],bookmarks:[],history:[],favorites:[],custom:[],reviews:{},answers:[]};localStorage.setItem('CapacitorStorage.syntax.data',JSON.stringify({appName:'Syntax',schema:1,version:'1.3.0',data,exportedAt:new Date().toISOString()}));},{theme,completed});
 const page=await context.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));
 return {context,page,requests};
}
const shot=async(page,name)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(280);await page.screenshot({path:`${out}/${name}.png`,animations:'disabled'});};
try{
 const locked=await openContext('light',360,[]);await locked.page.goto(`${host}/#/learn/u1l2`);await locked.page.getByRole('heading',{name:'Lesson locked',exact:true}).waitFor();assert.equal(await locked.page.locator('video').count(),0);await locked.context.close();
 const completed=[4,5,5,4].flatMap((count,unit)=>Array.from({length:count},(_,i)=>`u${unit+1}l${i+1}`));
 for(const [theme,width] of [['light',360],['dark',393]]){
  const {context,page,requests}=await openContext(theme,width,completed);
  await page.goto(`${host}/#/learn/u1l1`);await page.getByRole('heading',{name:'Parts of Speech',exact:true}).waitFor();assert.equal(await page.getByText('Watch lesson video',{exact:true}).count(),0);
  await page.goto(`${host}/#/learn`);await page.getByRole('button',{name:'Unit 1',exact:true}).click();await page.getByRole('link',{name:/Phrases and Clauses/}).click();await page.getByText('Watch lesson video',{exact:true}).waitFor();
  for(const clip of clips){
   if(!page.url().endsWith('/'+clip.lesson))await page.goto(`${host}/#/learn/${clip.lesson}`);
   const summary=page.getByText('Watch lesson video',{exact:true});await summary.waitFor();
   assert.equal(await page.locator('video').count(),0);
   const base=`/lesson-videos/${clip.lesson}`, before=requests.filter(r=>r.startsWith(base)&&r.endsWith('.mp4')).length;
   await page.getByRole('button',{name:'Practice',exact:true}).click();await page.locator('.lesson-page .option').first().waitFor();assert.equal(await page.locator('video').count(),0);assert.equal(requests.filter(r=>r.startsWith(base)&&r.endsWith('.mp4')).length,before);
   await page.getByRole('button',{name:'Concept',exact:true}).click();
   if(clip.lesson==='u3l2'&&theme==='light')await shot(page,'lesson-video-optional-light');
   await summary.click();assert.equal(await page.locator('.lesson-video').getAttribute('open'),'');
   const v=page.locator('video');await v.waitFor();const total=clip.scenes.reduce((sum,scene)=>sum+scene.seconds,0);
   const group=page.getByRole('group',{name:'Lesson audio language'}), english=group.getByRole('button',{name:'English',exact:true}),urdu=group.getByRole('button',{name:'Urdu',exact:true});
   const ready=async()=>page.waitForFunction(t=>{const video=document.querySelector('video');return video?.readyState>=2&&Math.abs(video.duration-t)<.15;},total);
   const play=async min=>{
    await v.click();if(await v.evaluate(e=>e.paused))await v.evaluate(e=>e.play());
    await page.waitForFunction(min=>{const video=document.querySelector('video');return video&&video.currentTime>min&&video.getVideoPlaybackQuality().totalVideoFrames>0&&video.webkitAudioDecodedByteCount>0;},min);
   };
   // The persisted English choice from the previous clip remains, or is the default.
   assert.equal(await english.getAttribute('aria-pressed'),'true');await ready();assert.equal(await v.getAttribute('playsinline'),'');assert.equal(await v.getAttribute('autoplay'),null);assert.equal(await v.evaluate(e=>e.paused),true);assert.equal(await v.getAttribute('src'),`.${base}-en.mp4`);
   await play(.3);const target=clip.scenes[0].seconds+2;
   await v.evaluate((e,t)=>{e.pause();e.currentTime=t;},target);await page.waitForFunction(t=>{const e=document.querySelector('video');return e?.paused&&!e.seeking&&Math.abs(e.currentTime-t)<.12;},target);
   await urdu.click();await ready();assert.equal(await urdu.getAttribute('aria-pressed'),'true');assert.equal(await v.getAttribute('src'),`.${base}-ur.mp4`);
   await page.waitForFunction(t=>{const e=document.querySelector('video');return e?.paused&&!e.seeking&&Math.abs(e.currentTime-t)<.16;},target);
   await play(target+.2);await v.evaluate(e=>e.pause());
   if((clip.lesson==='u3l2'&&theme==='light')||(clip.lesson==='u3l4'&&theme==='dark')){
    await page.locator('.lesson-video').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await shot(page,`lesson-${clip.lesson}-${theme}-urdu`);
    await page.getByText('Read the English transcript',{exact:true}).click();await page.getByText(clip.scenes[2].caption,{exact:true}).waitFor();
    await page.getByText('Read the English transcript',{exact:true}).scrollIntoViewIfNeeded();await shot(page,`lesson-${clip.lesson}-${theme}-english-transcript`);
   }
   assert.doesNotMatch(await page.locator('.lesson-video').innerText(),/[\u0600-\u06ff]/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(context.pages().length,1);
   await summary.click();await v.waitFor({state:'detached'});
   await summary.click();await v.waitFor();assert.equal(await urdu.getAttribute('aria-pressed'),'true');assert.equal(await v.getAttribute('src'),`.${base}-ur.mp4`);assert.equal(await v.evaluate(e=>e.paused),true);
   await english.click();await summary.click();await v.waitFor({state:'detached'});assert.ok(requests.includes(`${base}-en.mp4`)&&requests.includes(`${base}-ur.mp4`));
   checks.push({lesson:clip.lesson,theme,width,seconds:total,englishAudio:true,urduAudio:true,englishText:true,keptTimeOnSwitch:true,optional:true,practiceWorks:true});
  }
  await page.goto(`${host}/#/profile/tutorial`);await page.getByRole('heading',{name:'How to use Syntax',exact:true}).waitFor();assert.equal(await page.getByRole('heading',{name:/quick start/i}).count(),0);assert.ok(await page.locator('.screen-head + .offline-video').count());
  assert.equal(await page.getByText('Offline video · English on-screen instructions · No audio',{exact:true}).count(),0);
  await page.locator('video').waitFor();await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);if(theme==='dark')await shot(page,'quick-start-clean');await context.close();
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);console.log(`PASS: ${checks.length} optional bilingual clip checks across both themes, unchanged lesson lock/practice, and cleaned Quick Start. Offline and no outside requests.`);
 await fs.writeFile(`${out}/lesson-video-playback.json`,JSON.stringify({checks,outside,errors,offline:true,tutorialExtraHeadingAndDescriptionRemoved:true,checkedLockedLesson:true},null,2));
}finally{await browser.close();}
