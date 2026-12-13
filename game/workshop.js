// Mount catalogue and loadout editor. The same indices are used by the simulation,
// the 3D deck, and each saved preset. Front is always row zero.
function glyph(id,x,y,r){
  if(!modules[id])return;
  const t=modules[id][2],light=tint(t,.5),shade=tint(t,-.51),edge='#080f20';
  c.save();c.translate(x,y);c.scale(r/30,r/30);c.lineJoin='round';
  const pack=(x,y,w,h,f=t)=>panel(x,y,w,h,f,edge,Math.min(4,w/4),2.4);
  if(id==='venom'){
    pack(-8,-24,16,13,shade);
    disc(12,-18,7,null,light,3);pack(-15,-19,25,10,light);
    poly([[-13,-11],[12,-11],[21,3],[16,21],[0,25],[-16,21],[-21,3]],t,edge,3);
    clanBadge(0,8,16,light);
    disc(-16,-15,2.5,paper);disc(23,-11,3,t,edge,1.6)
  }else if(id==='frost'){
    poly([[0,-27],[9,-13],[6,-5],[19,-8],[25,5],[10,5],[0,26],[-10,5],[-25,5],[-19,-8],[-6,-5],[-9,-13]],shade,edge,3);
    for(let k=0;k<6;k++){
      line([[0,0],[0,-23]],t,4);
      line([[-6,-18],[0,-12],[6,-18]],light,3);c.rotate(PI/3)
    }
    disc(0,0,7,paper,edge,2)
  }else if(id==='tesla'){
    pack(-19,14,38,10,shade);pack(-9,-9,18,27,t);
    for(let j=0;j<3;j++)pack(-14,j*7-3,28,5,shade);
    disc(0,-13,11,t,edge,3);disc(-3,-16,4,paper);
    for(let side of [-1,1]){
      line([[side*15,-21],[side*23,-14],[side*16,-7],[side*25,3]],edge,7);
      line([[side*15,-21],[side*23,-14],[side*16,-7],[side*25,3]],light,3)
    }
  }else if(id==='flame'){
    poly([[-20,8],[-14,-13],[-8,-4],[0,-26],[12,-12],[14,-17],[21,7],[14,19],[0,25],[-13,20]],t,edge,3);
    poly([[-12,11],[-6,0],[0,6],[6,-10],[12,12],[7,20],[-7,20]],gold);
    poly([[-5,15],[1,6],[5,16],[0,22]],paper)
  }else if(id==='drum'){
    pack(-18,-25,36,17,shade);pack(-13,-21,26,10,t);
    disc(0,5,20,t,edge,3);disc(0,5,14,shade,edge,2);
    for(let j=0;j<7;j++)disc(cos(j*TAU/7)*10,5+sin(j*TAU/7)*10,3,light);
    disc(0,5,4,edge)
  }else if(id==='loader'){
    disc(3,1,20,shade,edge,3);arc(3,1,14,-PI*.75,PI*.72,light,3);
    for(let j of [-1,0,1])line([[-24,j*8],[-14,j*8]],t,4);
    icon('key',4,0,16,gold)
  }else if(id==='reserve'){
    pack(-12,-22,24,13,light);pack(-24,-14,48,36,t);pack(-20,-10,40,28,shade);
    for(let x of [-11,0,11]){
      poly([[x-4,10],[x-4,-2],[x,-8],[x+4,-2],[x+4,10]],light,edge,1.6);
      rect(x-4,11,8,3,gold)
    }
  }else if(id==='hauler'){
    c.drawImage(unitArt('Runner',false,t),-29,-30,50,50);
    pack(-3,3,29,21,gold);
    for(let i=0;i<3;i++)pack(1+i*8,7,5,13,edge)
  }else if(gun(id)){
    const thick=id==='heavy',twin=id==='dartgun';
    pack(-19,1,38,23,shade);
    for(let k of twin?[-10,10]:[0]){
      const w=thick?14:twin?6:9;
      pack(k-w,-23,w*2,40,light);pack(k-w-2,-24,w*2+4,11,t);pack(k-w+2,-10,w*2-4,18,'#2d4562')
    }
    pack(-18,6,36,15,t);rect(-8,11,16,4,edge)
  }else if(id==='shield'||id==='plate'){
    if(id==='shield'){
      poly([[-24,-16],[0,-26],[24,-16],[20,9],[0,26],[-20,9]],t,edge,3);
      poly([[-17,-12],[0,-18],[17,-12],[13,6],[0,17],[-13,6]],shade,edge,2);
      line([[-9,-3],[0,4],[9,-3]],paper,4)
    }else{
      for(let y of [-22,-10,2]){poly([[-24,y],[0,y-3],[24,y],[20,y+13],[0,y+21],[-20,y+13]],y===2?t:shade,edge,3);line([[-16,y+5],[0,y+9],[16,y+5]],light,3)}
    }
  }else if(id==='prism'){
    pack(-22,9,44,15,shade);pack(-10,-5,20,24,t);
    disc(0,-7,18,t,edge,3);disc(0,-7,12,edge);disc(0,-7,7,red);disc(-2,-10,3,paper)
  }else if(id==='coil'){
    for(let j=0;j<3;j++)el(0,12-j*12,19,9,shade,t,4);
    crystal(0,-11,12)
  }else if(id==='mill'){
    pack(-22,-14,44,37,shade);pack(-13,-17,26,31,edge);crystal(0,-7,16);
    line([[-17,18],[17,18]],t,4);
  }else if(id==='cooler'){
    disc(0,0,23,shade,edge,3);for(let j=0;j<5;j++){
      c.rotate(TAU/5);poly([[0,0],[-9,-11],[-4,-20],[7,-18]],light,edge,1.8)
    }
    disc(0,0,6,edge);disc(0,0,3,t)
  }else if(id==='relay'){
    for(let j=0;j<4;j++){c.rotate(PI/2);rect(-3,-28,6,18,t)}
    disc(0,0,19,shade,edge,3);icon('key',0,0,16,light)
  }else if(id==='beacon'){
    pack(-19,9,38,14,t);pack(-5,-12,10,25,t);disc(0,-11,7,light,edge,2);
    for(let side of [-1,1]){c.scale(side,1);for(let i=0;i<2;i++)arc(0,-10,14+i*9,-.66,.66,t,3.5);c.scale(side,1)}
  }else if(id==='nest'){
    pack(-24,-23,48,47,shade);
    for(let j of [-1,1])for(let k of [-1,1]){disc(10*j,10*k,9,edge);disc(10*j,10*k,5,light)}
  }
  c.restore()
}
function neighbors(i,j){return abs(i%5-j%5)+abs(floor(i/5)-floor(j/5))===1}
function partStatus(id){
  const [name,level,cost]=kit[id];
  return availableGear(id)?'':level>rank()?'R'+level:String(cost)
}
const rackTags={
  venom:'POISON',frost:'SLOW',tesla:'AUTO ARC',flame:'AUTO FIRE',
  drum:'+12 ROUNDS',loader:'−0.25s',reserve:'40% ONCE',hauler:'DELIVERY'
};
function chooseRack(i){
  tab=0;placingPart=true;preview=false;
  if(!racks[i][1].includes(partPick))partPick=racks[i][1][0]
}
function workshopRack(x,w){
  const group=racks.findIndex(([,parts])=>parts.includes(partPick)),bw=(w-12)/3;
  racks.forEach(([name],i)=>button(name,x+i*(bw+6),193,bw,49,()=>chooseRack(i),group===i?gold:'',24));
  const cols=group?2:4,big=cols===2,cw=(w-6*(cols-1))/cols,ch=big?115:74;
  racks[group][1].forEach((id,i)=>{
    const l=x+(i%cols)*(cw+6),y=253+floor(i/cols)*(ch+7),status=partStatus(id);
    const accent=modules[id][2],sel=partPick===id,fitted=profile.grid.includes(id);
    const hover=hit(l,y,cw,ch,()=>{partPick=id;placingPart=true},'part '+id);
    panel(l,y,cw,ch,sel?'#164049':hover?'#253758':'#151f3b',sel?accent:'#3b5076',9,sel?3:1.5);
    if(big){
      const plate=[[l+4,y+11],[l+11,y+4],[l+cw*.38,y+4],[l+cw*.24,y+ch-4],[l+4,y+ch-4]];
      c.save();poly(plate,tint(accent,-.63));cropPoly(plate);
      rays(l+cw*.15,y+ch/2,180,21,'#ffffff26',i+8,.05);
      tone(l,y,cw*.4,ch,ink,.39,8,.19);c.restore();
      glyph(id,l+cw*.16,y+ch/2,min(43,cw*.16));
      const ax=l+cw*.37;
      txt(rackTags[id],ax,y+21,18,accent,'left','d',cw*.53);
      txt(kit[id][0].toUpperCase(),ax,y+52,29,paper,'left','i',cw*.59);
      const state=status?(status[0]==='R'?'RANK '+kit[id][1]:status+' SCRAP'):fitted?'FITTED':'READY';
      txt(state,ax,y+89,20,status?(status[0]==='R'?muted:gold):mint,'left','d',cw*.39);
      icon('key',l+cw-36,y+88,11,gold);txt(modules[id][0],l+cw-13,y+88,19,paper,'right','d')
    }else{
      glyph(id,l+cw*.47,y+28,24);
      txt(kit[id][0],l+cw/2,y+58,21,paper,'center','d',cw-10);
      if(status)txt(status,l+cw-6,y+15,17,status[0]==='R'?muted:gold,'right','d');
      else if(fitted)icon('check',l+cw-14,y+15,10,mint)
    }
  })
}
function workshop(){
  const l=29,lw=(W-79)*.49,r=l+lw+21,rw=W-r-29;
  const bank=power(profile.grid),budgetNow=budget(profile.xp);
  icoButton('back',60,56,()=>backTo==='jobs'?go('jobs'):home(),31);
  slab(108,25,min(246,W*.193),57,gold,ink,12,4,4);txt('WORKSHOP',108+min(246,W*.193)/2,52,42,ink,'center','i',min(211,W*.169));
  const startX=clamp(W*.31,325,515),tw=min(136,(W-startX-360)/3-8);
  for(let i=0;i<3;i++)button('RIG '+(i+1),startX+i*(tw+8),25,tw,57,()=>selectRig(i),profile.rig===i?mint:'',25);
  statsBar(W-336,23);
  line([[l,105],[W-l,105]],'#53608b',1.4);
  panel(l,125,lw,566,'#111a32',ink,14,5);hazard(l+14,181,lw-28,6,'#7c6741',ink,18);
  icon('key',l+31,161,15,gold);
  txt('POWER   '+bank+' / '+budgetNow,l+55,160,26,paper,'left','d',166);
  const meterW=lw-232;
  for(let i=0;i<budgetNow;i++)rect(l+205+i*meterW/budgetNow,152,meterW/budgetNow-2,16,i<bank?(bank===budgetNow?gold:mint):'#34465f');
  const cw=(lw-46)/5;
  if(!preview){
    const g=profile.grid;
    for(let i=0;i<15;i++){
      const x=l+14+cw*(i%5)+i%5*4,y=198+floor(i/5)*98,id=g[i],on=slot===i;
      const lit=id&&modules[id][2];
      const relay=(id==='relay'&&g.some((v,n)=>gun(v)&&neighbors(i,n)))||
        (gun(id)&&g.some((v,n)=>v==='relay'&&neighbors(i,n)));
      const over=hit(x,y,cw,92,()=>{slot=i;tab=0;if(id&&!placingPart)partPick=id},'slot '+i);
      let drop=dragging&&inside(dragging.xy,{x,y,w:cw,h:92});
      panel(x,y,cw,92,on?'#22434e':over||drop?'#274261':id?'#1e2a4b':'#0b132b',on||drop?mint:relay?gold:id?'#586889':'#2e4064',8,on?3:1.5);
      if(id){
        glyph(id,x+cw/2,y+35,29);
        txt(kit[id][0],x+cw/2,y+73,20,lit,'center','d',cw-5);
        if(relay)icon('key',x+cw-11,y+14,10,gold)
      }else{
        line([[x+cw/2-9,y+44],[x+cw/2+9,y+44]],on?mint:'#3c5273',3);
        line([[x+cw/2,y+35],[x+cw/2,y+53]],on?mint:'#3c5273',3)
      }
    }
  }else{
    let x=l+lw/2;
    for(let k=1;k<4;k++)el(x,371,lw*.14*k,24*k,null,'#45547e',1.8);
    let dummy={a:0,x:0,z:0,aim:sin(clock*1.3)*.23,id:0,grid:profile.grid,reload:Array(15).fill(0),shields:Array(15).fill(0)};
    collector(dummy,(px,z,h)=>[x+px*lw/8*(1+.062*z),437+z*39-h*30,46],true);
  }
  const cap=ThornSim.magazineCapacity(profile.grid),secs=ThornSim.reloadSeconds(profile.grid);
  const readout='MAGAZINE   '+cap+'    /    RELOAD   '+secs+'s';
  if(preview)txt(readout,l+lw/2,515,22,mint,'center','d',lw-28);
  else{
    txt(readout,l+17,515,22,mint,'left','d',lw*.53);
    txt('Drag parts to fit',l+lw-17,515,20,muted,'right','p',lw*.38)
  }
  let bw=(lw-46)/3;
  button(preview?'EDIT GRID':'VIEW RIG',l+15,542,bw,56,()=>{preview=!preview},preview?mint:'',23);
  button('REMOVE',l+23+bw,542,bw,56,()=>{removePart();preview=false},'',23);
  button('UNDO',l+31+2*bw,542,bw,56,()=>{undoEdit();preview=false},'',23);
  let crew=ThornSim.branches[profile.branch];
  const y=617;
  const over=hit(l+15,y,lw-30,59,()=>army('garage'),'Army');
  panel(l+15,y,lw-30,59,over?'#3c3561':'#202a4c','#675b97',9);
  c.drawImage(unitArt(profile.branch,false,mint),l+24,y,58,58);
  txt('ARMY   /   '+crew.name.toUpperCase(),l+92,y+28,24,paper,'left','d',lw-152);
  icon('arrow',l+lw-45,y+29,15,violet);
  const w=(rw-24)/4;
  for(let i=0;i<4;i++)button(categories[i].toUpperCase(),r+i*(w+8),125,w,58,()=>{
    tab=i;placingPart=false;if(!i)preview=false
  },i===tab?mint:'',26);
  if(!tab){
    workshopRack(r,rw);
    const id=partPick,t=kit[id],a=modules[id],unlocked=availableGear(id),isCurrent=profile.grid[slot]===id;
    panel(r,501,rw,190,'#111d36','#3d5374',12);
    txt(t[0].toUpperCase(),r+17,528,29,a[2],'left','i',rw*.39);
    txt(a[0]+' POWER    '+profile.grid.filter(v=>v===id).length+' / '+a[1]+' FITTED',W-47,527,21,muted,'right','d',rw*.55);
    const magazine=gun(id)?' Adds '+ThornSim.magazineCapacity([id])+' rounds.':'';
    wrap(t[3]+magazine,r+17,562,rw-32,20,paper,'left',1.14);
    let place=['FRONT','MID','REAR'][floor(slot/5)]+'  '+(slot%5+1);
    txt(place,r+18,643,25,mint,'left','d',rw*.31);
    const locked=rank()<t[1];
    button(isCurrent?'FITTED':locked?'RANK '+t[1]:unlocked?'FIT PART':'BUY & FIT   '+t[2],r+rw*.36,614,rw*.64-16,57,()=>equip(id),isCurrent||locked?'':unlocked?mint:gold,25)
  }else{
    const compact=partLists[tab].length===4,h=compact?95:111;
    partLists[tab].forEach((id,i)=>{
      const y=(compact?199:209)+i*(compact?103:125),[name,lv,cost,info]=kit[id],own=availableGear(id),cur=item()===id,locked=rank()<lv;
      let over=hit(r,y,rw,h,()=>equip(id),name);
      panel(r,y,rw,h,cur?'#164049':over?'#29375a':'#111d3b',cur?mint:'#3a4a70',10);
      txt(name.toUpperCase(),r+18,y+28,30,locked?muted:paper,'left','i',rw-158);
      wrap(info,r+18,y+(compact?58:72),rw-37,compact?18:20,muted,'left',1.12);
      txt(cur?'FITTED':locked?'RANK '+lv:own?'FIT':'BUY  '+cost,r+rw-17,y+28,22,cur?mint:locked?muted:own?paper:gold,'right','b')
    });
    if(tab===1){
      txt('Venom always fires one grenade.',r+rw/2,595,21,muted,'center','p',rw-16);
      button('AMMO UPGRADES   /   SUPPLY',r,622,rw,62,()=>chooseRack(2),gold,28)
    }else wrap('One purchase unlocks the part on every rig. Each rig saves its own gear and army.',r+9,629,rw-16,20,muted)
  }
}
function armyView(){
  const inspect=armyFrom==='pause',roster=sim.players[0].branches||{};
  const x=31,w=(W-86)*.40,cw=(w-12)/2,rx=x+w+24,rw=W-rx-31;
  let branch=ThornSim.branches[branchPick],record=inspect?roster[branchPick]:null;
  header(inspect?'FIELD ROSTER':'ARMY BRANCHES',exitArmy);
  txt(inspect?'CURRENT MATCH':'RIG '+(profile.rig+1)+'   /   '+ThornSim.branches[profile.branch].name.toUpperCase(),W-40,58,30,mint,'right','d',W*.33);
  branchIds.forEach((b,i)=>{
    const data=ThornSim.branches[b],left=x+i%2*(cw+12),top=135+floor(i/2)*188,sel=b===branchPick;
    const hover=hit(left,top,cw,175,()=>{branchPick=b},data.name);
    const picked=inspect?!!roster[b]:b===profile.branch;
    let accent=picked?mint:violet;
    panel(left,top,cw,175,sel?'#19324b':hover?'#202e50':'#111a36',sel?mint:'#3b5177',15,sel?3:1.4);
    c.save();
    cropPoly([[left+6,top+16],[left+17,top+6],[left+cw-6,top+6],[left+cw-6,top+112],[left+6,top+134]]);
    rect(left,top,cw,137,sel?mint:hover?'#6071a1':'#41547c');
    rays(left+cw/2,top+80,cw,24,'#fdfde341',i,.01);tone(left,top,cw,139,ink,.37,8,.17);c.restore();
    c.drawImage(unitArt(b,!!(inspect&&roster[b]?.evolved),mint,0,!!(inspect&&roster[b]?.path>=0)),left+cw/2-66,top+1,132,132);
    txt(data.name.toUpperCase(),left+cw/2,top+146,30,sel?mint:paper,'center','i',cw-20);
    if(picked){disc(left+cw-25,top+24,15,gold,ink,2.5);icon('check',left+cw-25,top+24,10,ink)}
  });
  panel(rx,135,rw,121,'#172448','#405478',14);
  c.drawImage(unitArt(branchPick,false,mint),rx+15,141,104,104);
  txt(branchPick.toUpperCase(),rx+137,166,34,paper,'left','i',rw-168);
  wrap(branch.desc,rx+137,205,rw-150,20,muted,'left',1.16);
  let px=(rw-16)/2;
  txt(inspect?'MATCH SPECIALIZATION':'PICK ONE PATH WHEN YOU LEVEL UP',rx+rw/2,284,21,mint,'center','b',rw-20);
  branch.paths.forEach(({title,desc},i)=>{
    let sx=rx+i*(px+16),y=310,chosen=record&&record.path===i;
    panel(sx,y,px,132,chosen?'#18464c':'#182440',chosen?mint:'#50698e',10);
    txt((i?'B   ':'A   ')+title.toUpperCase(),sx+15,y+26,25,chosen?mint:paper,'left','d',px-30);
    wrap(desc,sx+15,y+58,px-28,20,muted,'left',1.12);
    line([[sx+px/2,443],[sx+px/2,457],[rx+rw/2,457],[rx+rw/2,474]],gold,2);
  });
  let y=474;
  panel(rx,y,rw,125,'#2b2433',gold,11);
  glow(rx+70,y+62,78,gold,.23);
  c.drawImage(unitArt(branchPick,true,mint),rx+7,y+2,122,122);
  txt(branch.gear.toUpperCase()+'   →   '+branch.form.toUpperCase(),rx+143,y+30,27,gold,'left','d',rw-155);
  wrap(branch.effect,rx+143,y+70,rw-164,20,paper,'left',1.15);
  if(inspect){
    let status=record?.evolved?branch.form:record?.path>=0?branch.paths[record.path].title:record?'Recruited':'Not recruited';
    txt(status.toUpperCase(),rx+8,656,28,record?mint:muted,'left','i',rw*.54);
    button('BACK',rx+rw*.58,619,rw*.42,66,exitArmy,'',30)
  }else{
    txt('Starts with this rig',rx+3,652,22,muted,'left','p',rw*.44);
    button(branchPick===profile.branch?'EQUIPPED':'EQUIP '+branchPick.toUpperCase(),rx+rw*.46,619,rw*.54,66,assignBranch,mint,30)
  }
}
