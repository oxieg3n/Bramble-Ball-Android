'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');require('../game/arsenal.js');require('../game/forge.js');
const dt=1/120,close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
function test(t,fn){fn();console.log('PASS '+t)}
const rig=(...parts)=>Array.from({length:15},(_,i)=>parts[i]||'');
const make=(...parts)=>new ThornSim({grid:rig('pulse',...parts),seed:359});
function repeat(n,fn){for(let i=0;i<n;i++)fn(i)}
test('Travel across the full 90 degrees at fixed radius at two frame rates',()=>{
 const s=make('shield'),p=s.byId[0],original=p.routes.slice();
 const t=make('shield');
 repeat(180,()=>s.step(dt,{move:1}));
 repeat(45,()=>t.step(1/30,{move:1}));
 close(p.a,Math.PI/4);close(t.byId[0].a,p.a);
 assert.deepEqual(s.ball,t.ball);
 close(Math.hypot(p.x,p.z),s.R);
 for(const lane of original){
   assert.ok(p.routes.includes(lane));close(lane.points[0].x,p.x);close(lane.points[0].z,p.z)
 }
 repeat(370,()=>s.slide(p,-1));close(p.a,-Math.PI/4);
 const a=p.a;s.step(dt,{});close(p.a,a);close(p.drive,0);
 const theta=p.a;s.state='draft';s.step(.1,{move:1});close(p.a,theta)
});
test('Moved gate scores, moved shield column blocks and the old position becomes rail',()=>{
 for(const where of ['old','new','shield']){
  const s=make('','','','shield'),p=s.byId[0];s.minions=[];
  repeat(170,()=>s.slide(p,1));
  const a=where==='old'?0:p.a+(where==='shield'?Math.asin(2.7/s.R):0);
  const hp=p.hp;
  Object.assign(s.ball,{owner:2,x:(s.R-.69)*Math.sin(a),z:(s.R-.69)*Math.cos(a),vx:12*Math.sin(a),vz:12*Math.cos(a)});
  s.tickBall(dt);
  assert.equal(p.hp,hp-(where==='new'?1:0));
  assert.equal(p.shields[4]>0,where==='shield');
 }
});
test('Knockouts preserve the moving gate and reroute crews during both contractions',()=>{
 const s=make('hauler'),p=s.byId[0];repeat(128,()=>s.slide(p,-1));
 const a=p.a;
 for(const [id,R] of [[1,10],[3,8.5]]){
  const q=s.byId[id];q.hp=1;s.goal(q);
  while(s.shrink>0)s.step(dt,{move:1});
  close(s.R,R);close(p.a,a);close(p.x,R*Math.sin(a));close(p.z,R*Math.cos(a));
  for(const m of s.minions)if(m.route)assert.ok(s.byId[m.dest].alive);
  assert.equal(s.minions.filter(m=>m.kind==='Porter').length,1);
  assert.ok(s.supply.z<s.R)
 }
});
test('Rotated launcher and Burst track the off-center ball at the rail end stop',()=>{
 const s=make(),p=s.byId[0];repeat(180,()=>s.slide(p,1));
 Object.assign(s.ball,{x:2,z:1});
 const dx=s.ball.x-p.x,dz=s.ball.z-p.z,d=Math.hypot(dx,dz);
 s.tickPlayer(p,dt,{aim:1.5,fire:true,active:true});
 close(s.ball.vx,16*dx/d);close(s.ball.vz,16*dz/d);
 const shot=s.shots[0],x=s.ball.x-shot.x,z=s.ball.z-shot.z;
 close(shot.vx*z,shot.vz*x);assert.ok(shot.vx*x+shot.vz*z>0);
});
test('Drums, loaders, reserve and Quick Reload combine with the previous cooldown rules',()=>{
 const g=rig('pulse','drum','drum','loader','loader','reserve','cooler');
 const s=new ThornSim({grid:g,seed:1,active:'quick',passive:'charge'});
 const p=s.byId[0];assert.equal(p.capacity,40);assert.equal(p.reloadTime,1);assert.equal(p.reserve,16);
 s.cast(p);assert.equal(p.cd,0);
 p.magazine=1;s.tickPlayer(p,dt,{fire:true});
 assert.equal(p.magazine,16);assert.equal(p.reserve,0);assert.equal(p.reloadLeft,0);
 p.magazine=1;p.reload[0]=0;s.tickPlayer(p,dt,{fire:true});
 assert.equal(p.reloadLeft,1);s.tickPlayer(p,dt,{active:true});
 assert.equal(p.magazine,40);assert.equal(p.reloadLeft,0);assert.equal(p.reserve,0);
 close(p.cd,13*.7*.8-dt);assert.equal(s.stats.casts,1);
 p.magazine=5;s.cast(p);assert.equal(p.magazine,5)
});
test('A living Ammo Orc physically reaches the crate and follows a moving collector, without awarding XP',()=>{
 const s=make('dartgun','hauler'),p=s.byId[0],m=s.minions.find(q=>q.kind==='Porter');
 s.minions=[m];p.magazine=8;s.drop(m,2);s.findLoot();
 assert.equal(m.pickup,null);
 for(let f=0;f<430&&!m.ammoBox;f++)s.tickMinion(m,dt);
 assert.ok(m.ammoBox);assert.equal(p.magazine,8);
 for(let f=0;f<500&&m.ammoBox;f++){
  if(f<74)s.slide(p,.8);
  s.tickMinion(m,dt)
 }
 assert.equal(m.ammoBox,false);assert.ok(Math.hypot(p.x-m.x,p.z-m.z)<=1.56);
 assert.equal(p.magazine,18);assert.equal(p.xp,0);assert.equal(s.stats.crystals,0);
 assert.ok(!p.roster.some(u=>u.kind==='Porter'));assert.ok(s.supply.wait>0)
});
test('A crate speeds up a reload. An intercepted courier loses the load and respawns once.',()=>{
 const s=make('hauler'),p=s.byId[0],m=s.minions.find(q=>q.kind==='Porter');
 s.minions=[m];Object.assign(m,{x:p.x,z:p.z,ammoBox:true});
 p.magazine=0;s.startReload(p);s.tickMinion(m,dt);close(p.reloadLeft,.95);
 m.ammoBox=true;s.wound(m,100,1);assert.equal(p.magazine,0);
 for(const q of s.players.slice(1)){q.think=null;q.retarget=100}
 s.wave=99;s.ball.grace=100;
 repeat(517,()=>s.step(dt,{}));assert.ok(!s.minions.some(q=>q.kind==='Porter'));
 repeat(31,()=>s.step(dt,{}));assert.equal(s.minions.filter(q=>q.kind==='Porter').length,1);
 assert.ok(!s.minions.find(q=>q.kind==='Porter').ammoBox);
 assert.equal(p.xp,0)
});
test('The campaign rebuilds a single Ammo Orc and fresh reserve without storing a live courier or angle',()=>{
 const opts={seed:56,stage:1,grid:rig('venom','reserve','hauler','loader')};
 const s=new PitSim(opts),p=s.byId[0];s.slide(p,.7);p.reserve=0;
 const crew=JSON.parse(JSON.stringify(s.crewState()));
 assert.ok(!crew.roster.some(u=>u.kind==='Porter'));
 const t=new PitSim({...opts,stage:2,carry:crew});
 assert.equal(t.minions.filter(m=>m.kind==='Porter').length,1);
 assert.equal(t.byId[0].reserve,2);assert.equal(t.byId[0].a,0);assert.equal(t.byId[0].magazine,5);
});
