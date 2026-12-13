// Optional. Extract both APK assets as HTML files first. The test uses a disposable browser context.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const [previous,next=path.resolve(__dirname,'..','Bramble-Ball.html')]=process.argv.slice(2);
if(!previous)throw Error('Use node checks/upgrade.cjs old.html new.html');
(async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'thornshift-upgrade-'));
 const dest=path.join(tmp,'index.html');
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
 try{
  const ctx=await browser.newContext({offline:true,viewport:{width:850,height:393}});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // The stationary and moving rival versions need different winning duels
  // to earn the Hammer before the save comparison. Keep the same input.
  await page.addInitScript(()=>{Math.random=()=>(typeof window.railInput==='function'?359:100)/4294967296});
  await fs.copyFile(previous,dest);
  await page.goto(pathToFileURL(dest).href);
  const priorTitle=await page.title();
  const before=await page.evaluate(()=>{
    start(0);launch();go('fight');
    for(let step=0;step<12000&&page!=='end';step++){
      if(page==='draft')selectCard(0);
      if(!sim.players[0].alive){finishBots();break}
      keyHeld=true;update(1/30)
    }
    if(!result?.success)throw Error('The old duel did not clear');
    home();garage('home');slot=1;tab=0;equip('heavy');
    if(profile.rigs){
      swapCells(0,14);branchPick='Rider';assignBranch();
      selectRig(1);swapCells(11,12);branchPick='Mech';assignBranch();
      selectRig(2);swapCells(7,13);branchPick='Captain';assignBranch();
    }
    return JSON.parse(localStorage.getItem(key))
  });
  assert.ok((before.slots||before.rigs[0].grid)[1]==='heavy' && before.owned.includes('heavy'));
  await fs.copyFile(next,dest);
  await page.reload();
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem(key)));
  for(const prop of Object.keys(before).filter(k=>!['owned','slots'].includes(k)))assert.deepEqual(after[prop],before[prop],prop);
  assert.ok(before.owned.every(k=>after.owned.includes(k)));
  if(before.slots){
  assert.deepEqual(after.grid.slice(0,5),['shield','','heavy','','dartgun']);
  assert.deepEqual(after.grid,after.rigs[0].grid);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem(key+'.preGrid'))),before);
  }else{
    assert.deepEqual(after,before);
    assert.deepEqual(after.rigs.map(r=>r.branch),['Rider','Mech','Captain'])
  }
  assert.ok((await page.title()).includes('Bramble Ball'));
  assert.ok(await page.evaluate(()=>document.getElementById('jacket').naturalWidth>0));
  await page.evaluate(()=>{const i=profile.rig; selectRig(1);selectRig(0);selectRig(i)});
  await page.reload();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem(key))),after);
  assert.deepEqual(errors,[]);
  console.log('PASS',path.basename(previous),priorTitle,'duel, Hammer purchase, Bramble Ball migration and rig switches with reload');
  console.log('Preserved',before.xp,'XP,',before.points,'scrap,',before.wins,'win, mission',before.done.join(', '),'and',before.owned.length,'original unlocks');
 }finally{await browser.close();await fs.rm(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
