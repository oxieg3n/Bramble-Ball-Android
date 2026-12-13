// Offline browser integration test. Optional args: new HTML, previous 0.6.0 HTML.
// All equipment changes live in this one disposable Playwright context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=f=>pathToFileURL(path.resolve(f)).href;
const [file=path.join(__dirname,'..','Bramble-Ball.html'),old]=process.argv.slice(2);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1280,height:720}});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>window.requestAnimationFrame=()=>0);
    const ev=code=>tab.evaluate(code);
    await tab.goto(url(old||file));
    // Use a prior active checkpoint with no new free items in the stored inventory.
    const legacy=await ev(()=>{
      profile.owned=profile.owned.filter(n=>!['venom','drum','hauler'].includes(n));
      profile.helped=true;profile.sound=false;
      beginRun([314,441,127],true);
      return JSON.parse(localStorage.getItem(key))
    });
    await tab.goto(url(file));
    await tab.evaluate(data=>localStorage.setItem(key,JSON.stringify(data)),legacy);
    await tab.reload();
    assert.deepEqual(await ev('JSON.parse(localStorage.getItem(key))'),legacy);
    async function center(label){
      return tab.evaluate(label=>{
        draw();
        const b=buttons.find(q=>q.label===label);
        if(!b)throw Error('No '+label+' on '+page+' with '+buttons.map(q=>q.label).join(', '));
        const r=cv.getBoundingClientRect();
        return [r.x+r.width*(b.x+b.w/2)/W,r.y+r.height*(b.y+b.h/2)/H]
      },label)
    }
    async function tap(...labels){
      for(const label of labels)await tab.touchscreen.tap(...await center(label))
    }
    async function drag(id,slot){
      const from=await center('part '+id),to=await center('slot '+slot);
      await tab.mouse.move(...from);await tab.mouse.down();
      await tab.mouse.move(...to,{steps:4});await tab.mouse.up()
    }
    await tap('WORKSHOP','ARSENAL');
    await drag('venom',1);
    await tap('AMMO','AMMO UPGRADES   /   SUPPLY');
    await drag('hauler',12);
    await tap('part drum','slot 5','FIT PART');
    assert.deepEqual(await ev('[profile.grid[1],profile.grid[12],profile.grid[5],profile.points]'),['venom','hauler','drum',0]);
    await tap('part reserve','RANK 3','ACTIVE','Quick Reload');
    assert.deepEqual(await ev('[profile.active,profile.grid[5],profile.points]'),['burst','drum',0]);
    await tab.reload();
    assert.deepEqual(await ev('[profile.grid[1],profile.grid[12],profile.grid[5],checkpoint()]'),['venom','hauler','drum',legacy.gauntlet]);
    console.log('PASS existing saves keep the checkpoint and can fit free starting gear at rank 1');
    await ev('profile.xp=500;profile.points=1000;save()');
    await tap('WORKSHOP','ARSENAL','part frost','slot 3','BUY & FIT   35');
    await tap('part tesla','slot 2','BUY & FIT   80','part flame','slot 0','BUY & FIT   55');
    await tap('SUPPLY','part reserve','slot 7','BUY & FIT   65');
    await drag('loader',6);
    assert.deepEqual(await ev('[profile.grid[6],profile.points]'),['',765]);
    await tap('part loader','slot 6','BUY & FIT   45');
    await drag('loader',10);
    await tap('ACTIVE','Quick Reload','Quick Reload','PARTS','VIEW RIG');
    const changed=await ev(()=>{
      draw();
      const s=new ThornSim(profile),u=s.byId[0];
      return [profile.points,profile.grid,profile.active,u.capacity,u.reloadTime,u.reserve,u.maxCd]
    });
    const layout=['flame','venom','tesla','frost','','drum','loader','reserve','','','loader','','hauler','',''];
    assert.deepEqual(changed,[690,layout,'quick',27,1,11,13]);
    await tap('EDIT GRID','RIG 2','ACTIVE','Quick Reload','RIG 1');
    await tab.reload();
    assert.deepEqual(await ev('[profile.grid,profile.rigs[1].active,profile.rigs[2],profile.points,checkpoint()]'),
      [layout,'quick',legacy.rigs[2],690,legacy.gauntlet]);
    assert.ok(await ev('profile.rigs.every(r=>validRig(r,profile))'));
    assert.ok(await ev("validateGrid(['flame','tesla',...Array(13).fill('')],500).includes('launcher')"));
    assert.ok(await ev("validateGrid(['venom','reserve','reserve',...Array(12).fill('')],500).includes('Limit')"));
    console.log('PASS eight modules, one-time purchases, Quick Reload, live stats and three saved layouts');
    for(const [width,height] of [[1040,720],[1680,720],[390,844]]){
      await tab.setViewportSize({width,height});
      const bad=await ev(()=>{
        resize();garage('home');const issues=[];
        function check(){
          draw();
          for(const b of buttons){
            if(!Number.isFinite(b.x+b.y+b.w+b.h)||b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>H)
              issues.push(b.label);
          }
        }
        for(const id of partLists[0]){partPick=id;check()}
        for(tab=1;tab<=3;tab++)check();
        tab=0;preview=true;check();home();return issues
      });
      assert.deepEqual(bad,[])
    }
    assert.deepEqual(errors,[]);
    console.log('PASS Workshop browser controls, all racks and narrow, wide and portrait bounds')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
