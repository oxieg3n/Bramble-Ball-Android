// BB-017: exercise actual mixer state routing with deterministic Web Audio doubles.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../game');
const ctx=vm.createContext({console,assert,recordings:{},profile:{sound:true,musicVolume:100,effectsVolume:100},document:{hidden:false},
  min:Math.min,max:Math.max,abs:Math.abs,clamp:(v,l,h)=>Math.max(l,Math.min(h,v)),page:'home',sim:null});
for(const f of ['audio.js','score.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
vm.runInContext(`
function fakeParam(){return {value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v;this.max=Math.max(this.max||0,v)}}}
function fakeNode(){return {gain:fakeParam(),connect(){},disconnect(){},start(){},stop(){}}}
ac=mix.context={currentTime:5,createGain:fakeNode,createBufferSource:fakeNode};mix.parked=false;
mix.musicGain=fakeNode();mix.effectsGain=fakeNode();
playTrack=name=>{mix.track=name;mix.music={buffer:{duration:30},stop(){}};mix.volume=fakeNode();mix.gain=-1};
layerBuffer=(kind,name)=>name?{duration:30}:null;
startLoop=(name,buffer,volume,music=false)=>{const v={amp:fakeNode(),node:fakeNode(),volume,music};mix.loops.set(name,v);return v};
warningAudio=()=>{};battleAudioTick=()=>{};fieldLoop=()=>{};countdownAudio=()=>{};
function near(a,b){assert.ok(Math.abs(a-b)<1e-9,a+' != '+b)}
near(musicLevels.battle/.38,2.5);near(musicLevels.rage/.235,2.5);
near(musicLevels.menu,.31);near(musicLevels.duck,.105);near(musicLevels.rageDuck,.065);
syncAudio();near(mix.gain,.31);assert.equal(mix.track,'music_title');
for(let stage=1;stage<=10;stage++){
  const bossKey=({3:'grindmaw',6:'butcher',9:'gorruk'})[stage];
  const boss={boss:!!bossKey,bossKey,alive:true,enraged:true,warning:0};
  sim={stage,zone:stage>9?4:stage,mode:'normal',byId:{2:boss},players:[{alive:true}],ball:{gravity:0}};
  for(const phase of ['countdown','fight']){page=phase;syncAudio();near(mix.gain,.95);assert.equal(mix.track,battleTrack());}
  if(bossKey){near(mix.loops.get('rage_'+bossKey).volume,.5875);assert.equal(mix.loops.get('rage_'+bossKey).music,true);
    boss.warning=1;syncAudio();near(mix.gain,.105);near(mix.loops.get('rage_'+bossKey).volume,.065);
    boss.warning=0;syncAudio();near(mix.gain,.95);near(mix.loops.get('rage_'+bossKey).volume,.5875);endLoop('rage_'+bossKey);}
}
for(const mode of ['boss','boss2']){sim.mode=mode;page='fight';syncAudio();near(mix.gain,.95);assert.equal(mix.track,mode==='boss'?'music_sentinel':'music_hive')}
page='draft';syncAudio();near(mix.gain,.105);assert.equal(mix.loops.size,0);
page='home';syncAudio();near(mix.gain,.31);
for(const level of [0,40,100]){setVolume('music',level);near(mix.musicGain.gain.value,level/100);assert.equal(volumeLevel('music'),level);}
setVolume('effects',60);near(mix.effectsGain.gain.value,.6);near(mix.musicGain.gain.value,1);
page='pause';mix.cached={buffer:{duration:30}};previewVolume('music');near(mix.preview.amp.gain.max,.95);stopVolumePreview();
setVolume('music',0);previewVolume('music');assert.equal(mix.preview,null);near(mix.effectsGain.gain.value,.6);
setVolume('music',40);near(mix.musicGain.gain.value,.4);assert.equal(profile.musicVolume,40);assert.equal(profile.effectsVolume,60);
`,ctx);
console.log('PASS 2.5x battle/rage gains, 10 stages and 2 missions, menu/duck restoration, sliders/zero and pause preview (mock audio nodes)');
