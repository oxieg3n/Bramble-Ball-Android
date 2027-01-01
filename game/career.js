// Between-match equipment and profile. No game server, telemetry, or account.
const kit={
  pulse:['Pulse',1,0,'Balanced speed and impact.'],
  dartgun:['Repeater',1,0,'Rapid shots for clearing orcs.'],
  shield:['Shield',1,0,'Blocks one spike in this column every 12s.'],
  heavy:['Hammer',2,45,'Slow shots with a powerful shove.'],
  nest:['Orc bay',3,80,'Columns 1–2 add a Dart. Others add a Wisp.'],
  plate:['Hull plate',1,0,'Add 1 HP to the collector.'],
  mill:['Mill',2,50,'Each delivery earns 25% more crew energy.'],
  relay:['Relay',1,0,'Guns directly above, below or beside this fire 20% faster.'],
  cooler:['Cooler',2,55,'Shorten the active power cooldown by 20%.'],
  beacon:['Beacon',3,95,'Recruit another orc from your starting branch.'],
  coil:['Coil',1,0,'Carriers within 6 units of home move 35% faster.'],
  prism:['Sentry',4,110,'Fires once per second at nearby enemy orcs.'],
  venom:['Venom Lobber',1,0,'A single grenade shoves the spike and poisons the ground.'],
  frost:['Frost Bolt',1,35,'Slows orcs on impact. Knocks the spike back.'],
  tesla:['Arc Coil',3,80,'Auto turret. Chains lightning through up to 3 enemy orcs.'],
  flame:['Flame Jet',2,55,'Auto turret. Burns nearby orcs in a sweeping cone.'],
  drum:['Drum Mag',1,0,'Adds 12 rounds to the shared magazine per drum.'],
  loader:['Speed Loader',2,45,'Cuts 0.25s from every reload. Fit two for a 1s reload.'],
  reserve:['Reserve',3,65,'First empty magazine each round gets 40% back instantly.'],
  hauler:['Ammo Orc',1,0,'Runs crates home for 25% ammo or 0.55s off a reload.'],
  standard:['Solid',1,0,'Full impact on a single target.'],
  split:['Scatter',2,60,'Fire three lighter shots in a fan.'],
  pierce:['Piercer',4,90,'Pass through the first enemy orc.'],
  burst:['Burst',1,0,'Push a nearby ball away from your collector.'],
  repair:['Repair',3,70,'Recover 1 HP and restore the crew.'],
  haste:['Haste',2,55,'Double your fire rate for 3 seconds.'],
  quick:['Quick Reload',1,30,'Fill the magazine instantly, even mid-reload. Base cooldown 13s.'],
  armor:['Plating',1,0,'Start with an extra collector HP.'],
  salvage:['Refinery',1,30,'Bank 25% more energy per crystal.'],
  charge:['Battery',4,85,'Reduce active cooldown by 30%.']
};
// Power cost, installation limit and panel accent. Duplicates share one purchase.
const modules={
  pulse:[3,4,mint],dartgun:[3,4,mint],heavy:[4,4,mint],prism:[3,2,mint],
  shield:[2,5,'#80bcff'],plate:[2,2,'#80bcff'],relay:[1,3,gold],cooler:[1,2,gold],
  nest:[2,3,'#b5ef63'],beacon:[3,2,'#b5ef63'],mill:[2,2,violet],coil:[1,2,violet],
  venom:[3,2,'#c4f12d'],frost:[3,2,'#82deff'],tesla:[4,2,'#c698ff'],flame:[3,2,'#ff7734'],
  drum:[2,2,'#ffce36'],loader:[2,2,'#63e0ff'],reserve:[2,1,'#ff8c5c'],hauler:[2,1,'#c1f560']
};
const racks=[
  ['STANDARD',['pulse','dartgun','heavy','prism','shield','plate','relay','cooler','nest','beacon','mill','coil']],
  ['ARSENAL',['venom','frost','tesla','flame']],
  ['SUPPLY',['drum','loader','reserve','hauler']]
];
const partLists=[Object.keys(modules),['standard','split','pierce'],['burst','repair','haste','quick'],['armor','salvage','charge']];
const categories=['Parts','Ammo','Active','Passive'],fields=['grid','ammo','active','passive'];
const jobs=[
  ['First strike','duel','Break Zoggin’s collector in a duel. Clear his guards, then hit the spike.','win',1,35,'Dart'],
  ['Crystal rush','arena','Bring 12 crystals home in one match. Protect returning orcs with a crystal overhead.','crystals',12,45,'Wisp'],
  ['Hold the line','arena','Take out 15 enemy lane orcs in one match. Aim at the marching wave.','laneKills',15,45,'Ward'],
  ['Full metal','arena','Evolve one orc. Follow your specialist path or pair a basic orc with its matching weapon.','fusions',1,55,'Dart'],
  ['Breakthrough','duel','Get an orc to Zoggin’s gate. Focus a side lane and clear the path for your wave.','pushes',1,65,'Wisp'],
  ['Last rig','arena','Outlast three rivals in a shrinking arena. The last collector standing wins.','win',1,75,'Ward'],
  ['Sentinel','boss','Defeat Sentinel. When the red line appears, brace for a surge. Use Burst after the strike.','win',1,90,'Ward'],
  ['The Hive','boss2','Defeat the Hive. Reinforcements arrive faster at half health. Stop their carriers.','win',1,110,'Wisp']
];
const targets={win:'VICTORY',crystals:'BANKED',laneKills:'LANE KILLS',fusions:'EVOLUTIONS',pushes:'BREACHES'};
const key='thornshift.profile.1';
let saved=true;
const branchIds=['Brute','Mech','Smith','Runner','Rider','Captain'];
function rig(branch,layout){
  return {branch,grid:Array.from({length:15},(_,i)=>layout[i]||''),ammo:'standard',active:'burst',passive:'armor'}
}
function starters(){
  return [
    rig('Brute',{0:'shield',1:'pulse',3:'dartgun',2:'relay',7:'plate',12:'coil'}),
    rig('Runner',{0:'dartgun',2:'shield',4:'dartgun',5:'relay',9:'relay',11:'coil',13:'coil',12:'plate'}),
    rig('Smith',{0:'shield',2:'pulse',4:'shield',6:'plate',7:'relay',8:'plate',12:'pulse'})
  ]
}
function fresh(){
  const rigs=starters();
  return {xp:0,points:0,wins:0,games:0,done:[],owned:Object.keys(kit).filter(k=>!kit[k][2]),
    rigs,rig:0,...rigs[0],sound:true,helped:false}
}
function copyRig(a){
  return {branch:a.branch,grid:[...a.grid],ammo:a.ammo,active:a.active,passive:a.passive}
}
function power(grid){return grid.reduce((n,id)=>n+(id?modules[id][0]:0),0)}
function budget(xp){return min(24,15+2*floor(xp/100))}
function gun(id){return id==='pulse'||id==='dartgun'||id==='heavy'||id==='venom'||id==='frost'}
// Free parts are always usable, including on old saves. Don't rewrite the
// inventory on upgrade just to stamp the new starter gear into each profile.
function availableGear(id,a=profile){return kit[id]?.[2]===0||a.owned.includes(id)}
function validateGrid(a,xp) {
  if(!Array.isArray(a)||a.length!==15||a.some(id=>id!==''&&!partLists[0].includes(id)))return 'Unknown grid part';
  const guns=a.filter(gun).length;
  if(guns<1)return 'Keep at least one launcher';
  if(guns>4)return 'Maximum of four launchers';
  for(let id of partLists[0])if(a.filter(k=>k===id).length>modules[id][1])return 'Limit of '+modules[id][1]+' for '+kit[id][0];
  if(power(a)>budget(xp))return 'Over budget by '+(power(a)-budget(xp))+' power';
  return ''
}
function validRig(r,a){
  return r&&branchIds.includes(r.branch)&&!validateGrid(r.grid,a.xp)&&
    r.grid.every(id=>!id||availableGear(id,a))&&
    fields.slice(1).every((field,i)=>partLists[i+1].includes(r[field])&&availableGear(r[field],a))
}
function save(){
  profile.rigs[profile.rig]=copyRig(profile);
  try{localStorage.setItem(key,JSON.stringify(profile));saved=true}catch(e){saved=false}
}
function read(){
  const initial=fresh();
  try{
    let raw=localStorage.getItem(key);
    if(!raw)return initial;
    const a=JSON.parse(raw);
    for(let f of ['xp','points','wins','games'])if(!Number.isSafeInteger(a[f])||a[f]<0)throw Error('invalid profile');
    if(!Array.isArray(a.owned)||!Array.isArray(a.done))throw Error('invalid inventory');
    a.owned=Array.from(new Set(a.owned.filter(x=>Object.prototype.hasOwnProperty.call(kit,x))));
    if(!Array.isArray(a.rigs)){
      // Version 1 had a single row of three mounts. Keep the original save
      // intact in a local backup before projecting that row onto columns 1,3,5.
      if(!Array.isArray(a.slots)||a.slots.length!==3)throw Error('invalid mounts');
      let first={...rig('Brute',{0:a.slots[0],2:a.slots[1],4:a.slots[2]}),ammo:a.ammo,active:a.active,passive:a.passive};
      if(!validRig(first,a))throw Error('invalid legacy rig');
      if(!localStorage.getItem(key+'.preGrid'))localStorage.setItem(key+'.preGrid',raw);
      a.rigs=starters();a.rigs[0]=first;a.rig=0;delete a.slots;
    }
    if(![0,1,2].includes(a.rig))a.rig=0;
    a.rigs=initial.rigs.map((fallback,i)=>validRig(a.rigs[i],a)?copyRig(a.rigs[i]):fallback);
    return {...a,...copyRig(a.rigs[a.rig])}
  }catch(e){
    saved=false;
    try{const raw=localStorage.getItem(key);if(raw)localStorage.setItem(key+'.recovery',raw)}catch(err){}
    return initial
  }
}
function rank(){return 1+floor(profile.xp/100)}
function item(){return tab?profile[fields[tab]]:profile.grid[slot]}
function selectRig(i){
  if(i===profile.rig)return;
  save();profile.rig=i;Object.assign(profile,copyRig(profile.rigs[i]));
  undoGrid=null;slot=2;partPick=profile.grid[slot]||'pulse';placingPart=false;save();cue('ui_confirm')
}
function changeGrid(newGrid,j,undo=true){
  const reason=validateGrid(newGrid,profile.xp);
  if(reason)return tip(reason);
  if(undo)undoGrid=[...profile.grid];
  profile.grid=newGrid;slot=j;placingPart=false;if(newGrid[j])partPick=newGrid[j];
  save();cue(undo&&newGrid[j]?'mount_fit':'mount_remove')
}
function swapCells(i,j){
  if(i===j)return;
  const a=[...profile.grid];[a[i],a[j]]=[a[j],a[i]];changeGrid(a,j)
}
function removePart(){
  if(!profile.grid[slot])return tip('Select a fitted part');
  const a=[...profile.grid];a[slot]='';changeGrid(a,slot)
}
function undoEdit(){
  if(!undoGrid)return tip('No change to undo');
  const prior=undoGrid;undoGrid=null;changeGrid(prior,slot,false)
}
function equip(id,j=slot,fromDrag=false) {
  if(!partLists[tab].includes(id))return;
  let [name,lv,cost]=kit[id],own=availableGear(id);
  if(lv>rank())return tip('Requires rank '+lv);
  let load=profile.grid.slice();
  if(!tab){
    load[j]=id;
    let reason=validateGrid(load,profile.xp);
    if(reason)return tip(reason)
  }
  if(!own){
    if(fromDrag)return tip('Tap Buy to unlock this part');
    if(profile.points<cost)return tip('Earn '+(cost-profile.points)+' more scrap');
    profile.points-=cost;profile.owned.push(id)
  }
  if(tab){profile[fields[tab]]=id;save();cue('ui_confirm')}
  else if(load[j]!==profile.grid[j])changeGrid(load,j);
  if(!own){
    tip(name+' unlocked and fitted',false);
    cue('scrap_spend',0,1,.2);cue('unlock',0,.8,.55)
  }
}
function complete(champion=false){
  if(result)return;
  const s=sim.stats, win=sim.state==='win';
  const m=jobs[mission];
  const success=!!m&&(m[3]==='win'?win:s[m[3]]>=m[4]);
  const first=success&&!profile.done.includes(mission);
  const award=first?m[5]:0;
  let scrap=s.kills+3*s.goals+(win?15:0)+award+(champion?100:0);
  let xp=35+min(45,s.kills)+min(25,s.crystals)+(win?40:0)+(first?20:0)+(champion?25:0);
  let old=rank();
  profile.points+=scrap;profile.xp+=xp;profile.games++;if(win)profile.wins++;
  if(first)profile.done.push(mission);
  result={win,success,first,scrap,xp,award,old,rank:rank()};
  if(!run)save()
}
let profile=read(),result=null,mission=-1,selected=0,slot=2,tab=0;
let partPick=profile.grid[slot]||'pulse',placingPart=false,undoGrid=null,preview=false,armyFrom='home',branchPick=profile.branch;
let page='home',sim=new ThornSim(profile),homeSim=sim,backTo='home',helpFrom='home';
let banner='',bannerEnd=0,menuNotice='',menuUntil=0;
// Use one shared fallback for touch and controller. An action with a
// specific response (including a rejection) already has its own feedback.
function menuAction(b){
  const serial=mix.serial,inBattle=page==='fight'||page==='countdown';
  b.act();
  if(!inBattle&&mix.serial===serial)cue('ui_tap')
}
function tip(text,denied=true){
  menuNotice=text;menuUntil=clock+1.5;
  if(denied)cue('ui_denied')
}
function go(name,quiet=false){
  const from=page;
  page=name;buttons.length=0;menuNotice='';resetInput();
  if(quiet)return;
  if(name==='draft'){
    if(sim.cards.some(card=>card.tag==='LEGEND'))cue('legend_offer',0,.85,.36)
  }else if(name==='shop')cue('vo_sprocket_in');
  else if((from==='pause'||from==='leave')&&(name==='fight'||name==='countdown'))cue('resume');
  else if(name==='home'||from==='book'||from==='shop'||from==='army'||(from==='guide'&&name!=='countdown')||
          (from==='garage'&&name==='jobs')||(from==='leave'&&name==='pause'))cue('ui_back')
}
function home(quiet=false){
  run=null;sim=homeSim=new ThornSim(profile);result=null;go('home',quiet)
}
function saveExit(){
  // A checkpoint was already written at the start of this round or pit stop.
  const ok=saved&&profile.gauntlet;
  home(true);cue(ok?'save_exit':'ui_back')
}
function garage(from){backTo=from;tab=0;preview=placingPart=false;partPick=profile.grid[slot]||'pulse';go('garage')}
function army(from){armyFrom=from;branchPick=from==='pause'?sim.players[0].branch:profile.branch;go('army')}
function exitArmy(quiet=false){if(armyFrom==='home')home(quiet);else go(armyFrom,quiet)}
function assignBranch(){profile.branch=branchPick;save();exitArmy(true);cue('army_assign')}
function guide(from){helpFrom=from;go('guide')}
function start(j=-1){
  run=null;mission=j;result=null;
  sim=new ThornSim({...profile,mode:jobs[j]?.[1]||'arena'});
  sim.focus=sim.players[0].routes.length===3?1:0;
  effects=[];banner='';acc=0;countdown=1.85;
  if(!profile.helped)guide('countdown');else go('countdown')
}
function launch(){profile.helped=true;save();go(helpFrom)}
function announce(msg,t=1.1){banner=msg;bannerEnd=clock+t}
function selectCard(i){
  const card=sim.cards[i],fusions=sim.stats.fusions,cores=sim.cores;
  if(sim.choose(i)){
    go('fight');
    if(card.tag==='LEGEND'){
      if(sim.cores>=cores)return;
      recordLegend(card.kind);
      cue('forge_legend');cue('vo_legend',0,1,.48)
    }else if(sim.stats.fusions>fusions)cue('evolve');
    else cue(card.tag==='RECRUIT'?'recruit':'card_take')
  }
}
function pause(silent=false){
  if(page==='fight'||page==='countdown'){
    backTo=page;go('pause');
    if(!silent)cue('pause')
  }
  resetInput()
}
function abandon(){if(run){delete profile.gauntlet;save()}home()}
