'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 for(const [width,height,locale] of [[1366,768,'en-US'],[375,812,'zh-CN']]){
   const context=await browser.newContext({viewport:{width,height},locale,hasTouch:width<500});
   const errors=[];
   const page=await context.newPage();
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
   page.setDefaultTimeout(6000);
   await page.route('http://localhost/',r=>r.fulfill({path:__dirname+'/index.html',contentType:'text/html'}));
   await page.goto('http://localhost/');
   const click=a=>page.locator('[data-do="'+a+'"]').first().click();
   const shot=async label=>{if(process.env.SHOTS)await page.screenshot({path:label+width+'.png'})};
   await shot('setup');
   await click('settings');await page.fill('#seed','CLOUD');await page.fill('#limit','1');
   await page.selectOption('#speed','0.24');await page.selectOption('#level1','2');await page.selectOption('#level3','0');
   await page.click('button[type=submit]');await click('start');await shot('game');
   if(await page.locator('[data-do=hint]').count()){await click('hint');await click('close')}
   await click('expose');
   let moves=0;
   while(moves<13){
     await page.waitForSelector('#hand .card:not(:disabled)');
     if(moves===1){await shot('play');await click('log');await click('close')}
     await page.locator('#hand .card:not(:disabled)').first().click();
     moves++;
   }
   await page.waitForSelector('[data-do=review]');await shot('result');
   const rec=await page.evaluate(()=>JSON.parse(localStorage.getItem('gongzhu-v1-active')));
   assert.equal(rec.deals[0].tricks.length,13);
   await page.reload();await click('review');
   await page.evaluate(()=>{CPU.step=CPU.play=CPU.expose=()=>{throw Error('Replay invoked strategy')}});
   await click('forward');await click('forward');
   await page.locator('#timeline').press('End');await shot('replay');
   assert.deepEqual(await page.evaluate(()=>d),rec.deals[0]);
   await click('repeat');await page.waitForSelector('[data-do=expose]');
   await page.reload();await click('settings');await click('new');await click('yes-new');
   await click('simulate');await page.waitForSelector('[data-do=review]',{timeout:60000});
   assert.deepEqual(await page.evaluate(()=>m.simulated),[true,true,true,true]);
   await click('new');await click('library');assert.equal(await page.locator('[data-do^=watch-]').count(),2);
   assert.deepEqual(errors,[]);
   console.log('PASS',locale,width,height,'human play, simulation, local history, replay and repeat');
   await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
