// Fight bill, pit stops, trophy selection and the illustrated recipe book.
const fights=[
  ['Outlast three crews. Your surviving army keeps its upgrades.', ['Rider','Mech','Captain'],'#077f81',mint],
  ['Faster fire, tougher rigs and two specialists per crew.', ['Brute','Rider','Mech'],'#6635a3',violet],
  ['Dodge crystal thieves and launch the spike back at Grindmaw.',null,'#d51f29',gold],
  ['Toxic scavengers poison your crew and scramble for crystals.', ['Smith','Runner','Captain'],'#537411','#c8f552'],
  ['Smash through armored guards and a line of heavy infantry.', ['Mech','Brute','Smith'],'#93362d','#ffc787'],
  ['His Hook curves the spike. Cleave cuts through your orcs.',null,'#bb2421','#ffb053'],
  ['Electrified bots chain attacks through nearby orcs.', ['Dart','Mech','Rider'],'#155599','#5ce9ff'],
  ['The foundry crews arrive with fully evolved machines.', ['Ward','Dart','Wisp'],'#76253e','#ff9889'],
  ['Gorruk the Unbroken commands gravity and an army of beasts.',null,'#6b3677',gold]
];
const tactics=[
 [],
 [['THE PIT','Outlast three opposing crews.'],['BUILD','Carry every upgrade forward.'],['LOOT','Deliver crystals for cards.']],
 [['ELITES','Ironhide, Rivet and Blitz.'],['ARMOR','Each rig has an extra HP.'],['BACKUP','Two specialists per crew.']],
 [['REDLINE','He slams the spike at your rig.'],['RAID','Thieves hunt crystal carriers.'],['ENRAGE','Faster attacks. Double raiders.']],
 [['VENOM','Poison wears down your orcs.'],['THIEVES','Cutpurses knock loot loose.'],['TACTIC','Escort returning carriers.']],
 [['VANGUARD','Brutes lead the charge.'],['PLATING','Their front line resists hits.'],['TACTIC','Jam a flank and drive it home.']],
 [['HOOK','The spike bends to one side.'],['CLEAVE','A volley cuts through orcs.'],['ENRAGE','Wider volleys. Faster hooks.']],
 [['CURRENT','Bolts jump between orcs.'],['BOTS','Evolved Darts lead the attack.'],['TACTIC','Break up the enemy pack.']],
 [['FUSIONS','Evolved robots on every rig.'],['ELITES','Two veteran specialists each.'],['TACTIC','Send out a legendary unit.']],
 [['GRAVITY','The spike pulls toward you.'],['STAMPEDE','Riders charge every lane.'],['ENRAGE','Brace for a second rank.']]
];
const grudges={
 Rustjaw:'Spat out your spike. Kept the teeth.',
 Zoggin:'I did the sums. You owe me one rig.',
 Moglash:'You broke my favorite tank! I built six!',
 Ironhide:'Bigger plates. Same handsome face.',
 Rivet:'I used your wreckage to fix my jaw.',
 Blitz:'Bet you can’t hit me twice!',
 Sludge:'I saved you a seat in the acid bath.',
 Vex:'Your crystals look better on my rig.',
 Grime:'I followed the stink of burnt scrap.',
 Anvil:'Hit me again. I need a new dent.',
 Grunt:'Less talk. More dents.',
 Riveter:'Every bolt has your name on it.',
 Volt:'Guess who’s all charged up?',
 Tesla:'I counted every hit. Payback time.',
 Surge:'I brought the whole storm this time.',
 Cinder:'Thought you saw the last of me?',
 Magma:'I melted my last rig into this one.',
 Onyx:'The forge remembers.'
};
function roundPoster(stage,x,y,w,h,enemy=null){
  const zone=zoneOf(stage),cx=x+w*.5,m=y+h*.51,[,crew,bg,t]=fights[zone-1];
  const pts=[[x+14,y],[x+w,y],[x+w,y+h-15],[x,y+h],[x,y+14]];
  c.save();cropPoly(pts);
  rect(x,y,w,h,bg);rays(cx,m,w,39,t+'78',23+stage,.06);
  tone(x,y,w,h,ink,.34,10,.18);
  star(cx,m,w*.48,h*.45,19,t,ink,4,33,.64);
  if(!crew){
    const size=min(h*1.24,w*.91);
    c.drawImage(warlordArt(zone),cx-size/2,m-size*.46,size,size)
  }else for(let j of [0,2,1]){
    const z=j===1?min(w*.62,h*.87):min(w*.45,h*.66);
    c.drawImage(j===1&&enemy?rivalArt(enemy,colors[enemy.id]):unitArt(crew[j],zone!==1&&zone!==4,colors[j+1],0,true),cx+(j-1)*w*.294-z*.50,m-z*.51+(j===1?12:1),z,z)
  }
  c.restore();poly(pts,null,ink,5)
}
function gauntletView(){
  header('GAUNTLET',home);
  const r=run||{kit:profile,rig:profile.rig,stage:1};
  const width=W-66;
  txt('RIG '+(r.rig+1)+'   /   '+ThornSim.branches[r.kit.branch].name.toUpperCase(),W-36,42,28,mint,'right','d',W*.27);
  txt('BEST  '+(profile.campaignBest||0)+'/9     •     CROWNS  '+(profile.crowns||0),W-36,77,21,paper,'right','d',W*.27);
  button('LEGENDS',W*.463,29,W*.188,60,()=>openBook('gauntlet'),'',26);
  const gap=18,w=(width-2*gap)/3;
  for(let i=0;i<3;i++){
    const x=33+i*(w+gap),z=actPage*3+i+1;
    const cx=x+w*.5,t=fights[z-1][3],done=run&&z<r.stage;
    button('ACT '+(i+1)+'    /    '+chapters[i],x,126,w,54,()=>{
      if(actPage!==i){actPage=i;cue('page_turn')}
    },i===actPage?gold:'',26);
    panel(x+3,205,w,327,ink,ink,12,5);panel(x,198,w,326,ivory,ink,12,5);
    roundPoster(z,x+5,203,w-10,194);
    slab(x+12,214,130,35,ink,ink,8,2,2,false);
    txt(done?'CLEARED':(i===2?'0'+z+'   /   BOSS':'ROUND 0'+z),x+76,230,21,done?mint:t,'center','d');
    if(done){disc(cx,302,39,ink,mint,4);icon('check',cx,302,26,mint)}
    roar(roundNames[z-1],cx,391,43,t,w-22,-.043,4.5);
    wrap(fights[z-1][0],cx,439,w-30,20.5,ink,'center',1.12)
  }
  const bw=min(W*.353,508),sx=W-bw-34;
  let bits=run?('Saved crew   /   '+(run.sprint?'3-round Sprint':run.stage>9?'Endless':'9-round campaign')):'9 ROUNDS    /    3 BOSSES    /    1 CROWN';
  txt(bits,37,569,29,gold,'left','d',sx-59);
  if(run){
    txt('Restart round '+r.stage+' with your saved crew and gear.',37,634,22,paper,'left','p',sx-64)
  }else{
    const a=(sx-69)*.5;
    button('3-ROUND SPRINT',34,604,a,68,()=>beginRun(null,true),'',26);
    if(profile.throne)button(profile.endlessBest?'ENDLESS   /   BEST '+profile.endlessBest:'ENDLESS   /   R10+',51+a,604,a,68,startEndless,violet,26);
    else txt('Beat Gorruk to unlock Endless',55+a,639,22,muted,'left','d',a-4)
  }
  button(run?'RESUME ROUND '+r.stage:'START GAUNTLET',sx,563,bw,108,()=>beginRun(),mint,42)
}
function pitView(){
  const r=run,p=r.carry,zone=zoneOf(r.stage),boss=zone%3===0,accent=fights[zone-1][3];
  header('PIT STOP',home);
  const bookW=min(181,.16*W),tx=max(394,W*.32+14),tw=W-2*bookW-68-tx;
  button('LEGENDS',W-2*bookW-54,27,bookW,62,()=>openBook('pit'),'',26);
  button('SHOP   /   '+r.bolts,W-bookW-32,27,bookW,62,()=>{marketPick=0;go('shop')},gold,27);
  txt('ROUND '+(r.stage-1)+' CLEARED!',tx,40,29,mint,'left','i',tw);
  txt('+'+r.earned+' BOLTS    /    '+r.cores+(r.cores===1?' CORE':' CORES'),tx,78,21,paper,'left','d',tw);
  const x=34,w=(W-92)*.44,R=x+w+24,rw=W-R-34;
  panel(x,138,w,425,'#161934',ink,14,5);
  roundPoster(r.stage,x+3,142,w-6,237,r.rival);
  slab(x+14,153,140,37,ink,ink,9,2,2,false);
  txt(r.stage>9?'ENDLESS  '+r.stage:'ROUND '+r.stage+'   /   '+(r.sprint?3:9),x+84,171,22,accent,'center','d',119);
  roar(roundNames[zone-1],x+w/2,363,51,accent,w-38,-.035,5);
  if(r.rival){
    const v=r.rival,[style,quote,effect]=rivals[v.counter];
    slab(x+14,408,w-28,41,scarlet,ink,10,3,2);
    txt(v.name.toUpperCase()+' RETURNS   /   GRUDGE '+v.tier,x+w/2,428,25,ivory,'center','i',w-53);
    const speech=v.tier===1?grudges[v.name]||quote:v.tier===2?quote:'That’s '+v.losses+' rigs you owe me. Pay up!';
    txt('“'+speech+'”',x+w/2,478,22,paper,'center','b',w-36);
    txt(style+'   /   '+effect,x+w/2,526,22,accent,'center','d',w-36)
  }else tactics[zone].forEach(([t,s],i)=>{
    const a=126,y=419+49*i;
    txt(t,x+18,y,23,accent,'left','d',a-28);txt(s,x+a,y,21,paper,'left','p',w-a-15)
  });
  txt('CHOOSE A PERK',R,156,36,paper,'left','i',rw*.49);
  txt(r.mount?'MOUNT   /   '+kit[r.mount.id][0].toUpperCase():'STACKS FOR THIS RUN',R+rw,158,22,muted,'right','d',rw*.46);
  pitPerks.forEach(([id,name,body,art,color,cap],i)=>{
    const y=197+126*i,on=pitPick===i,n=r.perks[id],full=n>=cap;
    const over=hit(R,y,rw,110,()=>{pitPick=i;saveRun();cue('ui_confirm')},name);
    slab(R,y,rw,110,on?ivory:over?'#354673':'#202946',ink,18,4,4,false);
    poly([[R+18,y],[R+110,y],[R+90,y+110],[R,y+110],[R,y+18]],color,ink,4);
    if(i===1)c.drawImage(unitArt(art,p.evolved.includes('Dart'),mint),R+7,y+8,90,90);
    else glyph(art,R+51,y+54,39);
    txt(name+'    '+n+'/'+cap,R+122,y+33,32,on?ink:color,'left','i',rw-198);
    txt(full?'At max. Take 25 bolts instead.':body,R+121,y+75,22,on?ink:paper,'left','p',rw-144);
    disc(R+rw-42,y+34,17,on?ink:'#10152c',on?ink:color,2.5);
    if(on)icon('check',R+rw-42,y+34,14,mint)
  });
  txt('HP  '+p.hp+'/'+p.maxHp+(r.heal?'   (+'+r.heal+' REPAIRED)':p.hp===p.maxHp?'   (FULL)':'')+'     /     CREW LV '+p.level,x+2,609,27,mint,'left','d',w-3);
  txt(!saved?'Session only. Storage unavailable.':r.scrap+' scrap    •    '+r.xp+' rank XP    •    '+r.legends+(r.legends===1?' legend':' legends'),x+2,654,21,muted,'left','p',w);
  button(saved?'SAVE & EXIT':'HOME',R,592,rw*.34,84,saveExit,'',27);
  button(boss?'FACE '+roundNames[zone-1]:'FIGHT ROUND '+r.stage,R+rw*.34+15,592,rw*.66-15,84,takePerk,boss?gold:mint,36)
}
function relicView(){
  const z=zoneOf(run.stage),t=fights[z-1][3],w=(W-111)/3;
  header('BOSS LOOT',home);
  txt(roundNames[z-1]+' DEFEATED!',W-36,39,32,gold,'right','i',W*.49);
  txt('+100 SCRAP   /   +25 RANK XP   /   +1 CORE',W-36,77,22,mint,'right','d',W*.48);
  offers().forEach(([id,title,body,art],i)=>{
    const x=34+(w+21)*i,y=150,cx=x+w*.5,col=[mint,gold,violet][i],sel=i===relicPick,n=run.relics[id]||0;
    const over=hit(x,y,w,405,()=>{relicPick=i;saveRun();cue('ui_confirm')},title);
    panel(x+3,y+5,w,405,ink,ink,14,6);
    panel(x,y,w,405,sel?ivory:over?'#354675':'#1f2345',sel?col:ink,14,5);
    const zone=[[x+9,y+23],[x+23,y+9],[x+w-9,y+9],[x+w-9,y+176],[x+9,y+195]];
    c.save();cropPoly(zone);rect(x,y,w,202,col);rays(cx,246,w,30,'#ffffe778',11+i,.04);tone(x,y,w,202,ink,.23,9,.19);
    star(cx,245,101,79,12,ivory,ink,4,32,.72);
    if(art==='key'){disc(cx,245,55,scarlet,ink,5);icon('key',cx,245,39,paper)}
    else if(kit[art])glyph(art,cx,245,69);
    else c.drawImage(unitArt(art,true,'#ec5247'),cx-84,168,168,168);
    c.restore();poly(zone,null,ink,4);
    if(sel){disc(x+w-39,189,21,ink,paper,3);icon('check',x+w-39,189,15,mint)}
    const fc=sel?ink:paper;
    roar(title.toUpperCase(),cx,346,43,col,w-29,-.037,4);
    wrap(n>=3?'Max rank reached. Trade this reward for 60 bolts.':body,cx,402,w-36,22,fc,'center',1.13);
    txt(n>=3?'TRADE IN':(sel?'SELECTED':'CHOOSE')+'    /    RANK '+(n+1),cx,519,25,sel?ink:col,'center','i',w-37)
  });
  const bw=W*.395;
  txt(run.stage===9?'Your final relic goes into Endless.':'Choose one relic for the rest of this run.',36,610,25,ivory,'left','b',W-bw-89);
  txt('Each boss also drops one legendary core.',36,655,22,muted,'left','p',W-bw-89);
  button(run.stage===9?'CLAIM THE CROWN':'TAKE RELIC',W-bw-34,591,bw,89,takeRelic,t,37)
}
function bookView(){
  const p=bookFrom==='pause'?sim.players[0]:run?.carry,bag=run?.relics||{};
  const keys=Object.keys(PitSim.recipes),got=profile.discovered||[];
  header('LEGENDS',()=>go(bookFrom));
  txt(got.length+' / 6 DISCOVERED',W-36,40,29,mint,'right','d');
  txt('CORES   '+(bookFrom==='pause'?sim.cores:run?.cores||0),W-36,76,22,gold,'right','d');
  const w=(W-107)/3;
  for(let i=0;i<3;i++){
    const k=keys[i+3*bookPage],[name,form,id,part,desc]=PitSim.recipes[k];
    const x=34+(w+19)*i,cx=x+w*.5,cast=p?.deck['legend'+k],col=cast?mint:gold;
    panel(x,139,w,410,'#181d38',ink,14,5);
    const frame=[[x+8,158],[x+20,147],[x+w-8,147],[x+w-8,316],[x+8,341]];
    c.save();cropPoly(frame);rect(x,139,w,210,['#893546','#564394','#267674'][i]);
    rays(cx,247,w,38,col+'75',60+i,.07);tone(x,141,w,208,ink,.47,8,.14);
    c.drawImage(legendArt(k,mint),cx-99,138,198,198);c.restore();poly(frame,null,ink,4);
    if(got.includes(k)){disc(x+w-36,177,18,ink,mint,2);icon('check',x+w-36,177,13,mint)}
    roar(name.toUpperCase(),cx,344,39,col,w-30,-.034,4);
    txt(form+'   +   '+part,cx,399,25,p?.evolved.includes(k)&&p.deck[id]?mint:ivory,'center','d',w-24);
    wrap(desc,cx,444,w-38,20,paper,'center',1.18);
    txt(cast?'IN YOUR CREW':got.includes(k)?'DISCOVERED':'RECIPE',cx,518,21,cast?mint:muted,'center','d')
  }
  const rw=W-390;
  txt('Combine the evolved unit, the listed card and one core in a draft.',36,595,22,gold,'left','b',rw);
  const names=PitSim.relics.filter(([id])=>bag[id]).map(([id,n])=>n+(bag[id]>1?' ×'+bag[id]:''));
  if(!names.length)txt('Buy cores from the merchant or win them from bosses.',36,643,21,muted,'left','p',rw);
  else {txt('RELICS    '+names.slice(0,5).join('  •  '),36,632,21,mint,'left','d',rw);
    if(names.length>5)txt(names.slice(5).join('  •  '),36,660,21,mint,'left','d',rw)}
  button(bookPage?'PREVIOUS   2 / 2':'NEXT   1 / 2',W-326,593,291,79,()=>{bookPage=1-bookPage;cue('page_turn')},gold,30)
}
