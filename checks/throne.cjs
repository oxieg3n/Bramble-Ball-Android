// Real offline campaign replay in a disposable browser profile. Uses the live
// menu and update loop. No direct score, health, roster or inventory grants.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.argv[2]||path.resolve(__dirname,'..','Bramble-Ball.html'))).href;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
 try{
  const errors=[];
  const tab=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,offline:true});
  tab.on('pageerror',e=>errors.push(e.message));
  tab.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  const ev=code=>tab.evaluate(code);
  await tab.addInitScript(()=>window.requestAnimationFrame=()=>1);
  await tab.goto(url);
  async function reload(){
    await tab.reload();await ev(async()=>{await document.fonts.ready;draw()})
  }
  async function shot(name){
    const invalid=await ev(()=>{draw();return buttons.filter(b=>b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>720||buttons.some(o=>o!==b&&inside({x:b.x+b.w/2,y:b.y+b.h/2},o))).map(b=>[page,b.label])});
    assert.deepEqual(invalid,[]);
    if(process.env.STILLS)await tab.screenshot({path:path.join(process.env.STILLS,name+'.png')})
  }
  async function tap(name,want){
    const xy=await tab.evaluate(label=>{
      draw();const b=buttons.find(q=>q.label===label);
      if(!b)throw Error('Missing '+label+' on '+page+'  '+buttons.map(q=>q.label));
      const r=cv.getBoundingClientRect(),u=(b.x+b.w/2)/W,v=(b.y+b.h/2)/H;
      return [r.x+r.width*u,r.y+r.height*v]
    },name);
    await tab.touchscreen.tap(...xy);
    if(want)assert.equal(await ev('page'),want,name)
  }
  async function next(t=900,stop=''){
    return tab.evaluate(([t,stop])=>{
      const audio=ac;ac=null;
      for(let i=0;i<120*901;i++){
        if(page==='draft'){
          const j=sim.cards.findIndex(c=>c.tag==='LEGEND'||c.fusion?.startsWith('Recipe for'));
          if(stop==='legend'&&sim.cards.some(c=>c.tag==='LEGEND'))break;
          selectCard(Math.max(j,0))
        }
        if(!['countdown','fight'].includes(page)||sim.time>=t)break;
        if(stop==='rage'&&sim.byId[2].enraged)break;
        if(!sim.byId[0].alive){finishBots();break}
        // Keep the opening FIRE-only replay, then add a defensive Burst
        // from Grindmaw onward. Tracking is automatic, without manual aim.
        const p=sim.byId[0],b=sim.ball,sx=Math.sin(p.a),sz=Math.cos(p.a);
        const approach=b.vx*sx+b.vz*sz;
        const eta=(sim.R-b.x*sx-b.z*sz)/Math.max(.01,approach);
        const cross=b.x*sz-b.z*sx+eta*(b.vx*sz-b.vz*sx);
        pending=sim.stage>=3&&b.owner!==0&&approach>3&&eta>0&&eta<.8&&Math.abs(cross)<3.8&&!p.cd;
        keyHeld=true;update(1/120)
      }
      ac=audio;draw();
      return page
    },[t,stop])
  }
  await reload();await shot('cover');
  await tap('Gauntlet','gauntlet');await shot('act1');
  await tap('ACT 2    /    BADLANDS');await shot('act2');
  await tap('ACT 3    /    THE THRONE');await shot('act3');
  await tap('LEGENDS','book');await shot('book1');await tap('NEXT   1 / 2');await shot('book2');await tap('back','gauntlet');
  // Re-record Grindmaw with mandatory ball tracking and the earned crew.
  const seeds=[3,6,2,2,5,6,7,8,4];
  await tab.evaluate(seq=>{
    window.origRand=Math.random;
    Math.random=()=>seq.length?seq.shift()/4294967296:origRand()
  },seeds);
  await tap('START GAUNTLET','guide');await ev('Math.random=origRand');await tap('START MATCH','countdown');
  assert.deepEqual(await ev('run.seeds'),seeds);
  let total=0,legendCount=0,firstRival=null;
  for(let i=1;i<=9;i++){
    if(i>1){
      await shot('pit'+i);
      if(i===2){
        const bolts=await ev('run.bolts');
        await tap('SHOP   /   '+bolts,'shop');await tap('Legend Core','shop');await shot('shop');
        await tap('BUY   /   40','shop');assert.equal(await ev('run.cores'),1);
        assert.equal(await ev('run.bolts'),bolts-40);
        await tap('SOLD');assert.equal(await ev('run.cores'),1);
        await reload();await tap('Gauntlet','pit');
        assert.deepEqual(await ev('[run.cores,run.bolts,run.sold]'),[1,bolts-40,['core']]);
        console.log('PASS one-time shop purchase, checkpoint reload, saved core and run currency');
        firstRival=await ev('run.rival.name');
      }
      if(i===5){
        // A separate disposable save tests each item twice without changing
        // any of the stock or balances in the nine-match replay.
        const stored=await ev('JSON.stringify(profile)');
        const fixture=await browser.newPage({viewport:{width:1040,height:720},offline:true});
        await fixture.addInitScript(()=>window.requestAnimationFrame=()=>1);
        await fixture.goto(url);await fixture.evaluate(data=>localStorage.setItem(key,data),stored);await fixture.reload();
        const report=await fixture.evaluate(()=>{
          openRun();go('shop');draw();
          const cash=run.bolts,gear=JSON.stringify(profile.rigs);
          for(const i of [0,2,3,4,5,6]){
            marketPick=i;shopBuy();const one=JSON.stringify(run);shopBuy();
            if(one!==JSON.stringify(run))throw Error('duplicate buy '+i)
          }
          const state=snapshot(run);go('pit');takePerk();draw();
          return [cash-state.bolts,state.sold.length,state.carry.deck.Quick,sim.rolls,sim.players[0].grid.includes('heavy'),gear===JSON.stringify(profile.rigs)]
        });
        await fixture.close();assert.ok(report[0]===152&&report[1]===6&&report[2]>=1&&report[3]>=1&&report[4]&&report[5],report.join());
        console.log('PASS repairs, Quick Hands, extra Wisp, temporary Hammer, reroll token and crate on a separate copy of the earned checkpoint')
      }
      if(i>=5)await tap('CRYSTAL MILL','pit');
      const action=await ev("draw();buttons.find(b=>/^(FIGHT ROUND|FACE )/.test(b.label)).label");
      await tap(action,'countdown')
    }
    assert.equal(await ev('sim.stage'),i);
    const spawn=await ev('sim.players.slice(1).map(p=>p.a)');
    await shot('intro'+i);
    await next(2.75);await shot('fight'+i);
    assert.notDeepEqual(await ev('sim.players.slice(1).map(p=>p.a)'),spawn,'Opposing collectors moved in round '+i);
    if(i===2){
      assert.ok(await ev('sim.players.some(p=>p.rival)'));
      assert.equal(await next(900,'legend'),'draft');await shot('forge');
      const leg=await ev("sim.cards.find(c=>c.tag==='LEGEND').title");
      assert.equal(leg,'Ironjaw Colossus');
      await ev('update(.32)');await tap(leg,'fight');
      assert.ok(await ev("profile.discovered.includes('Brute')&&sim.cores===0"));
      await next(53);await shot('legend')
    }
    if(i%3===0){
      const power=await ev('sim.byId[2].power');await next(6.12);await shot('special'+i);
      assert.notEqual(await ev('sim.byId[2].power'),power);
      await next(900,'rage');assert.ok(await ev('sim.byId[2].enraged'));await shot('rage'+i)
    }
    const page=await next();
    const info=await ev("[sim.stage,sim.state,Math.floor(sim.time),sim.players[0].hp,sim.players[0].level,run.legends,profile.points]");
    console.log('Round',i,'outcome, seconds, HP, level, legends, scrap',JSON.stringify(info.slice(1)));
    assert.equal(page,i%3?'pit':'relic');
    assert.ok(info[6]>total);total=info[6];legendCount=info[5];
    if(i%3===0){
      await shot('loot'+i);
      const before=await ev('snapshot(profile)');
      await tap('back','home');await reload();await tap('Gauntlet','relic');
      assert.deepEqual(await ev('profile'),before);
      await tap(i===9?'CLAIM THE CROWN':'TAKE RELIC',i===9?'end':'pit');
      assert.equal(await ev('profile.points'),total)
    }
  }
  await shot('crown');assert.ok(legendCount>1);
  assert.deepEqual(await ev('[profile.crowns,profile.campaignBest,profile.games,profile.wins,run.bonus,!!profile.gauntlet]'),[1,9,9,9,300,false]);
  assert.deepEqual(await ev('profile.throne.relics'),{jaw:1,hide:1,crown:1});
  console.log('PASS all nine rounds, rival '+firstRival+', legendary draft, six boss powers, rage, three saved relic screens, one crown and three payouts');
  await tap('PLAY ENDLESS','pit');await shot('endless');
  await tap('FIGHT ROUND 10','countdown');await next(3.1);await shot('fight10');
  assert.ok(await ev('sim.stage===10&&sim.zone===4&&sim.cycle===1&&sim.loot.crown===1&&sim.byId[0].level>15'));
  await tap('pause','pause');await tap('END RUN','leave');await tap('LEAVE','home');
  await reload();await tap('Gauntlet','gauntlet');await shot('unlock');
  assert.equal(await ev('profile.points'),total);
  await tap('ENDLESS   /   R10+','pit');await tap('FIGHT ROUND 10');await tap('pause');await tap('END RUN');await tap('LEAVE','home');
  await tap('Gauntlet');await tap('START GAUNTLET','countdown');
  assert.ok(await ev('run.grudge.name===profile.nemesis.name&&sim.stage===1&&sim.byId[0].level===1'));
  assert.deepEqual(errors,[]);
  console.log('PASS crowned roster, Endless launch and relaunch, permanent rival memory, blank new run and no network or script errors')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
