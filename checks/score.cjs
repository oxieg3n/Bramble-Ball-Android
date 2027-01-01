// Exercise the 91 score, voice and telegraph routes complementary to
// battle-sound.js and progress-sound.cjs. Use a non-rendering audio clock and
// small stand-in buffers so this checks dispatch, not sound quality or decode.
// soundperf.cjs --decode-all separately validates each packaged recording.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const groups=require('../game/sounds/index.json');
const wanted=[
  ...groups['01_music'],...groups['07_boss'],...groups['12_rival_lines'],
  ...groups['09_ambience'].filter(id=>id.startsWith('amb_')),
  ...groups['10_voice'].filter(id=>!['vo_ko','vo_duel','vo_overload','vo_wave','vo_haul',
    'vo_crown','vo_legend','vo_sprocket_in','vo_sprocket_buy'].includes(id)),
  'boss_intro','boss_fall','rival_return','crew_level','count_tick','fight_start'
];
assert.equal(new Set(wanted).size,91);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>{window.requestAnimationFrame=()=>0;Math.random=()=>64/4294967296});
    const file=process.argv[2]||path.join(__dirname,'../Bramble-Ball.html');
    await tab.goto(pathToFileURL(path.resolve(file)).href);
    const heard=await tab.evaluate(()=>{
      const seen=new Set(),batch=[];
      const check=(v,msg)=>{if(!v)throw Error(msg+' ['+batch.join(', ')+']')};
      function started(id){
        check(Object.hasOwn(recordings,id),'Unknown recording '+id);
        seen.add(id);batch.push(id)
      }
      function expect(...names){
        for(const name of names)check(batch.includes(name),'Missing '+name);
        batch.length=0
      }
      ac=mix.context=new OfflineAudioContext(2,128,48000);
      mix.parked=false;mix.musicGain=ac.createGain();mix.effectsGain=ac.createGain();
      const sample=ac.createBuffer(1,96000,48000);
      for(const name of Object.keys(soundProfile))mix.buffers.set(name,sample);
      // Make all assets available synchronously, retaining playback decisions,
      // prioritization, loop starts, warning cancellation and scene changes.
      decodeRecording=async()=>sample;
      const effect=playEffect,track=playTrack,loop=startLoop;
      playEffect=(name,...args)=>{
        const v=effect(name,...args);
        if(v)started(name);
        return v
      };
      playTrack=name=>{
        if(mix.cached?.name!==name)mix.cached={name,buffer:sample};
        track(name);
        if(mix.music)started(mix.track)
      };
      layerBuffer=(type,name)=>name?sample:null;
      startLoop=(name,...args)=>{
        const v=loop(name,...args);
        started(name);return v
      };
      function reset(){
        clearVoices();stopLoops();batch.length=0
      }
      profile.helped=true;
      for(const [screen,theme] of Object.entries({home:'title',garage:'workshop',jobs:'route',
            pit:'pit',shop:'sprocket',relic:'relic',book:'draft'})){
        reset();go(screen);syncAudio();
        expect('music_'+theme,...(screen==='garage'?['amb_workshop']:[]))
      }
      reset();start();syncAudio();expect('vo_ready','count_tick');
      update(.86);syncAudio();expect('vo_set','count_tick');
      update(.5);syncAudio();expect('vo_fire','fight_start');
      update(.6);syncAudio();reset();
      sim.players[0].xp=sim.players[0].need;
      update(1/120);syncAudio();expect('crew_level','vo_level','music_draft');
      const themes=['scrapjaw','league','grindmaw','toxic','fortress','butcher','thunder','forge','gorruk','endless'];
      const beds=['pit','league','foundry','toxic','fortress','grinder','thunder','forge','throne','toxic'];
      for(let stage=1;stage<=10;stage++){
        reset();sim=new PitSim({stage,seed:7});go('fight');syncAudio();
        expect('music_'+themes[stage-1],'amb_'+beds[stage-1])
      }
      for(const [args,key,powers] of [
        [{mode:'boss'},'sentinel',['surge']],[{mode:'boss2'},'hive',['hive']],
        [{stage:3},'grindmaw',['redline','raid']],[{stage:6},'butcher',['hook','cleave']],
        [{stage:9},'gorruk',['gravity','stampede']]
      ]){
        reset();sim=new PitSim({...args,seed:7});
        const b=sim.byId[2];
        countdown=1.85;go('countdown');syncAudio();
        check(!batch.includes('vo_ready'),'Spoken countdown overlapped boss');
        expect('music_'+key,'boss_intro',b.bossKey?'vo_'+key+'_in':'vo_'+key);
        update(2);syncAudio();
        for(const attack of powers){
          reset();b.bossTimer=0;sim.think(b,1/120);syncAudio();
          expect(attack+'_warn',...(!b.bossKey?['boss_warning']:[]));
          check(mix.warning&&mix.gain===musicLevels.duck,'Warning did not duck');
          b.warning=1/120;sim.think(b,1/120);sim.events.splice(0).forEach(combatAudio);syncAudio();
          check(!mix.warning,'Warning persisted after cast');
          check(![...mix.live].some(v=>v.name==='boss_warning'),'Warning tone persisted after cast');
          expect(attack+'_cast',...(attack==='gravity'?['gravity_hold']:[]))
        }
        if(b.bossKey){
          reset();b.hp=Math.floor(b.maxHp/2)+1;sim.goal(b);
          sim.events.splice(0).forEach(combatAudio);syncAudio();
          expect('boss_rage','vo_'+key+'_rage','rage_'+key);
          const stem=mix.loops.get('rage_'+key);
          check(Math.abs(stem.offset-(stem.when-mix.since)%sample.duration)<1e-5,'Stem phase')
        }
        reset();b.hp=1;sim.goal(b);sim.events.splice(0).forEach(combatAudio);
        expect('boss_fall')
      }
      reset();sim=new PitSim({mode:'boss',seed:91});go('fight');
      mix.failed.add('surge_warn');sim.byId[2].warning=.75;syncAudio();
      check(!batch.includes('surge_warn'),'Failed warning played');
      expect('boss_warning');mix.failed.delete('surge_warn');
      // Use the actual opponent lists so a renamed character breaks the test.
      function arrival(enemy,id){
        reset();run={rival:enemy};go('home');syncAudio();go('pit');syncAudio();
        expect('rival_return','rival_'+id);
        go('shop');syncAudio();go('pit');syncAudio();
        check(!batch.some(n=>n.startsWith('rival_')),'Same rival introduced twice')
      }
      for(const stage of [1,2,4,5,7,8])
        for(const {name} of new PitSim({stage,seed:1}).players.slice(1))
          arrival({tier:1,name},name.toLowerCase());
      for(const counter of ['shell','shock','scout'])arrival({tier:2,counter},counter);
      arrival({tier:3},'pay_up');
      return [...seen]
    });
    assert.deepEqual(errors,[]);
    assert.deepEqual(wanted.filter(n=>!heard.includes(n)),[]);
    console.log('PASS 91 score and announcement routes including 22 rivals, 8 boss powers, fallback and 3 synchronized rage layers')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
