// Music, arena beds, telegraphs and speech are driven by game state. No
// audio timers or selections enter a checkpoint or consume the game RNG.
const arenaThemes=['scrapjaw','scrapjaw','league','grindmaw','toxic','fortress','butcher','thunder','forge','gorruk'];
const arenaBeds=['pit','pit','league','foundry','toxic','fortress','grinder','thunder','forge','throne'];
const menuThemes={garage:'workshop',army:'workshop',jobs:'route',gauntlet:'route',
  pit:'pit',shop:'sprocket',relic:'relic',draft:'draft',book:'draft'};
const battleTrack=()=> 'music_'+(sim.mode==='boss'?'sentinel':sim.mode==='boss2'?'hive':
  sim.stage>9&&!sim.byId[2]?.boss?'endless':arenaThemes[sim.zone]||'scrapjaw');
function arenaBed(){
  if(page==='garage'||page==='army'||page==='pit'||page==='shop')return 'amb_workshop';
  if(page==='countdown'||page==='fight')return 'amb_'+(arenaBeds[sim.zone]||'pit');
  return ''
}
function endLoop(name){
  const v=mix.loops.get(name);
  if(!v)return;
  mix.loops.delete(name);
  const t=ac.currentTime;
  v.amp.gain.cancelScheduledValues(t);
  v.amp.gain.setTargetAtTime(0,t,.009);
  v.node.stop(t+.05)
}
function stopLoops(){
  for(const name of mix.loops.keys())endLoop(name)
}
// Each long layer has one decoder and one buffer. A change of arena drops
// the old data. Late results are never allowed to start playback.
function layerBuffer(type,name){
  let slot=mix.loopData.get(type);
  if(!slot){
    slot={name:'',buffer:null,loading:false};mix.loopData.set(type,slot)
  }
  if(slot.name!==name){
    if(slot.name)endLoop(slot.name);
    slot.name=name;slot.buffer=null
  }
  if(!name||slot.buffer||slot.loading||mix.failed.has(name))return slot.buffer;
  // Stagger the extra backing layers after the main music starts.
  if(mix.loading||!mix.music||(type==='rage'&&mix.loopData.get('amb')?.loading))return;
  slot.loading=true;
  decodeRecording(name).then(buffer=>{
    if(slot.name===name)slot.buffer=buffer
  }).catch(()=>decodingFailed(name)).finally(()=>{slot.loading=false})
}
function startLoop(name,buffer,volume,music=false){
  const node=ac.createBufferSource(),amp=ac.createGain();
  const pan=name==='spike_roll'&&ac.createStereoPanner?ac.createStereoPanner():null;
  node.buffer=buffer;node.loop=true;node.connect(amp);amp.gain.value=0;
  if(pan){amp.connect(pan);pan.connect(mix.effectsGain)}
  else amp.connect(music?mix.musicGain:mix.effectsGain);
  // Use the context clock for both sources, even after a draft or pause.
  const when=ac.currentTime+.012,offset=music?(when-mix.since)%buffer.duration:0;
  amp.gain.setTargetAtTime(volume,when,music?.09:.025);
  const v={node,amp,pan,volume,when,offset};
  node.onended=()=>{node.disconnect();amp.disconnect();pan?.disconnect()};
  mix.loops.set(name,v);
  node.start(when,offset);
  return v
}
function varyLoop(v,level){
  if(abs(v.volume-level)<.003)return;
  v.volume=level;v.amp.gain.setTargetAtTime(level,ac.currentTime,.035)
}
function fieldLoop(name,gain,x=0){
  if(gain<=.001){endLoop(name);return}
  const data=mix.buffers.get(name);
  if(!data){warmEffect(name);return}
  const v=mix.loops.get(name)||startLoop(name,data,gain);
  varyLoop(v,gain);
  if(v.pan)v.pan.pan.value=clamp(x/15,-.72,.72)
}
function backingLayers(playing,boss,duck){
  // Keep the current pit's buffers available while picking a card.
  if(page==='draft'){stopLoops();return}
  const bed=arenaBed(),amb=layerBuffer('amb',bed);
  if(amb){
    const gain=duck?.058:.115;
    varyLoop(mix.loops.get(bed)||startLoop(bed,amb,gain),gain)
  }
  const key=playing&&boss?.bossKey;
  const layer=key?'rage_'+key:'';
  // Prepare during the boss fight. Bring in only the additional instruments
  // at half HP, with the exact same phase and ducking as the base.
  const stem=layerBuffer('rage',layer);
  if(stem&&boss.enraged&&boss.alive&&mix.music&&mix.track==='music_'+key){
    const gain=duck?musicLevels.rageDuck:musicLevels.rage;
    varyLoop(mix.loops.get(layer)||startLoop(layer,stem,gain,true),gain)
  }else if(layer)endLoop(layer);
  if(page!=='fight'){endLoop('spike_roll');endLoop('gravity_hold')}
}
function attackName(boss){
  if(sim.mode==='boss')return 'surge';
  if(sim.mode==='boss2')return 'hive';
  return (boss?.power||'').toLowerCase()
}
function warningAudio(boss,warning){
  if(mix.warningBoss&&(!warning||mix.warningBoss!==boss)){
    if(mix.warning?.name!=='boss_warning')stopCue('boss_warning');
    stopVoice(mix.warning);mix.warning=mix.warningBoss=null
  }
  if(!warning||mix.warningBoss)return;
  const key=attackName(boss)+'_warn';
  const name=recordings[key]&&!mix.failed.has(key)?key:'boss_warning';
  if(!mix.buffers.has(name)){warmEffect(name);return}
  const offset=max(0,1.5-boss.warning);
  mix.warning=sound(name,0,1,1,offset);
  if(mix.warning){
    mix.warningBoss=boss;
    // The two mission calls decay quickly. A low warning tone carries
    // the rest of their telegraph, including a resume midway through it.
    if((name==='surge_warn'||name==='hive_warn')&&mix.buffers.has('boss_warning'))
      sound('boss_warning',0,.19,1,offset)
  }
}
function combatAudio(e){
  const boss=sim.byId[2];
  if(e.type==='special'&&boss?.boss&&e.id===2){
    const name=attackName(boss)+'_cast';
    if(recordings[name])cue(name,e.x)
  }else if(e.type==='enrage'&&boss?.bossKey){
    cue('boss_rage');cue('vo_'+boss.bossKey+'_rage',0,1,.18)
  }else if(e.type==='ko'&&e.id===2&&boss?.boss)cue('boss_fall');
  return battleCue(e)
}
const seenRivals=new WeakSet();
function introduceRival(enemy){
  if(!enemy||seenRivals.has(enemy))return;
  seenRivals.add(enemy);
  const id=enemy.tier>=3?'pay_up':enemy.tier===2?enemy.counter:enemy.name.toLowerCase();
  const key='rival_'+id;
  cue('rival_return',0,.7,.22);
  if(recordings[key])cue(key,0,1,1.1)
}
const openings=new WeakMap();
function countdownAudio(boss){
  const word=openingWord();
  if(openings.get(sim)===word)return;
  const first=!openings.has(sim);
  openings.set(sim,word);
  if(first&&boss){
    cue('boss_intro',0,.78);
    cue(boss.bossKey?'vo_'+boss.bossKey+'_in':sim.mode==='boss'?'vo_sentinel':'vo_hive')
  }
  // Boss introductions replace the announcer, never talk over it.
  cue(word==='FIRE!'?'fight_start':'count_tick',0,boss?.55:1);
  if(!boss)cue(word==='READY'?'vo_ready':word==='SET'?'vo_set':'vo_fire')
}
const pausedCues=new Set(['ui_tap','ui_confirm','ui_back','ui_denied','page_turn','pause']);
function syncAudio(){
  if(mix.preview&&page!=='pause')stopVolumePreview();
  if(!ac||mix.parked||!profile.sound)return;
  const playing=page==='countdown'||page==='fight';
  const paused=page==='pause'||page==='leave'||(page==='army'&&armyFrom==='pause')||
    (page==='book'&&bookFrom==='pause')||(page==='guide'&&helpFrom==='pause');
  const boss=playing&&sim.byId[2]?.boss&&sim.byId[2];
  const warning=page==='fight'&&boss?.alive&&boss.warning>0&&sim.players[0].alive;
  if(mix.scene!==page||mix.round!==sim){
    mix.scene=page;mix.round=sim;
    // Leaving a result early cancels its long riff and its music ducking.
    // A boss impact can continue from the fight into its reward screen.
    mix.resultUntil=0;
    for(const [name,req] of mix.pending)if(!sameScene(req))mix.pending.delete(name);
    for(const v of mix.live){
      if(!sameScene(v)&&(v.speech||v.start>ac.currentTime||payoff.has(v.name)))stopVoice(v);
      else if(payoff.has(v.name))mix.resultUntil=max(mix.resultUntil,v.until)
    }
    if(page==='pit')introduceRival(run?.rival);
  }
  warningAudio(boss,warning);
  if(paused){
    if(mix.music||mix.target)stopMusic(true);
    stopLoops();
    for(const osc of mix.notes)osc.stop();
    mix.notes.clear();
    for(const v of mix.live)if(!pausedCues.has(v.name))stopVoice(v);
    return
  }
  if(page==='countdown')countdownAudio(boss);
  if(page==='fight'){
    battleAudioTick();
    fieldLoop('gravity_hold',sim.ball.gravity>0?.26:0)
  }
  const theme=playing?battleTrack():'music_'+(menuThemes[page]||'title');
  playTrack(theme);
  const duck=page==='draft'||warning||ac.currentTime<mix.resultUntil;
  if(mix.music){
    const gain=duck ? musicLevels.duck : playing ? musicLevels.battle : musicLevels.menu;
    if(gain!==mix.gain){
      mix.volume.gain.setTargetAtTime(gain,ac.currentTime,gain<.2?.055:.18);
      mix.gain=gain
    }
  }
  backingLayers(playing,boss,duck)
}
