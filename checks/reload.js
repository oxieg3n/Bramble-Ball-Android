// Run node checks/reload.js. Isolate launcher timing, then use the full step API.
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
require('../game/forge.js');
const dt=1/120;
const check=(name,fn)=>{fn(); console.log('PASS',name)};
const grid=Array.from({length:15},(_,i)=>({
  0:'shield',1:'pulse',2:'relay',3:'dartgun',7:'plate',12:'coil'
})[i]||'');
const make=opts=>new PitSim({stage:1,seed:314,grid,...opts});
const events=(s,type)=>s.events.filter(e=>e.type===type&&e.id===0);

check('Stock rig empties in 3–4 seconds, reloads for 1.5 seconds and resumes held fire',()=>{
  const s=make(),p=s.byId[0];
  assert.equal(p.capacity,40);
  assert.equal(p.magazine,p.capacity);
  assert.equal(p.reloadTime,1.5);
  const tick=()=>s.tickPlayer(p,dt,{fire:true});
  let frame=0;
  while(!p.reloadLeft&&frame<600){tick();frame++}
  assert.ok(frame*dt>=3 && frame*dt<=4);
  assert.equal(p.magazine,0);
  assert.equal(p.reloadLeft,p.reloadTime);
  assert.equal(events(s,'reloadstart').length,1);
  const first=s.shots.length;
  assert.equal(first,p.capacity);
  for(let i=1;i<180;i++)tick();
  assert.ok(p.reloadLeft>0);
  assert.equal(s.shots.length,first);
  assert.equal(events(s,'reloadend').length,0);
  tick();
  assert.equal(events(s,'reloadend').length,1);
  assert.equal(p.reloadLeft,0);
  assert.equal(s.shots.length,first+2);
  assert.equal(p.magazine,p.capacity-2);

  // Haste can empty the magazine faster, but cannot shorten the reload.
  const fast=make({active:'haste'}),q=fast.byId[0];
  fast.tickPlayer(q,dt,{fire:true,active:true});
  let accelerated=1;
  while(!q.reloadLeft && accelerated<frame){fast.tickPlayer(q,dt,{fire:true});accelerated++}
  assert.ok(accelerated<frame && q.haste>0);
  assert.equal(q.magazine,0);
  for(let i=1;i<180;i++)fast.tickPlayer(q,dt,{fire:true});
  assert.equal(q.magazine,0);
  assert.ok(q.reloadLeft>0);
  fast.tickPlayer(q,dt,{fire:true});
  assert.equal(q.reloadLeft,0);
  assert.equal(q.magazine,q.capacity-2);
});

check('Sustained fire is materially lower than the same 0.5.0 launcher schedule',()=>{
  const s=make(),p=s.byId[0],frames=60*120;
  // Reproduce the two 0.5.0 launcher clocks with the stock adjacent Relay.
  let unlimited=0;
  for(const delay of [.29,.17]){
    let cooldown=0;
    for(let i=0;i<frames;i++){
      cooldown-=dt*1.2;
      if(cooldown<=0){unlimited++;cooldown+=delay}
    }
  }
  for(let i=0;i<frames;i++)s.tickPlayer(p,dt,{fire:true});
  assert.equal(s.shots.length,events(s,'shot').length);
  assert.ok(s.shots.length<unlimited*.8 && s.shots.length>unlimited*.6);
  console.log('Stock shots over 60 seconds',s.shots.length,'previously',unlimited);
});

check('Manual top-up ignores full or repeated requests and runs alongside a jam',()=>{
  const s=make(),p=s.byId[0];
  s.tickPlayer(p,dt,{reload:true});
  assert.equal(p.reloadLeft,0);
  s.tickPlayer(p,dt,{fire:true});
  p.jam=2;
  s.tickPlayer(p,dt,{reload:true,fire:true});
  assert.equal(p.magazine,38);
  for(let i=0;i<180;i++)s.tickPlayer(p,dt,{reload:true,fire:true});
  assert.equal(p.magazine,40);
  assert.equal(events(s,'reloadstart').length,1);
  assert.equal(events(s,'reloadend').length,1);
  assert.equal(s.shots.length,2);
  assert.ok(p.jam>0);
  for(let i=0;i<60;i++)s.tickPlayer(p,dt,{fire:true});
  assert.equal(s.shots.length,4);
});

check('Scatter spends one charge per launcher and completes the whole last fan',()=>{
  const s=new ThornSim({slots:['pulse','heavy','dartgun'],ammo:'split'}),p=s.byId[0];
  assert.equal(p.capacity,48);
  p.magazine=1;
  s.tickPlayer(p,dt,{fire:true});
  assert.equal(s.shots.length,9);
  assert.equal(p.magazine,0);
  assert.deepEqual(s.events.map(e=>e.type),['shot','shot','shot','reloadstart']);
});

check('Sentry, shields, aim, Burst, crew and bots remain independent of the magazine',()=>{
  const layout=grid.slice();layout[8]='prism';
  const s=make({grid:layout}),p=s.byId[0],bot=s.byId[1];
  assert.equal(p.capacity,40);
  assert.ok(!('magazine' in bot));
  bot.burst=.25;
  const target=s.minions.find(m=>m.team===1);
  Object.assign(target,{x:p.x,z:p.z-3});
  p.shields[0]=dt;
  p.magazine=9;
  const oldX=target.x,oldZ=target.z;
  Object.assign(s.ball,{x:3,z:0,vx:0,vz:0});
  s.step(dt,{reload:true,fire:true,active:true,aim:.45});
  const dx=s.ball.x-p.x,dz=s.ball.z-p.z,a=p.aim-p.a;
  assert.ok(Math.abs(Math.sin(a)*dz+Math.cos(a)*dx)<1e-9,'Reload interrupted ball tracking');
  assert.ok(Math.sin(a)*dx-Math.cos(a)*dz>0,'Reload aimed away from the ball');
  assert.notEqual(p.aim,.45,'Manual aim input still controlled the collector');
  assert.equal(p.shields[0],0);
  assert.equal(events(s,'active').length,1);
  assert.equal(events(s,'shot').length,1);
  assert.ok(s.events.some(e=>e.type==='shot'&&e.id===bot.id));
  assert.equal(p.reload[8],1);
  assert.equal(p.magazine,9);
  assert.ok(target.x!==oldX||target.z!==oldZ);
  assert.ok(p.reloadLeft>0);
});

check('Draft and pause freeze a reload. Round checkpoints carry no live magazine state',()=>{
  const s=make(),p=s.byId[0];
  s.step(dt,{fire:true});
  s.step(dt,{reload:true});
  const m=s.minions.find(q=>q.team===0);
  Object.assign(m,{x:p.x,z:p.z,cargo:p.need});
  assert.ok(s.deposit(m,p));
  s.levels();
  assert.equal(s.state,'draft');
  const remaining=p.reloadLeft;
  s.step(.25,{fire:true});
  assert.equal(p.reloadLeft,remaining);
  assert.ok(s.choose(0));
  s.step(0,{fire:true});
  assert.equal(p.reloadLeft,remaining);
  s.step(dt,{fire:true});
  assert.ok(p.reloadLeft<remaining);
  const carry=JSON.parse(JSON.stringify(s.crewState()));
  for(const key of ['capacity','magazine','reloadTime','reloadLeft'])assert.ok(!(key in carry));
  const fresh=make({stage:2,carry}).byId[0];
  assert.equal(fresh.magazine,fresh.capacity);
  assert.equal(fresh.reloadLeft,0);
});
