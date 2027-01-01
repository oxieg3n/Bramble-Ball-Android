// Battle sounds follow settled events and state transitions. The simulation
// never reads the mix, and all timing here is local to the current round.
function laneOrder(i){
  const p=sim.players[0];
  if(!p.alive||!p.routes[i])return;
  sim.focus=i;
  cue('lane_order',p.routes.length>1?18*i/(p.routes.length-1)-9:0)
}
function denyPower(){cue('active_denied')}

const battleMixes=new WeakMap();
function battleMix(){
  let s=battleMixes.get(sim);
  if(!s){
    s={next:Object.create(null),shields:[],wave:0,overloads:0,shrinking:false,
      block:-1,nextStep:.7,hot:false,overload:false,closing:false,danger:false};
    battleMixes.set(sim,s)
  }
  return s
}
// Group cluster pickups, group heals and simultaneous incoming volleys before
// requesting a sample. The core mixer also limits concurrent voices globally.
function battleGap(name,seconds){
  const next=battleMix().next;
  if(next[name]>sim.time)return false;
  next[name]=sim.time+seconds;
  return true
}
function launchCue(weapon,id,x){
  const own=id===0;
  if(!own&&!battleGap('enemyShot',.12))return;
  if(weapon==='tesla'){cue('chain_arc',x);note(1250,89,.155,.035,'sawtooth');return}
  if(weapon==='flame'){cue('active_burst',x,.38,0,1.6);note(151,34,.2,.045,'triangle');return}
  if(weapon==='venom'){cue('shot_pulse',x,1,0,.57);note(108,44,.17,.12,'triangle');return}
  if(weapon==='prism'){cue('shot_sentry',x);return}
  const name=weapon==='heavy'?'shot_hammer':weapon==='dartgun'?'shot_repeater':'shot_pulse';
  cue(name,x,own?1:.22,0,weapon==='frost'?1.54:own?1:.86);
  if(own){
    const ammo=sim.players[0].ammo;
    if(ammo==='split')cue('ammo_scatter',x,.72);
    if(ammo==='pierce')cue('ammo_piercer',x,.72)
  }
}

// Return true for events without a visual effect. Existing particles and
// announcements still consume the other events through handle() in play.js.
function battleCue({type,x,id,text}){
  const own=id===0,crew=own?.85:.4;
  switch(type){
    case 'shot':launchCue(text,id,x);return true;
    case 'acid':cue('poison',x,.7);note(230,68,.26,.043,'triangle');return true;
    case 'crate':cue('ui_tap',x,.66,0,.65);return true;
    case 'resupply':cue('ui_confirm',x,1.15,0,1.36);note(264,719,.16,.074,'triangle');break;
    case 'reloadstart':cue('ui_tap',0,1.3,0,.52);note(220,54,.21,.15,'triangle');return true;
    case 'reloadend':cue('ui_confirm',0,1.2,0,.84);note(215,540,.14,.11,'triangle');return true;
    case 'active':
      if(text==='Burst')cue('active_burst',x,own?1:.5);
      else if(text==='Haste')cue('active_haste',x);
      else if(text==='Repair')cue('active_repair',x);
      else note(180,680,.38,.09,'triangle');
      break;
    case 'spikehit':cue('spike_hit',x,own?1:.54);return true;
    case 'trample':cue('spike_orc',x,.7);return true;
    case 'block':
      battleMix().block=sim.time;
      cue(text==='Iron Jaw'?'iron_jaw':text==='Crusher'?'crusher_return':
        text==='Guard'?'spike_guard':'shield_block',x,own?1:.75);
      break;
    case 'bounce':
      if(battleMix().block!==sim.time)cue('spike_rail',x);
      break;
    case 'goal':
      cue(own?'goal_home':'goal_enemy',x);
      if(own){
        cue('crowd_groan',0,.55,.13);
        if(sim.players[0].hp===1)cue('rig_critical',0,1,.28)
      }
      break;
    case 'ko':
      cue('rig_ko',x);
      if(!own)cue('crowd_cheer',0,.55,.14);
      if(sim.shrink){
        cue('ring_shrink',0,.78);
        if(own)cue('spectate',x,1,.35);
        else cue('vo_ko',x,1,.16)
      }
      break;
    case 'orchit':cue(text==='Armor'?'armor_hit':'orc_hit',x,own?1:.56);return true;
    case 'kill':cue('orc_down',x,own?1:.62);break;
    case 'melee':
      if(text==='Cleave')cue('melee',x,crew*.8,.12,1.1);
      else if(battleGap('melee',.16))cue('melee',x,crew);
      return true;
    case 'bolt':
      if(text==='Dart')cue('fortress_volley',x);
      else if(text==='Smith')cue('shot_sentry',x,crew);
      else if(battleGap('bolt',.12))cue(text==='Wisp'?'wisp_bolt':'mech_bolt',x,crew);
      return true;
    case 'poison':if(battleGap('poison',.33))cue('poison',x,crew);return true;
    case 'chain':if(battleGap('arc',.2))cue('chain_arc',x,crew);return true;
    case 'blast':if(battleGap('blast',.18))cue('blast_core',x,crew);return true;
    case 'charge':
      // A Mammoth's area hit can land on the same tick as its contact hit.
      if(text==='Mammoth'){
        if(battleGap('mammoth',.14))cue('mammoth',x,crew)
      }else cue('rider_charge',x,crew);
      return true;
    case 'frenzy':cue('frenzy',x,crew);return true;
    case 'slam':cue('colossus_slam',x);return true;
    case 'shock':cue('furnace_heart',x);break;
    case 'heal':if(battleGap('heal',.36))cue('smith_heal',x,crew);break;
    case 'push':if(own)cue('breach',x);break;
    case 'respawn':
      if(sim.wave<5.8&&battleGap('spawn',.4))cue('orc_spawn',x,.65);
      return true;
    case 'crystaldrop':cue(text==='Spill'?'crystal_spill':'crystal_drop',x);return true;
    case 'crystalpickup':
      if(own){
        if(text!=='Sweep')cue('crystal_pickup',x);
        else if(battleGap('sweep',.28))cue('crystal_vacuum',x)
      }
      return true;
    case 'steal':cue('crystal_steal',x,crew,0,own?1:.8);break;
    case 'deposit':
      if(own){
        cue('crystal_bank',x);
        if(Number(text)>=4&&battleGap('haul',15))cue('vo_haul',x,1,.32)
      }
      break
  }
  return false
}
function waveCues(p){
  cue('wave_arrive',p.x,.82);
  const captain=sim.minions.some(m=>!m.team&&m.kind==='Captain'&&m.hp>0);
  if(captain)cue('captain_call',p.x,.8,.16);
  if(sim.loot?.horn||sim.loot?.crown)cue('wave_horn',p.x,.85,captain?.38:.12,sim.loot.crown?.82:1);
  if(sim.waveNo%4===3)cue('vo_wave',0,1,.38)
}
// Project the current velocity onto the moving home gate. Do not whistle
// for a slow return, a near miss or a shielded approach.
function threatensGate(p,b){
  const sin=Math.sin(p.a),cos=Math.cos(p.a);
  const speed=b.vx*sin+b.vz*cos;
  if(speed<10)return false;
  const time=(sim.R-b.r-b.x*sin-b.z*cos)/speed;
  if(time<0||time>.48||time<b.grace)return false;
  const offset=((b.x+b.vx*time)*cos-(b.z+b.vz*time)*sin)*sim.R/(sim.R-b.r);
  return Math.abs(offset)<3.4&&(b.overload||sim.availableShield(p,offset)<0)
}
function battleAudioTick(){
  const p=sim.players[0],b=sim.ball,s=battleMix();
  if(sim.shrink){
    s.shrinking=true;
    fieldLoop('spike_roll',0);
    if(s.danger)stopCue('spike_danger');
    s.danger=false;
    return
  }
  if(s.shrinking&&sim.players.filter(q=>q.alive).length===2){
    cue('duel_start');cue('vo_duel',0,1,.24)
  }
  s.shrinking=false;
  const speed=Math.hypot(b.vx,b.vz),hot=b.hot>0&&speed>=13;
  fieldLoop('spike_roll',Math.min(.115,speed*.007),b.x);
  if(b.overload&&!s.overload){
    cue('spike_overload',b.x);
    if(s.overloads++%3===0)cue('vo_overload',b.x,1,.17)
  }else if(b.closing&&!s.closing)cue('spike_turn',b.x);
  else if(hot&&!s.hot&&battleGap('hot',1))cue('spike_hot',b.x,.82);
  s.hot=hot;s.closing=b.closing;s.overload=b.overload;
  const danger=p.alive&&threatensGate(p,b);
  if(danger&&!s.danger&&battleGap('danger',.8))cue('spike_danger',b.x);
  if(!danger&&s.danger)stopCue('spike_danger');
  s.danger=danger;
  if(!p.alive)return;
  if(sim.waveNo!==s.wave)waveCues(p);
  s.wave=sim.waveNo;
  if(s.cd>0&&!p.cd)cue('active_ready');
  if(!s.jam&&p.jam)cue('jam_start');
  if(s.jam&&!p.jam)cue('jam_end');
  s.cd=p.cd;s.jam=p.jam;
  for(let i=0;i<p.shields.length;i++){
    if(s.shields[i]&&!p.shields[i]&&battleGap('shield',.25))cue('shield_ready',sim.mount(p,i).x);
    s.shields[i]=p.shields[i]
  }
  // Sample only nearby moving vehicles at boot-step cadence.
  if(sim.time>=s.nextStep){
    s.nextStep=sim.time+.69;
    for(const m of sim.minions){
      if(m.evolved&&m.hp>0&&(m.kind==='Mech'||m.kind==='Ward'||m.kind==='Dart'||m.kind==='Wisp')&&
          (m.x-p.x)**2+(m.z-p.z)**2<36&&m.vx*m.vx+m.vz*m.vz>1){
        cue('bot_step',m.x,.58);
        break
      }
    }
  }
}
