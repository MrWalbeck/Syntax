import fs from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const out=process.env.SYNTAX_TUTORIAL_FRAMES??'/tmp/syntax-tutorial-frames';
await fs.mkdir(out,{recursive:true});
const server=await preview({preview:{host:'127.0.0.1',port:4176,strictPort:true}});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:393,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:2});
const page=await context.newPage();
const t=Date.now();
await page.addInitScript(({t})=>{if(localStorage.getItem('CapacitorStorage.syntax.data'))return;const data={profile:{name:'Demo learner',level:'Beginner',goal:10,avatar:0,setup:true},settings:{theme:'light',size:'m',haptics:false,motion:true,sound:false,reminder:''},progress:{xp:50,completed:[],positions:{},lastLesson:'',seconds:{},days:[],streakBest:0,daily:[],built:[]},notes:[],bookmarks:[],history:[],favorites:[],custom:[],reviews:{},answers:[]};localStorage.setItem('CapacitorStorage.syntax.data',JSON.stringify({appName:'Syntax',schema:1,version:'1.2.0',data,exportedAt:new Date(t).toISOString()}));},{t});
const capture=async(id,locator)=>{await locator.first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(260);await page.screenshot({path:`${out}/${id}.png`,animations:'disabled'});};
const open=async(route)=>{await page.goto(`http://127.0.0.1:4176/#${route}`);};
try{
 await open('/learn');await capture('learn-1',page.getByText('Parts of Speech',{exact:false}));await open('/learn/u1l1');await capture('learn-2',page.getByRole('button',{name:'Examples',exact:true}));
 await open('/tools/visualizer');const input=page.getByLabel('Your sentence');await input.fill('The boy reads a book.');await capture('tree-1',input);await page.getByRole('button',{name:'Parse',exact:true}).click();await page.locator('.touch-tree').waitFor();await page.locator('main').evaluate(el=>el.scrollTop=130);await page.getByRole('button',{name:/Noun phrase: The boy/i}).click();await capture('tree-2',page.locator('svg.syntax-tree'));
 await open('/practice');await capture('practice-1',page.getByText('Quick quiz',{exact:true}));await page.getByText('Quick quiz',{exact:true}).click();await page.getByText('Question 1 of 10',{exact:true}).waitFor();if(await page.locator('.option').count()){await page.locator('.option').first().click();await page.getByRole('button',{name:'Check answer',exact:true}).click();}await capture('practice-2',page.getByText('Question 1 of 10',{exact:true}));
 await open('/profile');await capture('backup-1',page.getByText('Backup and restore',{exact:true}));await open('/profile/backup');await capture('backup-2',page.getByRole('button',{name:'Export backup file',exact:true}));
}finally{await browser.close();server.httpServer.close();}
