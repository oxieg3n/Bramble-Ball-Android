let buttons=[],hover=null;
function hit(x,y,w,h,act,label){
  buttons.push({x,y,w,h,act,label});
  return hover&&hover.x>x&&hover.x<x+w&&hover.y>y&&hover.y<y+h
}
function button(str,x,y,w,h,act,col='',size=31){
  let active=hit(x,y,w,h,act,str);
  let f=col?(active?ivory:col):active?'#415687':'#28365b';
  slab(x,y,w,h,f,ink,min(16,h*.18),3.8,4);
  line([[x+h*.19+2,y+3],[x+w-4,y+3]],col?'#fff9ce99':'#98b3d680',2);
  txt(str,x+w*.5,y+h*.48,size,col?ink:paper,'center','i',w-22)
}
function centerButton(s,x,y,w,h,cb,col='',sz){button(s,x-w/2,y,w,h,cb,col,sz)}
function icon(kind,x,y,r,col) {
  c.save();c.translate(x,y);c.scale(r/20,r/20);
  if(kind==='sound'){
    poly([[-17,-6],[-10,-6],[0,-15],[0,15],[-10,6],[-17,6]],col);
    if(profile.sound){arc(0,0,9,-.98,.98,col,3);arc(0,0,16,-1,1,col,3)}
    else{line([[6,-6],[16,6]],red,3);line([[6,6],[16,-6]],red,3)}
  }else if(kind==='full')for(let j=0;j<4;j++){c.rotate(PI/2);line([[-15,-6],[-15,-15],[-6,-15]],col,3.5)}
  else if(kind==='pause'){rect(-12,-14,8,28,col);rect(4,-14,8,28,col)}
  else if(kind==='coin'){
    let ring=Array.from({length:6},(_,i)=>[19*cos(i*PI/3),19*sin(i*PI/3)]);
    poly(ring,col);disc(0,0,10,ink);disc(0,0,5,col)
  } else if(kind==='arrow')line([[-7,-13],[6,0],[-7,13]],col,5);
  else if(kind==='back')line([[7,-13],[-6,0],[7,13]],col,5);
  else if(kind==='help')txt('?',0,-1,38,col,'center','d');
  else if(kind==='check')line([[-15,0],[-4,10],[14,-10]],col,5);
  else if(kind==='key')poly([[5,-19],[-14,4],[-3,4],[-6,19],[14,-5],[3,-5]],col);
  else if(kind==='track'){
    disc(0,0,12,null,col,2.5);disc(0,0,4,col);for(let i=0;i<4;i++){c.rotate(PI/2);line([[0,9],[0,18]],col,3)}
  } else if(kind==='garage'){
    for(let i=0;i<8;i++){c.rotate(PI/4);rect(-3,-18,6,9,col)}
    disc(0,0,14,col);disc(0,0,7,col===ink?gold:ink)
  } else if(kind==='missions'){
    poly([[-14,-15],[14,-15],[14,7],[0,18],[-14,7]],null,col,3.3);
    line([[-7,-4],[0,2],[7,-4]],col,4)
  }
  c.restore()
}
function icoButton(name,x,y,act,r=34){
  let over=hit(x-r,y-r,r*2,r*2,act,name);
  panel(x-r+2,y-r+4,r*2,r*2,ink,ink,8,5);panel(x-r,y-r,r*2,r*2,over?'#283550':'#121933',over?mint:ivory,8,3);
  icon(name,x,y,r*.66,paper)
}
function statsBar(x,y){
  panel(x+2,y+3,308,63,ink,ink,8,6);panel(x,y,308,63,'#0a1028',ivory,8,2.7);
  txt('RANK '+rank(),x+17,y+24,25,paper,'left','d',110);
  rect(x+17,y+45,114,5,'#455477');rect(x+17,y+45,(profile.xp%100)*1.14,5,mint);
  icon('coin',x+180,y+31,18,gold);txt(profile.points,x+207,y+31,30,gold,'left','d',87)
}
const jacket=document.getElementById('jacket');
let printedHome=null,homeKey='';
function cover(){
  const key=[W,D,!!jacket.naturalWidth,document.fonts.status].join();
  if(!printedHome||homeKey!==key){
    homeKey=key;printedHome=sheet(W*D,H*D);
    c=printedHome.getContext('2d');c.scale(D,D);c.lineJoin='round';
    rect(0,0,W,H,soot);
    let aj=max(1080,W*.794),ah=aj*2/3;
    if(jacket.naturalWidth)c.drawImage(jacket,W-aj+max(0,1280-W)*.185,13-(ah-720)*.29,aj,ah);
    let sw=W*.322;
    let border=[[0,0],[sw+58,0],[sw+7,183],[sw+51,155],[sw-18,335],[sw+44,308],[sw-40,529],[sw-14,516],[sw-43,720],[0,720]];
    poly(border,ink,ink,23);
    c.save();cropPoly(border);
    rect(0,0,W,H,'#153b51');
    poly([[0,12],[sw+20,60],[sw-18,395],[sw-44,760],[0,760]],'#0b1c31');
    rays(90,282,720,43,'#32868942',8,.07);
    tone(0,0,W*.45,720,ink,.69,10,.219);
    for(let j=0;j<14;j++)poly([[0,546+j*15],[sw-84,510+j*15],[0,556+j*15]],ink);
    c.restore();
    line(border.slice(1,-1),gold,5);
    for(let k=0;k<3;k++)poly([[0,270+k*20],[sw+34-k*26,223+k*22],[0,288+k*20]],k===0?scarlet:ink);
    titleArt(37,61,min(W*.384,577));
    const sy=min(W*.384,577)*.463+80;
    c.save();c.translate(sw*.62,sy);c.rotate(-.066);
    slab(-129,-17,259,37,scarlet,ink,9,3,3);
    txt('S C R A P J A W   P I T',0,0,22,ivory,'center','d',219);c.restore();
    // Ink trim and torn corner.
    line([[6,716],[6,6],[W-6,6],[W-6,716],[6,716]],ink,19);
    line([[7,715],[7,7],[W-7,7],[W-7,715],[7,715]],ivory,3);
    c=ctx
  }
  c.drawImage(printedHome,0,0,W,H)
}
function homeView(){
  cover();
  statsBar(W-333,27);
  const bW=min(W*.276,392);
  const menu=(y,label,id,accent,act)=>{
    let x=39,over=hit(x,y,bW,78,act,label);
    c.save();c.translate(x,y);c.rotate(-.021);
    slab(0,0,bW,78,over?mint:ivory,ink,15,5,5);
    poly([[15,0],[91,0],[76,78],[0,78]],accent,ink,4);
    if(id==='army')c.drawImage(unitArt(profile.branch,false,mint),7,2,73,73);
    else icon(id,46,39,25,ink);
    txt(label,102,37,38,ink,'left','i',bW-158);
    icon('arrow',bW-37,40,14,ink);
    c.restore()
  };
  menu(397,'ARMY','army',mint,()=>army('home'));
  menu(495,'WORKSHOP','garage',gold,()=>garage('home'));
  menu(593,'MISSIONS','missions','#ff8156',()=>go('jobs'));
  const w=min(.328*W,459),x=W-w-37;
  const icons=document.fullscreenEnabled?['help','sound','full']:['help','sound'];
  icons.forEach((name,i)=>icoButton(name,W-65-(icons.length-1-i)*80,505,name==='help'?()=>guide('home'):name==='sound'?toggleSound:fullScreen,32));
  if(location.origin==='https://appassets.androidplatform.net'){
    button('PRIVACY',W-333,106,148,64,()=>alert('bramble-privacy'),'',29);
    button('SAVES',W-174,106,148,64,()=>alert('bramble-saves'),'',29);
  }
  const gx=bW+68,gw=x-gx-28,cp=checkpoint();
  let on=hit(gx,574,gw,103,openRun,'Gauntlet');
  c.save();c.translate(gx,582);c.rotate(-.033);
  slab(-4,-4,gw+8,107,ivory,ink,16,6,6);
  slab(0,0,gw,98,on?ivory:mint,ink,14,3,4);
  c.drawImage(bossArt(true),-5,-13,120,120);
  txt('GAUNTLET',gw*.5+48,35,48,ink,'center','i',gw-130);
  txt(cp?(cp.phase==='pit'?'PIT STOP':cp.phase==='relic'?'BOSS LOOT':'RESUME')+'   /   ROUND '+cp.stage:'9 ROUNDS   /   3 BOSSES',gw*.5+48,76,22,ink,'center','d',gw-130);
  c.restore();
  let over=hit(x,563,w,119,()=>start(-1),'Battle');
  c.save();c.translate(x,569);c.rotate(-.038);
  slab(-6,-5,w+11,127,'#ff5828',ink,24,7,7);
  slab(0,0,w,111,over?ivory:gold,ink,23,4,6);
  txt('QUICK BATTLE',w*.369,42,53,ink,'center','i',w*.568);
  txt('RIG '+(profile.rig+1)+'   /   '+ThornSim.branches[profile.branch].name.toUpperCase(),w*.367,86,22,ink,'center','b',w*.55);
  for(let i of [0,1])line([[w*.739+i*28,25],[w*.739+21+i*28,54],[w*.739-9+i*28,84]],ink,13);
  c.restore();
  if(!saved){slab(mid-197,644,394,46,ink,red);txt('SESSION ONLY • STORAGE UNAVAILABLE',mid,667,20,red,'center','d')}
}
function shade(alpha=.89){
  rect(0,0,W,H,'rgba(8,9,25,'+alpha+')');
  poly([[0,0],[W*.76,0],[W*.27,H],[0,H]],'#262a5082');
  rays(mid,H*.5,W,47,'#42509e24',44,.08);
  tone(0,0,W,H,soot,.55,10,.18);
  hazard(0,0,W,7,gold,ink,20);
  hazard(0,H-7,W,7,gold,ink,20);
}
function header(title,back,bank=false){
  icoButton('back',62,59,back,32);
  let w=min(W-505,title.length*28+42);
  slab(110,24,w,68,gold,ink,16,4,5);
  txt(title,109+w*.5,56,48,ink,'center','i',w-42);
  if(bank)statsBar(W-338,29);
  line([[32,111],[W-32,111]],ink,7);
  line([[32,110],[W-32,110]],'#656688',1.5)
}
function jobView(){
  header('MISSIONS',home);
  txt(profile.done.length+' / '+jobs.length+' CLEARED',W-38,59,29,gold,'right','d');
  const wide=W-70,A=35,B=A+wide*.55;
  const col=(B-A-28)/2;
  jobs.forEach(([name,mode],i)=>{
    let x=A+(i%2)*(col+12),y=141+floor(i/2)*139,boss=i>=6;
    let h=hit(x,y,col,122,()=>{selected=i},name);
    let t=boss?gold:mint,sel=selected===i;
    panel(x,y,col,122,sel?t+'22':h?'#28365b':'#121c35',sel?t:'#38496c',13,sel?3:1.5);
    txt((boss?'BOSS  ':'0'+(i+1)+'   ')+(boss?'0'+(i-5):mode==='arena'?'4-WAY':'DUEL'),x+19,y+30,21,t,'left','b',col-60);
    txt(name.toUpperCase(),x+18,y+78,36,paper,'left','i',col-35);
    if(profile.done.includes(i))icon('check',x+col-31,y+30,15,mint)
  });
  let [title,mode,desc,stat,goal,reward,type]=jobs[selected];
  let bw=W-B-35,t=selected>5?gold:mint;
  panel(B,141,bw,539,'#131c38',ink,13,5);
  c.save();c.beginPath();c.rect(B+3,144,bw-6,185);c.clip();
  const plate=[[B,141],[B+bw,141],[B+bw,292],[B,314]];
  c.save();cropPoly(plate);rect(B,141,bw,180,selected>5?'#c33636':'#1f5963');
  rays(B+bw-89,228,bw,30,'#fff4cc48',18,.03);tone(B,141,bw,179,ink,.47,9,.165);c.restore();
  line(plate,ink,5,true);
  c.drawImage(unitArt(type,selected>=3,selected>=6?colors[2]:mint),B+bw-178,143,171,171);c.restore();
  txt(selected>5?'BOSS FIGHT':mode==='duel'?'ONE ON ONE':'FOUR-WAY',B+25,185,24,t,'left','d',bw-192);
  roar(title.toUpperCase(),B+24+(bw-196)*.5,243,47,paper,bw-196,-.066);
  wrap(desc,B+25,337,bw-49,24,paper,'left',1.28);
  icon('coin',B+44,480,19,gold);txt(profile.done.includes(selected)?'BONUS CLAIMED':'+'+reward+' SCRAP ON FIRST CLEAR',B+76,480,24,gold,'left','d',bw-94);
  txt('Finish the match to bank rewards.',B+25,529,20,muted,'left','p',bw-45);
  button('WORKSHOP',B+22,581,bw*.4-22,72,()=>garage('jobs'),'',26);
  button('DEPLOY',B+bw*.4+14,581,bw*.6-36,72,()=>start(selected),t,32)
}
function guideView(){
  const first=helpFrom==='countdown';
  header('FIELD GUIDE',first?home:()=>go(helpFrom));
  const left=38, w=(W-106)*.51,right=left+w+31;
  const notes=[
    ['MOVE TO AIM','Hold FIRE to shoot at the bramble ball. Your launchers always follow it. Use MOVE to slide along the rim and change the shot angle.'],
    ['PICK YOUR MOMENT','Tap RELOAD between volleys. In Workshop, fit an Ammo Orc to bring supplies or try a Venom Lobber.'],
    ['BRING CRYSTALS HOME','Pick a lane to reinforce. Escort crystal carriers to earn cards. A breach jams launchers. Red spikes break shields.']
  ];
  notes.forEach(([t,s],i)=>{
    let y=149+142*i;
    txt(t,left,y,30,i===2?gold:mint,'left','i');
    wrap(s,left,y+40,w-9,22,paper,'left',1.23)
  });
  let rw=W-right-35;
  panel(right,130,rw,430,'#131e3b','#38476a',12);
  txt('ORC EVOLUTIONS',right+20,160,29,gold,'left','i');
  ['Ward','Dart','Wisp'].forEach((id,i)=>{
    let y=223+105*i;
    c.drawImage(unitArt(id,true,mint),right+10,y-44,92,92);
    txt(id+'  +  '+['Prism','Spark','Halo'][i],right+114,y-14,22,muted,'left','b',rw-131);
    txt(['BULWARK TANK','TEMPEST BOT','NOVA WALKER'][i],right+113,y+20,30,paper,'left','i',rw-131)
  });
  txt('Specialists follow a branch path.',right+21,531,21,mint,'left','p',rw-36);
  txt('PAD     L  MOVE      RT / A  FIRE',left,605,23,gold,'left','d',w-1);
  txt('X  RELOAD     B  POWER     LB / RB  LANE     START  PAUSE',left,638,21,paper,'left','d',w-1);
  txt('KEYS     A / D  MOVE     SPACE  FIRE     R  RELOAD     E  POWER',left,670,19,muted,'left','d',w-1);
  button(first?'START MATCH':'GOT IT',right,595,rw,77,launch,mint,35)
}
function draft(){
  let w=min(424,(W-108)/3),left=(W-3*w-36)*.5;
  const p=sim.players[0];
  const ends=min(352,(W-609)*.5);
  inkFrame(28,27,ends,93,'eyes',29);
  inkFrame(W-ends-28,27,ends,93,'ball',29);
  roar('CREW LEVEL '+(p.level+1)+'!',mid,57,60,gold,W-140,-.028);
  let path=sim.cards.some(k=>k.tag==='PATH');
  txt(path?'Pick a path or grow the rest of your crew.':'Crystals home! Pick a crew upgrade.',mid,117,24,paper,'center','b',W-56);
  sim.cards.forEach((card,i)=>{
    let x=left+i*(w+18),cx=x+w/2,l=card.tag==='LEGEND',f=card.tag==='FUSION'||l,branch=ThornSim.branches[card.kind];
    let col=f?gold:card.tag==='WEAPON'||card.tag==='PATH'&&card.path===1?violet:card.tag==='RECRUIT'?'#ff9164':mint;
    let over=hit(x,154,w,479,()=>selectCard(i),card.title);
    c.save();c.translate(cx,390);c.rotate((i-1)*.018);c.translate(-cx,-390);
    panel(x+4,163,w,484,ink,ink,10,6);
    panel(x,154,w,484,over?'#fffde8':ivory,ink,10,6);
    let area=[[x+8,163],[x+w-8,163],[x+w-8,358],[x+8,387]];
    c.save();cropPoly(area);
    rect(x,154,w,249,col);
    rays(cx,293,w,32,'#fffde27d',9+i,.05);
    tone(x,154,w,249,ink,.33,9,.174);
    star(cx,295,w*.439,106,17,'#fffce884',null,0,8);
    c.restore();line(area,ink,4,true);
    slab(x+15,173,w-30,38,ink,ink,11,3,1,false);
    txt(branch?branch.name.toUpperCase()+'  /  '+card.tag:card.tag,cx,191,22,col,'center','b',w-52);
    if(card.kind){
      let u=l?legendArt(card.kind,mint):unitArt(card.kind,f||p.evolved.includes(card.kind),mint,0,card.tag==='PATH'||card.tag==='MINION'||!!p.deck[card.kind]);
      c.drawImage(u,cx-95,204,190,190);
      if(card.tag==='PATH'||card.tag==='WEAPON'){
        disc(x+w-47,330,23,ink,paper,3);
        if(card.tag==='PATH')txt(card.path===0?'A':'B',x+w-47,329,29,col,'center','i');
        else icon('key',x+w-47,330,17,col)
      }
    }else for(let j of [0,2,1])c.drawImage(unitArt(['Ward','Dart','Wisp'][j],false,mint),cx-146+j*78,213+(j===1?41:0),136,136);
    txt(card.title.toUpperCase(),cx,412,44,ink,'center','i',w-38);
    wrap(card.desc,cx,456,w-38,21,'#1a2037','center',1.14);
    txt(card.fusion||(card.kind?'Crew upgrade':'All current and future units'),cx,541,21,'#39405b','center','b',w-37);
    slab(x+17,567,w-34,51,over?gold:col,ink,12,4,4);
    txt(l?'FORGE!':f?'EVOLVE!':card.tag==='RECRUIT'?'RECRUIT':'SELECT',cx,591,30,ink,'center','i');
    c.restore()
  });
  if(run&&sim.rolls){
    txt('Battle paused   /   '+sim.cores+' cores',mid-145,678,21,paper,'center','b');
    button('REROLL   /   '+sim.rolls,mid+28,652,275,56,()=>{
      if(!sim.reroll())return tip('All available cards are already shown');
      go('draft');cue('reroll')
    },gold,26)
  }else txt(run?'Battle paused   /   '+sim.cores+(sim.cores===1?' legend core':' legend cores'):'Battle paused during the pick',mid,679,21,paper,'center','b')
}
function volumeSlider(channel,x,y,width){
  const music=channel==='music',label=music?'MUSIC':'SOUND EFFECTS';
  const col=profile.sound?(music?gold:mint):muted;
  const value=volumeLevel(channel),at=x+width*value/100;
  // The hit area extends beyond either stop so a thumb can reach 0 and 100.
  const hot=hit(x-26,y-39,width+52,78,'volume',label);
  Object.assign(buttons[buttons.length-1],{channel,start:x,span:width});
  const active=volumeDrag?.channel===channel;
  const cy=y-65;
  if(music){
    poly([[x-10,cy-10],[x+10,cy-15],[x+10,cy-7],[x-10,cy-2]],col);
    for(const side of [-1,1]){
      const X=x+side*8,Y=cy+8-side*2;
      line([[X,cy-8],[X,Y]],col,4);el(X-5,Y,7.5,5.5,col)
    }
  }else{
    [6,11,16,8,4].forEach((h,i)=>rect(x-17+i*7,cy-h,4,h*2,col))
  }
  txt(label,x+31,cy,30,paper,'left','i',width-101);
  txt(value+'%',x+width+13,cy,32,col,'right','d',80);
  panel(x-9,y-12,width+18,24,ink,'#56618a',7,2);
  rect(x,y-6,width,12,'#30395b');
  if(value)rect(x,y-6,at-x,12,col);
  for(let i=1;i<10;i++)rect(x+i*width/10-1.5,y-6,3,12,'#090e2459');
  for(let i=0;i<=10;i++)rect(x+i*width/10-1.5,y+17,3,i%5?5:9,'#7882a4');
  const grip=active?23:20;
  slab(at-grip,y-grip-2,grip*2,grip*2+4,active||hot?ivory:col,ink,7,4,3,false);
  for(let i=-1;i<=1;i++)line([[at+i*6-2,y+8],[at+i*6+2,y-8]],ink,3)
}
function pauseAudio(x,w){
  panel(x+3,209,w,380,ink,ink,21,6);
  panel(x,202,w,380,'#101831','#6c789f',21,3);
  panel(x+5,207,w-10,91,'#253459',ink,17,2);
  tone(x+22,210,w-45,83,ink,.27,8,.2);
  txt(profile.sound?'AUDIO':'MUTED',x+29,252,38,profile.sound?ivory:red,'left','i',w-239);
  const bx=x+w-201;
  const hot=hit(bx,217,184,70,toggleSound,'sound');
  slab(bx,217,184,70,hot?'#42547e':ink,profile.sound?muted:red,12,2,2);
  icon('sound',bx+36,252,21,paper);
  txt(profile.sound?'MUTE ALL':'UNMUTE',bx+116,252,25,ivory,'center','d',106);
  volumeSlider('music',x+47,398,w-94);
  line([[x+26,440],[x+w-26,440]],'#384368',2);
  volumeSlider('effects',x+47,533,w-94)
}
function paused(){
  roar('TIME OUT!',mid,123,82,gold,550,-.043);
  const x=mid-461,w=420,half=(w-16)/2;
  button('RESUME',x,202,w,85,()=>go(backTo),mint,38);
  button('FIELD GUIDE',x,308,w-94,76,()=>guide('pause'));
  icoButton('full',x+w-38,346,fullScreen,38);
  if(run){
    button('FIELD ROSTER',x,407,half,76,()=>army('pause'),'',27);
    button('LEGENDS',x+half+16,407,half,76,()=>openBook('pause'),'',27)
  }else button('FIELD ROSTER',x,407,w,76,()=>army('pause'),'',29);
  let hint;
  if(run){
    if(!sim.players[0].alive){
      button('FINISH MATCH',x,506,w,76,()=>{go(backTo);finishBots()},gold);
      hint='Your collector is out. Finish to bank rewards.'
    }else{
      button('SAVE & EXIT',x,506,half,76,saveExit,'',28);
      button('END RUN',x+half+16,506,half,76,()=>go('leave'),'',28);
      hint='Resume from the start of round '+run.stage+'.'
    }
  }else{
    button('LEAVE MATCH',x,506,w,76,()=>go('leave'),'',29);
    hint='Leaving forfeits this match’s rewards.'
  }
  pauseAudio(mid-10,471);
  txt(saved?hint:'Session only. Storage unavailable.',mid,645,23,muted,'center','p')
}
function leave(){
  txt(run?'END THIS GAUNTLET?':'LEAVE THIS MATCH?',mid,225,56,paper,'center','i');
  txt(run?'Lose this crew and checkpoint. Keep all banked rewards.':'Unbanked rewards and crew cards will be lost.',mid,307,24,muted,'center','p');
  button('KEEP PLAYING',mid-304,398,296,82,()=>go(backTo),mint);
  button('LEAVE',mid+8,398,296,82,abandon,red)
}
function results(){
  const j=jobs[mission],s=run?run.stats:sim.stats,r=result;
  const crown=run&&r.win&&!run.sprint;
  roar(run?(r.win?(crown?'WARBOSS!':'SPRINT WON!'):'RUN OVER!'):r.win?'VICTORY!':'KNOCKED OUT!',mid,77,86,r.win?mint:gold,W*.78,-.04);
  let winner=sim.players.find(p=>p.alive);
  let status=j?j[0].toUpperCase()+'   /   '+(r.success?'CLEARED':'MISSED'):'FOUR-WAY BATTLE';
  if(run)status=(run.stage>9?'ENDLESS   /   ROUND '+run.stage:run.clears+' / '+(run.sprint?3:9)+' CLEARED')+'    /    '+formatTime(run.seconds)+(r.win?crown?'    /    GORRUK DEFEATED':'    /    GRINDMAW DEFEATED':'');
  if(!r.win&&winner)status+='   /   '+winner.name.toUpperCase()+' WINS';
  txt(status,mid,157,30,r.success?gold:muted,'center','d');
  let L=mid-462;
  // Your leading orc gets the last word after a match.
  let crew=crown?run.carry:sim.players[0],k=crew.branch,finalForm=crew.branches[k]?.evolved;
  const call={
    Brute:['WHO WANTS THE NEXT DENT?!','GET ME A BIGGER HELMET!'],
    Mech:['HEAR THAT? THAT’S MY ENGINE!','WHO TOOK MY OTHER LEG?!'],
    Smith:['I BUILT THAT! WITH ME FISTS!','FETCH THE WELDER!'],
    Runner:['ALL THAT SHINY STUFF’S MINE!','I DROPPED THE GOOD ONES!'],
    Rider:['GOOD BEAST! HAVE A FENDER!','QUIT EATING THE TIRES!'],
    Captain:['THAT’S MY CREW!','WHO CALLED A RETREAT?!']
  }[k][r.win?0:1];
  slab(L,189,924,179,r.win?'#14645e':'#912335',ink,27,6,6);
  let art=crew.deck['legend'+k]?legendArt(k,mint):unitArt(k,!!finalForm,mint,0,true);
  c.drawImage(art,L+17,196,159,159);
  slab(L+187,202,696,46,ivory,ink,12,3,3);
  poly([[L+213,232],[L+164,237],[L+221,213]],ivory);
  txt(call,L+534,224,30,ink,'center','i',655);
  [[s.goals,'SPIKE GOALS'],[s.kills,'ORC KILLS'],[s.crystals,'CRYSTALS'],[s.fusions,'EVOLUTIONS']].forEach(([n,t],i)=>{
    let x=L+259+175*i;
    roar(String(n),x,289,51,gold,131,-.02);txt(t,x,337,20,paper,'center','d');
  });
  txt('+'+r.scrap+' SCRAP',mid-165,412,43,gold,'center','i',308);
  txt('+'+r.xp+' RANK XP',mid+165,412,43,mint,'center','i',308);
  let unlocks=Object.values(kit).filter(a=>a[1]>r.old&&a[1]<=r.rank).map(a=>a[0]);
  txt((run&&run.bonus?'Bosses paid '+run.bonus+' scrap and '+run.bonus/4+' XP.    ':r.first?'Includes '+r.award+' mission scrap.   ':'')+'Rank '+r.rank+'   /   '+(profile.xp%100)+' of 100 XP',mid,472,24,paper,'center','b');
  txt(!saved?'Storage unavailable. Keep this session open.':crown?'Endless unlocked! Carry your crowned crew into round 10.':unlocks.length?'Now available in Workshop • '+unlocks.join(', '):'Crew cards reset. Your equipment carries over.',mid,516,22,muted,'center','p',922);
  button('HOME',L,590,219,85,home);
  button('WORKSHOP',L+235,590,282,85,()=>garage('home'));
  button(crown?'PLAY ENDLESS':run?'NEW GAUNTLET':mission<0?'BATTLE AGAIN':'REPLAY MISSION',L+533,590,391,85,crown?startEndless:run?openRun:()=>start(mission),mint,36)
}
function crystal(x,y,r){
  let f=[[0,-1.28],[.72,-.34],[.54,.53],[0,1.23],[-.56,.55],[-.72,-.32]].map(([a,b])=>[x+a*r,y+b*r]);
  poly(f,'#9665ff','#140c3d',r*.22);
  poly([f[0],f[1],[x,y],f[5]],'#ebefff');poly([f[5],[x,y],f[3],f[4]],'#6adbff');
  poly([f[1],f[2],f[3],[x,y]],'#965aff');
  line([f[3],f[4],f[5],f[0],f[1]],'#ecf6ff',max(1,r*.1))
}
function cast(){
  const p=sim.players[0];
  if(p.cd>0||sim.shrink)return denyPower();
  if(p.active==='quick'&&p.magazine>=p.capacity){announce('MAGAZINE FULL',.75);return denyPower()}
  if(p.active==='burst'&&hypot(sim.ball.x-p.x,sim.ball.z-p.z)>sim.R+1){
    announce('SPIKE OUT OF RANGE',.83);return denyPower()
  }
  pending=true
}
function finishBots(){
  if(page!=='fight'||sim.players[0].alive)return;
  for(let i=0;i<1800&&sim.state==='play';++i){
    sim.step(.2,{});sim.events.length=0
  }
  effects.length=0;
  if(sim.state==='loss')resolveMatch()
}
function magazineHud(p,x){
  const busy=p.reloadLeft>0, low=p.magazine<=p.capacity*.25;
  const ratio=busy?1-p.reloadLeft/p.reloadTime:p.magazine/p.capacity;
  const y=529, color=busy?gold:low?'#ff826a':mint;
  const [sx,sy,scale]=P(sim.ball.x,sim.ball.z,sim.ball.r);
  // A spike grazing the near right rail can cross the HUD on a narrow screen.
  c.save();
  if(abs(sx-x)<109+scale&&abs(sy-y-38)<39+scale)c.globalAlpha=.32;
  const hoverReload=hit(x-108,y-3,216,84,requestReload,'RELOAD');
  slab(x-106,y,212,76,hoverReload?'#293354':'#11172e',ink,13,5,5,false);
  slab(x-102,y+3,204,69,null,color,11,2,0,false);
  const cx=x-79,cy=y+26;
  c.save();c.translate(cx,cy);
  if(busy)c.rotate(ratio*TAU);
  arc(0,0,10,-.37,PI*1.48,color,4);
  poly([[-4,-17],[7,-10],[-5,-5]],color);c.restore();
  txt(busy?'LOADING':'RELOAD',x-59,cy,25,paper,'left','i',87);
  txt(busy?(Math.ceil(p.reloadLeft*10)/10).toFixed(1)+'s':p.magazine+'/'+p.capacity,
      x+89,cy,24,color,'right','d',58);
  for(let i=0;i<12;i++){
    const dx=x-89+i*15,k=clamp(ratio*12-i,0,1);
    rect(dx,y+46,12,13,'#3a4261');
    if(k>0)rect(dx,y+46,max(2,12*k),13,color)
  }
  c.restore()
}
function combatHud(){
  const p=sim.players[0],s=sim.stats,q=sim.players.find(v=>v.boss);
  const left=24;
  panel(left,21,308,102,ink,ink,13,7);panel(left,17,308,102,'#10152c',ivory,13,3);
  txt('YOU',41,43,24,mint,'left','d');
  for(let i=0;i<p.maxHp;i++)rect(101+i*(210/p.maxHp),36,(210/p.maxHp)-5,14,i<p.hp?mint:'#34405f');
  crystal(55,84,13);
  txt('LV '+p.level,79,82,24,paper,'left','d',56);
  rect(149,76,96,13,'#364567');rect(149,76,96*clamp(p.xp/p.need,0,1),13,violet);
  txt(floor(p.xp)+'/'+p.need,316,82,22,paper,'right','d',63);
  let j=jobs[mission],count=sim.players.filter(pl=>pl.alive).length;
  let obj=j?(j[3]==='win'?j[0].toUpperCase():min(s[j[3]],j[4])+'/'+j[4]+' '+targets[j[3]]):count+' LEFT';
  if(run)obj=(run.stage>9?'ENDLESS  '+run.stage:'R'+run.stage+'/'+(run.sprint?3:9))+'    '+(q?.bossKey?'BOSS':count+' LEFT');
  slab(W-306,18,210,68,'#10152c',ivory,12,3);
  txt(obj,W-201,40,23,q?.enraged?red:j||run?gold:paper,'center','d',180);
  txt(formatTime(sim.time),W-201,67,20,muted,'center','b');
  icoButton('pause',W-56,52,pause,33);
  if(q&&q.warning>0){
    if(sim.mode==='boss'||['REDLINE','HOOK','GRAVITY'].includes(q.power)){
      let ball=sim.ball;
      if(q.power==='HOOK'){
        const side=q.casts%4?-1:1,dx=p.x+side*2.3*cos(p.a)-ball.x,dz=p.z-side*2.3*sin(p.a)-ball.z;
        const path=Array.from({length:23},(_,i)=>{let t=i/22,off=side*.56*t*(1-t);return P(ball.x+dx*t-off*dz,ball.z+dz*t+off*dx,.26)});
        line(path,'#ffab2fba',8)
      }else line([P(ball.x,ball.z,.26),P(p.x,p.z,.26)],q.power==='GRAVITY'?'#c6a1ffbc':'#ff424f9b',10);
    }
    threatStrip(q.bossKey?(q.power==='RAID'?'RAID INCOMING':q.power+'!'):sim.mode==='boss'?'SURGE INCOMING':'INCOMING WAVE')
  } else if(sim.ball.overload){
    threatStrip('OVERLOAD!')
  } else if(sim.shrink>0){
    threatStrip('PIT SHRINKING!')
  }
  if(!p.alive){
    panel(mid-262,593,524,102,'#0a102aed','#536382',12);
    txt('KNOCKED OUT',mid-237,623,30,paper,'left','i');
    txt('Watching the final bots',mid-237,664,21,muted,'left','p');
    button('SKIP',mid+69,607,175,73,finishBots,mint,30);
    return
  }
  const n=p.routes.length,w=clamp((W-520)/n,95,128);
  let band=n*w,x=mid-band*.5;
  panel(x-12,626,band+24,87,ink,ink,11,4);
  txt('REINFORCE    /    WAVE IN '+Math.ceil(sim.wave)+'s',mid,643,18,paper,'center','d');
  for(let i=0;i<n;i++){
    let sel=i===sim.focus;
    hit(x+w*i,651,w,66,()=>laneOrder(i),'Lane '+i);
    slab(x+w*i,655,w,52,sel?mint:'#273151',ink,10,3,2);
    txt(i===0?'LEFT':i===n-1?'RIGHT':'MID',x+w*(i+.5),681,25,sel?ink:paper,'center','d')
  }
  const bx=126,fx=W-126;
  // Keep the controls in the two lower corners. The collector and
  // moving rivals must be visible at both ends of the player rail.
  function pad(x,name,caption,col,type,active,action){
    const y=type==='key'?529:622,dx=x-66,dy=y+38;
    hit(x-108,y-3,216,84,action,name);
    slab(x-106,y,212,76,active?'#214d61':'#11172e',ink,13,5,5,false);
    slab(x-102,y+3,204,69,null,col,11,2,0,false);
    disc(dx,dy,27,active?col:'#293354',ink,4);
    arc(dx,dy,27,0,TAU,col,2);
    if(type==='key'&&p.cd>0)arc(dx,dy,27,-PI/2,-PI/2+TAU*(1-p.cd/p.maxCd),mint,5);
    icon(type,dx,dy,15,active?ink:col);
    roar(name,x+27,y+27,31,paper,119,-.04);
    txt(caption,x+27,y+55,19,col,'center','d',118)
  }
  let inReach=p.active!=='burst'||hypot(sim.ball.x-p.x,sim.ball.z-p.z)<=sim.R+1;
  const full=p.active==='quick'&&p.magazine>=p.capacity;
  pad(bx,p.active==='quick'?'QUICK':kit[p.active][0].toUpperCase(),p.cd>0?Math.ceil(p.cd)+'s':full?'FULL':p.active==='quick'?'RELOAD':inReach?'TAP':'TOO FAR',p.cd>0||!inReach||full?muted:gold,'key',p.haste>0,cast);
  railHud(p,bx);
  magazineHud(p,fx);
  pad(fx,'FIRE',p.reloadLeft>0?'RELOADING':'HOLD',p.reloadLeft>0?gold:mint,'track',tracking()&&!p.reloadLeft,'fire');
  let note=p.jam>0?'LAUNCHERS JAMMED':clock<bannerEnd?banner:'';
  if(note) {
    let width=min(440,note.length*15+66);
    slab(mid-width/2,521,width,49,ink,gold,10,3,4,false);
    txt(note,mid,544,27,gold,'center','i',width-22)
  }
}
function formatTime(t){return floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')}
