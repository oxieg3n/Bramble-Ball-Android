// Run with node checks/audio-events.js. No audio device or browser required.
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
require('../game/forge.js');
const dt=1/120;
const check=(name,fn)=>{fn();console.log('PASS',name)};
const duel=()=>new ThornSim({mode:'duel',seed:38});
const unit=(s,kind,id)=>s.minions.find(m=>m.team===id&&m.kind===kind);
const take=s=>s.events.splice(0).map(e=>e.type);

check('Projectile impacts identify spike hits without changing the spark effect',()=>{
  const s=duel();
  s.minions=[];
  const shot={team:0,x:-.25,z:0,vx:12,vz:0,r:.1,power:2};
  assert.equal(s.tickShot({...shot,drone:true},dt),true);
  assert.deepEqual(take(s),[]);
  assert.equal(s.tickShot(shot,dt),false);
  assert.equal(s.events[0].id,0);
  assert.equal(s.events[0].x,shot.x);
  assert.deepEqual(take(s),['spikehit','spark']);
  assert.equal(s.stats.hits,1);
});

check('A hit on a living orc and a lethal hit give distinct events',()=>{
  const s=duel(),m=unit(s,'Dart',2);
  s.wound(m,.5,0);
  assert.equal(s.events[0].id,0);
  assert.deepEqual(take(s),['orchit','spark']);
  s.wound(m,m.hp,0);
  assert.equal(s.events[0].id,2);
  assert.deepEqual(take(s),['crystaldrop','kill']);
  s.wound(m,1,0);
  s.drop(m,0);
  assert.deepEqual(take(s),[]);
});

for(const team of [0,2])check('Contested loot goes to one carrier on team '+team+' before delivery',()=>{
  const s=duel(),m=unit(s,'Wisp',team),other=unit(s,'Wisp',2-team),p=s.byId[team];
  s.minions=[m,other];
  Object.assign(m,{x:0,z:.4});
  Object.assign(other,{x:0,z:-.4});
  s.drop({x:0,z:0},2);
  s.drop({x:.1,z:0,team:2},1);
  assert.equal(s.crystals.length,1);
  assert.deepEqual(s.events.map(e=>[e.id,e.x]),[[-1,0],[2,0]]);
  assert.deepEqual(take(s),['crystaldrop','crystaldrop']);
  s.findLoot();
  assert.equal(m.pickup,other.pickup);
  s.tickMinion(m,dt);
  assert.deepEqual(take(s),[]);
  s.time+=1;
  s.tickMinion(m,dt);
  s.tickMinion(other,dt);
  assert.deepEqual(s.events.map(e=>[e.type,e.id,e.x,e.z]),[['crystalpickup',team,0,0]]);
  take(s);
  assert.equal(m.cargo,3);
  assert.equal(other.cargo,0);
  assert.equal(p.xp,0);
  Object.assign(m,{x:p.x,z:p.z});
  assert.ok(s.deposit(m,p));
  assert.equal(p.xp,3);
  assert.deepEqual(take(s),['deposit']);
});

for(const legendary of [false,true])check((legendary?'Goblin Loot Convoy':'Vault Hauler')+' signals each pile once',()=>{
  const s=new PitSim({stage:4,branch:'Runner',seed:93}),m=unit(s,'Runner',0);
  Object.assign(m,{x:0,z:0,cargo:1,evolved:true,legendary});
  for(const x of [1,1.9,4,5])s.drop({x,z:0},2);
  take(s);
  s.time+=1;
  s.tickMinion(m,dt);
  s.tickMinion(m,dt);
  assert.deepEqual(s.events.map(e=>e.x),legendary?[4,1.9,1]:[1.9,1]);
  assert.ok(s.events.every(e=>e.type==='crystalpickup'&&e.id===0));
  assert.equal(m.cargo,legendary?7:5);
  assert.equal(s.byId[0].xp,0);
});
