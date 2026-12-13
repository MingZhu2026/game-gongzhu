const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try {
 for(const reduced of [false,true]){
 const page=await b.newPage({viewport:{width:375,height:812},locale:'zh-CN',reducedMotion:reduced?'reduce':'no-preference'});
 await page.route('http://localhost/',r=>r.fulfill({path:__dirname+'/index.html',contentType:'text/html'}));
 await page.goto('http://localhost/');
 await page.evaluate(()=>{
   mode='live';paused=true;
   m=G.start({...options,grand:true,expose:false},'reactions');
   while(!m.deals[0].totals)CPU.step(m);
   d=m.deals[0];
 });
 const moods=await page.evaluate(()=>{
   const check=(taken,win=1)=>trickMood({tricks:[{win}],taken:[[],taken],shown:[]},1);
   return [check([0,1,2,3]),check([36,0,1,2]),check([22,0,1,2]),check([22,36,1,2]),check([8,0,1,2]),check([36,0,1,2,8,3,4,5]),check([22,0,1,2],2),check([...Array.from({length:13},(_,i)=>39+i),0,1,2])];
 });
 assert.deepEqual(moods,['','cry','laugh','','laugh','cry','','laugh']);
 for(const mood of ['laugh','cry']){
  await page.evaluate(mood=>{
    d.tricks.at(-1).win=2;d.turn=2;d.taken[2]=[mood==='laugh'?22:36,1,2,3];
    last=true;render();clearTimeout(delay);
  },mood);
  const img=page.locator('.s2 .portrait.'+mood+' .animal');
  assert.equal(await img.count(),1);
  assert.equal(await img.evaluate(el=>getComputedStyle(el).animationName),reduced?'none':mood==='laugh'?'chuckle':'sob');
  assert.equal(await page.locator('.seat .portrait:is(.cry,.laugh)').count(),1);
 }
 await page.evaluate(()=>{last=false;render();clearTimeout(delay);resultPanel()});
 assert.equal(await page.locator('.seat .portrait:is(.cry,.laugh)').count(),0);
 assert.equal(await page.locator('.scorer .portrait').count(),3);
 assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
 await page.close();
 }
 console.log('PASS • reactions, neutral tricks, modifiers, reduced motion and results');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
