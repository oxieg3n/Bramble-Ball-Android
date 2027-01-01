// All recordings live inside the game page. Only player input starts Web Audio.
// Long tracks are decoded on demand. Only preferences enter a save.
// BB-017: 2.5x battle ceiling; retain menu and warning/result duck levels.
const musicLevels={menu:.31,battle:.95,duck:.105,rage:.5875,rageDuck:.065};
let ac=null;
const mix={
  context:null, master:null, music:null, track:'', loading:'', cached:null, cursor:0,
  target:'', parked:true, buffers:new Map(), pending:new Map(), live:new Set(),
  recent:new Map(), failed:new Set(), warning:null, warningBoss:null, resultUntil:0,
  pitchIndex:0, notes:new Set(), serial:0, warming:new Map(), loops:new Map(),
  savedBattle:null, savedTrack:'', loopData:new Map(), scene:'', round:null,
  musicGain:null, effectsGain:null, preview:null
};
// These optional settings must leave old profiles unchanged until adjusted.
function volumeLevel(channel){
  const n=profile[channel+'Volume'];
  return Number.isInteger(n)&&n>=0&&n<=100?n:100
}
function setVolume(channel,percent){
  if((channel!=='music'&&channel!=='effects')||!Number.isFinite(percent))return;
  const level=clamp(Math.round(percent),0,100);
  if(level!==volumeLevel(channel)){
    stopVolumePreview();
    profile[channel+'Volume']=level
  }
  const bus=mix[channel+'Gain'];
  if(bus)bus.gain.value=level/100;
  return level
}
function stopVolumePreview(){
  const sample=mix.preview;
  if(!sample)return;
  mix.preview=null;
  sample.node.stop();sample.node.disconnect();sample.amp.disconnect()
}
function previewVolume(channel){
  stopVolumePreview();
  if(page!=='pause'||!ac||mix.parked||document.hidden||!profile.sound||
      (channel!=='music'&&channel!=='effects')||!volumeLevel(channel))return;
  // An independent one-shot leaves the loop and its saved position alone.
  // If music has not decoded yet, avoid starting a new decoder while paused.
  const music=channel==='music';
  const buffer=music ? mix.cached?.buffer : mix.buffers.get('ui_confirm');
  if(!buffer)return;
  const node=ac.createBufferSource(),amp=ac.createGain(),t=ac.currentTime;
  const len=min(music?.92:.28,buffer.duration),offset=music?min(11,buffer.duration-len):0;
  const gain=music?musicLevels.battle:soundProfile.ui_confirm[0];
  node.buffer=buffer;
  node.connect(amp);amp.connect(mix[channel+'Gain']);
  amp.gain.setValueAtTime(0,t);
  amp.gain.linearRampToValueAtTime(gain,t+min(.012,len*.1));
  amp.gain.setValueAtTime(gain,t+len*.8);
  amp.gain.linearRampToValueAtTime(0,t+len);
  mix.preview={node,amp,channel};
  node.onended=()=>{
    if(mix.preview?.node===node)mix.preview=null;
    node.disconnect();amp.disconnect()
  };
  node.start(t,offset,len)
}
// Gain, minimum interval (seconds), priority. A payoff or warning can take a
// voice from a crowd effect. Extra orc hits never evict a player cue.
const primaryEffects={
  shot_pulse:[.63,.084,2], active_burst:[.71,.15,4], spike_hit:[.65,.064,3],
  spike_rail:[.47,.082,3], shield_block:[.78,.08,4], goal_enemy:[.91,.12,5],
  goal_home:[.82,.12,5], rig_ko:[.65,.16,5], orc_hit:[.70,.105,1],
  orc_down:[.88,.135,1], crystal_drop:[.85,.135,1], crystal_pickup:[1,.11,2],
  crystal_bank:[.61,.135,4], crew_level:[.95,.24,5], boss_warning:[.54,0,6],
  ui_tap:[1.85,.035,3], ui_confirm:[1.68,.055,4], win:[.79,.4,5], loss:[.78,.4,5]
};
const soundProfile={...primaryEffects};
const spoken=id=>id.startsWith('vo_')||id.startsWith('rival_')&&id!=='rival_return';
const payoff=new Set(['win','loss','round_clear','boss_fall','mission_clear','mission_missed',
  'sprint_clear','endless_record','endless_start','crown','rival_return','boss_intro']);
for(const name of Object.keys(recordings)){
  if(name in soundProfile||/^(music_|rage_|amb_)/.test(name))continue;
  soundProfile[name]=spoken(name)?[.83,.18,5]:name.endsWith('_warn')?[.58,0,7]:
    name.endsWith('_cast')?[.57,.1,6]:payoff.has(name)?[.65,.35,5]:[.45,.14,3]
}
Object.assign(soundProfile,{
  shot_repeater:[.39,.07,2],shot_hammer:[.56,.15,3],shot_sentry:[.26,.15,1],
  ammo_scatter:[.27,.18,1],ammo_piercer:[.24,.18,1],orc_spawn:[.23,.45,1],
  orc_hit:[.35,.12,1],orc_down:[.45,.16,1],crystal_drop:[.39,.16,1],
  melee:[.26,.25,1],armor_hit:[.27,.24,1],chain_arc:[.32,.22,2],wisp_bolt:[.2,.22,1],
  mech_bolt:[.22,.22,1],bot_step:[.24,.4,1],poison:[.32,.32,1],blast_core:[.34,.32,2],
  spike_orc:[.28,.15,1],crystal_spill:[.3,.3,2],spike_danger:[.52,.3,6],
  crystal_steal:[.38,.25,2],active_denied:[.54,.4,3],count_tick:[.44,0,4],
  boss_rage:[.66,.25,6],pause:[.53,0,5],resume:[.51,0,5],lane_order:[.52,.15,3],
  // These masters have much lower peaks than their neighboring cues.
  // Compensate here so the source files and effect slider are unchanged.
  mission_clear:[7.5,.35,5],mount_remove:[4,.14,3],recruit:[1.85,.14,3],
  duel_start:[1.65,.14,4],legend_offer:[1.2,.14,4],
  redline_warn:[1.15,0,7],cleave_warn:[.95,0,7],surge_warn:[.9,0,7],hive_warn:[.9,0,7]
});
const cueNames={fit:'ui_confirm',tap:'ui_tap',draft:'crew_level',shot:'shot_pulse',
  bounce:'spike_rail',deposit:'crystal_bank',active:'active_burst'};
// A task boundary lets the WebView paint or process a touch between batches.
// Awaiting a resolved Promise alone would keep everything in the same frame.
function audioYield(){
  return globalThis.scheduler?.yield ? scheduler.yield() : new Promise(done=>setTimeout(done,0))
}
async function decodeRecording(name,followTrack=false){
  const data=recordings[name];
  if(followTrack){
    await audioYield();
    if(name!==mix.target)return null
  }
  // The assembler emits padded, unbroken base64. Convert directly into
  // a single array in small blocks (including on older Android WebViews).
  const size=data.length/4*3-(data.endsWith('==')?2:data.endsWith('=')?1:0);
  const bytes=new Uint8Array(size),block=128*1024;
  for(let i=0;i<data.length;i+=block){
    if(i){
      await audioYield();
      if(followTrack&&name!==mix.target)return null
    }
    const part=data.slice(i,i+block),offset=i/4*3;
    if(bytes.setFromBase64)bytes.subarray(offset).setFromBase64(part);
    else{
      const raw=atob(part);
      for(let j=0;j<raw.length;j++)bytes[offset+j]=raw.charCodeAt(j)
    }
  }
  return mix.context.decodeAudioData(bytes.buffer)
}
function decodingFailed(name){
  mix.failed.add(name);
  console.warn('Could not decode bundled audio',name)
}
// Short cues share one request per id. A late decode cannot play a stale
// warning or a tap from a screen the player already left.
function warmEffect(name){
  if(mix.buffers.has(name)||mix.failed.has(name))return;
  if(mix.warming.has(name))return mix.warming.get(name);
  const promise=decodeRecording(name).then(buffer=>{
    mix.buffers.set(name,buffer);
    const req=mix.pending.get(name);
    if(!req||!ac||mix.parked)return;
    const delay=req.at-ac.currentTime;
    if(delay>-(spoken(name)?.55:.3)&&sameScene(req))playEffect(name,req.x,req.scale,req.rate,0,max(0,delay))
  }).catch(()=>decodingFailed(name)).finally(()=>{
    mix.warming.delete(name);mix.pending.delete(name)
  });
  mix.warming.set(name,promise);
  return promise
}
async function loadEffects(){
  const first=['ui_tap','ui_confirm','count_tick','vo_ready','pause','vo_set','vo_fire','fight_start'];
  const names=[...new Set([...first,...Object.keys(primaryEffects),
    ...Object.keys(soundProfile).filter(n=>n.endsWith('_warn')),'gravity_hold','spike_roll'])];
  for(let i=0;i<names.length;i+=4){
    await Promise.all(names.slice(i,i+4).map(warmEffect));
    await audioYield()
  }
}
function enableAudio(){
  if(!profile.sound||document.hidden)return;
  try{
    if(!ac){
      ac=mix.context=new (window.AudioContext||window.webkitAudioContext)();
      const limit=ac.createDynamicsCompressor();
      limit.threshold.value=-6;limit.knee.value=6;limit.ratio.value=10;
      limit.attack.value=.003;limit.release.value=.18;
      mix.master=ac.createGain();mix.master.gain.value=.88;
      mix.master.connect(limit);limit.connect(ac.destination);
      mix.musicGain=ac.createGain();mix.musicGain.connect(mix.master);
      mix.effectsGain=ac.createGain();mix.effectsGain.connect(mix.master);
      loadEffects()
    }
    if(mix.parked){
      mix.musicGain.gain.value=volumeLevel('music')/100;
      mix.effectsGain.gain.value=volumeLevel('effects')/100
    }
    mix.parked=false;
    if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  }catch(e){mix.parked=true}
}
function stopVoice(v){
  if(!v)return;
  v.node.stop();mix.live.delete(v)
}
function clearVoices(){
  stopVolumePreview();
  for(const osc of mix.notes)osc.stop();
  mix.notes.clear();
  for(const v of mix.live)stopVoice(v);
  mix.recent.clear();mix.pending.clear();mix.warning=null;mix.warningBoss=null;
  mix.resultUntil=0
}
function stopMusic(remember=false){
  if(mix.music){
    const node=mix.music,t=mix.context.currentTime;
    if(remember){mix.cursor=(t-mix.since)%node.buffer.duration;mix.savedTrack=mix.track}
    mix.volume.gain.cancelScheduledValues(t);
    mix.volume.gain.setTargetAtTime(0,t,.018);
    node.stop(t+.08);
    mix.music=null;mix.track=''
  }
  if(!remember)mix.cursor=0;
  mix.target=''
}
function quietAudio(){
  mix.parked=true;
  clearVoices();stopMusic(true);stopLoops();
  if(ac)ac.suspend().catch(()=>{})
}
function toggleSound(){
  profile.sound=!profile.sound;save();
  if(profile.sound){enableAudio();sound('fit')}
  else quietAudio()
}
function sameScene(item){
  return item.sim===sim&&(item.page===page||(item.page==='countdown'&&page==='fight')||
    (item.name==='boss_fall'&&['relic','end'].includes(page)))
}
function stopCue(name){
  mix.pending.delete(name);
  for(const v of mix.live)if(v.name===name)stopVoice(v)
}
function cue(name,x=0,scale=1,delay=0,rate=1){
  return sound(name,x,scale,rate,0,delay)
}
function sound(id,x=0,scale=1,rate=1,offset=0,delay=0){
  mix.serial++;
  if(!ac||mix.parked||!profile.sound)return;
  const name=cueNames[id]||id;
  if(!Object.prototype.hasOwnProperty.call(soundProfile,name)||mix.failed.has(name))return;
  if(!mix.buffers.has(name)){
    const prior=mix.pending.get(name);
    if(!prior||!sameScene(prior))mix.pending.set(name,{name,page,sim,x,scale,rate,at:ac.currentTime+delay});
    warmEffect(name);
    return
  }
  return playEffect(name,x,scale,rate,offset,delay)
}
function linePriority(name){
  if(name==='vo_haul'||name==='vo_wave')return 1;
  if(name.endsWith('_rage')||name==='vo_legend'||name==='vo_crown')return 4;
  return 3
}
function playEffect(name,x,scale,rate,offset,delay){
  const buffer=mix.buffers.get(name);
  const [gain,gap,priority]=soundProfile[name],t=ac.currentTime,start=t+delay;
  if(start-(mix.recent.get(name)??-10)<gap||offset>=buffer.duration)return;
  const speech=spoken(name);
  if(speech){
    if(mix.warning&&linePriority(name)<4)return;
    for(const v of mix.live)if(v.speech&&v.until>start){
      if(sameScene(v)&&linePriority(v.name)>linePriority(name))return;
      if(v.start<start&&v.until<=start+.08)continue;
      stopVoice(v)
    }
  }
  if(mix.live.size>=14){
    let oldest;
    for(const v of mix.live)if(!oldest||v.priority<oldest.priority)oldest=v;
    if(oldest.priority>=priority)return;
    stopVoice(oldest)
  }
  const node=ac.createBufferSource(),amp=ac.createGain();
  node.buffer=buffer;
  // Pitch rotation never consumes a simulation or UI seed.
  if(['shot_pulse','shot_repeater','spike_hit','orc_hit','orc_down','crystal_drop'].includes(name))
    rate*=[1,.968,1.032,1.013,.983][mix.pitchIndex++%5];
  node.playbackRate.value=rate;
  amp.gain.value=gain*scale;
  node.connect(amp);
  let pan;
  if(x&&ac.createStereoPanner&&buffer.numberOfChannels===1){
    pan=ac.createStereoPanner();
    pan.pan.value=clamp(x/15,-.72,.72);
    amp.connect(pan);pan.connect(mix.effectsGain)
  }else amp.connect(mix.effectsGain);
  const voice={node,name,priority,speech,page,sim,start,until:start+(buffer.duration-offset)/rate};
  mix.live.add(voice);
  node.onended=()=>{mix.live.delete(voice);node.disconnect();amp.disconnect();pan?.disconnect()};
  mix.recent.set(name,start);node.start(start,offset);
  if(payoff.has(name))mix.resultUntil=max(mix.resultUntil,voice.until);
  return voice
}
function playTrack(name){
  if(name!==mix.target){
    // Draft music has its own loop. Preserve the exact interrupted battle
    // position and its decoded buffer for immediate return after a pick.
    if(page==='draft'&&mix.music&&mix.track===battleTrack()){
      mix.savedBattle={sim,cache:mix.cached,cursor:(ac.currentTime-mix.since)%mix.music.buffer.duration}
    }
    const resume=(!mix.target&&mix.savedTrack===name)?mix.cursor:0;
    stopMusic();mix.target=name;mix.cursor=resume;mix.savedTrack='';
    if(mix.savedBattle?.sim===sim&&mix.savedBattle.cache.name===name){
      mix.cached=mix.savedBattle.cache;mix.cursor=mix.savedBattle.cursor
    }
    if(page!=='draft')mix.savedBattle=null;
    if(mix.cached?.name!==name)mix.cached=null
  }
  if(mix.music||mix.loading||mix.failed.has(name))return;
  if(!mix.cached){
    // Never decode two long tracks in parallel. On a fast screen change discard
    // the obsolete one, then let the next frame request the current track.
    mix.loading=name;
    decodeRecording(name,true).then(buffer=>{
      if(buffer&&mix.target===name)mix.cached={name,buffer}
    }).catch(()=>decodingFailed(name)).finally(()=>{mix.loading=''});
    return
  }
  const src=ac.createBufferSource(),vol=ac.createGain();
  src.buffer=mix.cached.buffer;src.loop=true;vol.gain.value=0;
  src.connect(vol);vol.connect(mix.musicGain);
  src.onended=()=>{src.disconnect();vol.disconnect()};
  mix.music=src;mix.volume=vol;mix.track=name;
  mix.since=ac.currentTime-mix.cursor;mix.gain=-1;
  src.start(0,mix.cursor);mix.cursor=0
}

// Short synthesized accents distinguish reloads and elemental gear.
function note(a,b,t,vol,type='sine',delay=0){
  if(!ac||mix.parked||!profile.sound)return;
  const osc=ac.createOscillator(),env=ac.createGain(),now=ac.currentTime+delay;
  osc.type=type;osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+t);
  env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(vol,now+.006);
  env.gain.exponentialRampToValueAtTime(.0001,now+t);
  mix.notes.add(osc);
  osc.onended=()=>{mix.notes.delete(osc);osc.disconnect();env.disconnect()};
  osc.connect(env);env.connect(mix.effectsGain);osc.start(now);osc.stop(now+t+.01)
}
