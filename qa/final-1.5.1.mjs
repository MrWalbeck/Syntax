import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright-core';

// 1.5.1 release checks: update notice behavior and playback speed control.
const dist=path.resolve('dist'),host='https://syntax.local',out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-qa-v15';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
await fs.mkdir(out,{recursive:true});const checks=[],errors=[],outside=[];
async function serve(route){
 const url=new URL(route.request().url());if(url.origin!==host){outside.push(url.href);return route.abort();}
 try{
  const name=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname),file=path.resolve(dist,'.'+name);assert.ok(file.startsWith(dist+path.sep));
  const body=await fs.readFile(file), type=types[path.extname(file)]??'application/octet-stream';const range=route.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);
  if(range){const from=Number(range[1]),to=range[2]?Math.min(Number(range[2]),body.length-1):body.length-1;return route.fulfill({status:206,contentType:type,headers:{'accept-ranges':'bytes','content-range':`bytes ${from}-${to}/${body.length}`},body:body.subarray(from,to+1)});}
  await route.fulfill({status:200,contentType:type,body});
 }catch{await route.fulfill({status:404});}
}
const shot=async(page,name)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(280);await page.screenshot({path:`${out}/${name}.png`,animations:'disabled'});};
const oldData={profile:{name:'Demo learner',avatar:0,level:'Beginner',goal:10,setup:true},settings:{theme:'dark',size:'m',motion:true,haptics:false,sound:false,reminder:''},progress:{xp:120,completed:['u1l1'],positions:{u1l2:0},lastLesson:'u1l2',seconds:{},days:[],streakBest:0,daily:[],built:[]},notes:[{id:'n1',title:'Kept note',body:'This note must survive the update.',updated:1}],bookmarks:['u1l1'],history:[],favorites:[],custom:[],reviews:{},answers:[{id:'a1',topic:'word classes',correct:true,when:1}]};
try{
 // Scenario A: genuine fresh install. No update note, version marked silently, speed defaults to 1x.
 const fresh=await browser.newContext({viewport:{width:393,height:851},isMobile:true,hasTouch:true,offline:true,colorScheme:'dark'});
 await fresh.route('**/*',serve);
 const page=await fresh.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
 await page.goto(host+'/');
 await page.getByRole('button',{name:'Skip',exact:true}).click();
 await page.getByLabel('What should we call you?').fill('Demo learner');
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByRole('heading',{name:'Demo learner',exact:true}).waitFor();
 assert.equal(await page.getByText(/Updated to Syntax/).count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('syntax.seenVersion')),'1.5.1');
 checks.push('Fresh install shows no update note on Home and marks the version silently');
 await page.goto(host+'/#/profile/tutorial');await page.locator('video').waitFor();
 assert.equal(await page.getByRole('button',{name:'1×',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'1.25×',exact:true}).click();
 assert.equal(await page.locator('video').evaluate(v=>v.playbackRate),1.25);
 assert.equal(await page.evaluate(()=>localStorage.getItem('syntax.videoSpeed')),'1.25');
 checks.push('Walkthrough defaults to 1x and a chosen speed applies to the video element and is stored');
 await fresh.close();

 // Scenario B: in-place update from the exact 1.4.0 data shape (no seenVersion key existed then).
 const upgraded=await browser.newContext({viewport:{width:393,height:851},isMobile:true,hasTouch:true,offline:true,colorScheme:'dark'});
 await upgraded.route('**/*',serve);
 await upgraded.addInitScript(data=>{
  localStorage.setItem('CapacitorStorage.syntax.data',JSON.stringify({appName:'Syntax',schema:1,version:'1.4.0',exportedAt:new Date().toISOString(),data}));
  localStorage.setItem('CapacitorStorage.syntax.hasLaunched','1');
 },oldData);
 const up=await upgraded.newPage();up.setDefaultTimeout(10000);up.on('pageerror',e=>errors.push(e.message));
 await up.goto(host+'/');
 await up.getByText('Updated to Syntax 1.5.1',{exact:true}).waitFor();
 await up.getByText('Your lessons, progress, notes and settings carried over.',{exact:false}).waitFor();
 await shot(up,'home-update-notice');
 await up.getByRole('link',{name:"See what's new",exact:true}).click();
 await up.getByText('Syntax 1.5.1',{exact:true}).waitFor();
 assert.equal(await up.evaluate(()=>localStorage.getItem('syntax.seenVersion')),'1.5.1');
 await up.goto(host+'/');
 assert.equal(await up.getByText(/Updated to Syntax/).count(),0);
 await up.reload();await up.getByRole('heading',{name:'Demo learner',exact:true}).waitFor();
 assert.equal(await up.getByText(/Updated to Syntax/).count(),0);
 checks.push('Update from 1.4.0 shows the note once, links to What\'s new, and never reappears after dismissal');
 // Speed control on a lesson clip survives the language-switch remount, in fullscreen too.
 await up.goto(host+'/#/learn/u1l2');
 await up.getByText('Watch lesson video',{exact:true}).click();await up.locator('video').waitFor();
 await up.getByRole('button',{name:'1.5×',exact:true}).click();
 assert.equal(await up.locator('video').evaluate(v=>v.playbackRate),1.5);
 assert.equal(await up.evaluate(()=>localStorage.getItem('syntax.videoSpeed')),'1.5');
 await up.getByRole('button',{name:'Urdu',exact:true}).click();
 await up.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
 assert.equal(await up.locator('video').evaluate(v=>v.playbackRate),1.5);
 checks.push('Chosen speed persists on the remounted video after switching to Urdu narration');
 await up.getByRole('button',{name:'Fullscreen',exact:true}).click();
 await up.locator('.offline-video[data-video-fullscreen=true][open]').waitFor();
 await up.getByRole('button',{name:'1.5×',exact:true}).waitFor();
 await shot(up,'fullscreen-speed-control');
 await up.keyboard.press('Escape');
 await up.locator('.offline-video[data-video-fullscreen=true][open]').waitFor({state:'detached'});
 checks.push('Speed control is available inside fullscreen and Escape still exits');
 // Redaction: no portrait, no personal email, GitHub Issues contact.
 await up.goto(host+'/#/profile/about');
 assert.equal(await up.locator('img[src*="developer"]').count(),0);
 await up.getByText('SR',{exact:true}).waitFor();
 const feedback=await up.getByRole('link',{name:'Send feedback',exact:true}).first().getAttribute('href');
 assert.ok(feedback==='https://github.com/MrWalbeck/Syntax/issues');
 await shot(up,'about-redacted-monogram');
 await up.goto(host+'/#/profile/privacy');
 assert.ok(!(await up.locator('.page').innerText()).includes('@'));
 checks.push('About shows SR initials with no photo, feedback links point at GitHub Issues, and privacy text carries no email address');
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 console.log(checks.join('\n'));
 await fs.writeFile(`${out}/final-1.5.1.json`,JSON.stringify({offline:true,checks,errors,outside},null,2));
}finally{await browser.close();}
