// Offline end-to-end replay. Real touch menus, accelerated fixed-step play,
// and throwaway local storage. CHROME can point to an installed Chromium.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(__dirname,'..','Bramble-Ball.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
 try{
  const errors=[];
  const tab=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,offline:true});
  tab.on('pageerror',e=>errors.push(e.message));
  tab.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  const ev=code=>tab.evaluate(code);
  await tab.addInitScript(()=>window.requestAnimationFrame=()=>1);
  async function load(){
    await tab.goto(url);await tab.reload();
    await ev(async()=>{await document.fonts.ready;draw()})
  }
  async function shot(name){
    const bounds=await ev(()=>{draw();return buttons.filter(b=>b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>720).map(b=>b.label)});
    assert.deepEqual(bounds,[]);
    if(process.env.STILLS)await tab.screenshot({path:path.join(process.env.STILLS,name+'.png')})
  }
  async function tap(name,want){
    const xy=await tab.evaluate(label=>{
      draw();
      const b=buttons.find(q=>q.label===label);
      if(!b)throw Error('Missing '+label+' on '+page+'  '+buttons.map(q=>q.label));
      const r=cv.getBoundingClientRect(),u=(b.x+b.w/2)/W,v=(b.y+b.h/2)/H;
      return innerHeight>innerWidth?[r.x+r.width*(1-v),r.y+r.height*u]:[r.x+r.width*u,r.y+r.height*v]
    },name);
    await tab.touchscreen.tap(...xy);
    if(want)assert.equal(await ev('page'),want,name)
  }
  async function advance(time=900,fire=true,stop=''){
    return tab.evaluate(([time,fire,stop])=>{
      const audio=ac;ac=null;
      for(let i=0;i<120*901;i++){
        if(page==='draft')selectCard(0);
        if(page==='fight'&&!sim.players[0].alive){finishBots();break}
        if(!['countdown','fight'].includes(page)||sim.time>=time)break;
        if(stop==='rage'&&sim.byId[2].enraged)break;
        keyHeld=fire;
        // FIRE follows the ball. Cover a return aimed at our gate with the
        // ordinary Burst input; the replay has no manual aiming channel.
        const p=sim.byId[0],b=sim.ball,sx=Math.sin(p.a),sz=Math.cos(p.a);
        const approach=b.vx*sx+b.vz*sz;
        const eta=(sim.R-b.x*sx-b.z*sz)/Math.max(.01,approach);
        const cross=b.x*sz-b.z*sx+eta*(b.vx*sz-b.vz*sx);
        pending=fire&&b.owner!==0&&approach>3&&eta>0&&eta<.8&&Math.abs(cross)<3.8&&!p.cd;
        update(1/120)
      }
      ac=audio;draw();
      return page
    },[time,fire,stop])
  }
  await load();await shot('cover');
  await tap('Gauntlet','gauntlet');await shot('intro');
  // Seed the three rounds without changing game variables or browser storage.
  const seeds=[3,6,1];
  await tab.evaluate(seq=>{
    window.oldRandom=Math.random;
    Math.random=()=>seq.length?seq.shift()/4294967296:oldRandom()
  },seeds);
  await tap('3-ROUND SPRINT','guide');await ev('Math.random=oldRandom');
  await tap('START MATCH','countdown');await advance(3);
  assert.deepEqual(await ev('run.seeds'),seeds);
  await shot('scrapjaw');
  assert.equal(await advance(),'pit');
  const first=await ev('snapshot(profile)');
  assert.equal(first.gauntlet.stage,2);assert.equal(first.games,1);
  const carry=first.gauntlet.carry;
  assert.ok(carry.evolved.length>0&&carry.level>1);
  assert.equal(carry.hp,Math.min(carry.maxHp,(await ev('sim.players[0].hp'))+2));
  assert.equal(first.points,first.gauntlet.scrap);assert.equal(first.xp,first.gauntlet.xp);
  await ev('resolveMatch()');assert.deepEqual(await ev('profile'),first);
  await shot('pit1');
  await tap('CRYSTAL MILL','pit');await tap('SAVE & EXIT','home');await load();
  await tap('Gauntlet','pit');assert.equal(await ev('pitPick'),2);
  await tap('DART ESCORT','pit');await tap('PIT ARMOR','pit');await tap('SAVE & EXIT','home');
  await tap('WORKSHOP','garage');await tap('RIG 2','garage');await tap('back','home');
  await tap('Battle','countdown');await tap('pause','pause');await tap('LEAVE MATCH','leave');await tap('LEAVE','home');
  assert.deepEqual(await ev('checkpoint()'),first.gauntlet);
  await tap('Gauntlet','pit');await tap('FIGHT ROUND 2','countdown');
  assert.equal(await ev('profile.rig'),1);
  const next=await ev('sim.crewState()');
  assert.deepEqual(next,{...carry,hp:carry.hp+1,maxHp:carry.maxHp+1,perks:{plates:1,mills:0,escorts:0}});
  assert.equal(await ev('sim.players.filter(q=>q.elite).length'),3);
  console.log('PASS round clear, single payout, repairs, pit reload, independent Workshop rigs and Quick Battle, complete crew carryover');
  await advance(9);await tap('pause','pause');await tap('FIELD ROSTER','army');
  assert.equal(await ev('branchPick'),'Brute');await tap('back','pause');
  await tap('SAVE & EXIT','home');await load();
  await tap('Gauntlet','gauntlet');await tap('RESUME ROUND 2','countdown');
  assert.equal(await ev('sim.time'),0);assert.deepEqual(await ev('sim.crewState()'),next);
  const spawn=await ev('sim.players.slice(1).map(p=>p.a)');
  await advance(2.1);await shot('league');
  assert.notDeepEqual(await ev('sim.players.slice(1).map(p=>p.a)'),spawn,'Bots move after resuming a saved round');
  await advance(18.3);await shot('ironfight');
  assert.equal(await advance(),'pit');await shot('pit2');
  assert.equal(await ev('profile.wins'),2);
  const second=await ev('snapshot(profile)');
  await tap('FACE GRINDMAW','countdown');await shot('bossIntro');
  assert.deepEqual(await ev('[sim.stage,sim.mode,sim.players.length,sim.players[0].maxHp,sim.byId[2].hp]'),[3,'grindmaw',2,8,8]);
  await advance(2.75);await shot('redline');
  assert.ok(await ev("sim.byId[2].warning>0&&sim.byId[2].power==='REDLINE'"));
  await advance(5.9);await shot('raid');
  assert.ok(await ev("sim.byId[2].warning>0&&sim.byId[2].power==='RAID'"));
  await advance(7.25);await shot('raiders');assert.ok(await ev('sim.minions.some(m=>m.raider)'));
  await advance(900,true,'rage');await shot('rage');assert.ok(await ev('sim.byId[2].enraged'));
  await advance((await ev('sim.time'))+7);await shot('rageRaid');
  assert.equal(await advance(),'end');await shot('result');
  assert.ok(await ev('sim.stats.casts>0'));
  const final=await ev('snapshot(profile)');
  assert.equal(final.games,3);assert.equal(final.wins,3);assert.equal(final.gauntletWins,1);assert.equal(final.gauntletBest,3);
  assert.equal(final.gauntlet,undefined);
  assert.equal(final.points-second.points,await ev('sim.stats.kills+3*sim.stats.goals+15+100'));
  assert.equal(final.xp-second.xp,await ev('35+min(45,sim.stats.kills)+min(25,sim.stats.crystals)+40+25'));
  assert.deepEqual(await ev('[result.scrap,result.xp]'),[final.points,final.xp]);
  await ev('resolveMatch()');await load();assert.deepEqual(await ev('profile'),final);
  console.log('PASS saved round restart, paid stages, two armor perks, both boss powers and rage, single champion bonus and final persistence');
  await tap('Gauntlet','gauntlet');await tap('START GAUNTLET','countdown');
  await tap('pause','pause');await tap('END RUN','leave');await tap('KEEP PLAYING','countdown');
  await tap('pause','pause');await tap('END RUN','leave');await tap('LEAVE','home');
  assert.deepEqual(await ev('profile'),final);
  await tab.evaluate(s=>{selectRig(0);openRun();beginRun(s)},seeds);
  assert.equal(await advance(900,false),'end');
  assert.ok(await ev("!result.win&&!checkpoint()&&run.clears===0"));
  await tap('NEW GAUNTLET','gauntlet');await tap('back','home');
  await tap('Battle','countdown');
  assert.ok(await ev('!run&&!sim.stage&&sim.players[0].level===1&&sim.players[0].maxHp===6'));
  console.log('PASS forfeit confirmation, defeat clears checkpoint, fresh quick match after run');
  assert.deepEqual(errors,[]);
  console.log('PASS offline run with no external requests or script errors')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
