// Player-controlled launchers always target the bramble ball. No DOM required.
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
require('../game/arsenal.js');
require('../game/forge.js');
const dt=1/120,{sin,cos,hypot,PI}=Math;
const weapons=['pulse','dartgun','heavy','venom','frost'];
const grid=parts=>Array.from({length:15},(_,i)=>parts[i]||'');
const near=(a,b,label='')=>assert.ok(Math.abs(a-b)<1e-8,`${label}: ${a} != ${b}`);
const test=(name,fn)=>{fn();console.log('PASS '+name)};
function setup(parts={2:'pulse'},options={}){
  const s=new ThornSim({seed:44191,grid:grid(parts),...options});
  s.minions=[];s.events=[];s.wave=100;
  return {s,p:s.byId[0]};
}
function rail(s,p,side){
  for(let i=0;i<180;i++)s.slide(p,side);
  near(p.a,side*PI/4,'rail stop');
}
function local(p,forward,side=0){
  return {x:p.x-forward*sin(p.a)+side*cos(p.a),z:p.z-forward*cos(p.a)-side*sin(p.a)};
}
function pointsAt(vector,origin,target,label){
  const x=target.x-origin.x,z=target.z-origin.z;
  const length=hypot(x,z),speed=hypot(vector.vx,vector.vz);
  assert.ok(Number.isFinite(speed)&&speed>0&&length>0,label+' has a finite direction');
  near((vector.vx*x+vector.vz*z)/(speed*length),1,label+' points toward the ball');
  near((vector.vx*z-vector.vz*x)/(speed*length),0,label+' crosses the ball center');
}
function collectorPointsAt(p,b,label){
  pointsAt({vx:sin(p.aim-p.a),vz:-cos(p.aim-p.a)},p,b,label);
}
function ready(p){
  p.reload.fill(0);p.reloadLeft=0;p.jam=0;p.magazine=p.capacity;
}
function travel(s,shot){
  let remaining=500;
  while(s.tickShot(shot,dt)&&--remaining);
  assert.ok(remaining,'shot has a finite flight');
}

test('Idle, reloading and jammed collectors track the ball and ignore manual aim values',()=>{
  const {s,p}=setup();
  const targets=[{x:-6,z:3},{x:5,z:-4},{x:2,z:7},{x:-3,z:-8}];
  for(const state of ['idle','reloading','jammed'])for(const aim of [-PI,-1.5,0,1.5,PI,NaN,Infinity]){
    const target=targets[(s.events.length+Math.abs(Number.isFinite(aim)?Math.round(aim):0))%targets.length];
    Object.assign(s.ball,target,{vx:11,vz:-9});
    ready(p);p.aim=aim;
    if(state==='reloading')p.reloadLeft=.8;
    if(state==='jammed')p.jam=.8;
    s.tickPlayer(p,dt,{aim,fire:state!=='idle'});
    collectorPointsAt(p,s.ball,state);
    assert.equal(s.shots.length,0,state+' cannot discharge');
  }
});

test('Every manual launcher converges on the current ball from all sockets and both rail stops',()=>{
  let checked=0;
  for(const weapon of weapons)for(let slot=0;slot<15;slot++)for(const side of [-1,0,1]){
    const {s,p}=setup({[slot]:weapon});
    rail(s,p,side);
    const targets=[{x:0,z:0},{x:6.3,z:-2},{x:-6,z:3},{x:2,z:-8},local(p,.8),local(p,1.2,.2)];
    for(const [index,target] of targets.entries()){
      Object.assign(s.ball,target,{vx:index%2?12:-12,vz:index%2?-8:8});
      ready(p);s.shots.length=0;p.aim=index%2?-1.5:1.5;
      s.tickPlayer(p,dt,{aim:p.aim,fire:true});
      assert.equal(s.shots.length,1,weapon+' produces one shot');
      const shot=s.shots[0],label=`${weapon}, socket ${slot}, rail ${side}, target ${index}`;
      pointsAt(shot,shot,s.ball,label);
      collectorPointsAt(p,s.ball,label+' collector');
      assert.equal(p.magazine,p.capacity-1);
      checked++;
    }
  }
  assert.equal(checked,1350);
});

test('A mixed volley and the center of each Scatter fan stay locked to the ball',()=>{
  for(const ammo of ['standard','split','pierce']){
    const {s,p}=setup({0:'pulse',4:'heavy',6:'venom',14:'frost'},{ammo});
    rail(s,p,-1);Object.assign(s.ball,{x:4,z:2,vx:-13,vz:4});
    s.tickPlayer(p,dt,{aim:-1.5,fire:true});
    assert.equal(p.magazine,p.capacity-4);
    assert.equal(s.shots.length,ammo==='split'?10:4);
    const center=ammo==='split'?[s.shots[1],s.shots[4],s.shots[6],s.shots[8]]:s.shots;
    for(const shot of center)pointsAt(shot,shot,s.ball,ammo+' center projectile');
    if(ammo==='split')for(const start of [0,3,7]){
      const [left,middle,right]=s.shots.slice(start,start+3);
      const speed=hypot(middle.vx,middle.vz);
      near((left.vx+right.vx)/(2*speed),middle.vx/speed*cos(.104),'fan x symmetry');
      near((left.vz+right.vz)/(2*speed),middle.vz/speed*cos(.104),'fan z symmetry');
    }
  }
});

test('Rail movement changes the firing line before the same tick fires',()=>{
  const directions=[];
  for(const side of [-1,1]){
    const {s,p}=setup();
    Object.assign(s.ball,{x:5,z:2,vx:0,vz:0});
    p.aim=-1.5;
    s.step(dt,{move:side,aim:-1.5,fire:true});
    assert.ok(p.a*side>0,'collector moves on this tick');
    collectorPointsAt(p,s.ball,'moved collector');
    const shot=s.shots.find(q=>q.team===0);
    assert.ok(shot);
    pointsAt(shot,shot,s.ball,'shot from moved collector');
    directions.push([shot.vx,shot.vz]);
  }
  assert.notDeepEqual(directions[0],directions[1],'collector position determines the shot angle');
});

test('Front mounts return a point-blank ball inward at either end of the rail',()=>{
  for(const weapon of weapons)for(const slot of [0,2,4])for(const side of [-1,0,1])for(const gap of [.8,1.2,1.7]){
    const {s,p}=setup({[slot]:weapon});
    rail(s,p,side);Object.assign(s.ball,local(p,gap),{vx:0,vz:0});
    s.tickPlayer(p,dt,{aim:1.5,fire:true});
    const shot=s.shots[0],label=`${weapon}, socket ${slot}, rail ${side}, distance ${gap}`;
    pointsAt(shot,shot,s.ball,label);
    assert.ok(shot.vx*sin(p.a)+shot.vz*cos(p.a)<0,label+' leaves inward');
    travel(s,shot);
    assert.equal(s.ball.owner,0,label+' hits the ball');
    assert.ok(s.ball.vx*sin(p.a)+s.ball.vz*cos(p.a)<0,label+' sends it away from the gate');
  }
});

test('Corner hardpoints never launch from beyond a nearby ball',()=>{
  for(const weapon of weapons)for(const slot of [0,4])for(const side of [-1,0,1])for(const distance of [1.4,1.5,2.25,3,3.09]){
    const {s,p}=setup({[slot]:weapon});
    rail(s,p,side);
    const mount=s.mount(p,slot),length=hypot(mount.x-p.x,mount.z-p.z);
    const dx=(mount.x-p.x)/length,dz=(mount.z-p.z)/length;
    Object.assign(s.ball,{x:p.x+dx*distance,z:p.z+dz*distance,vx:0,vz:0});
    assert.ok(hypot(s.ball.x,s.ball.z)<s.R-s.ball.r,'ball is within the playable arena');
    s.tickPlayer(p,dt,{aim:-1.5,fire:true});
    const shot=s.shots[0],label=`${weapon}, corner ${slot}, rail ${side}, distance ${distance}`;
    pointsAt(shot,shot,s.ball,label);
    assert.ok(shot.vx*dx+shot.vz*dz>0,label+' must not shoot back through the collector');
    travel(s,shot);
    assert.equal(s.ball.owner,0,label+' hits the ball');
    assert.ok(s.ball.vx*dx+s.ball.vz*dz>0,label+' returns the ball away from the collector');
  }
});

test('Shallow returns beside the rail keep the muzzle behind the ball',()=>{
  for(const weapon of weapons)for(const side of [-1,0,1])for(const flank of [-1,1]){
    const {s,p}=setup({[flank<0?0:4]:weapon});
    rail(s,p,side);Object.assign(s.ball,local(p,1.3,flank*3.5),{vx:0,vz:0});
    assert.ok(hypot(s.ball.x-p.x,s.ball.z-p.z)>3,'beyond the previous point-blank threshold');
    assert.ok(hypot(s.ball.x,s.ball.z)<s.R-s.ball.r,'ball remains inside the playable arena');
    s.tickPlayer(p,dt,{aim:-1.5,fire:true});
    const shot=s.shots[0],label=`${weapon}, rail ${side}, flank ${flank}`;
    pointsAt(shot,shot,s.ball,label);
    assert.ok(shot.vx*sin(p.a)+shot.vz*cos(p.a)<0,label+' launches inward');
    travel(s,shot);
    assert.equal(s.ball.owner,0,label+' hits the ball');
    assert.ok(s.ball.vx*sin(p.a)+s.ball.vz*cos(p.a)<0,label+' pushes the ball inward');
  }
});

test('Burst targets the ball during reload and jam, including direct activation',()=>{
  for(const side of [-1,0,1])for(const direct of [false,true]){
    const {s,p}=setup();
    rail(s,p,side);Object.assign(s.ball,local(p,4,1.7),{vx:9,vz:-3});
    p.aim=-1.5;p.reloadLeft=.8;p.jam=.8;
    if(direct)s.cast(p);else s.tickPlayer(p,dt,{aim:-1.5,active:true,fire:true});
    pointsAt(s.ball,p,s.ball,'Burst');
    near(hypot(s.ball.vx,s.ball.vz),16,'Burst speed');
    assert.equal(s.ball.owner,0);
    assert.ok(p.cd>0);assert.equal(s.shots.length,0);
    assert.equal(p.magazine,p.capacity);
  }
});

test('Ball targeting stays correct after both arena contractions',()=>{
  const {s,p}=setup({0:'pulse',4:'heavy'});
  rail(s,p,1);
  for(const [id,radius] of [[1,10],[3,8.5]]){
    s.byId[id].hp=1;s.goal(s.byId[id]);
    while(s.shrink>0)s.step(dt,{aim:-1.5,fire:true});
    near(s.R,radius,'contracted radius');
    Object.assign(s.ball,{x:-2,z:1,vx:8,vz:5});ready(p);s.shots=[];
    s.tickPlayer(p,dt,{aim:-1.5,fire:true});
    collectorPointsAt(p,s.ball,'contracted collector');
    assert.equal(s.shots.length,2);
    for(const shot of s.shots)pointsAt(shot,shot,s.ball,'contracted hardpoint');
  }
});

test('Quick Battle and campaign targeting ignore aim input at 30 and 120 Hz',()=>{
  const run=(Sim,rate,noise)=>{
    const s=new Sim({seed:5294,stage:Sim===PitSim?6:0,grid:grid({0:'pulse',4:'frost',6:'venom'})});
    for(let frame=0;frame<3*rate;frame++){
      if(s.state==='draft')s.choose(0);
      s.step(1/rate,{move:frame<rate?1:frame<2*rate?-1:0,aim:noise?Math.sin(frame)*PI:0,fire:true});
    }
    return {ball:s.ball,stats:s.stats,shots:s.shots,arsenal:s.arsenal,state:s.state,
      collectors:s.players.map(p=>({a:p.a,aim:p.aim,hp:p.hp,magazine:p.magazine,reload:p.reload}))};
  };
  for(const Sim of [ThornSim,PitSim]){
    assert.deepEqual(run(Sim,120,true),run(Sim,120,false));
    assert.deepEqual(run(Sim,120,false),run(Sim,30,true));
  }
});
