// Offline pause mixer. Let Chromium play real buffers and sample both gain nodes.
// Step the UI by hand so no victory or draft can race the audio measurements.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:850,height:393}});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>{window.requestAnimationFrame=()=>0;Math.random=()=>64/4294967296});
    await tab.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../Bramble-Ball.html'))).href);
    const ev=fn=>tab.evaluate(fn);
    const wait=fn=>tab.waitForFunction(fn,null,{polling:25,timeout:30000});
    const xy=(label,pct)=>tab.evaluate(([label,pct])=>{
      const b=buttons.find(q=>q.label===label),r=cv.getBoundingClientRect();
      const x=pct==null?b.x+b.w/2:b.start+b.span*pct/100,y=b.y+b.h/2;
      return [r.left+x*r.width/W,r.top+y*r.height/H]
    },[label,pct]);
    async function tap(label,pct){
      await tab.touchscreen.tap(...await xy(label,pct));
      await ev(()=>{syncAudio();draw()})
    }
    const levels=()=>ev(()=>[volumeLevel('music'),volumeLevel('effects'),profile.sound]);
    await ev(()=>{profile.helped=true;save();draw()});
    assert.deepEqual(await levels(),[100,100,true]);
    await tap('WORKSHOP');
    await wait(()=>{syncAudio();return mix.track==='music_workshop'&&mix.buffers.has('ui_confirm')});
    assert.equal(await ev(()=>mix.gain),.31);
    await ev(()=>{
      window.meter=bus=>{
        const a=ac.createAnalyser(),out=new Float32Array(a.fftSize);
        bus.connect(a);
        return ()=>{a.getFloatTimeDomainData(out);return out.some(v=>abs(v)>.0001)}
      };
      window.musicOn=meter(mix.musicGain);window.effectsOn=meter(mix.effectsGain);
      home();beginRun([314,441,127],true);update(2);update(.05);draw();
      window.checkpoint=JSON.stringify(profile.gauntlet)
    });
    await wait(()=>{syncAudio();return mix.track==='music_scrapjaw'&&mix.loops.has('amb_pit')&&musicOn()&&mix.gain===.95});
    assert.equal(await ev(()=>mix.gain),.95);
    await tap('pause');
    const stopped=await ev(()=>[sim.time,mix.cursor]);
    await wait(()=>!mix.music&&!mix.loops.size&&!musicOn()&&!effectsOn());
    const cdp=await tab.context().newCDPSession(tab);
    async function touch(type,label,pct){
      const [x,y]=await xy(label,pct);
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y}]})
    }
    await touch('touchStart','MUSIC',85);
    await touch('touchMove','MUSIC',35);
    await touch('touchEnd','MUSIC',35);
    assert.deepEqual(await levels(),[35,100,true]);
    await wait(()=>musicOn()&&!effectsOn());
    await tap('SOUND EFFECTS',60);
    await wait(()=>effectsOn()&&!musicOn());
    assert.deepEqual(await levels(),[35,60,true]);
    assert.deepEqual(await ev(()=>[sim.time,mix.cursor]),stopped);
    await tap('sound');
    await tap('MUSIC',0);
    assert.deepEqual(await levels(),[0,60,false]);
    assert.ok(await ev(()=>mix.parked&&!mix.preview));
    await tap('sound');
    await tap('RESUME');
    await wait(()=>{syncAudio();return mix.music&&ac.state==='running'});
    await ev(()=>{sound('orc_hit',6);note(490,230,.35,.18)});
    await wait(()=>!musicOn()&&effectsOn());
    assert.equal(await ev(()=>mix.musicGain.gain.value),0);
    await tap('pause');await tap('MUSIC',100);await tap('SOUND EFFECTS',0);await tap('RESUME');
    await wait(()=>{syncAudio();return musicOn()&&!effectsOn()});
    await ev(()=>{sound('shot_pulse',4);sound('ui_confirm');note(470,210,.5,.2)});
    await tab.waitForTimeout(85);
    assert.ok(await ev(()=>musicOn()&&!effectsOn()&&mix.effectsGain.gain.value===0));
    console.log('PASS independent volume, real previews, silence at zero, master mute and unchanged pause cursor');

    await tap('pause');
    const pad=bits=>tab.evaluate(bits=>{
      for(const mask of [bits,0]){
        dispatchEvent(new CustomEvent('bramblepad',{detail:[mask,0,0,0,0]}));
        padPoll();syncAudio();draw()
      }
    },bits);
    await pad(16);await pad(32768); // LB from Resume wraps to effects, then right.
    assert.deepEqual(await levels(),[100,5,true]);
    await pad(4096);await pad(16384); // Up to Music, then left.
    assert.deepEqual(await levels(),[95,5,true]);
    await tab.keyboard.press('ArrowLeft');
    assert.deepEqual(await levels(),[90,5,true]);
    await touch('touchStart','SOUND EFFECTS',45);
    await ev(()=>dispatchEvent(new Event('thornshiftpause')));
    await touch('touchEnd','SOUND EFFECTS',45);
    assert.ok(await ev(()=>page==='pause'&&!volumeDrag&&!mix.preview&&mix.parked));
    assert.deepEqual(await levels(),[90,45,true]);
    assert.ok(await ev(()=>JSON.stringify(JSON.parse(localStorage.getItem(key)).gauntlet)===checkpoint));
    await tab.reload();
    assert.deepEqual(await levels(),[90,45,true]);
    await tap('WORKSHOP');
    await wait(()=>{syncAudio();return mix.track==='music_workshop'});
    assert.ok(await ev(()=>mix.gain===.31&&abs(mix.musicGain.gain.value-.9)<1e-6&&abs(mix.effectsGain.gain.value-.45)<1e-6));
    await ev(()=>{start(6);update(2);draw()});
    await wait(()=>{syncAudio();return mix.track==='music_sentinel'&&mix.gain===.95});
    assert.equal(await ev(()=>mix.gain),.95);
    await ev(()=>{
      for(let n=0;n<1800&&page==='fight'&&!sim.byId[2].warning;n++)update(1/120);
      syncAudio()
    });
    assert.ok(await ev(()=>sim.byId[2].warning>0&&mix.gain===.105));
    assert.deepEqual(errors,[]);
    console.log('PASS controller and keyboard, interrupted drag, saved levels, unaffected run, menu, battle and boss gains')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
