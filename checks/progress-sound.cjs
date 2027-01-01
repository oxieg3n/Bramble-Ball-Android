// Check cue dispatch separately from decoding. The simulation, draft, save,
// transaction and result functions run with a disposable in-memory profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path'),noop=()=>{},all=new Set(),mix={serial:0};
let calls=[];
const sandbox={
  mix,clock:0,localStorage:{getItem:()=>null,setItem:noop},resetInput:noop,
  document:{getElementById:noop},mint:'',gold:'',violet:'',W:1280,mid:640,
  paper:'',ivory:'',ink:'',muted:'',soot:'',
  cue(name){mix.serial++;calls.push(name);all.add(name)},
  c:{save:noop,restore:noop,drawImage:noop,translate:noop,rotate:noop,scale:noop}
};
for(const name of ['inkFrame','roar','slab','txt','wrap','panel','cropPoly','rect','rays',
  'tone','poly','star','line','unitArt','legendArt','disc'])sandbox[name]=noop;
const env=vm.createContext(sandbox),ev=src=>vm.runInContext(src,env);
ev('const {floor,min,max}=Math;Math.random=()=>359/4294967296');
for(const name of ['sim','arsenal','forge','career','run','posters','market','menus']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',name+'.js'),'utf8'),env,{filename:name+'.js'})
}
function expect(action,...wanted){
  calls=[];ev(action);
  assert.deepEqual(calls.sort(),wanted.sort(),action+' produced '+calls)
}
ev('profile.helped=true;garage("home")');
expect('menuAction({act:()=>{tab=0}})','ui_tap');
expect('menuAction({act:()=>equip("heavy",1)})','ui_denied');
expect('profile.xp=100;profile.points=45;menuAction({act:()=>equip("heavy",1)})',
  'mount_fit','scrap_spend','unlock');
expect('removePart()','mount_remove');
expect('undoEdit()','mount_remove');
expect('selectRig(1)','ui_confirm');
expect('army("garage");branchPick="Rider";menuAction({act:assignBranch})','army_assign');
expect('home()','ui_back');
expect('start();pause(true)');
expect('go(backTo)','resume');
expect('menuAction({act:()=>{}})');
expect('menuAction({act:pause})','pause');
expect('openBook("pause");bookView();menuAction(buttons.find(b=>b.label.startsWith("NEXT")))','page_turn');
expect('go(bookFrom)','ui_back');
console.log('PASS specific UI feedback replaces taps, silent background, pause and book');

for(const branch of ev('branchIds'))for(const outcome of ['win','loss']){
  ev('profile=fresh();profile.helped=true;profile.branch="'+branch+'";start()');
  expect('sim.state="'+outcome+'";resolveMatch()',outcome,'vo_'+branch.toLowerCase()+'_'+outcome,'scrap_earn');
  expect('resolveMatch()')
}
expect('profile=fresh();profile.helped=true;start(1);sim.state="win";resolveMatch()',
  'win','vo_brute_win','mission_missed','scrap_earn');
expect('start(1);sim.stats.crystals=12;sim.state="loss";resolveMatch()',
  'loss','vo_brute_loss','mission_clear','scrap_earn','rank_up','unlock');
console.log('PASS twelve crew quips, independent mission and match outcomes, one payout');

ev('home();beginRun([0,0,0,0,0,0,0,0,0]);profile.xp=0');
expect('sim.state="win";resolveMatch()','round_clear','bolts_earn','scrap_earn');
expect('saveExit()','save_exit');
expect('openRun()');
expect('go("shop")','vo_sprocket_in');
ev('run.bolts=150;marketPick=6');
expect('shopBuy()','shop_buy','vo_sprocket_buy','crate_open','core_gain');
expect('shopBuy()','ui_denied');
expect('marketPick=3;shopBuy()','shop_buy','vo_sprocket_buy','recruit');
expect('go("pit")','ui_back');
expect('takePerk()','perk_take');
ev('run.stage=9;beginRun();sim.state="win"');
expect('resolveMatch()','core_gain','bolts_earn','scrap_earn','rank_up','unlock');
expect('takeRelic()','relic_take','crown','vo_crown','unlock');
expect('startEndless()','endless_start');
expect('run.perks.plates=3;takePerk()','bolts_earn');
expect('profile.xp=0;sim.state="win";resolveMatch()','round_clear','bolts_earn','scrap_earn','endless_record');
ev('home();beginRun([0,0,0],true);run.stage=3;beginRun();sim.state="win";profile.xp=0');
expect('resolveMatch()','sprint_clear','vo_brute_win','scrap_earn','rank_up','unlock');
console.log('PASS shop, refunds, saved pit, Sprint, crown and Endless record');

ev(`function deal(){
    const p=sim.byId[0];p.xp=p.need;sim.levels();go("draft")
  }
  sim=new PitSim({stage:4,branch:"Brute",seed:0,cores:2,rolls:1})`);
for(const id of ['Brute-0','Brute-gear','Hull']){
  expect('deal()');
  expect('selectCard(sim.cards.findIndex(c=>c.id==="'+id+'"))',id==='Brute-gear'?'evolve':'card_take')
}
expect('deal()','legend_offer');
expect('selectCard(-1)');
expect('selectCard(0)','forge_legend','vo_legend','unlock');
assert.equal(ev('sim.cores'),1);
ev('deal();draft()');
expect('menuAction(buttons.find(b=>b.label.startsWith("REROLL")))','reroll');
console.log('PASS card, evolution, Legend offer, forged discovery and reroll');
const groups=require('../game/sounds/index.json');
const expected=[
  ...groups['08_ui'].filter(id=>!['count_tick','fight_start'].includes(id)),
  ...groups['02_stingers'].filter(id=>!['boss_intro','boss_fall','rival_return'].includes(id)),
  ...groups['11_crew_lines'],
  'vo_legend','vo_crown','vo_sprocket_in','vo_sprocket_buy',
  'card_take','reroll','recruit','evolve','forge_legend','legend_offer'
];
assert.deepEqual([...all].sort(),expected.sort());
console.log('Verified',all.size,'distinct progression cues');
