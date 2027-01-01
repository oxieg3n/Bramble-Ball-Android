// Optional. Requires Playwright, with Chromium installed or CHROME pointing at a local binary.
// This script uses throwaway browser profiles and never writes to a phone.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(__dirname,'..','Bramble-Ball.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
 try{
  const errors=[],network=[];
  const context=await browser.newContext({viewport:{width:850,height:393},hasTouch:true,isMobile:true,offline:true});
  let page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
  await page.addInitScript(()=>{Math.random=()=>100/4294967296});
  await page.goto(url);
  await page.waitForFunction(()=>buttons.length>0);
  const ev=code=>page.evaluate(code);
  const screen=async name=>page.waitForFunction(n=>page===n&&buttons.length>0,name,{timeout:3000});
  async function btn(label){
    let xy=await page.evaluate(label=>{
      const b=buttons.find(q=>q.label===label);
      if(!b)throw new Error('No control '+label+' on '+page+' ('+buttons.map(q=>q.label)+')');
      const r=cv.getBoundingClientRect(),u=(b.x+b.w/2)/W,v=(b.y+b.h/2)/H;
      return innerHeight>innerWidth?[r.x+r.width*(1-v),r.y+r.height*u]:[r.x+r.width*u,r.y+r.height*v]
    },label);
    return xy.map(Math.round)
  }
  async function tap(label){const xy=await btn(label);await page.touchscreen.tap(...xy);await page.waitForTimeout(110)}
  const legacy={slots:['shield','heavy','dartgun'],owned:['shield','heavy','dartgun','standard','repair','armor','pulse','burst'],ammo:'standard',active:'repair',passive:'armor',wins:1,games:3,xp:321,points:70,done:[0,2],sound:true,helped:true};
  await page.evaluate(data=>localStorage.setItem(key,JSON.stringify(data)),legacy);
  await page.reload();await screen('home');
  assert.deepEqual(await ev("JSON.parse(localStorage.getItem(key+'.preGrid'))"),legacy);
  assert.deepEqual(await ev('profile.grid.slice(0,5)'),['shield','','heavy','','dartgun']);
  for(let i of ['ammo','active','passive','wins','games','xp','points','done','helped'])assert.deepEqual(await ev('profile.'+i),legacy[i]);
  assert.ok(await ev("profile.owned.includes('heavy')&&profile.owned.includes('repair')&&profile.rigs.length===3&&profile.rig===0"));
  await page.reload();await screen('home');
  assert.deepEqual(await ev("JSON.parse(localStorage.getItem(key+'.preGrid'))"),legacy);
  assert.equal(await ev("profile.grid[2]"),'heavy');
  console.log('PASS legacy profile conversion, local backup, inventory and persistence');
  await ev("localStorage.removeItem(key);localStorage.removeItem(key+'.preGrid')");
  await page.reload();await screen('home');
  await tap('WORKSHOP');await screen('garage');
  const cdp=await context.newCDPSession(page);
  const touches=new Map();
  const send=(type)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...touches.values()]});
  const touchStart=async (x,y,id=1)=>{
    touches.set(id,{x,y,id});
    await send('touchStart');
    return {move:async(x,y)=>{touches.set(id,{x,y,id});await send('touchMove')},
      end:async()=>{const point=touches.get(id);touches.delete(id);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[point]})}};
  };
  const extraTap=async label=>{let t=await touchStart(...await btn(label),2);await t.end()};
  const drag=async(from,to)=>{
    const finger=await touchStart(...await btn(from));
    await finger.move(...await btn(to));await finger.end();await page.waitForTimeout(110);
  };
  const original=await ev('profile.grid');
  assert.equal(original.length,15);
  assert.ok(await ev('starters().every(r=>validRig(r,profile))'));
  await drag('slot 0','slot 14');
  assert.deepEqual(await ev('[profile.grid[0],profile.grid[14]]'),['','shield']);
  await tap('VIEW RIG');assert.ok(await ev('preview'));await tap('EDIT GRID');
  await tap('UNDO');assert.deepEqual(await ev('profile.grid'),original);
  await drag('part shield','slot 14');
  assert.equal(await ev('power(profile.grid)'),14);
  await drag('part plate','slot 10');
  assert.equal(await ev('profile.grid[10]'),'');
  assert.equal(await ev('profile.grid[14]'),'shield');
  await tap('slot 14');await tap('REMOVE');
  await tap('slot 1');await tap('REMOVE');await tap('slot 3');await tap('REMOVE');
  assert.equal(await ev('profile.grid[3]'),'dartgun');
  await tap('UNDO');assert.deepEqual(await ev('profile.grid'),original);
  await tap('slot 14');await tap('part coil');await tap('FIT PART');
  assert.equal(await ev('profile.grid[14]'),'coil');
  await tap('Army');await screen('army');
  for(const branch of ['Infantry','Mechanized','Engineering','Scavenging','Leadership','Beasts']) {
    await tap(branch);assert.equal(await ev('ThornSim.branches[branchPick].name'),branch);
  }
  await tap('EQUIP RIDER');await screen('garage');
  await tap('RIG 2');assert.equal(await ev('profile.branch'),'Runner');
  await tap('RIG 3');assert.equal(await ev('profile.branch'),'Smith');
  await tap('RIG 1');assert.equal(await ev('profile.branch'),'Rider');
  await page.reload();await screen('home');
  assert.deepEqual(await ev('[profile.grid[14],profile.branch,profile.rig]'),['coil','Rider',0]);
  console.log('PASS rearrange, preview, validate, undo, choose branches and persist three independent rigs');
  await tap('Battle');await screen('guide');await tap('START MATCH');await screen('countdown');
  const hold=await touchStart(...await btn('FIRE'));
  await extraTap('Lane 0');
  await extraTap('BURST');
  await screen('fight');await page.waitForTimeout(320);
  assert.ok(await ev('sim.players[0].firing && sim.focus===0 && sim.stats.casts===1'));
  await ev("window.dispatchEvent(new Event('thornshiftpause'))");await screen('pause');await hold.end();
  const stopped=await ev('sim.time');await page.waitForTimeout(100);
  assert.equal(await ev('sim.time'),stopped);
  assert.ok(await ev('!tracking()&&!pending&&fireId===null'));
  await tap('FIELD ROSTER');await screen('army');await tap('Infantry');
  assert.ok(await ev("!buttons.some(b=>b.label.startsWith('EQUIP')) && sim.players[0].branch==='Rider'"));
  await tap('BACK');await screen('pause');assert.equal(await ev('sim.time'),stopped);
  await tap('RESUME');await screen('fight');
  const shot=await touchStart(285,177);await shot.move(550,202);
  await page.waitForTimeout(95);
  assert.ok(await ev('!sim.players[0].firing && !tracking()'));
  assert.ok(await ev('Math.abs(sim.players[0].aim-bearingTo(sim.players[0],sim.ball.x,sim.ball.z))<1e-8'));
  await shot.end();
  console.log('PASS real browser touch events, simultaneous fire, lane, active, ignored arena drag, pause and resume');
  // Fast-forward fixed ticks with regular held inputs, never assigning XP or game outcomes.
  await ev("keyHeld=true;sim.focus=1;for(let i=0;i<800&&page==='fight';i++)update(1/30);draw()");
  await screen('draft');
  assert.deepEqual(await ev("sim.cards.slice(0,2).map(q=>[q.kind,q.tag])"),[['Rider','PATH'],['Rider','PATH']]);
  let before=await ev('sim.players[0].level');
  await page.keyboard.press('1');
  assert.equal(await ev('sim.focus'),1);
  assert.equal(await ev('sim.players[0].level'),before+1);
  await ev("for(let i=0;i<10000&&page!=='end';i++){if(page==='draft')selectCard(0);if(!sim.players[0].alive){finishBots();break}keyHeld=true;update(1/30)}draw()");
  await screen('end');let result=await ev('[profile.xp,profile.games,profile.points,sim.players.filter(p=>p.alive).length]');
  assert.ok(result[0]>0&&result[1]===1&&result[3]===1);
  await page.reload();await screen('home');
  assert.deepEqual(await ev('[profile.xp,profile.games,profile.points]'),result.slice(0,3));
  console.log('PASS real card draft, keyboard lane isolation, last collector and offline career save');
  await page.setViewportSize({width:393,height:850});await page.waitForTimeout(175);
  await tap('MISSIONS');await screen('jobs');await tap('Sentinel');await tap('DEPLOY');await screen('countdown');
  assert.equal(await ev('sim.mode'),'boss');
  console.log('PASS portrait input transform and mission deployment');
  await ev("go('fight');draw();");
  // Seeded end-to-end runs exercise all mission checks with real card draws.
  const data=await ev(`(()=>{
    const out=[];
    for(let j=0;j<jobs.length;j++){
      for(let seed=100;seed<114;seed++){
        start(j);sim=new ThornSim({...profile,mode:jobs[j][1],seed});sim.focus=1;go('fight');
        for(let step=0;step<10000&&page!=='end';step++) {
          if(page==='draft')selectCard(Math.max(0,sim.cards.findIndex(q=>q.tag==='FUSION')));
          if(!sim.players[0].alive){finishBots();break}
          keyHeld=true;update(1/30)
        }
        if(!result)throw Error('No terminal state');
        if(result.success){out.push([j,seed,sim.stats.crystals]);break}
      }
    }
    home();draw();return out;
  })()`);
  console.log('Mission, seed, delivered',JSON.stringify(data));assert.equal(data.length,8);
  await tap('WORKSHOP');await tap('slot 1');await tap('part heavy');
  const beforeCost=await ev('profile.points');
  await tap('BUY & FIT   45');assert.equal(await ev('profile.points'),beforeCost-45);
  assert.equal(await ev('profile.grid[1]'),'heavy');
  let points=await ev('profile.points');
  await tap('FITTED');assert.equal(await ev('profile.points'),points);
  await page.reload();await screen('home');
  assert.equal(await ev('profile.grid[1]'),'heavy');
  assert.equal(await ev('profile.done.length'),8);
  await tap('WORKSHOP');await tap('RIG 2');await tap('slot 0');await tap('part heavy');await tap('FIT PART');
  assert.equal(await ev('profile.points'),points);
  assert.equal(await ev('profile.grid[0]'),'heavy');
  for(const [category,choice] of [['AMMO','Piercer'],['ACTIVE','Haste'],['PASSIVE','Battery']]){await tap(category);await tap(choice)}
  await tap('RIG 1');
  assert.deepEqual(await ev('[profile.ammo,profile.active,profile.passive]'),['standard','burst','armor']);
  await tap('RIG 2');await page.reload();await screen('home');
  assert.deepEqual(await ev('[profile.ammo,profile.active,profile.passive]'),['pierce','haste','charge']);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS all missions, unlocks, single purchase, no page errors or HTTP requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
