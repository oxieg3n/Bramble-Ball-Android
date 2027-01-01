// Exercise every music loop, all beds and all three rage pairs with native
// Web Audio. Advance the menu and simulated fixtures manually to keep timing
// reproducible while audio runs in real time.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME||undefined});
  try {
    const tab = await browser.newPage({isMobile:true,viewport:{width:850,height:393},hasTouch:true,offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>{window.requestAnimationFrame=()=>0});
    await tab.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../Bramble-Ball.html'))).href);
    const ev=(fn,arg)=>tab.evaluate(fn,arg);
    const wait=(fn,arg)=>tab.waitForFunction(fn,arg,{polling:28,timeout:30000});
    const heard = new Set();
    async function played(track,bed='',layer='') {
      const theme='music_'+track,amb=bed?'amb_'+bed:'',rage=layer?'rage_'+layer:'';
      await wait(([theme,amb,rage])=>{
        syncAudio();
        return mix.track===theme&&mix.music?.loop&&(!amb||mix.loops.get(amb)?.node.loop)&&
          (!rage||mix.loops.get(rage)?.node.loop)
      },[theme,amb,rage]);
      assert.deepEqual(await ev(()=>[...mix.loops.keys()].filter(id=>/^(rage|amb)_/.test(id)).sort()),
        [amb,rage].filter(Boolean).sort());
      for(const id of [theme,amb,rage])if(id)heard.add(id);
      if(rage){
        const phase=await ev(rage=>{
          const {node,when,offset}=mix.loops.get(rage);
          return [node.buffer.length-mix.music.buffer.length,offset-(when-mix.since)%node.buffer.duration]
        },rage);
        assert.deepEqual(phase,[0,0],theme+' phase');
      }
    }
    await tab.touchscreen.tap(10,10);
    await ev(()=>{profile.helped=true;home()});
    for(const [page,theme,bed] of [
      ['home','title'],['garage','workshop','workshop'],['jobs','route'],['pit','pit','workshop'],
      ['shop','sprocket','workshop'],['relic','relic']
    ]){
      await ev(id=>{go(id);syncAudio()},page);
      await played(theme,bed)
    }
    const tunes=['scrapjaw','league','grindmaw','toxic','fortress','butcher','thunder','forge','gorruk','endless'];
    const beds=['pit','league','foundry','toxic','fortress','grinder','thunder','forge','throne','toxic'];
    for(let i=0;i<tunes.length;i++){
      const key=tunes[i],bed=beds[i],stage=i+1;
      const boss=stage%3===0;
      await ev(stage=>{
        sim=new PitSim({...profile,stage,seed:17});
        go('fight');syncAudio();
      },stage);
      await played(key,bed);
      if(!boss)continue;
      await ev(()=>{sim.byId[2].enraged=true;syncAudio()});
      await played(key,bed,key);
      const position=await ev(()=>{
        go('draft');syncAudio();
        return mix.savedBattle.cursor
      });
      await played('draft');
      assert.equal(await ev(()=>mix.loops.size),0);
      assert.ok(Number.isFinite(position));
      const resumed=await ev(()=>{
        go('fight');syncAudio();
        return ac.currentTime-mix.since
      });
      assert.ok(Math.abs(resumed-position)<.05,'Restored battle position');
      await played(key,bed,key);
      await ev(()=>{pause();syncAudio()});
      assert.equal(await ev(()=>mix.loops.size),0);
      await ev(()=>{go(backTo);syncAudio()});
      await played(key,bed,key)
    }
    for(const [mode,theme] of [['boss','sentinel'],['boss2','hive']]){
      await ev(mode=>{sim=new ThornSim({...profile,mode});go('fight');syncAudio()},mode);
      await played(theme,'pit')
    }
    const wanted=await ev(()=>Object.keys(recordings).filter(id=>/^(music|amb|rage)_/.test(id)).sort());
    assert.deepEqual([...heard].sort(),wanted);
    assert.deepEqual(await ev(()=>[...mix.failed]),[]);
    assert.deepEqual(errors,[]);
    console.log('PASS '+heard.size+' music, ambience and rage loops with native playback, no stale layers, synchronized after draft and pause');
    await ev(async()=>{home();syncAudio();await warmEffect('crown')});
    await played('title');
    await ev(()=>{go('end');cue('crown',0,1,.48);syncAudio()});
    assert.equal(await ev(()=>mix.gain),.105);
    await ev(()=>{home();syncAudio()});
    assert.equal(await ev(()=>mix.gain),.31,'Returning home should unduck title music');
    console.log('PASS returning home cancels queued result and restores the regular title volume')
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
