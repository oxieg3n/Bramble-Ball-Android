// Deterministic offline checks for the first frame and the idle countdown.
// No timing thresholds. Browser frame duration depends on the device.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({viewport:{width:850,height:393},deviceScaleFactor:2.75,isMobile:true,hasTouch:true,offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>{
      window.requestAnimationFrame=window.requestIdleCallback=()=>0;
      Math.random=()=>100/4294967296
    });
    await tab.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','Bramble-Ball.html'))).href);
    await tab.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(i=>i.decode()))
    });
    const result=await tab.evaluate(()=>{
      const words=[],painted=openingStrip,original=unitArt,skies=[];
      for(let j=1;j<=9;j++)skies.push(document.getElementById('p-sky'+j).naturalWidth);
      for(const [name,[id,x,y,w]] of Object.entries(crewIndex)){
        const img=crewSheets[id];
        if(!(w>0&&x>=0&&y>=0&&x+w<=img.naturalWidth&&y+w<=img.naturalHeight))throw Error(name)
      }
      let misses=0;
      window.openingStrip=text=>{words.push(text);painted(text)};
      window.unitArt=(...args)=>{misses++;return original(...args)};
      profile.helped=true;profile.sound=false;start(-1);
      for(let n=0;n<60;n++)frame(1000+n*1000/60);
      for(const code of ['KeyD','Space'])window.dispatchEvent(new KeyboardEvent('keydown',{code}));
      for(let n=60;n<=125;n++)frame(1000+n*1000/60);
      const p=sim.byId[0],motion=page==='fight'&&p.a>0&&p.magazine<p.capacity;
      park();
      const zones=[];
      for(const stage of [1,2,3,4,5,6,7,8,9,10,15]){
        sim=new PitSim({...profile,stage,seed:100});
        page='fight';draw();
        zones.push(sceneStage)
      }
      const old=ringTex;
      start(-1);resize();frame(3200);
      const rebuilt=ringTex!==old&&sceneStage===1&&ringTex.width===cv.width;
      return {words,motion,zones,misses,rebuilt,skies,count:Object.keys(crewIndex).length,pixels:cv.width*cv.height}
    });
    assert.deepEqual(result.words,['READY','SET','FIRE!','READY']);
    assert.equal(result.motion,true);
    assert.equal(result.rebuilt,true);
    assert.ok(result.pixels<1252000);
    assert.deepEqual(result.zones,[1,2,3,4,5,6,7,8,9,4,9]);
    assert.ok(result.skies.every(w=>w>0)&&result.count>=164);
    assert.equal(result.misses,0);
    assert.deepEqual(errors,[]);
    console.log('PASS three countdown frames, held move and fire, resize and dense screen budget');
    console.log('PASS all nine zones and Endless, '+result.count+' indexed portraits, zero opening sprite misses')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
