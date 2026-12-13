// Use extracted 0.4.0 and 0.5.0 game pages. All storage belongs to this test.
const {chromium}=require('playwright'),os=require('os'),fs=require('fs'),path=require('path');
const {pathToFileURL}=require('url'),assert=require('node:assert/strict');
const [old,next=path.resolve(__dirname,'..','Bramble-Ball.html')]=process.argv.slice(2);
if(!old)throw Error('Supply the prior 0.4.0 HTML page');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'bb-profile-')),file=path.join(temp,'index.html');
 try{
  const tab=await browser.newPage({offline:true,viewport:{width:1040,height:720}});
  const errors=[];tab.on('pageerror',e=>errors.push(e.message));
  await tab.addInitScript(()=>window.requestAnimationFrame=()=>1);
  const ev=c=>tab.evaluate(c);
  fs.copyFileSync(old,file);await tab.goto(pathToFileURL(file).href);
  const cp=await ev(()=>{
    beginRun([3,6,1]);launch();
    for(let i=0;i<17000&&page!=='pit';i++){
      if(page==='draft')selectCard(0);
      keyHeld=true;update(1/30)
    }
    if(page!=='pit')throw Error('Original replay did not clear');
    pitPick=2;saveRun();
    const pit=JSON.parse(localStorage.getItem(key));
    takePerk();return [pit,JSON.parse(localStorage.getItem(key)),sim.crewState()]
  });
  assert.equal(cp[0].gauntlet.version,1);assert.equal(cp[0].gauntlet.stage,2);
  fs.copyFileSync(next,file);
  for(let i=0;i<2;i++){
    await tab.evaluate(data=>localStorage.setItem(key,JSON.stringify(data)),cp[i]);await tab.reload();
    const restored=await ev(async()=>{
      await document.fonts.ready;openRun();draw();
      const state=[page,pitPick,run.bolts,run.sprint,profile.games,profile.points,profile.xp];
      if(page==='pit')takePerk();else beginRun();
      return [state,sim.crewState(),sim.seed,run.stage,profile.rigs]
    });
    assert.deepEqual(restored,[[i?'gauntlet':'pit',2,40,true,1,cp[i].points,cp[i].xp],cp[2],6,2,cp[i].rigs]);
    console.log('PASS original 0.4.0',i?'round start':'Pit Stop','restores the same Sprint crew, Mill, rig, seed, profile balances and 40 bolts')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
