// Controller, keyboard and touch all drive the same bounded simulation input.
const railCodes=['KeyA','ArrowLeft','KeyD','ArrowRight'],railKeys=new Set();
let railPointer=null,railTouch=0,railUntil=0,railMessage='';
function resetRail(){
  railPointer=null;railTouch=railUntil=0;railKeys.clear()
}
function railAxis(x){
  const d=x-126;
  return abs(d)<13?0:clamp(d/54,-1,1)
}
function railInput(){
  const neg=railKeys.has('KeyA')||railKeys.has('ArrowLeft');
  const pos=railKeys.has('KeyD')||railKeys.has('ArrowRight');
  return railPointer!==null?railTouch:neg||pos?Number(pos)-Number(neg):pad.move
}
function bearingTo(p,x,z){
  const dx=x-p.x,dz=z-p.z,s=sin(p.a),k=cos(p.a);
  return atan2(k*dx-s*dz,max(.02,-s*dx-k*dz))
}
// The line shows the gun axis through the playfield, not a predicted bounce.
// Project its far endpoint on the rim and bracket the gate on that bearing.
function railSight(sim,p){
  const dir=p.aim-p.a,R=sim.R,stop=2*R*cos(p.aim);
  const x=p.x+stop*sin(dir),z=p.z-stop*cos(dir),to=P(x,z,.10);
  const rival=sim.players.find(q=>q.id&&q.alive&&x*sin(q.a)+z*cos(q.a)>0&&abs(x*cos(q.a)-z*sin(q.a))<3.4);
  const col=rival?colors[rival.id]:mint;
  const start=P(p.x-.22*sin(p.a),p.z-.22*cos(p.a),.08);
  const moving=abs(p.drive)>.001&&!sim.shrink;
  c.save();
  c.setLineDash([7,10]);c.lineDashOffset=clock*60;
  line([start,to],p.reloadLeft?'#ffcb36bb':'#b4fff9ab',2.7);c.setLineDash([]);
  if((moving||aimInput||pad.aim!==null||abs(p.a)>.001)&&stop>3){
    const radius=clamp(to[2]*.45,12,23);
    for(let i=0;i<4;i++){
      let a=PI*.5*i+.13;
      arc(to[0],to[1],radius,a,a+1.19,ink,7);
      arc(to[0],to[1],radius,a,a+1.19,col,3.5)
    }
    disc(to[0],to[1],3,paper,ink,2)
  }
  if(moving||abs(p.a)>.01){
    const rail=R+.19;
    line(circle3(rail,-PI/4,PI/4,70),ink,7);
    line(circle3(rail,-PI/4,PI/4,70),'#54ecdbb5',2.4);
    for (let j=-6;j<=6;j++){
      const a=j*PI/24,len=j%3===0?.32:.16;
      line([P(rail*sin(a),rail*cos(a)),P((rail+len)*sin(a),(rail+len)*cos(a))],j%3===0?gold:mint,j%3===0?4:2)
    }
  }
  if(moving){
    // Drive sparks drift behind the trailing edge, away from the crosshair.
    const side=Math.sign(p.drive);
    for(let k=0;k<12;k++){
      const age=(sim.time*1.83+k*.618)%1,ang=p.a-side*(3.21+age*1.45)/R;
      const r=R-.16+sin(k*14)*.25;
      const [xx,yy,s]=P(r*sin(ang),r*cos(ang),age*(.35+(k%4)*.12));
      line([[xx,yy],[xx+side*s*.26*(1-age),yy+3]],k%2?mint:gold,3.8*(1-age)+.4)
    }
  }
  c.restore()
}
function railHud(p,x){
  const y=622,d=railInput(),frac=p.a/(PI*.25);
  const [sx,sy,sc]=P(sim.ball.x,sim.ball.z,sim.ball.r);
  c.save();
  if(abs(sx-x)<111+sc&&abs(sy-y-38)<40+sc)c.globalAlpha=.38;
  hit(x-108,y-3,216,84,'move','MOVE');
  slab(x-106,y,212,76,'#11172e',ink,13,5,5,false);
  slab(x-102,y+3,204,69,null,d?gold:mint,11,2,0,false);
  for(let j of [-1,1]){
    let dx=x+j*70;
    for(let i=0;i<2;i++){
      const v=dx-j*i*13;
      line([[v-j*9,y+14],[v+j*1,y+25],[v-j*9,y+36]],d*j>0?gold:mint,5)
    }
  }
  txt('MOVE',x,y+24,24,paper,'center','i');
  line([[x-79,y+54],[x+79,y+54]],'#526084',6);
  for(let f of [-1,-.5,0,.5,1])rect(x+f*78-1.3,y+48,2.6,12,muted);
  const a=x+76*frac;
  line([[x,y+54],[a,y+54]],mint,4);
  poly([[a,y+44],[a+10,y+54],[a,y+64],[a-10,y+54]],gold,ink,2);
  c.restore();
  let note=sim.time<railUntil?railMessage:p.reserve?'RESERVE   +'+p.reserve:'';
  if(!note&&sim.supply){
    const m=sim.minions.find(q=>q.kind==='Porter'&&q.hp>0);
    note=!m?'ORC   '+Math.ceil(sim.supply.wait)+'s':m.ammoBox?'AMMO INBOUND':'AMMO RUN'
  }
  if(note){
    c.save();
    const fx=W-201;
    const bright=sim.time<railUntil;
    slab(fx-99,94,198,32,bright?gold:ink,ink,8,3,0,false);
    txt(note,fx,109,21,bright?ink:gold,'center','d',162);
    c.restore()
  }
}
// Brass box silhouette is deliberately separate from a crystal's violet diamond.
function supplyBox(x,y,size){
  c.save();c.translate(x,y);c.scale(size/42,size/42);
  panel(-22,-10,44,27,'#cc6525',ink,4,4);
  panel(-23,-15,46,13,gold,ink,3,3);
  for(let j of [-13,13])rect(j-2,-14,5,30,ink);
  poly([[-2,-10],[7,-10],[1,-1],[8,-1],[-6,13],[-2,3],[-8,3]],paper,ink,1.7);
  c.restore()
}
function drawSupply(sim){
  const v=sim.supply,m=sim.minions.find(n=>n.kind==='Porter'&&n.hp>0);
  const [x,y,s]=P(v.x,v.z,.04),r=clamp(s*.61,17,35);
  const ready=!!m&&!m.ammoBox&&v.wait<=0;
  el(x,y,r*1.2,r*.51,'#261735cf',ink,5);
  el(x,y,r*1.15,r*.46,null,ready?gold:'#a77552',2.7);
  if(ready){
    glow(x,y-r*.6,r*1.7,'#ffae12',.46);
    supplyBox(x,y-r*(.68+.11*sin(clock*5)),r*1.28)
  } else for(let i of [-1,0,1])rect(x+i*r*.47-3,y-2,6,4,'#bc8950');
}
function drawPorter(m,x,y,u,v){
  const width=clamp(u*1.08,45,91);
  c.save();c.translate(x,y);
  c.rotate(.045*sin(clock*18+m.lane));
  c.drawImage(unitArt('Runner',false,'#ffc333',m.ammoBox?0:1),-width*.5,-width,width,width);
  if(m.ammoBox){
    glow(0,-width*1.08,width*.55,'#ffb531',.49);
    supplyBox(0,-width*1.06,width*.69)
  }else{
    disc(width*.34,-width*.73,width*.135,ink);
    icon('key',width*.34,-width*.73,width*.105,gold)
  }
  c.restore()
}
