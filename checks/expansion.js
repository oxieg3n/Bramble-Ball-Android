/* Bramble Ball 0.3.0. Run node checks/expansion.js. No external dependencies. */
'use strict';
const assert = require('node:assert/strict');
require('../game/sim.js');
const DT=1/120;
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);
const check=(name,test)=>{test();console.log('PASS',name);};
const mine=s=>s.minions.filter(m=>m.team===0 && m.hp>0);
const unit=(s,kind)=>mine(s).find(m=>m.kind===kind);
const player=s=>s.byId[0];

// Controlled card tests deliberately put a paid-up draft at a selected
// starting point. The end-to-end checks below exercise real crystal deposits.
function pick(s,predicate) {
  const p=player(s);
  p.xp=p.need;
  for (let draw=0;draw<200;draw++) {
    s.levels();
    assert.equal(s.state,'draft');
    assert.equal(s.cards.length,3);
    assert.equal(new Set(s.cards.map(c=>c.id)).size,3);
    const i=s.cards.findIndex(predicate);
    if (i<0) continue;
    const card=s.cards[i];
    assert.ok(s.choose(i));
    assert.equal(s.state,'play');
    close(p.xp,0);
    return card;
  }
  assert.fail('Card was never offered: '+predicate);
}

const {branches}=ThornSim;
const kinds=['Brute','Mech','Smith','Runner','Rider','Captain'];
const layout=parts=>Array.from({length:15},(_,i)=>parts[i]||'');
const starter=layout({0:'shield',1:'pulse',2:'relay',3:'dartgun',7:'plate',12:'coil'});
const match=(branch='Brute',parts=starter,extra={})=>new ThornSim({
  seed:52,grid:Array.isArray(parts)?parts:layout(parts),branch,...extra
});
function skilled(kind,path,evolve=true) {
  const s=match(kind);
  pick(s,c=>c.kind===kind && c.tag==='PATH' && c.path===path);
  if(evolve) pick(s,c=>c.kind===kind && c.tag==='FUSION');
  return s;
}

check('Grid copy, five columns, three rows, launch sites and AI legacy rigs',()=>{
  const g=layout({0:'pulse',7:'dartgun',14:'heavy'});
  const s=match('Brute',g);
  g[0]='shield';
  const p=player(s);
  assert.equal(p.grid[0],'pulse');
  assert.equal(p.reload.length,15);
  assert.equal(p.shields.length,15);
  s.tickPlayer(p,DT,{fire:true});
  assert.equal(s.shots.length,3);
  const expected=[[-2.6,1.7],[0,1.15],[2.6,.6]];
  for(const [i,shot] of s.shots.entries()) {
    close(shot.x,expected[i][0]);close(shot.z,s.R-expected[i][1]);
  }
  for (const b of s.players.slice(1)) {
    assert.equal(b.grid,null);
    assert.equal(b.mounts.length,3);
    assert.ok(unitByTeam(s,b.id,b.branch));
  }
  function unitByTeam(s,id,kind){return s.minions.find(m=>m.team===id && m.kind===kind);}
});

check('Shield cells protect their own fifth with independent recharge',()=>{
  for(let col=0;col<5;col++) {
    const s=match('Brute',{[col]:'shield',[col+5]:'shield',12:'pulse'});
    const p=player(s);
    const offset=(col-2)*1.3;
    assert.equal(s.availableShield(p,offset),col);
    assert.equal(s.availableShield(p,col===0?0:-2.6),-1);
    const angle=Math.asin(offset/s.R);
    function impact(){
      const r=s.R-s.ball.r-.005;
      Object.assign(s.ball,{x:r*Math.sin(angle),z:r*Math.cos(angle),vx:10*Math.sin(angle),
        vz:10*Math.cos(angle),grace:0,owner:2});
      s.tickBall(DT);
    }
    impact();assert.equal(p.shields[col],12);
    impact();assert.equal(p.shields[col+5],12);
    assert.equal(p.hp,p.maxHp);
    impact();assert.equal(p.hp,p.maxHp-1);
    s.tickPlayer(p,12,{});
    assert.equal(s.availableShield(p,offset),col);
  }
});

check('Plates, coolers, mills and passive multipliers stack only at deposit',()=>{
  const s=match('Runner',{0:'plate',1:'plate',2:'pulse',3:'mill',4:'mill',10:'cooler',11:'cooler'},
    {passive:'salvage',active:'haste'});
  const p=player(s),m=unit(s,'Runner');
  assert.equal(p.maxHp,6);close(p.maxCd,11*.8*.8);
  m.cargo=4;
  assert.equal(s.deposit(m,p),false);
  assert.equal(p.xp,0);
  m.x=p.x; m.z=p.z-.5;
  assert.ok(s.deposit(m,p));
  close(p.xp,7);
  assert.equal(s.stats.crystals,4);
  const t=match('Mech',{3:'cooler',7:'pulse'},{passive:'charge'});
  close(player(t).maxCd,9*.8*.7);
});

check('Orthogonal relays speed shots, including stacked bonuses, without row wrap',()=>{
  const s=match('Smith',{0:'pulse',4:'pulse',5:'relay',6:'pulse',10:'pulse',11:'relay'});
  const p=player(s);
  assert.deepEqual([0,4,6,10].map(i=>p.relays[i]),[1,0,2,2]);
  s.tickPlayer(p,DT,{fire:true});
  assert.equal(s.shots.length,4);
  s.tickPlayer(p,.21,{fire:true});
  assert.equal(s.shots.length,6);
  s.tickPlayer(p,.04,{fire:true});
  assert.equal(s.shots.length,7);
});

check('Beacon and nest units are permanent and accept specialization upgrades',()=>{
  const s=match('Mech',{0:'pulse',1:'nest',7:'nest',14:'beacon'});
  for(const kind of ['Mech','Dart','Wisp']) assert.equal(mine(s).filter(m=>m.kind===kind).length,2);
  pick(s,c=>c.tag==='PATH' && c.path===1);
  pick(s,c=>c.tag==='FUSION' && c.kind==='Mech');
  assert.equal(mine(s).filter(m=>m.kind==='Mech' && m.evolved && m.path===1).length,2);
});

check('Coils boost returning carriers only near home',()=>{
  function speed(d,cargo,coils){
    const s=match('Runner',coils ? {1:'pulse',3:'coil'} : {1:'pulse'});
    const m=unit(s,'Runner');s.minions=[m];
    Object.assign(m,{x:0,z:s.R-d,cargo});
    s.tickMinion(m,DT);
    return Math.hypot(m.vx,m.vz);
  }
  close(speed(5,3,true)/speed(5,3,false),1.35);
  close(speed(7,3,true)/speed(7,3,false),1);
  close(speed(5,0,true)/speed(5,0,false),1);
});

check('A prism targets only nearby enemy orcs and never pushes the ball',()=>{
  const s=match('Captain',{2:'prism',7:'pulse'}), p=player(s);
  const foe=s.minions.find(m=>m.team===1);
  s.minions=[foe];
  Object.assign(foe,{x:0,z:s.R-10});
  s.tickPlayer(p,DT,{});
  assert.equal(s.shots.length,0);
  Object.assign(foe,{x:0,z:s.R-7});
  s.tickPlayer(p,DT,{});
  assert.equal(s.shots.length,1);
  const shot=s.shots[0];
  assert.ok(shot.drone);
  s.ball.x=shot.x;s.ball.z=shot.z;
  assert.ok(s.tickShot(shot,DT));
  close(s.ball.vx,0);close(s.ball.vz,0);
  s.tickPlayer(p,.9,{});
  assert.equal(s.shots.length,1);
  s.tickPlayer(p,.11,{});
  assert.equal(s.shots.length,2);
});

check('Six branches, twelve exclusive paths, capstones and retained respawn state',()=>{
  assert.deepEqual(Object.keys(branches),kinds);
  for (const kind of kinds) for(const path of [0,1]) {
    const s=match(kind),p=player(s);
    const data=branches[kind];
    assert.ok(data.name && data.desc.length<=65 && data.effect.length<=70);
    assert.equal(data.paths.length,2);
    assert.equal(unit(s,kind).path,-1);
    assert.deepEqual(s.draw(p).map(c=>c.tag).slice(0,2),['PATH','PATH']);
    const card=pick(s,c=>c.tag==='PATH' && c.path===path);
    assert.equal(card.title,data.paths[path].title);
    assert.ok(unit(s,kind).big && !unit(s,kind).evolved);
    assert.equal(unit(s,kind).path,path);
    for(let i=0;i<12;i++) assert.ok(!s.draw(p).some(c=>c.tag==='PATH' && c.kind===kind));
    const fusion=pick(s,c=>c.tag==='FUSION' && c.kind===kind);
    assert.equal(fusion.title,data.gear);
    assert.ok(fusion.fusion.includes(data.form));
    assert.equal(s.stats.fusions,1);
    assert.deepEqual(p.branches[kind],{path,evolved:true});
    const m=unit(s,kind);
    assert.ok(m.evolved && !m.big);
    s.wound(m,100,2);
    s.tickPlayer(p,5,{});
    const returned=unit(s,kind);
    assert.ok(returned!==m && returned.evolved);
    assert.equal(returned.path,path);
    assert.ok(!s.draw(p).some(c=>c.kind===kind));
    const hire=pick(s,c=>c.tag==='RECRUIT');
    assert.notEqual(hire.kind,kind);
    assert.ok(unit(s,hire.kind));
    assert.ok(s.draw(p).some(c=>c.kind===hire.kind && c.tag==='PATH'));
  }
});

check('Brute frenzy or cleave, with melee healing after War Chief',()=>{
  for (const path of [0,1]) {
    const s=skilled('Brute',path),m=unit(s,'Brute');
    const [target,other]=s.minions.filter(n=>n.team===1);
    s.minions=[m,target,other];
    Object.assign(m,{x:0,z:0,hp:2,action:.3});
    Object.assign(target,{x:1,z:0,hp:5,route:m.route});
    Object.assign(other,{x:1.5,z:1,hp:5,route:m.route});
    s.tickMinion(m,.1);
    close(m.action,path===0?.1:.2);
    m.action=0;s.tickMinion(m,DT);
    close(target.hp,3);close(m.hp,3);
    close(other.hp,path===1?3.4:5);
  }
});

check('Mechs resist damage or double-fire. Walker bolts deal splash',()=>{
  for(const path of [0,1]) {
    const s=skilled('Mech',path),m=unit(s,'Mech');
    const [target,other]=s.minions.filter(n=>n.team===1);
    s.minions=[m,target,other];
    Object.assign(m,{x:0,z:0,action:0});
    Object.assign(target,{x:3,z:0,hp:5});
    Object.assign(other,{x:4,z:0,hp:5});
    s.wound(m,2,1);
    close(m.maxHp-m.hp,path===0?1.2:2);
    s.tickMinion(m,DT);
    assert.equal(s.shots.length,path===0?1:2);
    assert.ok(s.shots[0].splash);
    const a=s.shots[0];a.x=3;
    s.tickShot(a,DT);
    close(target.hp,3);close(other.hp,3.6);
  }
});

check('Smith guard or sentry, plus group repairs from Forge Rig',()=>{
  for(const path of [0,1]){
    const s=skilled('Smith',path),m=unit(s,'Smith');
    const allies=mine(s).filter(q=>q!==m).slice(0,2);
    const foe=s.minions.find(q=>q.team===2);
    s.minions=[m,...allies,foe];
    Object.assign(m,{x:0,z:5,action:0});
    Object.assign(foe,{x:0,z:2});
    for(const [i,q] of allies.entries()) Object.assign(q,{x:2+i,z:5,hp:1});
    s.tickMinion(m,DT);
    assert.ok(allies.every(q=>q.hp===2));
    assert.equal(s.shots.length,path===1?1:0);
    if(!path){
      assert.equal(m.route,null);
      Object.assign(s.ball,{x:m.x,z:m.z-.55,vz:7,owner:1});
      s.intercept(m,s.ball);
      assert.equal(s.stats.blocks,1);
      assert.ok(s.ball.vz<0);
    }
  }
});

check('Faster cargo or physical theft, extra piles collected by Vault Hauler',()=>{
  for (const path of [0,1]) {
    const s=skilled('Runner',path),m=unit(s,'Runner');
    const foe=s.minions.find(q=>q.team===2);
    s.minions=[m,foe];
    Object.assign(m,{x:0,z:0});
    Object.assign(foe,{x:2,z:0,cargo:3});
    s.raid(m);
    assert.equal(foe.cargo,path===1?0:3);
    assert.equal(s.crystals.length,path);
    m.cargo=2;
    s.drop(m,2);s.time+=.5;
    s.tickMinion(m,DT);
    close(m.vz,6.5*(path===0?1.5:1)*10*DT);
    assert.equal(m.cargo,path===1?7:4);
    assert.equal(s.stats.crystals,0);
    assert.equal(player(s).xp,0);
  }
});

check('Beast trample or long jam. Stampede damages units but leaves the gate intact',()=>{
  for (const path of [0,1]){
    const s=skilled('Rider',path),m=unit(s,'Rider'),dest=s.byId[m.dest];
    const foe=s.minions.find(q=>q.team===dest.id);
    s.minions=[m,foe];
    Object.assign(m,{x:0,z:0,action:0});
    Object.assign(foe,{x:1,z:0,hp:8});
    s.tickMinion(m,DT);
    close(foe.hp,path===1?6:8);
    Object.assign(foe,{x:dest.x,z:dest.z});
    s.push(m,player(s),dest);
    close(foe.hp,path===1?3:5);
    close(dest.jam,path===0?2:1);
    assert.equal(dest.hp,dest.maxHp);
  }
});

check('Captain movement and offensive or defensive aura, plus Marshal reinforcement',()=>{
  for (const path of [0,1]){
    const s=skilled('Captain',path),m=unit(s,'Captain');
    const ally=unit(s,'Dart'),distant=unit(s,'Ward');
    Object.assign(m,{x:0,z:0});Object.assign(ally,{x:2,z:0,action:1});
    s.banners();
    assert.ok(ally.banner && !distant.banner);
    assert.equal(ally.drums,path===0);
    assert.equal(ally.cover,path===1);
    s.wound(ally,1,2);close(ally.maxHp-ally.hp,path===1?.7:1);
    s.tickMinion(ally,.1);
    close(ally.action,path===0?.85:.9);
    s.focus=0;s.nextWave();
    assert.equal(mine(s).filter(u=>u.wave).length,5);
    assert.equal(mine(s).filter(u=>u.wave && u.route===player(s).routes[0]).length,3);
  }
});

check('An early recruit can specialize before the first orc takes its capstone',()=>{
  const s=skilled('Brute',0,false);
  const hire=pick(s,c=>c.tag==='RECRUIT');
  pick(s,c=>c.kind===hire.kind && c.tag==='PATH');
  const options=s.draw(player(s)).filter(c=>c.tag==='FUSION');
  assert.ok(options.some(c=>c.kind===hire.kind));
  assert.ok(options.some(c=>c.kind==='Brute'));
  pick(s,c=>c.kind===hire.kind && c.tag==='FUSION');
  assert.ok(unit(s,hire.kind).evolved);
  assert.ok(!unit(s,'Brute').evolved);
});

// Real inputs only. Every level and evolution below must be funded by
// crystal delivery events, independently for each bot and the player.
check('All twelve paths finish real arena matches and reconcile their XP',()=>{
  for(const kind of kinds) for(const path of [0,1]) {
    const s=match(kind), banked=[0,0,0,0];
    s.focus=1;
    let picks=0, first=null;
    for(let frame=0;frame<30*300 && s.state==='play';++frame) {
      const b=s.ball,t=.255*Math.hypot(b.x,b.z-s.R)/31;
      const aim=Math.atan2(b.x+b.vx*t,s.R-b.z-b.vz*t);
      s.step(1/30,{aim,fire:true});
      for(const e of s.events) if(e.type==='deposit') banked[e.id]+=Number(e.text);
      s.events.length=0;
      if (s.state==='draft') {
        const j=s.cards.findIndex(c=>c.tag==='PATH' && c.path===path);
        assert.ok(s.choose(j<0?0:j));
        if (!first) first=s.time;
        picks++;
      }
      assert.ok(Number.isFinite(s.ball.x+s.ball.z));
      for(const m of s.minions) assert.ok(Number.isFinite(m.x+m.z+m.hp+m.cargo) && m.hp>0);
    }
    assert.ok(s.state==='win' || s.state==='loss');
    assert.equal(s.players.filter(p=>p.alive).length,1);
    assert.deepEqual(player(s).branches[kind],{path,evolved:true});
    assert.equal(banked[0],s.stats.crystals);
    for(const p of s.players) {
      let spent=0;
      for(let i=0;i<p.level-1;i++)spent+=Math.min(48,6+5*i);
      close(spent+p.xp,banked[p.id]);
    }
    console.log(kind,branches[kind].paths[path].title,s.state,Math.round(s.time)+'s',
      picks+' cards',first.toFixed(1)+'s first',s.stats.crystals+' crystals');
  }
});
