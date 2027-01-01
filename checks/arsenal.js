// Elemental collector regression checks. Use node checks/arsenal.js.
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
require('../game/arsenal.js');
require('../game/forge.js');
const dt=1/120;
const check=(name,f)=>{f();console.log('PASS',name)};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
const grid=parts=>Array.from({length:15},(_,i)=>parts[i]||'');
function setup(parts,options={}){
  const s=new PitSim({stage:1,seed:7134,grid:grid(parts),...options});
  const p=s.byId[0],enemies=s.minions.filter(m=>m.team),friend=s.minions[0];
  s.minions=[];
  s.events=[];
  return {s,p,enemies,friend};
}
function place(s,m,x,z){
  Object.assign(m,{x,z,hp:8,maxHp:8,vx:0,vz:0,armored:false,cover:false});
  s.minions.push(m);
  return m;
}
function travel(s,shot){
  let left=200;
  while(s.tickShot(shot,dt)&&--left);
  assert.ok(left,'projectile has a finite lifetime');
}

for(const id of ['venom','frost'])check(id+' alone can return the spike from both rail stops',()=>{
  for(const side of [-1,1]){
    const {s,p}=setup({0:id});
    for(let i=0;i<180;i++)s.slide(p,side);
    near(p.a,side*Math.PI/4);
    s.tickPlayer(p,dt,{fire:true});
    assert.equal(s.shots.length,1);
    assert.equal(p.capacity,id==='venom'?5:10);
    assert.equal(p.magazine,p.capacity-1);
    travel(s,s.shots[0]);
    assert.equal(s.ball.owner,0);
    assert.equal(s.stats.hits,1);
    assert.ok(s.ball.vx*side<0&&s.ball.vz<0);
  }
});

check('Front mounts return the point-blank spike away from the home gate',()=>{
  for(const id of ['pulse','heavy','dartgun','venom','frost']){
    for(const i of [0,2,4])for(const gap of [.8,1.2,1.7]){
      const {s,p}=setup({[i]:id});
      s.ball.z=p.z-gap;
      s.tickPlayer(p,dt,{fire:true});
      travel(s,s.shots.pop());
      assert.equal(s.ball.owner,0);
      assert.ok(s.ball.vz<0,id+' in socket '+i+' should return a spike at distance '+gap);
    }
  }
});

check('A Venom Lobber ignores Scatter, splashes once and leaves a timed poison field',()=>{
  const {s,p,enemies,friend}=setup({2:'venom'},{ammo:'split',relics:{cleaver:1}});
  const enemy=place(s,enemies[0],1,1);
  const late=place(s,enemies[1],-5,0);
  place(s,friend,.5,1);
  const hp=s.players.map(p=>p.hp);
  s.tickPlayer(p,dt,{fire:true});
  assert.equal(s.shots.length,1);
  const shell=s.shots.pop();
  near(shell.damage,2.6);
  travel(s,shell);
  assert.equal(s.arsenal.pools.length,1);
  near(enemy.hp,5.4);
  assert.equal(enemy.poisonBy,0);
  assert.equal(late.poison,0);
  assert.equal(friend.poison,0);
  near(friend.hp,8);
  const q=s.arsenal.pools[0];
  late.x=q.x;late.z=q.z;
  s.time=.21;Arsenal.tick(s);
  assert.equal(late.poison,2);
  near(late.hp,8);
  near(enemy.hp,5.4);
  late.hp=.5;late.poisonIn=dt;late.cargo=2;
  s.tickMinion(late,dt);
  assert.equal(s.stats.kills,1);
  assert.equal(p.xp,0);
  assert.ok(s.crystals[0].value>=3);
  s.time=2.51;Arsenal.tick(s);
  assert.equal(s.arsenal,null);
  assert.deepEqual(s.players.map(p=>p.hp),hp);
});

check('Venom follows the ball despite an off-line enemy and cannot directly harm gates',()=>{
  const {s,p,enemies}=setup({2:'venom'});
  s.ball.x=7;
  const m=place(s,enemies[0],0,p.z-5);
  const hp=s.players.map(p=>p.hp);
  s.tickPlayer(p,dt,{aim:0,fire:true});
  const shell=s.shots.pop(),dx=s.ball.x-shell.x,dz=s.ball.z-shell.z;
  near(shell.vx*dz,shell.vz*dx);
  assert.ok(shell.vx*dx+shell.vz*dz>0);
  travel(s,shell);
  assert.equal(m.poison,0);near(m.hp,8);
  assert.equal(s.ball.owner,0);
  assert.equal(s.stats.hits,1);
  assert.equal(s.arsenal.pools.length,1);
  assert.deepEqual(s.players.map(p=>p.hp),hp);
});

check('Grenade impacts respect overload, hook and sudden-death impulse rules',()=>{
  function hit(mode){
    const {s,p}=setup({2:'venom'});
    Object.assign(s.ball,mode);
    s.tickPlayer(p,dt,{fire:true});
    travel(s,s.shots.pop());
    assert.equal(s.stats.hits,1);
    assert.equal(s.events.filter(e=>e.type==='spikehit').length,1);
    return s.ball
  }
  const normal=hit({hook:.6}),hot=hit({hot:.1}),closing=hit({closing:true});
  near(normal.hook,0);
  near(hot.vz,normal.vz*.25);
  near(closing.vz,normal.vz*.1);
  const overloaded=hit({overload:true});
  near(overloaded.vz,-17.5);
  near(overloaded.hot,.85);
});

check('Arc Coil chains through at most three distinct enemies even while reloading',()=>{
  const {s,p,enemies,friend}=setup({2:'tesla',6:'pulse'});
  const at=s.mount(p,2);
  for(let i=0;i<4;i++)place(s,enemies[i],0,at.z-1-i*3.1);
  place(s,friend,.1,at.z-1.1);
  p.magazine=9;
  s.tickPlayer(p,dt,{reload:true});
  assert.equal(p.magazine,9);
  assert.ok(p.reloadLeft>0);
  assert.equal(s.arsenal.flashes[0].path.length,3);
  assert.deepEqual(enemies.slice(0,4).map(m=>m.hp),[5.9,6.6,7.1,8]);
  assert.equal(friend.hp,8);
  s.tickPlayer(p,dt,{});
  assert.equal(s.arsenal.flashes.length,1);
  p.jam=.25;p.reload[2]=0;
  s.tickPlayer(p,dt,{});
  assert.equal(p.reload[2],0);
});

check('Flame Jet scorches a close cone and spares allies and outlying targets',()=>{
  const {s,p,enemies,friend}=setup({2:'flame',6:'frost'});
  const at=s.mount(p,2);
  s.tickPlayer(p,dt,{});
  assert.equal(p.reload[2],0);
  place(s,enemies[0],0,at.z-1.2);
  place(s,enemies[1],1.4,at.z-3);
  place(s,enemies[2],3.7,at.z-1);
  place(s,enemies[3],0,at.z-6);
  place(s,friend,0,at.z-2);
  s.tickPlayer(p,dt,{});
  assert.equal(p.magazine,10);
  assert.deepEqual(enemies.slice(0,4).map(m=>m.hp),[6.88,6.88,8,8]);
  assert.equal(friend.hp,8);
  assert.equal(s.arsenal.flashes[0].kind,'flame');
});

check('Frost Bolt slows enemy movement temporarily and works with both ammunition types',()=>{
  const {s,p,enemies}=setup({2:'frost'},{ammo:'pierce'});
  const m=place(s,enemies[0],0,p.z-3);
  m.cargo=1;
  const n=place(s,enemies[1],0,p.z-5);
  s.tickPlayer(p,dt,{fire:true});
  travel(s,s.shots.pop());
  near(m.chilledUntil,1.4);near(n.chilledUntil,1.4);
  const stride=t=>{
    s.time=t;
    Object.assign(m,{x:0,z:p.z-3,vx:0,vz:0});
    s.tickMinion(m,dt);
    return Math.hypot(m.vx,m.vz)
  };
  near(stride(.3),stride(1.41)*.45);
  p.ammo='split';p.reload[2]=0;
  s.tickPlayer(p,dt,{fire:true});
  assert.equal(s.shots.filter(q=>q.frost).length,3);
  assert.equal(p.magazine,8);
});

check('Contraction removes hazards. Save snapshots exclude elemental effects',()=>{
  const {s,p}=setup({2:'venom'});
  s.tickPlayer(p,dt,{fire:true});
  travel(s,s.shots.pop());
  assert.equal(s.arsenal.pools.length,1);
  assert.ok(!('arsenal' in s.crewState()));
  s.byId[1].hp=1;s.goal(s.byId[1]);
  assert.ok(s.shrink>0);
  assert.equal(s.arsenal,null);
});

check('Combined loadout is deterministic across 30 and 120 Hz with draft pauses',()=>{
  const run=rate=>{
    const s=new PitSim({stage:1,seed:8167,grid:grid({0:'flame',1:'frost',3:'venom',4:'tesla'})});
    // A draft deliberately discards the remainder of its frame. Compare
    // equal simulation ticks, and change input at the same tick in each run.
    for(let tick=0;tick<1200;tick=Math.round(s.time/dt)){
      if(s.state==='draft')s.choose(0);
      assert.equal(s.state,'play');
      const boundary=tick<600?600:1200;
      s.step(Math.min(1/rate,(boundary-tick)*dt),{move:tick<600?1:-1,fire:true});
    }
    near(s.time,10);
    return {ball:s.ball,stats:s.stats,effects:s.arsenal,shots:s.shots}
  };
  assert.deepEqual(run(120),run(30));
});
