// Offline, throwaway Chromium profile. Optionally pass the HTML extracted from
// the APK. Observe native Web Audio playback without replacing the audio engine.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','Bramble-Ball.html'))).href;
const effects=['active_burst','boss_warning','crew_level','crystal_bank','crystal_drop',
  'crystal_pickup','goal_enemy','goal_home','loss','orc_down','orc_hit','rig_ko',
  'shield_block','shot_pulse','spike_hit','spike_rail','ui_confirm','ui_tap','win'];

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    await tab.addInitScript(()=>{
      // In The Hive this seed earns a draft while the first warning is active.
      Math.random=()=>100/4294967296;
      window.started=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        const ret=start.apply(this,args);
        for(const [name,buffer] of mix.buffers){
          if(buffer===this.buffer)started.push({name,loop:this.loop,offset:args[1]||0});
        }
        return ret
      };
    });
    const ev=code=>tab.evaluate(code);
    const wait=(test,arg)=>tab.waitForFunction(test,arg,{timeout:15000,polling:32});
    const screen=name=>wait(n=>page===n&&buttons.length>0,name);
    async function tap(label){
      const xy=await tab.evaluate(label=>{
        const b=buttons.find(q=>q.label===label);
        if(!b)throw Error('Missing '+label+' on '+page);
        const r=cv.getBoundingClientRect();
        return [r.x+r.width*(b.x+b.w/2)/W,r.y+r.height*(b.y+b.h/2)/H]
      },label);
      await tab.touchscreen.tap(...xy)
    }
    async function music(name,seconds){
      await wait(name=>mix.track===name&&mix.music?.loop&&mix.context.state==='running',name);
      const [duration,channels]=await ev(()=>[mix.music.buffer.duration,mix.music.buffer.numberOfChannels]);
      assert.ok(Math.abs(duration-seconds)<.2,name+' duration '+duration);
      assert.equal(channels,2,name)
    }
    await tab.goto(url);await screen('home');
    assert.equal(await ev(()=>started.length),0);
    await tap('WORKSHOP');await screen('garage');await music('music_title',73.846);
    await tap('back');await screen('home');await tap('sound');
    await wait(()=>!profile.sound&&!JSON.parse(localStorage.getItem(key)).sound);
    await tab.reload();await screen('home');await tap('WORKSHOP');await screen('garage');
    assert.equal(await ev(()=>profile.sound||started.length>0||!!mix.music),false);
    await tap('back');await screen('home');await tap('sound');
    await music('music_title',73.846);await wait(()=>mix.buffers.size===19);
    const decoded=await ev(()=>[...mix.buffers].map(([name,b])=>{
      if(!(b instanceof AudioBuffer)||!b.getChannelData(0).some(v=>Math.abs(v)>.001))
        throw Error('Silent effect '+name);
      if(name==='boss_warning'&&Math.abs(b.duration-1.5)>.05)throw Error('Incorrect warning length');
      return name
    }).sort());
    assert.deepEqual(decoded,effects);
    // Sample the final mix in parallel, after the confirmation click has ended.
    await ev(()=>{
      const meter=mix.context.createAnalyser(),pcm=new Float32Array(meter.fftSize);
      mix.master.connect(meter);
      window.hasSignal=()=>{meter.getFloatTimeDomainData(pcm);return pcm.some(v=>Math.abs(v)>.0001)}
    });
    await tab.waitForTimeout(400);
    await wait(()=>hasSignal());
    console.log('PASS touch unlock, persistent mute after reload, real title output and 19 decoded effects');

    await tap('Battle');await screen('guide');await tap('START MATCH');await screen('countdown');
    await tap('BURST');await screen('fight');await music('music_scrapjaw',98.824);
    await wait(()=>started.some(s=>s.name==='active_burst'));
    // Isolate the event-to-recording mappings. The simulation tests cover what
    // generates each event. Never grant a score, crystal, or crew upgrade here.
    const unexpected=await ev(()=>{
      const before=started.length;
      handle({type:'deposit',x:1,z:0,id:2,text:'+3'});
      handle({type:'crystalpickup',x:1,z:0,id:2});
      return started.slice(before).map(s=>s.name)
    });
    assert.deepEqual(unexpected,[],'Rival collection played a player reward');
    for(const batch of [
      [['shot'],['spikehit'],['bounce']],
      [['orchit'],['kill'],['crystaldrop',2]],
      [['crystalpickup'],['deposit',0,'+2']],
      [['goal',2],['goal',0],['ko',2,'Rival']]
    ]){
      await tab.evaluate(batch=>{for(const [type,id=0,text=''] of batch)handle({type,x:0,z:0,id,text})},batch);
      await tab.waitForTimeout(200)
    }
    const duplicate=await ev(()=>{
      const before=started.length;
      handle({type:'block',x:0,z:0,id:0,text:'Shield'});
      handle({type:'bounce',x:0,z:0,id:2});
      return started.slice(before).some(s=>s.name==='spike_rail')
    });
    assert.equal(duplicate,false,'Shield block also played a wall bounce');
    await tap('pause');await screen('pause');await wait(()=>!mix.music);
    await wait(()=>!hasSignal());
    await tap('RESUME');await screen('fight');await music('music_scrapjaw',98.824);
    await tap('pause');await screen('pause');await tap('LEAVE MATCH');await screen('leave');
    await tap('LEAVE');await screen('home');await music('music_title',73.846);
    console.log('PASS battle loop, pause and resume, distinct collection and delivery, return to menu');

    // Fast-forward the ordinary simulation to the first warning in each fight.
    // Retain the real audio clock and the simulation's full warning duration.
    for(const boss of ['Sentinel','The Hive','Grindmaw']){
      if(boss==='Grindmaw'){
        // Isolated round-three fixture, no preceding rounds required.
        await ev(()=>{home();beginRun([3,6,1]);run.stage=3;beginRun()});
      }else{
        await tap('MISSIONS');await screen('jobs');await tap(boss);await tap('DEPLOY')
      }
      await screen('countdown');
      await ev(()=>{for(let i=0;i<100&&page==='countdown';i++)update(1/30)});
      await screen('fight');await music('music_grindmaw',101.053);
      const before=await ev(()=>started.filter(s=>s.name==='boss_warning').length);
      await ev(()=>{
        for(let i=0;i<800&&page==='fight'&&!sim.byId[2].warning;i++)update(1/120)
      });
      await wait(n=>started.filter(s=>s.name==='boss_warning').length>n,before);
      if(boss==='Sentinel'){
        await wait(()=>sim.byId[2].warning>0&&sim.byId[2].warning<1.39);
        await ev(()=>{for(let i=0;i<2;i++)window.dispatchEvent(new Event('thornshiftpause'))});
        await screen('pause');await wait(()=>mix.context.state==='suspended');
        const paused=await ev(()=>[sim.time,sim.byId[2].warning,started.length]);
        await tab.waitForTimeout(200);
        assert.deepEqual(await ev(()=>[sim.time,sim.byId[2].warning,started.length]),paused);
        await tap('RESUME');await screen('fight');await music('music_grindmaw',101.053);
        await wait(n=>started.slice(n).some(s=>s.name==='boss_warning'&&s.offset>0),paused[2])
      }else if(boss==='The Hive'){
        await screen('draft');
        assert.ok(await ev(()=>sim.stats.crystals>0&&sim.byId[2].warning>0));
        await wait(()=>!mix.warning);
        const count=await ev(()=>started.length);
        await wait(()=>clock-screenAt>.3);
        await tap(await ev(()=>sim.cards[0].title));await screen('fight');
        await wait(n=>started.slice(n).some(s=>s.name==='boss_warning'&&s.offset>0),count)
      }
      await ev(()=>home());await screen('home');await music('music_title',73.846)
    }
    console.log('PASS both mission warnings and campaign boss, warning resumed after Android pause event and real draft');
    for(const cue of ['win','loss']){
      await tab.evaluate(id=>sound(id),cue);
      await wait(id=>started.some(s=>s.name===id),cue)
    }
    const heard=await ev(()=>started);
    assert.ok(heard.every(s=>!s.loop),'A one-shot was set to loop');
    assert.deepEqual([...new Set(heard.map(s=>s.name))].sort(),effects);
    assert.deepEqual(errors,[]);
    console.log('PASS all 22 P1 recordings started offline with no page errors or HTTP requests')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
