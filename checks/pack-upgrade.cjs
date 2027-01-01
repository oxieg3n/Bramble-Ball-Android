// Run both APK pages at one local origin, with all requests intercepted.
// Chromium models the host's audio policy. This does not install an APK.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const [old,next=path.join(__dirname,'../Bramble-Ball.html')]=process.argv.slice(2);
if(!old)throw Error('Supply a 0.7.2 or 0.8.0 extracted page and optionally the current game page.');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
    args:['--autoplay-policy=no-user-gesture-required']});
  try{
    const origin='https://appassets.androidplatform.net/';
    const tab=await browser.newPage({offline:true,viewport:{width:850,height:393},isMobile:true,hasTouch:true});
    const errors=[];
    let file=old;
    tab.on('pageerror',e=>errors.push(e.message));
    await tab.route('**/*',route=>{
      if(route.request().url()!==origin){
        errors.push(route.request().url());return route.abort()
      }
      return route.fulfill({path:file,contentType:'text/html; charset=utf-8'})
    });
    await tab.addInitScript(()=>window.requestAnimationFrame=()=>0);
    await tab.goto(origin,{timeout:60000});
    const stored=await tab.evaluate(()=>{
      if(![22,212].includes(Object.keys(recordings).length))throw Error('Need a supported previous audio build');
      profile.helped=true;setVolume('music',73);setVolume('effects',48);save();
      beginRun([3,6,1,2,5,6,7,8,4]);
      for(let i=0;i<120*400;i++){
        if(page==='draft')selectCard(0);
        if(!['countdown','fight'].includes(page))break;
        keyHeld=true;
        const p=sim.byId[0],b=sim.ball,sx=Math.sin(p.a),sz=Math.cos(p.a);
        const approach=b.vx*sx+b.vz*sz;
        const eta=(sim.R-b.x*sx-b.z*sz)/Math.max(.01,approach);
        const cross=b.x*sz-b.z*sx+eta*(b.vx*sz-b.vz*sx);
        pending=b.owner!==0&&approach>3&&eta>0&&eta<.8&&Math.abs(cross)<3.8&&!p.cd;
        update(1/120)
      }
      if(page!=='pit')throw Error('Could not reach pit');
      go('shop');marketPick=1;shopBuy();go('pit');home();
      return JSON.parse(localStorage.getItem(key))
    });
    assert.equal(stored.gauntlet.phase,'pit');
    assert.ok(stored.gauntlet.sold.includes('core'));
    file=next;await tab.reload({timeout:60000});
    const current=await tab.evaluate(()=>[profile,JSON.parse(localStorage.getItem(key)),
      Object.keys(recordings).length,!!ac,volumeLevel('music'),volumeLevel('effects')]);
    assert.deepEqual(current,[stored,stored,212,false,73,48]);
    await tab.evaluate(()=>{
      openRun();draw();syncAudio();
      if(ac)throw Error('Audio began without input');
      for(const bits of [32,0]){
        dispatchEvent(new CustomEvent('bramblepad',{detail:[bits,0,0,0,0]}));
        padPoll();syncAudio()
      }
    });
    await tab.waitForFunction(()=>{
      syncAudio();
      return ac?.state==='running'&&ac.currentTime>0&&mix.track==='music_pit'&&mix.loops.has('amb_workshop')
    },null,{polling:30,timeout:30000});
    const [loaded,percent,phase]=await tab.evaluate(()=>[run,
      [mix.musicGain,mix.effectsGain].map(bus=>Math.round(bus.gain.value*100)),page]);
    assert.deepEqual(loaded,stored.gauntlet);
    assert.deepEqual(percent,[73,48]);assert.equal(phase,'pit');
    await tab.evaluate(()=>{takePerk();syncAudio()});
    const ready=await tab.evaluate(()=>JSON.parse(localStorage.getItem(key)));
    assert.equal(ready.gauntlet.phase,'ready');
    assert.equal(ready.gauntlet.stage,2);
    assert.equal(ready.gauntlet.cores,stored.gauntlet.cores);
    assert.equal(ready.gauntlet.bolts,stored.gauntlet.bolts);
    assert.deepEqual(errors,[]);
    console.log('PASS previous to current page at the same origin with both sliders, rigs, pit checkpoint, purchase and round two');
    console.log('PASS no autoplay before input and gamepad-only start under simulated host audio policy');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
