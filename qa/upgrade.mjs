import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright-core';

// Pass the unpacked assets/public directory from the exact previous APK.
const old = process.env.SYNTAX_OLD_WEB;
assert.ok(old, 'Set SYNTAX_OLD_WEB to the prior APK web assets');
const oldVersion=process.env.SYNTAX_OLD_VERSION??'1.0.0';
const newVersion=JSON.parse(await fs.readFile('package.json','utf8')).version;
const next=path.resolve('dist'), out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-qa-v11';
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
let active=old;
const server=http.createServer(async(req,res)=>{
 try {const url=new URL(req.url,'http://localhost');const file=path.resolve(active, './'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));assert.ok(file.startsWith(path.resolve(active)+path.sep));const content=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]??'application/octet-stream','Cache-Control':'no-store'}).end(content);} catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`, storage='CapacitorStorage.syntax.data';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:true});
const profile={name:'Demo learner',avatar:1,level:'Intermediate',goal:10,setup:true};
const today=new Date(), date=today.toISOString().slice(0,10), time=today.getTime();
const source={profile,settings:{theme:'light',size:'m',motion:false,haptics:true,sound:false,reminder:''},
 progress:{xp:350,completed:['u1l1'],positions:{u1l1:2},lastLesson:'u1l1',seconds:{[date]:165},days:[date],streakBest:2,daily:[],built:['t001']},
 notes:[{id:'sample-note',title:'Useful example',body:'The entire noun phrase is the subject.',lesson:'u1l1',updated:time}],bookmarks:['u1l1'],history:['The boy reads a book.'],favorites:['The boy reads a book.'],custom:[{id:'sample-card',front:'What is a noun phrase?',back:'A phrase headed by a noun or pronoun.'}],reviews:{'sample-card':{due:time,interval:1,ease:2.5,repetitions:1}},answers:[{id:'u1l1q1',topic:'word classes',correct:true,when:time}]};
const oldFixture=JSON.stringify({appName:'Syntax',schema:1,version:oldVersion,exportedAt:today.toISOString(),data:source});
const browserContext=()=>browser.newContext({viewport:{width:393,height:915},isMobile:true,hasTouch:true,acceptDownloads:true});
const errors=[], external=[], checks=[];
const instrument=(page)=>{page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(base))external.push(r.url());});};
const value=(page)=>page.evaluate(key=>localStorage.getItem(key),storage);
const backupInput=(page,raw)=>page.locator('input[type=file]').setInputFiles({name:'demo-backup.json',mimeType:'application/json',buffer:Buffer.from(raw)});
const btn=(p,name)=>p.getByRole('button',{name,exact:true});
const capture=async(page,name)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(420);await page.screenshot({path:`${out}/${name}.png`,animations:'disabled'});};
await fs.mkdir(out,{recursive:true});
try{
 const original=await browserContext(), page=await original.newPage();instrument(page);
 // Seed a nonempty 1.0.0 state into a disposable browser, then have the genuine old app export it.
 await page.goto(base+'/#/profile/backup');
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:storage,raw:oldFixture});
 await page.reload();
 const [download]=await Promise.all([page.waitForEvent('download'),btn(page,'Export backup file').click()]);
 const oldExport=await fs.readFile(await download.path(),'utf8'); const originalData=JSON.parse(oldExport);
 assert.equal(originalData.version,oldVersion);assert.equal(originalData.schema,1);assert.deepEqual(originalData.data,source);
 checks.push(`Exact ${oldVersion} APK web code exported all demo learner fields`);
 // Same origin, same storage, no clearing and no injecting after the version change.
 active=next;await page.reload();await btn(page,'Export backup file').waitFor();
 assert.equal(await value(page),oldFixture);
 const [sameDisk]=await Promise.all([page.waitForEvent('download'),btn(page,'Export backup file').click()]);
 const after=JSON.parse(await fs.readFile(await sameDisk.path(),'utf8'));
 assert.equal(after.version,newVersion);assert.deepEqual(after.data,source);
 checks.push('New production bundle read existing data without rewriting or losing fields');
 const clean=await browserContext(), restored=await clean.newPage();instrument(restored);
 await restored.goto(base+'/#/profile/backup');await btn(restored,'Skip').click();await restored.getByLabel('What should we call you?').fill('Fresh profile');await btn(restored,'Continue').click();
 await restored.evaluate(()=>{location.hash='/profile/backup';});await btn(restored,'Restore from file').waitFor();
 await backupInput(restored,oldExport);
 await restored.getByRole('dialog').waitFor();
 assert.match(await restored.getByRole('dialog').innerText(),/Completed lessons: 1\s+Answers: 1\s+Notes: 1/);
 await capture(restored,'backup-preview');
 await btn(restored,'Cancel').click();assert.notEqual(JSON.parse(await value(restored)).data.profile.name,profile.name);
 await backupInput(restored,oldExport);await btn(restored,'Restore backup').click();await restored.getByText('Backup restored.',{exact:true}).waitFor();
 assert.deepEqual(JSON.parse(await value(restored)).data,source);
 await capture(restored,'backup-restored');
 await restored.reload();await btn(restored,'Export backup file').waitFor();assert.deepEqual(JSON.parse(await value(restored)).data,source);
 checks.push('Genuine old export previewed, confirmed, saved and survived a restart with every field');
 await restored.evaluate(()=>{location.hash='/';});await restored.getByText('Demo learner',{exact:false}).first().waitFor();await capture(restored,'readme-home-light');
 await restored.evaluate(()=>{location.hash='/tools/visualizer';});await restored.getByLabel('Your sentence').fill('The book that we borrowed arrived.');await btn(restored,'Parse').click();await restored.locator('svg.syntax-tree').waitFor();await capture(restored,'readme-tree-light');
 await restored.evaluate(()=>{location.hash='/tools/analysis';});await restored.getByLabel('Your sentence').fill('Which path did you take?');await btn(restored,'Analyze').click();
 const subject=restored.locator('.row-between').filter({has:restored.getByText('Subject',{exact:true})}).locator('.analysis-value');
 const object=restored.locator('.row-between').filter({has:restored.getByText('Object',{exact:true})}).locator('.analysis-value');
 assert.equal(await subject.innerText(),'you');assert.equal(await object.innerText(),'Which path');await capture(restored,'complex-analysis');
 await restored.evaluate(()=>{location.hash='/profile/settings';});await btn(restored,'Dark').click();
 await restored.evaluate(()=>{location.hash='/practice';});await restored.getByRole('heading',{name:'Practice',exact:true}).waitFor();await capture(restored,'readme-practice-dark');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 checks.push('No JS errors or external requests during the upgrade and restore scenarios');
} finally {
 console.log(checks.join('\n'));
 await fs.writeFile(`${out}/upgrade.json`,JSON.stringify({checks,errors,external},null,2));
 await browser.close();server.close();
}
