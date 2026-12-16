import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const cwd=process.env.SYNTAX_PROJECT??process.cwd();
const {preview}=await import(cwd+'/node_modules/vite/dist/node/index.js');
const server=await preview({root:cwd,preview:{host:'127.0.0.1',port:4189,strictPort:true}});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:393,height:852},colorScheme:'light',hasTouch:true});
const page=await context.newPage();page.setDefaultTimeout(5000);
const url='http://127.0.0.1:4189/#/';
await page.addInitScript(()=>{
 const times={}; window.syntaxLaunchTimes=times;
 const record=()=>{for(const [name,selector] of Object.entries({first:'.intro-full',returning:'.intro-short',wait:'.entry[role=status]',welcome:'.welcome'})){if(!(name in times)&&document.querySelector(selector))times[name]=performance.now();}};
 new MutationObserver(record).observe(document,{subtree:true,childList:true});
});
const elapsed=()=>page.evaluate(()=>performance.now());
let releaser;
function holdChunk(){let release;const gate=new Promise(resolve=>{release=resolve;});releaser=release;return gate;}
try{
 await page.goto(url);
 await page.locator('.intro-full').waitFor();
 await page.getByText('Understand every sentence').waitFor();
 const t=await page.evaluate(()=>syntaxLaunchTimes.welcome-syntaxLaunchTimes.first);assert.ok(t>=2300&&t<2600,`Visible first launch took ${t}ms`);
 await page.reload();
 await page.getByText('Understand every sentence').waitFor();assert.equal(await page.locator('.intro-full').count(),0);assert.ok(await elapsed()<1100);
 await page.getByRole('button',{name:'Skip',exact:true}).click();await page.getByLabel('What should we call you?').fill('Theme check');await page.getByRole('button',{name:'Light',exact:true}).click();await page.getByRole('button',{name:'Continue',exact:true}).click();await page.waitForTimeout(300);
 await page.route('**/assets/questions-*.js',async transaction=>{await holdChunk();await transaction.continue();});
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('.intro-short').waitFor();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');assert.equal(await page.locator('.intro-short h1, .intro-short .credit, .intro-short [aria-live]').count(),0);
 await page.getByText('Loading local data…').waitFor();const stop=await page.evaluate(()=>syntaxLaunchTimes.wait-syntaxLaunchTimes.returning);assert.ok(stop>=800&&stop<=1050,`Visible returning animation stopped at ${stop}ms`);assert.equal(await page.locator('.intro-short').count(),0);
 const n=await elapsed();releaser?.();await page.getByText('Theme check',{exact:true}).waitFor();const delay=await elapsed()-n;assert.ok(delay<350,`App took ${delay}ms after the asset was released`);
 console.log(JSON.stringify({firstLaunchMs:Math.round(t),returningAnimationOffMs:Math.round(stop),returningAfterLoadMs:Math.round(delay),returningTheme:'light',checkedFirstRunWithoutSetup:true}));
}finally{releaser?.();await browser.close();server.httpServer.close();}
