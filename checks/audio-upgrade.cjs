// Use 0.5.0 and 0.6.0 extracted game pages. Keep real browser data disposable.
const {chromium}=require('playwright');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const [old,next=path.resolve(__dirname,'..','Bramble-Ball.html')]=process.argv.slice(2);
if(!old)throw Error('Supply the original 0.5.0 game page');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bramble-p1-')),file=path.join(dir,'index.html');
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  const tab=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
  const errors=[];
  tab.on('pageerror',e=>errors.push(e.message));
  await tab.addInitScript(()=>window.requestAnimationFrame=()=>1);
  fs.copyFileSync(old,file);
  await tab.goto(pathToFileURL(file).href);
  const fixtures=await tab.evaluate(()=>{
    toggleSound();
    const play=()=>{
      for(let i=0;i<22000;i++){
        if(page==='draft'){
          const j=sim.cards.findIndex(c=>c.tag==='LEGEND'||c.fusion?.startsWith('Recipe for'));
          selectCard(Math.max(0,j))
        }
        if(!['countdown','fight'].includes(page))break;
        keyHeld=true;update(1/30)
      }
    };
    const readSave=()=>JSON.parse(localStorage.getItem(key));
    beginRun([3,6,1,4,5,6,7,8,10]);launch();play();
    if(page!=='pit')throw Error('Previous build failed to reach pit');
    go('shop');marketPick=1;shopBuy();go('pit');
    const pit=readSave();takePerk();const ready=readSave();
    play();takePerk();play();
    if(page!=='relic')throw Error('Previous build failed to reach relic selection');
    return [pit,ready,readSave()]
  });
  assert.deepEqual(fixtures.map(p=>p.gauntlet.phase),['pit','ready','relic']);
  assert.ok(fixtures[0].gauntlet.sold.includes('core'));
  fs.copyFileSync(next,file);
  for(const fixture of fixtures){
    await tab.evaluate(p=>localStorage.setItem(key,JSON.stringify(p)),fixture);
    await tab.reload();
    const [saved,phase,mag,cap,hasAudio]=await tab.evaluate(()=>{
      openRun();const phase=page;
      const saved=JSON.parse(localStorage.getItem(key));
      if(page==='gauntlet')beginRun();
      if(page==='pit')takePerk();
      return [saved,phase,sim.byId[0].magazine,sim.byId[0].capacity,!!mix.context]
    });
    assert.deepEqual(saved,fixture);
    assert.equal(phase,fixture.gauntlet.phase==='ready'?'gauntlet':fixture.gauntlet.phase);
    assert.equal(mag,cap);assert.ok(mag>0);assert.equal(hasAudio,false);
    console.log('PASS 0.5.0',fixture.gauntlet.phase,'profile, rigs, mute, run, crew and balances preserved')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
