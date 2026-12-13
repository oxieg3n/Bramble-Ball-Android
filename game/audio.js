// All recordings live inside the game page. Only a user gesture starts Web Audio.
// Keep a single decoded music bed and short effects. Only preferences enter a save.
const musicLevels={menu:.31,battle:.38,duck:.105};
let ac=null;
const mix={
  context:null, master:null, music:null, track:'', loading:'', cached:null, cursor:0,
  target:'', parked:true, buffers:new Map(), pending:new Map(), live:new Set(),
  recent:new Map(), failed:new Set(), warning:null, warningBoss:null, resultUntil:0,
  blockAt:-1, blockSim:null, pitchIndex:0, notes:new Set(),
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
const soundProfile={
  shot_pulse:[.63,.084,2], active_burst:[.71,.15,4], spike_hit:[.65,.064,3],
  spike_rail:[.47,.082,3], shield_block:[.78,.08,4], goal_enemy:[.91,.12,5],
  goal_home:[.82,.12,5], rig_ko:[.65,.16,5], orc_hit:[.70,.105,1],
  orc_down:[.88,.135,1], crystal_drop:[.85,.135,1], crystal_pickup:[1,.11,2],
  crystal_bank:[.61,.135,4], crew_level:[.95,.24,5], boss_warning:[.54,0,6],
  ui_tap:[1.85,.035,3], ui_confirm:[1.68,.055,4], win:[.79,.4,5], loss:[.78,.4,5]
};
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
async function loadEffects(){
  // Put taps and the first volley ahead of result sounds. Keep the
  // gesture synchronous for unlocking audio, then yield every four cues.
  const first=['ui_tap','ui_confirm','shot_pulse','boss_warning'];
  const names=first.concat(Object.keys(soundProfile).filter(name=>!first.includes(name)));
  for(let i=0;i<names.length;i++){
    if(i&&i%4===0)await audioYield();
    const name=names[i];
    decodeRecording(name).then(buffer=>{
      mix.buffers.set(name,buffer);
      const request=mix.pending.get(name);
      mix.pending.delete(name);
      if(request&&performance.now()-request.time<300&&name!=='boss_warning')
        sound(name,...request.args)
    }).catch(()=>decodingFailed(name))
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
    if(remember)mix.cursor=(t-mix.since)%node.buffer.duration;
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
  clearVoices();stopMusic(true);
  if(ac)ac.suspend().catch(()=>{})
}
function toggleSound(){
  profile.sound=!profile.sound;save();
  if(profile.sound){enableAudio();sound('fit')}
  else quietAudio()
}
function sound(id,x=0,scale=1,rate=1,offset=0){
  if(!ac||mix.parked||!profile.sound)return;
  const name=cueNames[id]||id;
  if(!soundProfile[name])return;
  const buffer=mix.buffers.get(name);
  if(!buffer){
    if(!mix.failed.has(name))mix.pending.set(name,{time:performance.now(),args:[x,scale,rate,offset]});
    return
  }
  const [gain,gap,priority]=soundProfile[name],t=ac.currentTime;
  if(t-(mix.recent.get(name)??-10)<gap||offset>=buffer.duration)return;
  if(mix.live.size>=14){
    let oldest;
    for(const v of mix.live)if(!oldest||v.priority<oldest.priority)oldest=v;
    if(oldest.priority>=priority)return;
    stopVoice(oldest)
  }
  const node=ac.createBufferSource(),amp=ac.createGain();
  node.buffer=buffer;node.loop=false;
  // Deterministic pitch rotation never consumes a simulation or UI seed.
  if(['shot_pulse','spike_hit','orc_hit','orc_down','crystal_drop'].includes(name))
    rate*=[1,.968,1.032,1.013,.983][mix.pitchIndex++%5];
  node.playbackRate.value=rate;
  amp.gain.value=gain*scale;
  node.connect(amp);
  if(x&&ac.createStereoPanner&&buffer.numberOfChannels===1){
    const pan=ac.createStereoPanner();
    pan.pan.value=clamp(x/15,-.72,.72);
    amp.connect(pan);pan.connect(mix.effectsGain)
  }else amp.connect(mix.effectsGain);
  const voice={node,name,priority};
  mix.live.add(voice);
  node.onended=()=>{mix.live.delete(voice);node.disconnect();amp.disconnect()};
  mix.recent.set(name,t);node.start(t,offset);
  if(name==='win'||name==='loss')mix.resultUntil=t+buffer.duration;
  return voice
}
function playTrack(name){
  if(name!==mix.target){
    stopMusic();mix.target=name;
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
function syncAudio(){
  if(mix.preview&&page!=='pause')stopVolumePreview();
  if(!ac||mix.parked||!profile.sound)return;
  const playing=['countdown','fight','draft'].includes(page);
  const paused=page==='pause'||page==='leave'||(page==='army'&&armyFrom==='pause')||
    (page==='book'&&bookFrom==='pause')||(page==='guide'&&helpFrom==='pause');
  const boss=playing&&sim.byId[2]?.boss&&sim.byId[2];
  const warning=page==='fight'&&boss?.alive&&boss.warning>0&&sim.players[0].alive;
  if(mix.warningBoss&&(!warning||mix.warningBoss!==boss)){
    stopVoice(mix.warning);mix.warning=mix.warningBoss=null
  }
  if(warning&&!mix.warningBoss&&mix.buffers.has('boss_warning')){
    mix.warning=sound('boss_warning',0,1,1,max(0,1.5-boss.warning));
    if(mix.warning)mix.warningBoss=boss
  }
  if(paused){
    if(mix.music||mix.target)stopMusic(true);
    for(const osc of mix.notes)osc.stop();
    mix.notes.clear();
    for(const v of mix.live)if(!v.name.startsWith('ui_'))stopVoice(v);
    return
  }
  if(playing&&mix.resultUntil){
    mix.resultUntil=0;
    for(const v of mix.live)if(v.name==='win'||v.name==='loss')stopVoice(v)
  }
  const name=playing?(boss?'music_grindmaw':'music_scrapjaw'):'music_title';
  if(!mix.target&&mix.cached?.name===name)mix.target=name;
  playTrack(name);
  if(mix.music){
    const duck=page==='draft'||warning||ac.currentTime<mix.resultUntil;
    const gain=duck ? musicLevels.duck : playing ? musicLevels.battle : musicLevels.menu;
    if(gain!==mix.gain){
      mix.volume.gain.setTargetAtTime(gain,ac.currentTime,gain<.2?.055:.18);
      mix.gain=gain
    }
  }
}
// Extra short synthesized accents cover mechanics outside the P1 pack.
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
function combatAudio(e){
  const {type,x,id,text}=e,own=id===0;
  switch(type){
    case 'shot':
      if(text==='tesla'){sound('spike_hit',x,.58,1.7);note(1250,89,.155,.047,'sawtooth')}
      else if(text==='flame'){sound('active_burst',x,.38,1.6);note(151,34,.2,.045,'triangle')}
      else if(text==='venom'){sound('shot_pulse',x,1,.57);note(108,44,.17,.12,'triangle')}
      else sound('shot_pulse',x,own?1:.22,text==='frost'?1.54:own?1:.86);
      return true;
    case 'acid':sound('orc_hit',x,.66,.64);note(230,68,.26,.043,'triangle');return true;
    case 'crate':sound('ui_tap',x,.66,.65);return true;
    case 'resupply':sound('ui_confirm',x,1.15,1.36);note(264,719,.16,.074,'triangle');return false;
    case 'spikehit':sound('spike_hit',x,own?1:.54);return true;
    case 'orchit':sound('orc_hit',x,own?1:.56);return true;
    case 'crystaldrop':sound('crystal_drop',x);return true;
    case 'crystalpickup':if(own)sound('crystal_pickup',x);return true;
    case 'reloadstart':sound('ui_tap',0,1.3,.52);note(220,54,.21,.15,'triangle');return true;
    case 'reloadend':sound('ui_confirm',0,1.2,.84);note(215,540,.14,.11,'triangle');return true;
    case 'kill':sound('orc_down',x,own?1:.62);break;
    case 'goal':sound(own?'goal_home':'goal_enemy',x);break;
    case 'ko':sound('rig_ko',x);break;
    case 'block':
      mix.blockAt=sim.time;mix.blockSim=sim;
      sound('shield_block',x,own?1:.75);break;
    case 'bounce':
      if(mix.blockSim!==sim||sim.time!==mix.blockAt)sound('spike_rail',x);
      break;
    case 'deposit':if(own)sound('crystal_bank');break;
    case 'active':
      if(text==='Burst')sound('active_burst',x,own?1:.5);
      else note(180,680,.38,.09,'triangle');
      break;
    case 'special':note(205,58,.3,.12,'triangle');break
  }
  return false
}
