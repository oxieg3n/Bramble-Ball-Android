// Real Chromium touch/keyboard input. Drive fixed simulation ticks directly
// so the 1.5 second boundary can be checked without a wall-clock tolerance.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','Bramble-Ball.html'))).href;

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({viewport:{width:850,height:393},hasTouch:true,isMobile:true,offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    await tab.addInitScript(()=>{window.requestAnimationFrame=()=>1;Math.random=()=>8/4294967296});
    await tab.goto(url);
    const ev=code=>tab.evaluate(code);
    const point=label=>tab.evaluate(label=>{
      draw();
      const b=buttons.find(b=>b.label===label);
      if(!b)throw Error('Missing '+label+' on '+page);
      const r=cv.getBoundingClientRect();
      return [r.x+r.width*(b.x+b.w/2)/W,r.y+r.height*(b.y+b.h/2)/H]
    },label);
    const tap=async name=>tab.touchscreen.tap(...await point(name));
    const ticks=n=>tab.evaluate(n=>{for(let i=0;i<n;i++)update(1/120)},n);
    const state=()=>ev(()=>{
      const p=sim.players[0];
      return {page,mag:p.magazine,cap:p.capacity,left:p.reloadLeft,held:tracking(),time:sim.time,
        shots:log.filter(e=>e[0]==='shot').length,starts:log.filter(e=>e[0]==='reloadstart').length}
    });
    for(const label of ['sound','MISSIONS','First strike','DEPLOY','START MATCH'])await tap(label);
    await ev(()=>{
      for(let i=0;i<300&&page==='countdown';i++)update(1/120);
      window.log=[];
      const event=sim.event.bind(sim);
      sim.event=(type,target,id,text)=>{
        if(id===0&&['shot','reloadstart','reloadend'].includes(type))log.push([type,sim.time]);
        return event(type,target,id,text)
      }
    });
    const full=await state();
    assert.equal(full.page,'fight');assert.equal(full.mag,full.cap);assert.ok(full.mag>0);
    await tap('RELOAD');await ticks(1);
    assert.equal((await state()).starts,0,'Full magazine reloaded');

    const cdp=await tab.context().newCDPSession(tab);
    const touches=new Map();
    async function down(name,id){
      const [x,y]=await point(name);
      touches.set(id,{x,y,id});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...touches.values()]})
    }
    async function up(id){
      const p=touches.get(id);touches.delete(id);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[p]})
    }
    // A natural card draft freezes the fight and releases FIRE. Count only
    // active simulation ticks, then pick a card and begin a new touch hold.
    // Waiting in the draft must not consume any of the reload's 180 ticks.
    let drafts=0;
    async function playTicks(n){
      while(n>0){
        const advanced=await tab.evaluate(n=>{
          let count=0;
          for(;count<n&&page==='fight';count++)update(1/120);
          return {count,page}
        },n);
        n-=advanced.count;
        if(advanced.page==='draft'){
          const draft=await state(),fireHeld=touches.has(1);
          assert.ok(!draft.held,'Draft retained the firing input');
          await ticks(180);assert.deepEqual(await state(),draft);
          if(fireHeld)await up(1);
          await tab.keyboard.press('1');
          assert.equal((await state()).page,'fight');
          if(fireHeld)await down('FIRE',1);
          drafts++
        }else assert.equal(advanced.page,'fight');
      }
    }
    await down('FIRE',1);
    await ev(()=>{for(let i=0;i<900&&page==='fight'&&!sim.players[0].reloadLeft;i++)update(1/120)});
    const empty=await state();
    assert.equal(empty.mag,0);assert.equal(empty.left,1.5);assert.equal(empty.starts,1);
    assert.ok(empty.held&&empty.shots>=full.cap);
    await playTicks(179);
    const last=await state();
    assert.ok(last.left>0&&last.left<.009,JSON.stringify({empty,last}));assert.equal(last.shots,empty.shots);
    await playTicks(1);
    const fired=await state();
    assert.ok(fired.held&&fired.shots>empty.shots&&fired.left===0);
    assert.ok(Math.abs(fired.time-empty.time-1.5)<1e-7);
    assert.ok(fired.mag>0&&fired.mag<fired.cap);
    assert.ok(drafts>0,'Expected the natural draft during the first refill');
    console.log('PASS natural draft freeze, no shot for 179 active ticks, FIRE resumes at exactly 1.5 active seconds');

    await down('RELOAD',2);await up(2);await playTicks(1);
    const manual=await state();
    assert.equal(manual.left,1.5);assert.equal(manual.starts,2);
    assert.ok(manual.held);assert.equal(manual.shots,fired.shots);
    await playTicks(60);await down('RELOAD',2);await up(2);await playTicks(1);
    assert.equal((await state()).starts,2,'Repeated tap restarted reload');
    await up(1);await tap('pause');
    const paused=await state();
    assert.equal(paused.page,'pause');assert.ok(!paused.held&&paused.left>0&&paused.left<1);
    await ticks(240);assert.deepEqual(await state(),paused);
    await tap('RESUME');await playTicks(119);
    const restored=await state();
    assert.equal(restored.left,0);assert.equal(restored.mag,full.cap);assert.equal(restored.shots,fired.shots);
    console.log('PASS simultaneous FIRE and RELOAD, repeated tap, paused timer and refill after resume');

    await tab.keyboard.down('Space');await playTicks(1);
    const partial=await state();
    assert.ok(partial.mag>0&&partial.mag<partial.cap);
    await tab.keyboard.press('r');await playTicks(1);
    const key=await state();
    assert.equal(key.left,1.5);assert.equal(key.starts,3);assert.equal(key.shots,partial.shots);
    await tab.keyboard.up('Space');await playTicks(180);
    assert.equal((await state()).mag,full.cap);assert.equal((await state()).shots,partial.shots);
    assert.equal(await ev(()=>log.filter(q=>q[0]==='reloadend').length),3);
    assert.deepEqual(errors,[]);
    console.log('PASS keyboard R starts a partial refill, no phantom shots or network requests')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
