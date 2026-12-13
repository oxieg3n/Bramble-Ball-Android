// Offline audio startup. The separate audio.cjs suite tests live Web Audio.
// Here we examine the exact bytes and task boundaries before native decoding.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>window.requestAnimationFrame=()=>0);
    await tab.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../Bramble-Ball.html'))).href);
    const result=await tab.evaluate(async()=>{
      let calls=0;
      mix.context={decodeAudioData(data){calls++;return new Uint8Array(data)}};
      const name='music_scrapjaw';
      playTrack(name);
      if(calls||mix.loading!==name)throw Error('Track preparation blocked the frame');
      stopMusic();
      while(mix.loading)await new Promise(resolve=>setTimeout(resolve,1));
      if(calls||mix.cached||mix.failed.size)throw Error('Started an obsolete track');

      const native=typeof Uint8Array.prototype.setFromBase64==='function';
      let verified=0;
      const decode=window.atob.bind(window);
      for(const fallback of [false,true]){
        if(fallback){
          Object.defineProperty(Uint8Array.prototype,'setFromBase64',{value:undefined});
          Object.defineProperty(window,'scheduler',{value:undefined});
        }
        let longest=0;
        window.atob=input=>{longest=Math.max(longest,input.length);return decode(input)};
        for(const key of Object.keys(recordings)){
          const expected=decode(recordings[key]),actual=await decodeRecording(key);
          if(expected.length!==actual.length)throw Error('Truncated '+key);
          for(let i=0;i<expected.length;i++){
            if(actual[i]!==expected.charCodeAt(i))throw Error('Corrupt '+key+' at '+i)
          }
          verified++
        }
        if(native&&!fallback&&longest)throw Error('Used atob on the native path');
        if(fallback&&(!longest||longest>128*1024))throw Error('Unbounded atob block');
      }
      let batches=0;
      const original=audioYield;
      audioYield=()=>{if(++batches===3)mix.target='music_title';return original()};
      mix.target=name;
      const before=calls;
      if(await decodeRecording(name,true)!==null||calls!==before)
        throw Error('Replaced track decoded after cancellation');
      return {verified,native}
    });
    assert.equal(result.verified,44);
    assert.deepEqual(errors,[]);
    console.log('PASS stale tracks cancelled before and during unpack, bounded fallback, 22 intact cues on both runs. Native conversion supported:',result.native)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
