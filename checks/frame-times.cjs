// Diagnostic only. Pass one or more assembled pages and run on an idle machine.
// Each trial starts in a fresh context. The timer excludes deferred GPU work.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),path=require('node:path');
function percentile(values,p){
  if(!values.length)throw Error('No frames captured');
  const sorted=values.slice().sort((a,b)=>a-b);
  return Number(sorted[Math.floor(sorted.length*p)].toFixed(1))
}
async function measure(browser,file){
  const tab=await browser.newPage({viewport:{width:850,height:393},deviceScaleFactor:2.75,isMobile:true,hasTouch:true,offline:true});
  const errors=[];
  tab.on('pageerror',e=>errors.push(e.message));
  try{
    await tab.addInitScript(()=>{
      Math.random=()=>100/4294967296;
      const next=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=run=>next(t=>{
        if(!window.samples)return run(t);
        const start=performance.now();
        run(t);
        window.samples.push({page,start,elapsed:performance.now()-start,age:sim.time})
      })
    });
    await tab.goto(pathToFileURL(path.resolve(file)).href);
    const point=await tab.evaluate(()=>{
      profile.sound=true;profile.helped=true;
      window.samples=[];
      const q=buttons.find(b=>b.label==='Battle'),r=cv.getBoundingClientRect();
      return [r.x+r.width*(q.x+q.w/2)/W,r.y+r.height*(q.y+q.h/2)/H]
    });
    await tab.waitForTimeout(500);
    await tab.touchscreen.tap(...point);
    await tab.evaluate(()=>{keyHeld=true});
    await tab.waitForFunction(()=>page==='draft'||sim.time>=4.25||page==='end',null,{timeout:70000});
    if(errors.length)throw Error(errors.join(', '));
    const data=await tab.evaluate(()=>window.samples);
    const first=data.find(f=>f.page==='countdown');
    const early=[],later=[];
    for(let i=1;i<data.length;i++){
      const f=data[i];
      if(f.page==='fight')(f.age<1.5?early:later).push(f.start-data[i-1].start)
    }
    console.log(path.basename(file),{
      firstCountdownCallbackMs:Number(first.elapsed.toFixed(1)),
      earlyIntervalMedianMs:percentile(early,.5),
      earlyIntervalP95Ms:percentile(early,.95),
      laterIntervalMedianMs:percentile(later,.5)
    })
  }finally{await tab.close()}
}
(async()=>{
  const files=process.argv.slice(2);
  if(!files.length)files.push(path.resolve(__dirname,'..','Bramble-Ball.html'));
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    for(const file of files)await measure(browser,file)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
