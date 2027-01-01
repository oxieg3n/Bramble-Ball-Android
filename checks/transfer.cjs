const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    async function install(){
      const tab=await browser.newPage({viewport:{width:1280,height:720}});
      const origin='https://appassets.androidplatform.net/';
      await tab.route('**/*',route=>route.request().url()===origin?
        route.fulfill({path:path.resolve(__dirname,'../Bramble-Ball.html'),contentType:'text/html'}):route.abort());
      await tab.goto(origin);
      return tab
    }
    const source=await install(), target=await install();
    const exported=await source.evaluate(()=>{
      profile.xp=375;profile.points=89;profile.wins=1;profile.games=2;
      profile.done=[0];profile.owned.push('heavy');profile.musicVolume=40;profile.effectsVolume=70;
      selectRig(1);beginRun();saveExit();
      return exportSave()
    });
    const raw=JSON.parse(exported).profile;
    assert.ok(JSON.parse(raw).gauntlet);
    const original=await target.evaluate(()=>localStorage.getItem(key));
    for(const bad of ['{','null',raw,JSON.stringify({format:'bad',profile:raw}),
      ...[{rig:3},{rigs:[]},{xp:-1},{gauntlet:{}},{owned:['bad']},{done:[null]}].map(p=>
        JSON.stringify({format:'bramble-ball/1',profile:JSON.stringify({...JSON.parse(raw),...p})}))]){
      assert.equal(await target.evaluate(x=>importSave(x),bad),false);
      assert.equal(await target.evaluate(()=>localStorage.getItem(key)),original)
    }
    assert.equal(await target.evaluate(x=>{
      const put=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('full');put.call(this,k,v)};
      try{return importSave(x)}finally{Storage.prototype.setItem=put}
    },exported),false);
    assert.equal(await target.evaluate(()=>localStorage.getItem(key)),original);
    assert.equal(await target.evaluate(x=>importSave(x),exported),true);
    await target.reload();
    assert.equal(await target.evaluate(()=>localStorage.getItem(key+'.beforeImport')),original);
    assert.deepEqual(await target.evaluate(()=>profile),JSON.parse(raw));
    assert.equal(await target.evaluate(()=>checkpoint().stage),1);
    assert.equal(await source.evaluate(()=>exportSave()),exported);
    console.log('PASS isolated profiles, rejected malformed saves, write failure, backup, active run and reload')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
