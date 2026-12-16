import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
const cwd=process.env.SYNTAX_PROJECT??process.cwd(), out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-qa';
const {preview}=await import(cwd+'/node_modules/vite/dist/node/index.js');
const server=await preview({root:cwd,preview:{host:'127.0.0.1',port:Number(process.env.SYNTAX_QA_PORT??4173),strictPort:true}});
const base=`http://127.0.0.1:${process.env.SYNTAX_QA_PORT??4173}`;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const targets=[
 ['Loading','/',null,0],['Welcome','/',null,1],['Welcome-2','/',null,2],['Welcome-3','/',null,3],['Setup','/',null,4],
 ['Main','/','Good'],['Learn','/learn','lessons across 4 units'],['Lesson','/learn/u2l1','The Noun Phrase'],['Tree-Visualizer','/tools/visualizer','Tree Visualizer'],['Tree-Builder','/tools/builder','Tree Builder'],['Analysis','/tools/analysis','Sentence Analysis'],
 ['Practice-Hub','/practice','questions across every topic'],['Practice','/practice/quiz/quick','Question 1 of 10'],['Results','/practice/quiz/daily','Quiz complete'],['Flashcards','/practice/flashcards','Flashcards'],
 ['Glossary','/library/glossary','Glossary'],['Notes','/library/notes','Notes and bookmarks'],['Empty','/library/notes','No notes yet'],['Search','/library/search','Search'],['Progress','/progress','Lessons done'],['Achievements','/progress/achievements','of 27 unlocked'],['Profile','/profile','Rameez'],['Settings','/profile/settings','Appearance'],['Backup','/profile/backup','Automatic backups'],
 ['Support','/profile/support','Frequently asked'],['Report','/profile/report','What went wrong?'],['Privacy','/profile/privacy','We collect nothing'],['About','/profile/about','Developer & Designer'],['Widgets','/profile/widgets','Streak and goal'],['Error','/error','Something went wrong'],
];
const profile={name:'Rameez',avatar:0,level:'Beginner',goal:10,setup:true};
const data=(theme,view,setup)=>({appName:'Syntax',schema:1,version:'1.0.0',developer:'Syed Rameez Haider Rizvi',exportedAt:new Date().toISOString(),data:{profile:{...profile,setup},settings:{theme,size:'m',motion:false,haptics:false,sound:false,reminder:''},progress:{xp:1240,completed:['u1l1','u1l2','u1l3','u1l4'],positions:{u2l1:2},lastLesson:'u2l1',seconds:{[new Date().toLocaleDateString('sv-SE')]:360},days:[new Date().toLocaleDateString('sv-SE')],streakBest:9,daily:[],built:[]},notes:['Empty','Welcome','Welcome-2','Welcome-3','Loading','Setup'].includes(view)?[]:[{id:'ref',title:'Noun phrases',body:'The head noun decides the phrase type.',updated:Date.now()},{id:'ref2',title:'Clauses',body:'Dependent clauses cannot stand alone in ordinary use.',updated:Date.now()-4000}],bookmarks:[],history:[],favorites:[],custom:[],reviews:{},answers:[]}});
async function seeded(page,theme,name,step){
 const returningLight=step===0&&theme==='light';
 await page.addInitScript(({theme,name,state})=>{sessionStorage.setItem('fixture',name);if(state){localStorage.setItem('CapacitorStorage.syntax.data',JSON.stringify(state));localStorage.setItem('syntax.theme.hint',theme);}else{localStorage.removeItem('CapacitorStorage.syntax.data');localStorage.removeItem('syntax.theme.hint');}},{theme,name,state:step===0&&!returningLight?null:data(theme,name,step===undefined||returningLight)});
 if(returningLight)await page.route('**/assets/questions-*.js',async route=>{await new Promise(resolve=>setTimeout(resolve,760));await route.continue();});
}
async function prepare(page,name,step,marker,theme){
 if(step===0){if(theme==='light'){await page.locator('.intro-short').waitFor();await page.waitForTimeout(400);}else{await page.locator('.intro-trace').waitFor();await page.waitForTimeout(1250);}return;}
 if(step!==undefined){await page.getByRole('button',{name:'Next',exact:true}).waitFor();if(step===2||step===3){await page.getByRole('button',{name:'Next',exact:true}).click();}if(step===3)await page.getByRole('button',{name:'Next',exact:true}).click();if(step===4)await page.getByRole('button',{name:'Skip',exact:true}).click();return;}
 if(name==='Results'){
  for(let i=1;i<=5;i++){await page.getByText(`Question ${i} of 5`,{exact:true}).waitFor();if(await page.locator('input[placeholder="Enter a label"]').count())await page.locator('input[placeholder="Enter a label"]').fill('NP');else if(await page.locator(".match-item").count()){for(const details of await page.locator(".match-item").all()){await details.locator("summary").click();await details.locator(".option:not(:disabled)").first().click();}}else if(await page.getByText('Tap the items in order.').count()){const chips=await page.locator('form .pill-row button').all();for(const c of chips)await c.click();}else await page.locator('.option').first().click();await page.getByRole('button',{name:'Check answer',exact:true}).click();await page.getByRole('button',{name:i===5?'See results':'Next question',exact:true}).click();}
 }
 if(marker)await page.getByText(marker,{exact:false}).first().waitFor();
 if(name==='Tree-Visualizer'||name==='Analysis'){await page.locator('textarea').fill(name==='Analysis'?'She is reading a novel.':'The boy reads a book.');await page.getByRole('button',{name:name==='Analysis'?'Analyze':'Parse',exact:true}).click();await page.locator('svg.syntax-tree').waitFor();}
 if(name==='Search')await page.getByRole('searchbox').fill('noun');
 
 if(name==='Report')await page.locator('textarea').fill('The tree for my sentence looks wrong after I tap Parse.');
 if(name==='About')await page.getByText('SR',{exact:true}).waitFor();
}
const report=[];const chosen=process.argv[2]==='smoke'?targets.filter(([n])=>['Main','Loading','Welcome','About','Tree-Visualizer','Practice','Results','Notes','Settings','Backup','Error'].includes(n)):targets;
const sizes=process.argv[3] ? [process.argv[3].split("x").map(Number)] : [[393,852]];
for(const [width,height] of sizes)for(const theme of (process.argv[4]?[process.argv[4]]:["dark","light"])){
 const ref=await browser.newContext({viewport:{width,height},javaScriptEnabled:false,colorScheme:theme,offline:true});const refPage=await ref.newPage();
 for(const [name,route,marker,step] of chosen){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,colorScheme:theme,acceptDownloads:true});const page=await context.newPage();page.setDefaultTimeout(3500);const errors=[],ext=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text());});page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(base))ext.push(r.url());});
  try{
   await seeded(page,theme,name,step);
   await page.goto(base+'/#'+route,{waitUntil:'domcontentloaded',timeout:6000});await prepare(page,name,step,marker,theme);
   await page.evaluate(()=>document.fonts.ready);if(step!==0)await page.waitForTimeout(240);
   const metrics=await page.evaluate(()=>({w:document.documentElement.scrollWidth,inner:innerWidth,theme:document.documentElement.dataset.theme,header:document.querySelector('h1')?.innerText??document.querySelector('h2')?.innerText, main:document.querySelector('main')?.scrollHeight,launch:document.querySelector('.intro-full')?'first':document.querySelector('.intro-short')?'returning':undefined}));
   const folder=path.join(out,`${width}x${height}`,theme);await fs.mkdir(folder,{recursive:true});
   await page.screenshot({path:path.join(folder,`${name}.app.png`),timeout:5000});
   const refName=theme==='dark'?name:(name==='Main'?'Light-Home':`Light-${name}`);
   await refPage.goto(`file://${cwd}/ui-reference/screens/${refName}.html`,{waitUntil:'load',timeout:5000});
   await refPage.screenshot({path:path.join(folder,`${name}.reference.png`),timeout:5000});
   report.push({name,theme,width,height,metrics,errors,ext,status:metrics.w>width||metrics.theme!==theme||errors.length||ext.length?'review':'captured'});
  }catch(e){report.push({name,theme,width,height,errors,ext,status:'error',error:String(e).slice(0,700)});}
  await context.close();
 }
 await ref.close();
}
await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,`matrix-${process.argv[3]??"393x852"}-${process.argv[4]??"both"}.json`),JSON.stringify(report,null,2));
console.log(JSON.stringify({captured:report.filter(r=>r.status==='captured').length,total:report.length,flagged:report.filter(r=>r.status!=='captured')},null,2));
await browser.close();server.httpServer.close();
