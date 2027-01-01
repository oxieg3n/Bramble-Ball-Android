const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=['menus','controller','transfer'].map(n=>fs.readFileSync('game/'+n+'.js','utf8')).join('\n');
const local='https://appassets.androidplatform.net', noop=()=>{};
let n=0;
for (const origin of [local,'file://','https://appassets.androidplatform.net.example.com','null']) for (const W of [960,1024,1136,1280,1440,1600,1750,1920]) for(const fullscreenEnabled of [false,true]) {
  const listeners={}, addEventListener=(name,fn)=>listeners[name]=fn;
  const calls=[], profile={rig:0,branch:0,xp:2,games:0,wins:0,points:7,owned:[],done:[],rigs:[{},{},{}],sound:true}, key='thornshift.profile.1', store=new Map([[key,JSON.stringify(profile)]]);
  const ctx={W,mid:W/2,location:{origin},profile,document:{getElementById:noop,fullscreenEnabled,addEventListener},window:{addEventListener},cv:{addEventListener},alert:s=>calls.push(s),page:'home',saved:true,clock:1,abs:Math.abs,min:Math.min,max:Math.max,hypot:Math.hypot,
    unitArt:noop,checkpoint:noop,toggleSound:noop,fullScreen:noop,slab:noop,poly:noop,line:noop,txt:noop,panel:noop,bossArt:noop,openRun:noop,enableAudio:noop,c:new Proxy({},{get:()=>noop}),menuAction:b=>b.act(),ThornSim:{branches:[{name:'Crew'}]},helpFrom:'home',slot:0,jobs:[],selected:0,branchPick:0,bookPage:0,run:null,volumeDrag:null,ink:'',mint:'',gold:'',ivory:'',paper:'',key,validRig:()=>true,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
  const {buttons,poll,exportSave,importSave}=vm.runInNewContext(src+'\ncover=statsBar=icon=()=>{};homeView();({buttons,poll:padPoll,exportSave,importSave})',ctx);
  const controls=buttons.filter(b=>/^(PRIVACY|SAVES)$/.test(b.label));
  n++;
  assert.equal(controls.length,origin===local?2:0);
  if(origin!==local) continue;
  const raw=exportSave();
  for(const b of controls) {
    assert.ok(b.x>0 && b.x+b.w<W && b.y>90 && b.y+b.h<720);
    assert.ok(buttons.every(o=>o===b || b.x+b.w<=o.x || o.x+o.w<=b.x || b.y+b.h<=o.y || o.y+o.h<=b.y));
    b.act()
  }
  assert.deepEqual(calls,['bramble-privacy','bramble-saves']);
  function keyTap(bit){for(let value of [bit,0]){listeners.bramblepad({detail:[value,0,0,0,0]});poll()}}
  // Battle → Gauntlet → Saves → Privacy, then select Privacy and move right to Saves.
  [16,16,16,1,32768,1].forEach(keyTap);
  assert.deepEqual(calls.slice(2),['bramble-privacy','bramble-saves']);
  assert.equal(store.size,1);assert.equal(raw,exportSave());assert.equal(importSave(raw),true);assert.equal(store.get(key+'.beforeImport'),store.get(key));
}
console.log('PASS',n,'menu configurations including Android touch, simulated controller, save transfer, and untrusted origin isolation')
