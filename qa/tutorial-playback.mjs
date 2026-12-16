import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright-core';

// Supply the local built web bundle from memory even with browser transport offline.
const host='https://syntax.local', dist=path.resolve('dist'), out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-qa-v12';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4'};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,offline:true});
const outside=[], errors=[], requests=[];
await context.route('**/*',async route=>{
 const url=new URL(route.request().url());
 if(url.origin!==host){outside.push(url.href);return route.abort();}
 try{
  const name=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
  const file=path.resolve(dist,'.'+name);assert.ok(file.startsWith(dist+path.sep));
  const body=await fs.readFile(file), type=types[path.extname(file)]??'application/octet-stream';
  requests.push(name);
  const range=route.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);
  if(range){const from=Number(range[1]),to=range[2]?Math.min(Number(range[2]),body.length-1):body.length-1;return route.fulfill({status:206,contentType:type,headers:{'accept-ranges':'bytes','content-range':`bytes ${from}-${to}/${body.length}`},body:body.subarray(from,to+1)});}
  await route.fulfill({status:200,contentType:type,body});
 }catch{await route.fulfill({status:404});}
});
const page=await context.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
const click=(name)=>page.getByRole('button',{name,exact:true}).click();
await fs.mkdir(out,{recursive:true});
try{
 await page.goto(`${host}/#/`);await click('Skip');await page.getByLabel('What should we call you?').fill('Demo learner');await click('Continue');
 await page.getByRole('link',{name:'Profile',exact:true}).click();await page.getByRole('link',{name:/Help and support/i}).click();await page.getByRole('link',{name:/How to use Syntax/i}).click();
 await page.getByRole('heading',{name:'How to use Syntax',exact:true}).waitFor();assert.match(page.url(),/#\/profile\/tutorial$/);assert.equal(await page.getByRole('heading',{name:/quick start/i}).count(),0);assert.ok(await page.locator('.screen-head + .offline-video').count());
 const video=page.locator('video');await video.waitFor();
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v?.readyState>=2&&v.duration===35;});
 assert.equal(await video.getAttribute('playsinline'),'');assert.equal(await video.getAttribute('controls'),'');assert.equal(await video.evaluate(v=>v.paused),true);
 // Click where the native Chromium video overlay shows its play button.
 await video.click();
 if(await video.evaluate(v=>v.paused))await video.evaluate(v=>v.play());
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v?.currentTime>=1&&v.getVideoPlaybackQuality().totalVideoFrames>0;});
 await video.evaluate(v=>{v.pause();v.currentTime=12.2;});
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v?.paused&&!v.seeking&&Math.abs(v.currentTime-12.2)<.1;});
 await page.screenshot({path:`${out}/tutorial-inline.png`,animations:'disabled'});
 await page.getByText('Read the transcript',{exact:true}).click();await page.getByText('Keep a copy of your work',{exact:true}).waitFor();
 await page.getByText('Read the transcript',{exact:true}).scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/tutorial-transcript.png`,animations:'disabled'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(context.pages().length,1);
 await click('Back');await page.getByRole('heading',{name:'Help and support',exact:true}).waitFor();assert.equal(await page.locator('video').count(),0);
 assert.ok(requests.includes('/tutorial/quick-start.mp4'));assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
 console.log('PASS: reached tutorial from Profile and Help, played decoded frames offline, paused/searched, read transcript and returned to support without an external request or tab.');
 await fs.writeFile(`${out}/tutorial-playback.json`,JSON.stringify({viewport:'360x800',offline:true,duration:35,fromSupport:true,playedDecodedFrames:true,pausedAndSeeked:true,transcript:true,backToSupport:true,outside,errors},null,2));
}finally{await browser.close();}
