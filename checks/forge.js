// Run node checks/forge.js. These are isolated mechanics tests. Fixtures
// position units and supply cargo, then use the game's own delivery and draft.
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
require('../game/forge.js');
const dt=1/120;
const check=(name,test)=>{test();console.log('PASS',name)};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const copy=x=>JSON.parse(JSON.stringify(x));
const make=(opts={})=>new PitSim({stage:4,branch:'Brute',seed:13,...opts});
const unit=(s,kind,id=0)=>s.minions.find(m=>m.team===id&&m.kind===kind&&m.ttl===Infinity&&m.hp>0);
const ids=s=>s.cards.map(c=>c.id);
function draft(s){
  const p=s.byId[0],m=unit(s,'Ward');
  Object.assign(m,{x:p.x,z:p.z,cargo:p.need-p.xp});
  assert.equal(s.state,'play');
  assert.ok(s.deposit(m,p));
  s.levels();
  assert.equal(s.state,'draft');
  assert.equal(s.cards.length,3);
  assert.equal(new Set(ids(s)).size,3);
}
function select(s,id){
  const i=ids(s).indexOf(id);
  assert.ok(i>=0,'Missing '+id+' in '+ids(s));
  assert.ok(s.choose(i));
  assert.equal(s.state,'play');
}

// Each seed deals both precursor cards in order. The third draw must
// provide the missing swarm card, then the fourth must offer the legend.
const paths={
  Brute:[0,'Brute-0','Brute-gear','Hull'],
  Dart:[11,'Dart','Spark','Rally'],
  Ward:[15,'Ward','Prism','Hull'],
  Wisp:[47,'Wisp','Halo','Swift'],
  Runner:[0,'Runner-0','Runner-gear','Swift'],
  Rider:[0,'Rider-0','Rider-gear','Rally']
};
assert.deepEqual(Object.keys(PitSim.recipes).sort(),Object.keys(paths).sort());
function legend(kind){
  const [seed,first,gear,swarm]=paths[kind],id='legend'+kind;
  const s=make({seed,branch:first.endsWith('-0')?kind:'Brute',cores:2,rolls:1}),p=s.byId[0];
  for(const card of [first,gear,swarm]){
    draft(s);
    assert.ok(!s.cards.some(c=>c.tag==='LEGEND'));
    select(s,card);
  }
  assert.deepEqual(s.eligible(p),[kind]);
  const noCore=make({carry:copy(s.crewState())});
  draft(noCore);
  assert.ok(!ids(noCore).includes(id));
  assert.ok(!s.draw(s.byId[1]).some(c=>c.tag==='LEGEND'));
  const before=unit(s,kind).maxHp;
  draft(s);
  const card=s.cards.find(c=>c.id===id);
  assert.equal(card?.tag,'LEGEND');
  assert.equal(card.title,PitSim.recipes[kind][0]);
  assert.equal(s.cores,2);
  select(s,id);
  assert.equal(s.cores,1);
  assert.equal(p.xp,0);
  assert.equal(p.level,5);
  assert.equal(s.stats.fusions,2);
  assert.equal(s.legendCount,1);
  assert.equal(p.deck[id],1);
  assert.equal(unit(s,kind).maxHp,before+5);
  assert.ok(s.minions.filter(m=>!m.team&&m.kind===kind).every(m=>m.legendary));
  assert.deepEqual(s.events.filter(e=>e.type==='legend').map(e=>e.text),[kind]);
  const saved=copy(s.crewState());
  assert.equal(s.choose(0),false);
  s.apply(p,card);
  assert.deepEqual(s.crewState(),saved);
  assert.equal(s.cores,1);
  assert.ok(!s.draw(p).some(c=>c.id===id));
  const temp=s.deploy(p,kind,false,true);
  assert.ok(!temp.legendary);
  s.nextWave();
  assert.ok(!s.minions.some(m=>m.legendary&&(m.team||m.ttl!==Infinity)));
  assert.deepEqual(s.crewState(),saved);
  const next=make(copy({stage:5,carry:saved,cores:s.cores,rolls:s.rolls}));
  assert.deepEqual(next.crewState(),saved);
  assert.equal(next.legendCount,0);
  assert.equal(next.cores,1);
  assert.equal(next.rolls,1);
  assert.equal(next.minions.filter(m=>!m.team).length,saved.roster.length);
  const m=unit(next,kind);
  assert.ok(m.legendary&&m.evolved);
  assert.equal(m.maxHp,before+5);
  assert.ok(!next.draw(next.byId[0]).some(c=>c.id===id));
  return next;
}
for(const kind of Object.keys(paths))check(PitSim.recipes[kind][0]+' recipe, carry and ability',()=>{
  const s=legend(kind),m=unit(s,kind),p=s.byId[0];
  const a=unit(s,'Wisp',1),b=unit(s,'Dart',1);
  const initial=[a.hp,b.hp];
  // Freeze the ordinary attack cooldown so each check isolates the added effect.
  Object.assign(m,{x:0,z:0,action:1});
  Object.assign(a,{x:1.8,z:0});
  Object.assign(b,{x:-1.9,z:0});
  if(kind==='Runner'){
    m.cargo=1;
    for(const x of [3,-4,5])s.drop({x,z:0},2);
    s.time=.3;
  }
  s.tickMinion(m,dt);
  if(kind==='Brute'||kind==='Rider'){
    const damage=kind==='Brute'?3:2;
    assert.deepEqual([a.hp,b.hp],initial.map(n=>n-damage));
    if(kind==='Rider'){
      const enemy=s.byId[m.dest],hp=enemy.hp;
      s.push(m,p,enemy);
      near(enemy.jam,2.8);
      assert.equal(enemy.hp,hp);
    }
  }else if(kind==='Dart'||kind==='Wisp'){
    assert.deepEqual(s.shots.map(q=>q.damage),kind==='Dart'?[3]:[2,1]);
    assert.ok(s.shots[0].vx>0);
    if(kind==='Wisp')assert.ok(s.shots[1].vx<0);
  }else if(kind==='Runner'){
    assert.equal(m.cargo,5);
    assert.deepEqual(s.crystals.map(q=>q.x),[5]);
    assert.equal(p.xp,0);
    Object.assign(m,{x:p.x,z:p.z});
    assert.ok(s.deposit(m,p));
    assert.equal(p.xp,5);
  }else{
    near(m.action,1-2*dt);
    Object.assign(s.ball,{x:m.x,z:m.z-.5,vz:9,owner:1});
    s.intercept(m,s.ball);
    assert.equal(s.stats.blocks,1);
    near(s.ball.vz,-14*1.3);
    near(m.block,.7);
  }
});

check('Rerolls are seeded, distinct, limited and leave progression unchanged',()=>{
  function replay(){
    const s=make({rolls:2,cores:1});
    assert.equal(s.reroll(),false);
    draft(s);
    const crew=copy(s.crewState()),draws=[ids(s)];
    for(const left of [1,0]){
      assert.equal(s.reroll(),true);
      assert.ok(ids(s).some(id=>!draws[draws.length-1].includes(id)));
      assert.equal(new Set(ids(s)).size,3);
      assert.equal(s.rolls,left);
      assert.equal(s.cores,1);
      assert.equal(s.state,'draft');
      assert.deepEqual(s.crewState(),crew);
      draws.push(ids(s));
    }
    assert.equal(s.reroll(),false);
    assert.deepEqual(ids(s),draws[2]);
    select(s,draws[2][0]);
    assert.equal(s.byId[0].level,2);
    return draws;
  }
  assert.deepEqual(replay(),replay());
});

check('Quick Hands survives a pit stop and only accelerates friendly action timers',()=>{
  const carry=make().crewState();
  carry.deck.Quick=2;
  const s=make({carry:copy(carry),stage:5});
  for(const id of [0,1]){
    const m=unit(s,'Ward',id);
    m.action=1;
    s.tickMinion(m,dt);
    near(m.action,1-dt*(id?1:1.3));
  }
  assert.deepEqual(s.crewState(),carry);
});

assert.deepEqual(PitSim.relics.map(r=>r[0]).sort(),
  ['jaw','heart','horn','hide','cleaver','magnet','crown','time','oath'].sort());
check('Iron Jaw blocks a physical goal, recharges and yields to overload',()=>{
  const s=make({relics:{jaw:1}}),p=s.byId[0],hp=p.hp;
  function impact(time,rally){
    s.time=time;s.rally=rally;
    Object.assign(s.ball,{x:0,z:s.R-s.ball.r-.01,vx:0,vz:12,grace:0,owner:1});
    s.tickBall(dt);
    assert.ok(s.ball.vz<0);
  }
  impact(0,1);assert.equal(p.hp,hp);
  impact(27,1);assert.equal(p.hp,hp-1);
  impact(28,1);assert.equal(p.hp,hp-1);
  impact(56,7);assert.equal(p.hp,hp-2);
  assert.equal(s.stats.blocks,2);
});
check('Furnace Heart blasts nearby enemies only on the tenth kill',()=>{
  const s=make({relics:{heart:1}}),ally=unit(s,'Ward'),enemy=unit(s,'Wisp',1),far=unit(s,'Ward',2);
  for(const [m,x] of [[ally,1],[enemy,-1],[far,5]])Object.assign(m,{x,z:0});
  for(let i=1;i<=10;i++){
    const foe=s.deploy(s.byId[1],'Dart',false,true);
    Object.assign(foe,{x:0,z:0});
    s.wound(foe,100,0);
    assert.equal(enemy.hp,i===10?0:enemy.maxHp);
  }
  assert.equal(ally.hp,ally.maxHp);
  assert.equal(far.hp,far.maxHp);
  assert.equal(s.stats.kills,11);
  assert.equal(s.events.filter(e=>e.type==='shock').length,1);
  assert.equal(s.byId[0].xp,0);
});
check('Raider’s Horn and Storm Crown add temporary reinforcements each wave',()=>{
  const s=make({relics:{horn:1,crown:1}}),saved=copy(s.crewState());
  for(let i=0;i<2;i++){
    const n=s.minions.length;
    s.nextWave();
    const adds=s.minions.slice(n).filter(m=>!m.team&&!m.wave);
    assert.deepEqual(adds.map(m=>m.kind),['Runner','Runner','Mech']);
    assert.ok(adds.every(m=>m.path===1&&Number.isFinite(m.ttl)));
    assert.ok(adds[0].raider&&adds[1].raider);
    assert.deepEqual(s.crewState(),saved);
  }
});
check('Sawhide protects friendly carriers only. Loot Magnet multiplies delivered XP once',()=>{
  const s=make({relics:{hide:1,magnet:1}}),m=unit(s,'Ward'),enemy=unit(s,'Ward',1);
  s.wound(m,1,1);
  near(m.maxHp-m.hp,1);
  m.cargo=enemy.cargo=4;
  s.wound(m,1,1);s.wound(enemy,1,0);
  near(m.maxHp-m.hp,1.6);
  near(enemy.maxHp-enemy.hp,1);
  const p=s.byId[0];
  assert.equal(s.deposit(m,p),false);
  assert.equal(p.xp,0);
  Object.assign(m,{x:p.x,z:p.z});
  assert.ok(s.deposit(m,p));
  assert.equal(s.deposit(m,p),false);
  assert.equal(p.xp,6);
  assert.equal(s.stats.crystals,4);
});
check('Scrap Cleaver boosts every split launcher shot and preserves ball impulse',()=>{
  const plain=make({ammo:'split'}),buff=make({ammo:'split',relics:{cleaver:1}});
  for(const s of [plain,buff])s.tickPlayer(s.byId[0],dt,{fire:true});
  assert.equal(plain.shots.length,6);
  assert.deepEqual(buff.shots,plain.shots.map(q=>({...q,damage:q.damage+1})));
});
check('War Drum, Loot Magnet and Iron Oath rebuild once across repeated loads and respawns',()=>{
  const base=make(),relics={time:1,magnet:1,oath:1};
  let carry=copy(base.crewState());
  for(let stage=5;stage<=7;stage++){
    const s=make({stage,carry,relics}),p=s.byId[0];
    near(p.maxCd,base.byId[0].maxCd/1.3);
    assert.equal(p.mills,2);
    assert.equal(p.maxHp,base.byId[0].maxHp);
    assert.deepEqual(s.crewState(),carry);
    for(const m of s.minions.filter(m=>!m.team)){
      const expected=unit(base,m.kind).maxHp+3;
      assert.equal(m.maxHp,expected);
      s.wound(m,1,2);
      s.upgrade(m,p);
      assert.equal(m.maxHp,expected);
      assert.equal(m.hp,expected-1);
    }
    s.wound(unit(s,'Ward'),100,2);
    s.tickPlayer(p,6,{});
    assert.equal(unit(s,'Ward').maxHp,unit(base,'Ward').maxHp+3);
    carry=copy(s.crewState());
  }
});
