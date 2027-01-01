// Exercise actual simulation events and their audio routing without a browser.
// The browser suites separately check decoding and output.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
require('../game/sim.js');require('../game/arsenal.js');require('../game/forge.js');
const calls=[],heard=new Set(),stopped=[];
function cue(name,x=0,scale=1,delay=0,rate=1){
  assert.ok([x,scale,delay,rate].every(Number.isFinite)&&scale>0&&delay>=0&&rate>0,name);
  calls.push(name);heard.add(name)
}
const mix={cue,note:()=>{},stopCue:name=>stopped.push(name),
  fieldLoop:(name,gain)=>{if(gain>0)heard.add(name)}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game/battle-sound.js'),'utf8'),mix);
const dt=1/120;
function play(opts={}){
  calls.length=0;
  return mix.sim=new PitSim({seed:359,...opts})
}
function drain(){
  const sim=mix.sim;
  for(const e of sim.events)mix.battleCue(e);
  sim.events.length=0
}
const count=name=>calls.filter(n=>n===name).length;

for(const [ammo,active,layer] of [['split','haste','ammo_scatter'],['pierce','repair','ammo_piercer']]){
  const s=play({ammo,active,slots:['heavy','','']});
  mix.laneOrder(0);mix.denyPower();
  s.tickPlayer(s.byId[0],dt,{active:true,fire:true});drain();
  assert.equal(s.shots.length,ammo==='split'?3:1);
  assert.equal(count(layer),1);assert.equal(count('shot_hammer'),1);
  assert.equal(count('active_'+active),1)
}
console.log('PASS one launcher and ammo layer per volley, powers and lane orders');

{
  const s=play({relics:{jaw:1}}),p=s.byId[0];
  s.goal(p);s.event('bounce',s.ball,0);drain();
  assert.deepEqual(calls,['iron_jaw']);
  Object.assign(s.ball,{z:8,vz:14});
  mix.battleAudioTick();mix.battleAudioTick();
  assert.equal(count('spike_danger'),1);
  s.ball.vz=-14;mix.battleAudioTick();
  assert.equal(stopped.at(-1),'spike_danger');
  for(const id of [1,0,2]){
    s.byId[id].hp=1;s.goal(s.byId[id]);drain();mix.battleAudioTick();
    while(s.shrink>0)s.contract(dt);
    mix.battleAudioTick()
  }
  assert.equal(count('spectate'),1);
  assert.equal(count('ring_shrink'),2);
  assert.equal(count('duel_start'),1);
  assert.equal(count('vo_duel'),1)
}
console.log('PASS guard replacement, deflected threat, contractions, spectating and final duel');

{
  const s=play({stage:1,branch:'Brute'}),p=s.players[0],foe=s.byId[1];
  const brute=s.minions.find(m=>!m.team&&m.kind==='Brute');
  const dart=s.minions.find(m=>!m.team&&m.kind==='Dart');
  const guard=s.minions.find(m=>!m.team&&m.kind==='Ward');
  const victim=s.minions.find(m=>m.team===1&&m.kind==='Ward');
  const rider=s.deploy(p,'Rider');
  for(const m of [brute,dart,guard,rider]){
    m.legendary=m.evolved=true;m.legendTimer=0
  }
  Object.assign(victim,{x:brute.x,z:brute.z+.5,hp:12});
  Object.assign(dart,{x:brute.x,z:brute.z+1});
  s.tickMinion(brute,dt);s.tickMinion(dart,dt);
  Object.assign(s.ball,{x:guard.x,z:guard.z-.6,vz:10});
  s.intercept(guard,s.ball);s.push(rider,p,foe);drain();
  for(const n of ['colossus_slam','fortress_volley','crusher_return','mammoth'])assert.equal(count(n),1,n);
  assert.equal(count('spike_guard'),0)
}
console.log('PASS four unique legendary attacks and no duplicate guard impact');

{
  const s=play({stage:1}),rider=s.deploy(s.players[0],'Rider');
  const foe=s.minions.find(m=>m.team===1);
  Object.assign(rider,{legendary:true,evolved:true,path:1,action:0,legendTimer:0});
  Object.assign(foe,{x:rider.x+.4,z:rider.z,hp:18});
  s.tickMinion(rider,dt);
  const hits=s.events.filter(e=>e.type==='charge');
  assert.ok(hits.length&&hits.every(e=>e.text==='Mammoth'));
  drain();
  assert.equal(count('mammoth'),1);
  assert.equal(count('rider_charge'),0)
}
console.log('PASS legendary charge uses one Mammoth impact on contact');

for(const stage of [0,1,2,3,4,5,6,7,8,9,10,15]){
  const branch=['Brute','Mech','Rider','Captain','Smith','Runner'][stage%6];
  const s=play({stage,branch,relics:{hide:1,heart:1,horn:1}});
  for(let i=0;i<30*120&&s.state==='play';i++){
    const p=s.byId[0],b=s.ball,lead=.255*Math.hypot(b.x,p.z-b.z)/31;
    const aim=Math.max(-1.48,Math.min(1.48,Math.atan2(b.x+b.vx*lead,Math.max(.1,p.z-b.z-b.vz*lead))));
    s.step(dt,{aim,move:Math.sin(i/173),fire:true,active:i%60===0});
    drain();
    if(s.state==='draft')s.choose(0);
    if(i%3===0)mix.battleAudioTick()
  }
}
const expected=`shot_pulse active_burst spike_hit spike_rail shield_block goal_enemy goal_home rig_ko
orc_hit orc_down crystal_drop crystal_pickup crystal_bank shot_repeater shot_hammer shot_sentry
ammo_scatter ammo_piercer active_haste active_repair active_ready jam_start jam_end spike_roll
spike_guard spike_orc spike_hot spike_overload spike_turn ring_shrink shield_ready iron_jaw
lane_order wave_arrive breach melee armor_hit wisp_bolt mech_bolt chain_arc blast_core smith_heal
rider_charge captain_call poison furnace_heart crystal_steal active_denied rig_critical spike_danger
duel_start spectate orc_spawn bot_step frenzy wave_horn colossus_slam fortress_volley crusher_return
mammoth crystal_spill crystal_vacuum crowd_cheer crowd_groan vo_duel vo_overload vo_ko vo_wave vo_haul`.split(/\s+/);
assert.deepEqual(expected.filter(n=>!heard.has(n)),[]);
console.log('PASS all '+expected.length+' battle cues across seeded play and focused scenarios');
