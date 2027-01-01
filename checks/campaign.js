/* Run node checks/campaign.js from the project root. No external packages. */
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');
const DT=1/120;
const check=(title,body)=>{body();console.log('PASS',title)};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const grid=Array.from({length:15},(_,i)=>({
  0:'shield',1:'pulse',2:'relay',3:'dartgun',7:'plate',12:'coil'
})[i]||'');
const rig={grid,ammo:'standard',active:'burst',passive:'armor',branch:'Brute'};
const game=(stage,opts={})=>new ThornSim({...rig,stage,seed:1,...opts});
const unit=(s,team,kind)=>s.minions.find(m=>m.team===team && m.kind===kind);
const clone=x=>JSON.parse(JSON.stringify(x));

check('Exact stage, looping zone, every third boss, bounded enemy scaling',()=>{
  const keys={3:'grindmaw',6:'butcher',9:'gorruk'};
  for (const stage of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,22,27,34,39,99,100,10001]) {
    const s=game(stage);
    assert.equal(s.stage,stage);
    const z=stage<10 ? stage:[4,5,6,7,8,9][(stage-10)%6];
    assert.equal(s.zone,z);
    const boss=s.players.find(p=>p.boss);
    assert.equal(boss?.bossKey,keys[z]);
    assert.equal(s.mode,keys[z]||'arena');
    assert.equal(s.players.length,boss?2:4);
    assert.equal(s.lanes.length,boss?3:6);
    assert.equal(s.byId[0].maxHp,6);
    if(boss){
      assert.equal(boss.id,2);
      assert.equal(boss.grindmaw,z===3);
    }
    for (const q of s.players.slice(1)) {
      assert.ok(q.maxHp<20 && q.tempo<=2.1);
      if(stage>=10){
        const base=game(z).byId[q.id];
        assert.ok(q.hp>base.hp && q.tempo>base.tempo);
      }
    }
  }
  for (const mode of ['arena','duel','boss','boss2']) {
    const q=game(0,{mode});
    assert.equal(q.stage,0);
    assert.equal(q.mode,mode);
    assert.ok(!q.players.some(p=>p.bossKey));
  }
});

check('One returning rival. Shell toughens, Scout gathers, Shock reloads',()=>{
  const base=game(4),original=base.byId[1],other=base.byId[2];
  for (const counter of ['shell','scout','shock']) {
    const rival=Object.freeze({id:1,name:'Rustjaw',counter,tier:2});
    const s=game(4,{rival}),p=s.byId[1];
    assert.equal(p.name,rival.name);
    assert.deepEqual(p.rival,rival);
    assert.equal(s.players.filter(q=>q.rival).length,1);
    assert.equal(s.byId[2].name,other.name);
    assert.deepEqual(s.crewState(),base.crewState());
    assert.ok(!game(6,{rival:{...rival,id:2}}).byId[2].rival);
    if (counter==='shell'){
      for(const m of s.minions.filter(m=>m.team===1)) {
        near(m.maxHp,unit(base,1,m.kind).maxHp+2);
      }
      s.nextWave();base.nextWave();
      near(s.minions.find(m=>m.wave&&m.team===1).maxHp,
        base.minions.find(m=>m.wave&&m.team===1).maxHp+2);
    }
    if (counter==='scout'){
      assert.equal(p.roster.length,original.roster.length+1);
      const speed=g=>{
        const m=unit(g,1,'Wisp');
        g.minions=[m];
        Object.assign(m,{cargo:2,x:0,z:0,vx:0,vz:0});
        g.tickMinion(m,DT);
        return m.vx;
      };
      near(speed(s)/speed(base),1.36);
    }
    if (counter==='shock'){
      p.reload[0]=original.reload[0]=1;
      s.tickPlayer(p,.1,{});
      base.tickPlayer(original,.1,{});
      near((1-p.reload[0])/(1-original.reload[0]),1.24);
    }
  }
});

check('Poison attacks orcs. Stolen crystals stay on the ground until collected',()=>{
  const s=game(4),thief=unit(s,1,'Runner'),victim=unit(s,0,'Brute');
  assert.ok(thief.venom && unit(s,1,'Wisp').venom);
  const h=victim.hp;
  Object.assign(victim,{x:0,z:0,cargo:5});
  Object.assign(thief,{x:1,z:0});
  s.raid(thief);
  assert.equal(victim.cargo,0);
  assert.equal(s.crystals[0].value,5);
  assert.equal(victim.poison,2);
  s.minions=[victim];
  for(let i=0;i<250;i++)s.tickMinion(victim,DT);
  near(victim.hp,h-2);
  near(victim.poison,0);
  assert.ok(s.players.every(q=>q.xp===0 && q.hp===q.maxHp));
  s.poison(victim,1);
  s.byId[1].hp=1;
  s.goal(s.byId[1]);
  assert.equal(victim.poison,0);
});

check('Rustbone armor, Thunder chain bolts, Black Forge inherited evolutions',()=>{
  const iron=game(5),brute=unit(iron,3,'Brute'),guard=unit(iron,3,'Ward');
  assert.ok(brute.armored && guard.armored && !unit(iron,0,'Ward').armored);
  iron.wound(brute,2,0);
  near(brute.maxHp-brute.hp,1.3);
  const storm=game(7),mech=unit(storm,2,'Mech'),a=unit(storm,0,'Brute'),b=unit(storm,0,'Ward');
  assert.ok(mech.electric && unit(storm,2,'Dart').evolved);
  storm.minions=[mech,a,b];
  Object.assign(a,{x:0,z:0});Object.assign(b,{x:2,z:0});
  storm.zap(mech,a,1);
  const shot=storm.shots.pop();
  assert.ok(shot.electric);
  Object.assign(shot,{x:a.x,z:a.z});
  storm.tickShot(shot,0);
  near(a.maxHp-a.hp,2);
  near(b.maxHp-b.hp,1.5);
  const forge=game(8);
  for(const q of forge.players.slice(1)) {
    assert.equal(q.evolved.length,3);
    const m=unit(forge,q.id,q.branch);
    assert.ok(m.evolved);
    forge.retire(m,q);
    forge.tickPlayer(q,4,{});
    assert.ok(forge.minions.some(n=>n.team===q.id && n.kind===q.branch && n.hp>0 && n.evolved));
  }
});

check('Very large swarm stacks still allow reaction time and respawn delays',()=>{
  const s=game(20),p=s.byId[0],m=unit(s,0,'Dart');
  Object.assign(p.deck,{Rally:10000,Hull:10000,Swift:10000});
  s.upgrade(m,p);
  assert.ok(m.maxHp<=12);
  s.minions=[m];
  Object.assign(m,{x:0,z:0,cargo:1});
  for(let i=0;i<25;i++)s.tickMinion(m,DT);
  assert.ok(m.vz>0 && m.vz<12);
  s.retire(m,p);
  assert.ok(p.respawns[0].left>.4);
});

// Drive each special on its own clock to measure the complete telegraph.
function cast(s,expected){
  const q=s.byId[2];
  let warning=0;
  s.events.length=0;
  for(let i=0;i<1200;i++){
    s.grindAttack(q,DT);
    if(q.warning>0){warning++;assert.equal(q.power,expected)}
    if(s.events.some(e=>e.type==='special'))break;
  }
  assert.equal(s.events.filter(e=>e.type==='special'&&e.text===expected).length,1);
  assert.ok(warning>=179 && warning<=181);
  assert.equal(s.byId[0].hp,s.byId[0].maxHp);
  assert.equal(s.byId[0].xp,0);
}
function enrage(s){
  const q=s.byId[2];
  while(q.hp>q.maxHp/2)s.goal(q);
  assert.ok(q.enraged);
  s.goal(q);
  assert.equal(s.events.filter(e=>e.type==='enrage').length,1);
}

check('Butcher curves the spike and fans bolts. Burst cancels the hook',()=>{
  const s=game(6),p=s.byId[0],q=s.byId[2],b=s.ball;
  assert.equal(q.hp,10);
  cast(s,'HOOK');
  const initial=Math.hypot(b.vx,b.vz),dx=b.vx;
  assert.ok(b.hook>0 && b.owner===q.id);
  s.tickBall(DT);
  assert.ok(Math.abs(dx-b.vx)>.01);
  s.cast(p);
  assert.equal(b.hook,0);assert.equal(b.owner,0);
  cast(s,'CLEAVE');
  assert.equal(s.shots.length,7);
  assert.ok(s.shots.every(a=>a.cleave&&a.drone&&a.pierce));
  enrage(s);
  cast(s,'HOOK');
  assert.ok(Math.hypot(b.vx,b.vz)>initial);
  s.shots.length=0;
  cast(s,'CLEAVE');
  assert.equal(s.shots.length,11);
  for(const a of s.shots){
    for(let i=0;i<220;i++) if(!s.tickShot(a,DT))break;
  }
  assert.equal(p.hp,p.maxHp);
});

check('Gorruk pulls the spike. One charge per lane becomes two at half HP',()=>{
  const s=game(9),p=s.byId[0],q=s.byId[2],b=s.ball;
  assert.equal(q.hp,12);
  const roster=clone(q.roster);
  cast(s,'GRAVITY');
  const strength=b.pull,hold=b.gravity;
  s.tickBall(DT);assert.ok(b.vz>0);
  s.cast(p);
  assert.equal(b.gravity,0);
  cast(s,'STAMPEDE');
  const riders=()=>s.minions.filter(m=>m.raider);
  assert.equal(riders().length,3);
  assert.ok(riders().every(m=>m.kind==='Rider' && m.evolved && Number.isFinite(m.ttl)));
  assert.equal(new Set(riders().map(m=>m.route)).size,3);
  enrage(s);
  cast(s,'GRAVITY');
  assert.ok(b.pull>strength && b.gravity>hold);
  s.minions=s.minions.filter(m=>!m.raider);
  cast(s,'STAMPEDE');
  assert.equal(riders().length,6);
  for(const lane of s.lanes) assert.equal(riders().filter(m=>m.route===lane).length,2);
  assert.deepEqual(q.roster,roster);
});

check('Butcher centres the Cleave fan on the moving gate from a rotated position',()=>{
  const s=game(6),p=s.byId[0],q=s.byId[2];
  for(let i=0;i<192;i++)s.step(DT,{move:1});
  assert.ok(Math.abs(q.a-q.homeA)>.03 && p.a>.7);
  s.shots.length=0;
  q.power='CLEAVE';
  s.championAttack(q);
  assert.equal(s.shots.length,7);
  const center=s.shots[3],dx=p.x-q.x,dz=p.z-q.z,len=Math.hypot(dx,dz);
  near(center.x,q.x+dx/len);
  near(center.z,q.z+dz/len);
  near(center.vx,17*dx/len);
  near(center.vz,17*dz/len);
});

// Base simulation only. Hold FIRE, choose first cards and use defensive
// Burst for approaching shots. The pit applies its ordinary repair and one perk.
// The UI suite covers the campaign shop, relics and legendary recipes.
check('Seeded starter rig clears nine zones and the first endless rematch',()=>{
  // Re-recorded for mandatory ball tracking in 0.8.1, with no manual lead.
  // Only Gorruk's seed changes (9 -> 3); all ten wins use normal public inputs.
  const seeds=[2,1,3,4,5,6,7,8,3,10];
  const perks={plates:0,mills:0,escorts:0};
  let carry=null;
  for(let stage=1;stage<=10;stage++){
    if(carry){
      carry.hp=Math.min(carry.maxHp,carry.hp+2);
      if(stage<=4){perks.plates++;carry.hp++;carry.maxHp++}
      else if(stage<=7)perks.escorts++;
      else perks.mills++;
      carry.perks={...perks};
    }
    const s=game(stage,{seed:seeds[stage-1],carry,perks});
    const p=s.byId[0],b=s.ball,entered=p.level,powers=[];
    if(carry){
      near(p.hp,carry.hp);
      near(p.xp,carry.xp);
      assert.equal(p.level,carry.level);
      assert.deepEqual(p.deck,carry.deck);
      assert.deepEqual(p.branches,carry.branches);
      assert.equal(p.roster.filter(u=>u.escort).length,perks.escorts);
    }
    s.focus=1;
    let spent=0,casts=0,refills=0;
    for(let tick=0;tick<300*120 && s.state==='play';tick++){
      const sx=Math.sin(p.a),sz=Math.cos(p.a),approach=b.vx*sx+b.vz*sz;
      const eta=(s.R-b.x*sx-b.z*sz)/Math.max(.01,approach);
      const cross=b.x*sz-b.z*sx+eta*(b.vx*sz-b.vz*sx);
      const active=b.owner!==0 && approach>3 && eta>0 && eta<.8 && Math.abs(cross)<3.8;
      s.step(DT,{fire:true,active});
      if(s.state==='draft'){
        spent+=p.need;
        assert.ok(s.choose(0));
      }
      for(const e of s.events){
        if(e.type==='special')powers.push(e.text);
        if(e.type==='active' && e.id===0)casts++;
        if(e.type==='reloadend' && e.id===0)refills++;
      }
      s.events.length=0;
    }
    assert.equal(s.state,'win','Stage '+stage);
    assert.ok(casts>0 && refills>0);
    assert.ok(p.hp>0 && p.level>=entered);
    assert.equal(s.players.filter(q=>q.alive).length,1);
    near(p.xp+spent,(carry?.xp||0)+s.stats.crystals*(1+.25*perks.mills));
    if(stage%3===0)assert.equal(new Set(powers).size,2);
    carry=clone(s.crewState());
    console.log('Stage',stage,'seed',s.seed,'seconds',s.time.toFixed(1),'HP',p.hp,'crew level',p.level,'Bursts',casts);
  }
});
