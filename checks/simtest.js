/* Run with node checks/simtest.js from the project root. No npm install. */
'use strict';
const assert = require('node:assert/strict');
require('../game/sim.js');

const dt=1/120;
const build=(opts={})=>new ThornSim({seed:1301,...opts});
const near=(v,w)=>assert.ok(Math.abs(v-w)<1e-7,v+' should equal '+w);
const check=(name,fn)=>{fn();console.log('PASS', name);};
const living=s=>s.players.filter(p=>p.alive);
const mine=s=>s.minions.filter(m=>m.team===0);

// Contractions assign evenly spaced rail centres. The actual seats can slide
// either side of those centres, including across angle zero while spectating.
function checkSeats(s) {
  const seats=living(s);
  const clearance=s.railGap();
  assert.ok(clearance>=2*Math.asin(3.4/s.R));
  for(const [index,p] of seats.entries()) {
    near(p.homeA,2*Math.PI*index/seats.length);
    const offset=p.a-p.homeA;
    assert.ok(Math.abs(Math.atan2(Math.sin(offset),Math.cos(offset)))<=Math.PI/4+1e-8);
    near(p.x,s.R*Math.sin(p.a));
    near(p.z,s.R*Math.cos(p.a));
    const next=seats[(index+1)%seats.length];
    const gap=(next.a-p.a+2*Math.PI)%(2*Math.PI);
    assert.ok(gap>=clearance-1e-8,'Gate overlap between '+p.name+' and '+next.name+' at '+s.time);
  }
  for(const l of s.lanes) {
    const a=s.byId[l.from],b=s.byId[l.to],end=l.points[l.points.length-1];
    near(l.points[0].x,a.x);near(l.points[0].z,a.z);
    near(end.x,b.x);near(end.z,b.z);
    near(l.length,Math.hypot(b.x-a.x,b.z-a.z));
  }
}

function impact(s,id,offset=0) {
  const p=s.byId[id];
  const a=p.a+Math.asin(offset/s.R);
  const r=s.R-s.ball.r-.005;
  Object.assign(s.ball,{
    x:r*Math.sin(a),z:r*Math.cos(a),vx:10*Math.sin(a),vz:10*Math.cos(a),
    owner:id===0?2:0,grace:0
  });
  s.tickBall(dt);
}

check('Stable physics with 30 and 120 Hz frame schedules',()=>{
  const a=build(), b=build();
  const input={aim:.14,fire:true};
  for (let i=0;i<3*120;i++) a.step(1/120,input);
  for (let i=0;i<3*30;i++) b.step(1/30,input);
  assert.deepEqual(a.ball,b.ball);
  assert.deepEqual(a.stats,b.stats);
  assert.deepEqual(a.minions,b.minions);
  assert.deepEqual(a.players.map(p=>p.a),b.players.map(p=>p.a));
  assert.equal(a.state,'play');
});

check('Moving rivals and bosses stay on their own rails and keep every lane attached',()=>{
  for(const opts of [{mode:'arena'},{mode:'duel'},{mode:'boss'},{mode:'boss2'},
                    {stage:2},{stage:3},{stage:6},{stage:9}]) {
    const s=build(opts),human=s.byId[0],boss=s.players.find(p=>p.boss),moved=new Set();
    const original=s.lanes.slice();
    let braced=0;
    for(let i=0;i<9*120;i++) {
      const move=i<240?0:i<480?1:i<900?-1:0,prior=human.a;
      const warning=boss?.warning,angle=boss?.a;
      s.step(dt,{move});
      if(s.state==='draft')assert.ok(s.choose(0));
      assert.equal(s.state,'play');
      if(!move)assert.equal(human.a,prior);
      if(warning>0){near(boss.a,angle);braced++}
      checkSeats(s);
      for(const p of s.players.slice(1))if(Math.abs(p.a-p.homeA)>.03)moved.add(p.id);
      s.events.length=0;
    }
    for(const q of s.players.slice(1))assert.ok(moved.has(q.id),q.name+' stayed parked');
    if(boss)assert.ok(braced>=179);
    for(const l of original)assert.ok(s.lanes.includes(l));
  }
});

check('Mounted shields cover only their own third and recharge',()=>{
  const s=build();
  const p=s.byId[0];
  impact(s,0,-2);
  assert.equal(p.hp,p.maxHp);
  assert.equal(p.shields[0],12);
  impact(s,0,-2);
  assert.equal(p.hp,p.maxHp-1);
  s.tickPlayer(p,12,{});
  assert.equal(p.shields[0],0);
  impact(s,0,2);
  assert.equal(p.hp,p.maxHp-2);
  assert.equal(p.shields[0],0);
});

check('Loose ammo cannot score. Core can bank off neutral rail',()=>{
  const s=build({mode:'duel'});
  const p=s.byId[2];
  s.minions=[];
  const ammo={x:0,z:-s.R,vx:0,vz:-30,team:0,r:.1,power:40,damage:40};
  assert.equal(s.tickShot(ammo,dt),false);
  assert.equal(p.hp,p.maxHp);
  Object.assign(s.ball,{x:s.R-s.ball.r-.02,z:0,vx:10,vz:0,owner:0});
  s.tickBall(dt);
  assert.ok(s.ball.vx<0);
  assert.equal(s.stats.goals,0);
  impact(s,2);
  assert.equal(s.stats.goals,1);
  near(s.byId[0].xp,0);
  assert.equal(p.hp,p.maxHp-1);
});

check('Core contact, Ward interception and long-rally overload',()=>{
  const s=build();
  const guard=mine(s).find(m=>m.kind==='Ward');
  Object.assign(s.ball,{x:guard.x,z:guard.z-.65,vx:0,vz:10,owner:2});
  s.tickBall(dt);
  assert.equal(s.stats.blocks,1);
  near(s.byId[0].xp,0);
  assert.ok(s.ball.vz<0);
  assert.equal(s.ball.owner,0);
  s.rally=6.1;
  impact(s,0,-2);
  assert.equal(s.byId[0].hp,s.byId[0].maxHp-1);
  assert.equal(s.ball.overload,false);
});

check('Launcher offsets, ammunition, passives and active cooldowns',()=>{
  const s=build({slots:['pulse','dartgun','heavy'],ammo:'split',passive:'charge'});
  s.step(dt,{fire:true,active:true});
  const pellets=s.shots.filter(q=>q.team===0);
  assert.equal(pellets.length,9);
  assert.ok(pellets[1].x<-1.5 && pellets[7].x>1.5);
  near(s.byId[0].maxCd,6.3);
  assert.ok(s.ball.vz<0);
  s.step(dt,{active:true});
  assert.equal(s.stats.casts,1);
  const t=build({slots:['nest','pulse','nest'],ammo:'pierce',active:'repair',passive:'salvage'});
  const p=t.byId[0];
  assert.equal(mine(t).length,5);
  const carrier=mine(t)[0];
  carrier.cargo=4;
  carrier.x=p.x;
  carrier.z=p.z-1;
  assert.ok(t.deposit(carrier,p));
  near(p.xp,5);
  assert.equal(t.stats.crystals,4);
  p.hp=2;
  t.step(dt,{fire:true,active:true});
  assert.equal(p.hp,3);
  const shot=t.shots.find(q=>q.team===0);
  assert.equal(shot.pierce,true);
  const foe=t.minions.find(m=>m.team===1);
  Object.assign(shot,{x:foe.x,z:foe.z});
  assert.equal(t.tickShot(shot,dt),true);
  assert.equal(shot.pierce,false);
  assert.ok(foe.hp<foe.maxHp);
  const u=build({active:'haste'});
  u.step(dt,{active:true});
  near(u.byId[0].haste,3-dt);
});

check('Shared lanes, reinforced wave, no collector damage on breach',()=>{
  const s=build();
  assert.equal(s.lanes.length,6);
  assert.deepEqual(s.byId[0].routes.map(l=>l.to),[3,2,1]);
  s.focus=0;
  for(let i=0;i<181;i++) s.step(dt);
  assert.equal(s.waveNo,1);
  const units=mine(s).filter(m=>m.wave);
  assert.equal(units.length,4);
  assert.deepEqual(units.map(m=>m.dest),[3,3,2,1]);
  const enemy=s.byId[3], hp=enemy.hp;
  const m=units[0], xp=s.byId[0].xp;
  m.x=enemy.x; m.z=enemy.z;
  s.tickMinion(m,dt);
  assert.equal(enemy.hp,hp);
  assert.equal(enemy.jam,1);
  assert.equal(s.stats.pushes,1);
  near(s.byId[0].xp,xp);
  enemy.jam=.3;
  s.push(units[1],s.byId[0],enemy);
  near(enemy.jam,.3);
  const rival=s.minions.find(u=>u.wave && u.team===3);
  s.wound(rival,100,0);
  assert.equal(s.stats.laneKills,1);
  near(s.byId[0].xp,xp);
});

check('Rostered units push a lane without direction from the player',()=>{
  const s=build({mode:'duel'});
  const p=s.byId[0];
  const scout=mine(s).find(m=>m.kind==='Wisp');
  s.minions=[scout];
  assert.ok(scout.route);
  for (let i=0;i<1200 && scout.hp>0;i++) s.tickMinion(scout,dt);
  assert.equal(s.stats.pushes,1);
  assert.equal(p.respawns.length,1);
  s.tickPlayer(p,4.1,{});
  assert.equal(p.respawns.length,0);
  assert.ok(s.minions.some(m=>m.hp>0 && m.kind==='Wisp' && m.route));
});

check('4 to 3 to 2 animated contractions, new routes and one winner',()=>{
  const s=build();
  s.focus=2;
  for (const id of [3,1]) {
    const initial=s.R;
    s.byId[id].hp=1;
    impact(s,id);
    assert.ok(s.shrink>0);
    for (let i=0;i<50;i++) s.step(dt);
    assert.ok(s.R<initial && s.R>(id===3?10:8.5));
    while (s.shrink>0) s.step(dt);
    assert.equal(s.R,id===3?10:8.5);
    assert.equal(s.focus,1);
    assert.equal(s.lanes.length,3);
    assert.equal(s.byId[0].routes.length,id===3?2:3);
    for(const l of s.lanes) assert.ok(s.byId[l.from].alive && s.byId[l.to].alive);
    for(const m of s.minions) {
      assert.ok(s.byId[m.team].alive);
      if(m.route) assert.ok(s.lanes.includes(m.route) && s.byId[m.dest].alive);
    }
    checkSeats(s);
    near(s.byId[0].a,0);
  }
  assert.ok(s.lanes[0].points[8].x<0 && s.lanes[2].points[8].x>0);
  s.byId[2].hp=1;
  impact(s,2);
  assert.equal(s.state,'win');
  assert.equal(living(s).length,1);
  assert.equal(s.stats.elims,3);
  const time=s.time;
  s.step(.1,{active:true,fire:true});
  near(time,s.time);
});

check('Human knockout freezes the crew while bots finish both contractions',()=>{
  const s=build({active:'repair'}), p=s.byId[0];
  s.focus=2;
  p.hp=1;
  p.xp=p.need; // A pending draft must not interrupt spectating.
  impact(s,0);
  const record={...s.stats}, xp=p.xp, level=p.level;
  assert.equal(p.alive,false);
  assert.equal(p.hp,0);
  assert.equal(s.state,'play');
  assert.equal(s.focus,-1);
  assert.equal(p.routes.length,0);
  assert.equal(living(s).length,3);
  const radii=new Set();
  for(let i=0;i<30*300 && s.state==='play';++i) {
    s.step(1/30,{fire:true,active:true,aim:.3});
    assert.equal(s.cards.length,0);
    assert.equal(p.hp,0);
    if (!s.shrink && s.state==='play') {
      const live=living(s);
      radii.add(s.R);
      checkSeats(s);
      assert.equal(s.lanes.length,3);
      for (const line of s.lanes) assert.ok(s.byId[line.from].alive && s.byId[line.to].alive);
      assert.equal(live[0].routes.length,live.length===3?2:3);
      assert.equal(mine(s).length,0);
      assert.ok(!s.shots.some(q=>q.team===0));
    }
    s.events.length=0;
  }
  assert.deepEqual([...radii],[10,8.5]);
  assert.equal(s.state,'loss');
  assert.equal(living(s).length,1);
  assert.notEqual(living(s)[0].id,0);
  assert.equal(p.level,level);
  assert.equal(p.xp,xp);
  assert.deepEqual(s.stats,record);
});

check('Only banking earns XP. A courier must physically return before upgrading',()=>{
  const s=build({mode:'duel'}), p=s.byId[0];
  const m=mine(s).find(q=>q.kind==='Wisp');
  const rival=s.minions.find(q=>q.team===2 && q.kind==='Dart');
  s.minions=[m,rival];
  Object.assign(m,{x:0,z:2});
  Object.assign(rival,{x:0,z:-1});
  s.wound(rival,100,0);
  assert.equal(s.stats.kills,1);
  assert.equal(s.crystals.length,1);
  assert.equal(s.crystals[0].value,2);
  near(p.xp,0);
  // Add another drop at the same point, then verify a single collectible.
  s.drop(rival,p.need-2);
  assert.equal(s.crystals.length,1);
  s.findLoot();
  assert.equal(m.pickup,s.crystals[0]);
  const tick=()=>{s.time+=dt; s.tickMinion(m,dt); s.levels();};
  for(let i=0;i<300&&!m.cargo;++i) tick();
  assert.equal(m.cargo,p.need);
  assert.equal(s.crystals.length,0);
  assert.equal(s.state,'play');
  assert.equal(s.stats.crystals,0);
  near(p.xp,0);
  assert.equal(s.deposit(m,p),false);
  for(let i=0;i<500&&m.cargo;++i) tick();
  assert.equal(m.cargo,0);
  assert.equal(s.stats.crystals,p.need);
  assert.equal(s.stats.deposits,1);
  near(p.xp,p.need);
  assert.equal(s.state,'draft');
  assert.equal(s.events.find(e=>e.type==='deposit').text,'+'+p.need);
  assert.equal(s.deposit(m,p),false);
  assert.ok(s.choose(0));
  assert.equal(p.level,2);
  near(p.xp,0);
  for(let i=0;i<120;++i) tick();
  assert.ok(Math.hypot(m.x-p.x,m.z-p.z)>1.8);
});

check('A killed runner spills cargo and own crystals. Rivals can take the stack',()=>{
  const s=build({mode:'duel'});
  const courier=mine(s).find(q=>q.kind==='Dart');
  const rival=s.minions.find(q=>q.team===2 && q.kind==='Wisp');
  s.minions=[courier,rival];
  Object.assign(courier,{x:0,z:0,cargo:4});
  Object.assign(rival,{x:0,z:-2});
  s.wound(courier,100,2);
  assert.equal(courier.cargo,0);
  assert.equal(s.crystals.length,1);
  assert.equal(s.crystals[0].value,6);
  near(s.byId[2].xp,0);
  s.findLoot();
  assert.equal(rival.pickup,s.crystals[0]);
  for(let i=0;i<700&&!s.byId[2].xp;++i) {
    s.time+=dt;
    s.tickMinion(rival,dt);
  }
  assert.equal(s.stats.crystals,0);
  near(s.byId[0].xp,0);
  near(s.byId[2].xp,6);
  assert.equal(s.crystals.length,0);
  s.levels();
  assert.equal(s.byId[2].level,2);
});

check('A loose crystal can be contested. It is collected exactly once',()=>{
  const s=build({mode:'duel'});
  const orcs=s.minions.filter(q=>q.kind==='Wisp');
  s.minions=orcs;
  Object.assign(orcs[0],{x:0,z:.5});
  Object.assign(orcs[1],{x:0,z:-.5});
  s.drop({x:0,z:0},3);
  s.time+=1;
  s.findLoot();
  assert.equal(orcs[0].pickup,orcs[1].pickup);
  for (const m of orcs) s.tickMinion(m,dt);
  assert.equal(s.crystals.length,0);
  assert.equal(orcs[0].cargo+orcs[1].cargo,3);
});

check('Unbanked cargo survives contractions. Eliminated carriers drop it',()=>{
  const s=build();
  s.drop({x:6,z:0},3);
  const carrier=s.minions.find(q=>q.team===3 && q.kind==='Dart');
  carrier.cargo=8;
  const survivor=mine(s).find(q=>q.kind==='Wisp');
  survivor.cargo=2;
  s.byId[3].hp=1;
  impact(s,3);
  while(s.shrink>0) s.step(dt);
  assert.equal(s.crystals.reduce((n,q)=>n+q.value,0),11);
  near(s.crystals[0].x,5);
  assert.equal(survivor.cargo,2);
  for(const q of s.crystals) assert.ok(Math.hypot(q.x,q.z)<=s.R+.01);
});

check('Draft freezes play. Each recipe works in either order and survives respawn',()=>{
  for (const [kind,gear,name] of [
    ['Ward','Prism','Bulwark Tank'],['Dart','Spark','Tempest Bot'],['Wisp','Halo','Nova Walker']
  ]) for(const order of [[kind,gear],[gear,kind]]) {
    const s=build(), p=s.byId[0];
    s.time=6;
    for (const id of order) {
      p.xp=p.need;
      let choice=-1;
      for(let tries=0;tries<100 && choice===-1;tries++) {
        s.levels();
        assert.equal(s.state,'draft');
        assert.equal(new Set(s.cards.map(c=>c.id)).size,3);
        choice=s.cards.findIndex(c=>c.id===id);
      }
      assert.ok(choice>=0);
      s.step(.25,{fire:true});
      near(s.time,6);
      assert.equal(s.choose(3),false);
      if (id===order[1]) assert.ok(s.cards[choice].fusion.includes(name));
      assert.ok(s.choose(choice));
      assert.equal(s.state,'play');
      if (id===kind && order[0]===kind) assert.ok(mine(s).some(m=>m.kind===kind && m.big));
    }
    assert.equal(s.stats.fusions,1);
    assert.deepEqual(p.evolved,[kind]);
    const m=mine(s).find(m=>m.kind===kind);
    assert.ok(m.evolved && !m.big);
    s.wound(m,100,2);
    s.tickPlayer(p,6,{});
    assert.ok(mine(s).some(n=>n!==m && n.kind===kind && n.evolved && n.hp>0));
    assert.equal(build().byId[0].evolved.length,0);
  }
});

check('Each boss announces and performs its own special',()=>{
  for (const mode of ['boss','boss2']) {
    const s=build({mode});
    let warned=0, attack=null;
    for (let i=0;i<900 && !attack;i++) {
      s.step(dt);
      if (s.byId[2].warning>0) ++warned;
      if(s.state==='draft') s.choose(0);
      attack=s.events.find(e=>e.type==='special');
      s.events.length=0;
    }
    assert.ok(warned>=179 && warned<=181);
    assert.equal(attack.text,mode==='boss'?'Surge':'Reinforcements');
    if (mode==='boss2') assert.equal(s.minions.filter(m=>!m.wave && m.ttl!==Infinity).length,2);
  }
});

// Seeded unattended matches exercise ordinary gameplay through the public
// step/choose interface, with no forced contacts, kill counts, or cards.
function run(mode,fire) {
  const s=build({mode});
  s.focus=0;
  let picks=0, peak=0, first=0;
  const ledger=[0,0,0,0];
  for(let i=0;i<30*270 && s.state==='play';i++) {
    const b=s.ball;
    const t=.8*Math.hypot(b.x,b.z-s.R)/31;
    const aim=Math.atan2(b.x+b.vx*t,s.R-b.z-b.vz*t);
    s.step(1/30,{aim,fire,active:fire && b.z>2});
    if(s.state==='draft') {
      const n=s.cards.findIndex(c=>c.tag==='FUSION');
      s.choose(Math.max(n,0));
      if(!picks) first=s.time;
      picks++;
    }
    for(const e of s.events) if(e.type==='deposit') ledger[e.id]+=Number(e.text);
    s.events.length=0;
    peak=Math.max(peak,s.minions.length);
    assert.ok(Number.isFinite(b.x+b.z+b.vx+b.vz));
    assert.ok(Math.hypot(b.x,b.z)<=s.R+.01);
    for (const m of s.minions) assert.ok(Number.isFinite(m.x+m.z+m.vx+m.vz) && m.hp>0);
  }
  assert.ok(['win','loss'].includes(s.state));
  assert.equal(living(s).length,1);
  if (fire) assert.ok(s.stats.hits>0 && s.stats.laneKills>0 && picks>0);
  assert.equal(s.stats.crystals,ledger[0]);
  for(const p of s.players) {
    let spent=0;
    for(let i=0;i<p.level-1;++i) spent+=Math.min(48,6+5*i);
    near(spent+p.xp,ledger[p.id]);
  }
  console.log(mode,fire?'leading':'idle',s.state,Math.round(s.time)+'s',picks+' drafts',peak+' peak units',
    'first draft '+first.toFixed(1)+'s',s.stats.crystals+' banked');
  return s.state;
}

check('Seeded full matches in all modes reach terminal states',()=>{
  const results=['arena','duel','boss','boss2'].map(mode=>run(mode,true));
  assert.ok(results.includes('win'));
  assert.equal(run('arena',false),'loss');
});
