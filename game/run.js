// Save the opening of each fight and banking operation in one profile write.
// No projectiles, field units, loose crystals or live input cross a checkpoint.
let run=null,pitPick=0,actPage=0,bookPage=0,bookFrom='pit',relicPick=0,marketPick=0;
const pitPerks=[
 ['plates','PIT ARMOR','+1 HP now and +1 max HP.','plate',gold,3],
 ['escorts','DART ESCORT','One extra Dart joins your crew.','Dart',mint,4],
 ['mills','CRYSTAL MILL','+25% crew XP per delivery.','mill',violet,4]
];
const roundNames=['SCRAPJAW PIT','IRON LEAGUE','GRINDMAW','TOXIC WASTELAND','RUSTBONE FORTRESS','SCRAP BUTCHER','THUNDER DOME','BLACK FORGE','GORRUK'];
const locales=['SCRAPJAW PIT','IRON LEAGUE','THE FOUNDRY','TOXIC WASTELAND','RUSTBONE FORTRESS','THE MEAT GRINDER','THUNDER DOME','BLACK FORGE','WARBOSS THRONE'];
const chapters=['SCRAPJAW','BADLANDS','THE THRONE'];
const zoneOf=n=>n<=9?n:4+(n-4)%6;
const snapshot=r=>JSON.parse(JSON.stringify(r));
const rivals={
 shell:['HEAVY ARMOR','You smashed my crew. Try it through steel!','Extra HP for every orc.'],
 scout:['LOOT SQUAD','All those shiny rocks? Mine this time!','Faster carriers and a Wisp.'],
 shock:['RAPID FIRE','Hide behind that wall. I brought more guns!','Faster launcher fire.']
};
function checkpoint(){
  const r=profile.gauntlet;
  if(!r||![1,2].includes(r.version)||!Number.isSafeInteger(r.stage)||r.stage<1||!validRig(r.kit,profile)||
    !Array.isArray(r.seeds)||!r.seeds.every(Number.isSafeInteger)||r.seeds.length<Math.min(r.stage,9)||
    !r.stats||!r.perks||!['pit','ready','relic'].includes(r.phase))return null;
  if(r.stage===1)return r.phase==='ready'?r:null;
  const p=r.carry;
  if(!p||p.branch!==r.kit.branch||!p.branches||!p.deck||!Array.isArray(p.evolved)||
     !Array.isArray(p.roster)||!(p.hp>0&&p.hp<=p.maxHp)||p.level<1||!p.need)return null;
  return r
}
function saveRun(){
  run.pick=pitPick;run.relicPick=relicPick;
  profile.gauntlet=snapshot(run);save()
}
function campaignFields(sprint=false){
  return {version:2,sprint,bolts:0,cores:0,rolls:0,relics:{},sold:[],rival:null,grudge:null,
    mount:null,earned:0,shopNote:'',extra:0,bonus:0,seen:[],legends:0}
}
function openRun(){
  const cp=checkpoint();
  run=cp?snapshot(cp):null;
  if(run?.version===1)Object.assign(run,campaignFields(true),{bolts:40*run.clears});
  pitPick=run?.pick||0;relicPick=run?.relicPick||0;
  actPage=run?floor((zoneOf(run.stage)-1)/3):0;
  go(run?.phase==='pit'?'pit':run?.phase==='relic'?'relic':'gauntlet')
}
function beginRun(seeds=null,sprint=false){
  if(!run){
    const rolls=Array.from({length:sprint?3:9},(_,i)=>seeds?.[i]??floor(Math.random()*4294967296));
    run={...campaignFields(sprint),seeds:rolls,kit:copyRig(profile),rig:profile.rig,stage:1,phase:'ready',carry:null,
      perks:{plates:0,mills:0,escorts:0},stats:{},seconds:0,scrap:0,xp:0,clears:0};
    if(!sprint&&profile.nemesis)run.grudge=snapshot(profile.nemesis);
    saveRun()
  }
  if(run.phase!=='ready')return;
  mission=-2;result=null;
  const kitCopy=copyRig(run.kit);
  if(run.mount)kitCopy.grid[run.mount.slot]=run.mount.id;
  sim=new PitSim({...kitCopy,stage:run.stage,seed:stageSeed(run),rival:run.rival,relics:run.relics,
    cores:run.cores,rolls:run.rolls,carry:snapshot(run.carry),perks:{...run.perks}});
  sim.focus=1;
  effects=[];banner='';flash=0;aim=0;acc=0;countdown=run.rival?2.63:1.85;
  if(!profile.helped)guide('countdown');else go('countdown')
}
const stageSeed=r=>r.stage<=9?r.seeds[r.stage-1]:r.endSeed;
function takePerk(){
  if(page!=='pit'||!run||run.phase!=='pit')return;
  const [id,,,,,cap]=pitPerks[pitPick];
  if(run.perks[id]>=cap)run.bolts+=25;
  else{
    run.perks[id]++;
    if(id==='plates'){run.carry.hp++;run.carry.maxHp++}
  }
  run.carry.perks={...run.perks};run.phase='ready';saveRun();sound('fit');beginRun()
}
function rememberRival(){
  if(run.sprint||!sim.lastOut||sim.zone%3===0)return;
  const k=sim.lastOut,s=sim.stats,p=sim.players[0];
  const record=profile.grudges||={};
  const tier=min(3,1+(record[k.name]?.tier||0));
  const counter=p.deck.Ward||s.blocks>=5?'shock':s.crystals>s.kills*1.35?'scout':'shell';
  const enemy={name:k.name,counter,tier,id:k.id,losses:1+(record[k.name]?.losses||0)};
  record[k.name]=enemy;profile.nemesis=enemy;
  // A prior-run enemy challenges the second arena. Within a run, let the
  // last crew standing before each boss wait through the duel to rebuild.
  if(run.stage!==1||!run.grudge)run.grudge=enemy;
}
function nextPit(){
  run.stage++;
  if(run.stage>9)run.endSeed=floor(Math.random()*4294967296);
  run.phase='pit';run.sold=[];run.shopNote='';run.mount=null;
  run.rival=null;
  if(!run.sprint&&run.grudge&&[2,4,7].includes(zoneOf(run.stage))){
    run.rival=snapshot(run.grudge);
    // Do not seat two instances of the same rival at one table.
    const names={2:['Ironhide','Rivet','Blitz'],4:['Sludge','Vex','Grime'],7:['Volt','Tesla','Surge']};
    const i=names[zoneOf(run.stage)].indexOf(run.rival.name);
    if(i>=0)run.rival.id=i+1
  }
  pitPick=0;relicPick=0;marketPick=0;
  saveRun();go('pit')
}
function resolveMatch(){
  if(result||!['win','loss'].includes(sim.state))return;
  if(!run){complete();go('end');return}
  const won=sim.state==='win',boss=won&&run.stage%3===0;
  complete(boss);
  for(let [s,n] of Object.entries(sim.stats))run.stats[s]=(run.stats[s]||0)+n;
  run.seconds+=sim.time;run.scrap+=result.scrap;run.xp+=result.xp;
  if(won)run.clears++;
  if(boss)run.bonus+=100;
  run.legends+=sim.legendCount||0;
  if(run.sprint)profile.gauntletBest=max(profile.gauntletBest||0,run.clears);
  else if(run.stage<=9)profile.campaignBest=max(profile.campaignBest||0,run.clears);
  else profile.endlessBest=max(profile.endlessBest||0,run.stage-(won?0:1));
  if(!won||run.sprint&&run.stage===3){
    if(won)profile.gauntletWins=(profile.gauntletWins||0)+1;
    finishRun();return
  }
  rememberRival();
  run.carry=sim.crewState();run.cores=sim.cores;run.rolls=sim.rolls;
  run.heal=min(2,run.carry.maxHp-run.carry.hp);run.carry.hp+=run.heal;
  run.earned=30+min(45,floor(sim.stats.crystals/6))+min(25,floor(sim.stats.kills/8));
  run.bolts+=run.earned;
  if(boss){
    run.cores++;run.phase='relic';relicPick=0;
    run.receipt=snapshot(result);saveRun();go('relic');return
  }
  nextPit()
}
function finishRun(){
  run.phase='done';delete profile.gauntlet;
  result.scrap=run.scrap;result.xp=run.xp;
  save();go('end')
}
function offers(){return PitSim.relics.slice(zoneOf(run.stage)-3,zoneOf(run.stage))}
function takeRelic(){
  if(page!=='relic'||run.phase!=='relic')return;
  const [id]=offers()[relicPick];
  if((run.relics[id]||0)>=3)run.bolts+=60;
  else run.relics[id]=(run.relics[id]||0)+1;
  sound('fit');
  if(run.stage===9){
    profile.crowns=(profile.crowns||0)+1;
    profile.throne=snapshot(run);
    result=snapshot(run.receipt);
    finishRun()
  }else nextPit()
}
function startEndless(){
  if(!profile.throne||profile.gauntlet)return;
  run=snapshot(profile.throne);
  Object.assign(run,{seconds:0,scrap:0,xp:0,stats:{},clears:0,bonus:0,earned:0});
  nextPit()
}
function openBook(from){bookFrom=from;bookPage=0;go('book')}
function recordLegend(kind){
  const list=profile.discovered||=[];
  if(!list.includes(kind)){list.push(kind);save()}
}
