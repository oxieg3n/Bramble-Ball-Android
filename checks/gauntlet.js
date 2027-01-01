/* Run node checks/gauntlet.js from the project root. No external packages. */
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
const DT=1/120;
const check=(name,run)=>{run();console.log('PASS',name);};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const grid=Array.from({length:15},(_,i)=>({
  0:'shield',1:'pulse',2:'relay',3:'dartgun',7:'plate',12:'coil'
})[i]||'');
const rig={branch:'Brute',grid,ammo:'standard',active:'burst',passive:'armor'};
const make=(stage,extra={})=>new ThornSim({...rig,seed:1,stage,...extra});
const clone=x=>JSON.parse(JSON.stringify(x));
const units=(s,team)=>s.minions.filter(m=>m.team===team && m.hp>0 && m.ttl===Infinity);
const human=s=>s.byId[0];

function impact(s,id) {
  const p=s.byId[id],r=s.R-s.ball.r-.01;
  Object.assign(s.ball,{
    x:r*Math.sin(p.a),z:r*Math.cos(p.a),
    vx:12*Math.sin(p.a),vz:12*Math.cos(p.a),
    owner:id===0?2:0,grace:0
  });
  s.tickBall(DT);
}

check('Quick matches ignore stage perks. Stage one retains normal arena physics',()=>{
  for (const mode of ['arena','duel','boss','boss2']) {
    const s=make(undefined,{mode,perks:{plates:2,mills:2,escorts:2}});
    assert.equal(s.stage,0);
    assert.equal(s.mode,mode);
    assert.equal(human(s).maxHp,6);
    assert.equal(units(s,0).length,4);
    assert.equal(human(s).mills,0);
  }
  const quick=make(0),g=make(1);
  for(let i=0;i<320;i++){
    const input={move:.13,fire:true};
    quick.step(DT,input);
    g.step(DT,input);
  }
  assert.deepEqual(g.ball,quick.ball);
  assert.deepEqual(g.stats,quick.stats);
  assert.deepEqual(g.crewState(),quick.crewState());
  assert.ok(g.players.every(p=>!p.elite && !p.boss));
});

check('Stage two collects three fresh elite crews and leaves the human rig alone',()=>{
  const s=make(2);
  assert.deepEqual(s.players.map(p=>p.name),['You','Ironhide','Rivet','Blitz']);
  assert.ok(!human(s).elite && !human(s).boss);
  for(const p of s.players.slice(1)) {
    assert.ok(p.elite && !p.boss && !p.grindmaw);
    assert.equal(p.hp,5);
    assert.equal(p.level,1);assert.equal(p.xp,0);
    assert.equal(Object.keys(p.branches).length,2);
    assert.ok(units(s,p.id).some(m=>m.kind===p.second));
    const i=p.mounts.indexOf('pulse')>=0?p.mounts.indexOf('pulse'):0;
    p.reload[i]=1;
    s.tickPlayer(p,.1,{});
    near(p.reload[i],.89);
  }
});

check('Crew snapshots detach completely and transport only permanent units',()=>{
  const a=make(1);
  impact(a,0);
  const p=human(a),brute=units(a,0).find(m=>m.kind==='Brute');
  a.nextWave();
  a.wound(brute,100,1);
  assert.ok(p.respawns.length>0);
  assert.ok(a.crystals.length>0);
  const saved=a.crewState();
  assert.deepEqual(clone(saved),saved);
  assert.equal(saved.hp,5);
  assert.equal(saved.roster.length,4);
  saved.branches.Brute.path=0;
  saved.deck.fake=3;
  saved.roster[0].kind='Captain';
  saved.evolved.push('Captain');
  saved.perks.escorts=2;
  assert.equal(p.branches.Brute.path,-1);
  assert.ok(!p.deck.fake && !p.evolved.length && !a.perks.escorts);
  assert.equal(p.roster[0].kind,'Ward');
  const supply=a.crewState(),copy=clone(supply);
  const b=make(2,{carry:supply});
  assert.deepEqual(copy,b.crewState());
  assert.equal(units(b,0).length,4);
  assert.ok(!b.crystals.length && !b.shots.length && !human(b).respawns.length);
  assert.ok(units(b,0).every(m=>!m.cargo && m.hp===m.maxHp));
  human(b).branches.Brute.path=1;
  human(b).roster[0].kind='Runner';
  assert.deepEqual(supply,copy);
});

check('Plates, mills and escorts are cumulative with no duplicate grants or healing',()=>{
  const a=make(1);
  impact(a,0);
  impact(a,0);
  const perks={plates:1,mills:1,escorts:1};
  const b=make(2,{carry:a.crewState(),perks});
  assert.equal(human(b).hp,4);
  assert.equal(human(b).maxHp,7);
  assert.equal(human(b).mills,1);
  assert.equal(units(b,0).filter(m=>m.kind==='Dart').length,2);
  const saved=clone(b.crewState());
  const c=make(3,{carry:saved,perks});
  assert.deepEqual(c.crewState(),saved);
  assert.equal(human(c).mills,1);
  const d=make(3,{carry:saved,perks:{plates:2,mills:2,escorts:2}});
  assert.equal(human(d).hp,4);
  assert.equal(human(d).maxHp,8);
  assert.equal(human(d).mills,2);
  assert.equal(units(d,0).filter(m=>m.kind==='Dart').length,3);
  const deposited=units(d,0)[0];
  deposited.cargo=2;deposited.x=0;deposited.z=d.R-.8;
  d.deposit(deposited,human(d));
  assert.equal(d.stats.crystals,2);
  near(human(d).xp,3);
  const e=make(3,{carry:d.crewState()});
  assert.deepEqual(e.crewState(),d.crewState());
  assert.equal(e.crewState().roster.filter(u=>u.escort).length,2);
});

check('Grindmaw alternates two fully telegraphed powers, doubles raids and strengthens Redline',()=>{
  const s=make(3,{mode:'arena'}),p=s.byId[2];
  assert.equal(s.mode,'grindmaw');
  assert.equal(s.R,8.5);
  assert.equal(s.players.length,2);
  assert.ok(p.grindmaw && p.boss && !p.enraged && !p.elite);
  assert.equal(p.name,'GRINDMAW');
  assert.equal(p.hp,8);
  const roster=clone(p.roster);
  let elapsed=0;
  function next(expected) {
    let warning=0;
    const before=s.minions.length;
    s.events.length=0;
    for(let tick=0;tick<1200;tick++){
      s.grindAttack(p,DT);
      elapsed+=DT;
      if (p.warning>0) {assert.equal(p.power,expected);warning++;}
      if (s.events.some(e=>e.type==='special')) break;
    }
    const e=s.events.find(v=>v.type==='special');
    assert.equal(e.text,expected);
    assert.equal(e.id,2);
    assert.ok(warning>=179 && warning<=181);
    assert.equal(human(s).hp,human(s).maxHp);
    assert.equal(human(s).xp,0);
    if (expected==='REDLINE') {
      near(Math.hypot(s.ball.vx,s.ball.vz),p.enraged?20:16);
      assert.ok(s.ball.vz>0);
      assert.equal(s.ball.owner,2);
    } else {
      const party=s.minions.slice(before);
      assert.equal(party.length,p.enraged?4:2);
      assert.ok(party.every(m=>m.raider && m.ttl!==Infinity));
      assert.equal(party.filter(m=>m.kind==='Runner' && m.path===1).length,party.length/2);
      assert.equal(party.filter(m=>m.kind==='Brute' && m.armored).length,party.length/2);
      const brute=party.find(m=>m.armored);
      const runner=party.find(m=>m.kind==='Runner');
      const carrier=units(s,0).find(m=>m.kind==='Wisp');
      s.wound(brute,2,0);
      near(brute.maxHp-brute.hp,1.3);
      Object.assign(carrier,{cargo:3,x:runner.x,z:runner.z-.5});
      s.raid(runner);
      assert.equal(carrier.cargo,0);
      assert.equal(p.xp,0);
      assert.ok(s.crystals.some(q=>q.value>=3));
    }
    assert.deepEqual(p.roster,roster);
  }
  next('REDLINE');next('RAID');assert.ok(elapsed<7.1);
  for(let i=0;i<3;i++) impact(s,2);
  assert.ok(!p.enraged && p.hp===5);
  impact(s,2);
  assert.ok(p.enraged && p.hp===4);
  assert.equal(s.events.filter(e=>e.type==='enrage').length,1);
  impact(s,2);
  assert.equal(s.events.filter(e=>e.type==='enrage').length,1);
  const start=elapsed;
  next('REDLINE');next('RAID');
  assert.ok(elapsed-start<9);
  assert.equal(human(s).xp,0);
});

// Public input replay. Uses the actual stock rig, FIRE and defensive Burst. This
// test never sets HP, XP, score, cards, minion stats, timing or boss phase.
check('Rig 1 uses FIRE and defensive Burst to clear three stages without a heal, perk, or injected reward',()=>{
  let carry=null;
  // Keep the original seeds. FIRE tracks the ball automatically; the collector
  // stays in place and Burst is pressed only for an incoming shot at its gate.
  const seeds=[4,2,33], powers=[], phases=[];
  for(let stage=1;stage<=3;stage++) {
    const s=make(stage,{mode:'arena',seed:seeds[stage-1],carry});
    s.focus=1;
    if (carry) assert.deepEqual(s.crewState(),carry);
    const p=human(s), before=p.xp;
    let spent=0,banked=0,refills=0,casts=0;
    for(let frame=0;frame<120*300 && s.state==='play';frame++) {
      const b=s.ball,sx=Math.sin(p.a),sz=Math.cos(p.a);
      const approach=b.vx*sx+b.vz*sz;
      const eta=(s.R-b.x*sx-b.z*sz)/Math.max(.01,approach);
      const cross=b.x*sz-b.z*sx+eta*(b.vx*sz-b.vz*sx);
      const active=b.owner!==0 && approach>3 && eta>0 && eta<.8 && Math.abs(cross)<3.8;
      s.step(DT,{fire:true,active});
      if(s.state==='draft') {
        spent+=p.need;
        assert.ok(s.choose(0));
      }
      for(const e of s.events) {
        if(e.type==='deposit' && e.id===0)banked+=Number(e.text);
        if(e.type==='reloadend' && e.id===0)refills++;
        if(e.type==='active' && e.id===0)casts++;
        if(e.type==='special')powers.push(e.text);
        if(e.type==='enrage')phases.push(e.id);
      }
      s.events.length=0;
    }
    assert.equal(s.state,'win');
    assert.ok(refills>0);
    assert.ok(casts>0);
    assert.ok(p.alive && p.hp>0);
    assert.equal(s.players.filter(q=>q.alive).length,1);
    assert.equal(s.stats.crystals,banked);
    near(p.xp+spent,before+banked);
    carry=clone(s.crewState());
    assert.ok(carry.level>1 && carry.evolved.includes('Brute'));
    console.log('Stage',stage,'seed',s.seed,'time',s.time.toFixed(1),'HP',carry.hp,
      'level',carry.level,'banked',banked,'permanent orcs',carry.roster.length,'Bursts',casts);
  }
  assert.deepEqual(powers.slice(0,2),['REDLINE','RAID']);
  assert.deepEqual(phases,[2]);
  assert.ok(powers.length>=4);
});
