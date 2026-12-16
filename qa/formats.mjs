import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright-core';
const cwd=process.env.SYNTAX_PROJECT??process.cwd(),out=process.env.SYNTAX_QA_DIR??'/downloads/syntax-final-qa';
const {preview}=await import(cwd+'/node_modules/vite/dist/node/index.js');
const port=4190,base=`http://127.0.0.1:${port}`;
const bank=JSON.parse(await fs.readFile(`${cwd}/src/content/question-bank.json`,'utf8'));
const fixtures=['mcq','truefalse','label-node','choose-tree','fill-label','match','order'].map(type=>bank.find(q=>q.type===type));
assert.ok(fixtures.every(Boolean));
const server=await preview({root:cwd,preview:{host:'127.0.0.1',port,strictPort:true}});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
await fs.mkdir(out,{recursive:true});const results=[];
try{
for(const fixture of fixtures){
 const theme=['match','fill-label','truefalse'].includes(fixture.type)?'light':'dark';
 const context=await browser.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true,colorScheme:theme});const page=await context.newPage();page.setDefaultTimeout(5000);
 await page.addInitScript(({q,theme})=>{
  const state={appName:'Syntax',schema:1,version:'1.0.0',exportedAt:new Date().toISOString(),data:{profile:{name:'Study check',avatar:0,level:'Beginner',goal:10,setup:true},settings:{theme,size:'m',motion:false,haptics:false,sound:false,reminder:''},progress:{xp:0,completed:[],positions:{},lastLesson:'',seconds:{},days:[],streakBest:0,daily:[],built:[]},notes:[],bookmarks:[],history:[],favorites:[],custom:[],reviews:{},answers:[{id:q.id,topic:q.topic,correct:false,when:Date.now()}]}};
  localStorage.setItem('CapacitorStorage.syntax.data',JSON.stringify(state));localStorage.setItem('syntax.theme.hint',theme);
 },{q:fixture,theme});
 await page.goto(base+'/#/practice/quiz/mistakes');await page.getByText('Question 1 of 1',{exact:true}).waitFor();
 if(fixture.type==='match'){for(const [term,definition] of fixture.pairs){const group=page.locator('details.match-item').filter({has:page.getByText(term,{exact:true})});await group.locator('summary').click();await group.getByRole('button',{name:definition,exact:true}).click();}}
 else if(fixture.type==='order'){for(const option of fixture.options)await page.getByRole('button',{name:option,exact:true}).click();}
 else if(fixture.type==='fill-label')await page.getByLabel('Phrase label').fill(String(fixture.answer));
 else{const chosen=fixture.options[fixture.answer];await page.locator('.option').filter({hasText:chosen}).first().click();}
 await page.getByRole('button',{name:'Check answer',exact:true}).click();
 await page.getByText('Correct',{exact:true}).waitFor();await page.getByRole('button',{name:'See results',exact:true}).waitFor();
 const w=await page.evaluate(()=>document.documentElement.scrollWidth);assert.ok(w<=360,`${fixture.type} caused overflow`);
 if(fixture.type==='choose-tree'||fixture.type==='match'){await page.locator('main').evaluate(el=>el.scrollTop=0);await page.screenshot({path:`${out}/practice-${fixture.type}.png`});}
 await page.getByRole('button',{name:'See results',exact:true}).click();await page.getByText('1/1',{exact:true}).waitFor();results.push({type:fixture.type,id:fixture.id,theme,score:'1/1'});await context.close();
}
await fs.writeFile(`${out}/formats.json`,JSON.stringify(results,null,2));console.log(results);
}finally{await browser.close();server.httpServer.close();}
