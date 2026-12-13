// A fixed view behind the midpoint of the player rail. Inverting the same projection keeps
// aiming aligned through ring contractions and tablet / phone aspect changes.
let camera,ringTex,ringKey,ringTime,sceneStage;
function invalidateScene(){ringTex=ringKey=null}
function cameraAt(R) {
  let dist=R+10.8,high=12,L=hypot(dist,high);
  camera={R,L,co:dist/L,si:high/L,f:815+(12-R)*31-max(0,1260-W)*.15,wx:clamp(W/1160,.85,1.26),cy:310+(12-R)*7-max(0,1220-W)*.053};
}
function P(x,z,h=0){
  const a=camera,S=a.f/(a.L-z*a.co-h*a.si);
  return [mid+x*S*a.wx, a.cy+(z*a.si-h*a.co)*S,S]
}
function pointAt(X,Y){
  const a=camera,v=(Y-a.cy)/a.f,z=a.L*v/(a.si+v*a.co||.001);
  return [(X-mid)*(a.L-z*a.co)/(a.f*a.wx),z]
}
function circle3(r,a=0,b=TAU,n=112,h=0) {
  let pts=[];for(let i=0;i<=n;i++){let t=a+(b-a)*i/n;pts.push(P(sin(t)*r,cos(t)*r,h))}return pts
}
// Scrapjaw Pit. The skyline, stands and press textures are drawn once per resize.
function sky(){
  const rnd=rng(642),cx=mid;
  c.lineJoin='round';c.lineCap='round';
  rect(0,0,W,H,'#100f27');
  rect(0,0,W,218,grad(0,0,0,210,'#ed3631','#ff7b18','#ffdf47'));
  rays(cx,182,W*.84,59,'#ffbb2999',589,.01);
  rays(cx,164,W*.92,33,'#fff496aa',588,.01);
  tone(0,0,W,178,'#bc102d',.52,9,.17);
  disc(cx,150,123,'#ffed8c');
  disc(cx,150,110,ivory);
  for(let i=0;i<36;i++){
    let x=rnd()*W,y=rnd()*126,w=rnd()*160+37;
    poly([[x-w*.4,y],[x+w,y-1],[x+w*.55,y+2+rnd()*3],[x,y+3]],rnd()<.5?'#ffffbf9d':'#fc6436a1')
  }
  // Distant red mills, black gantries, stacks and cable lines.
  for(let layer=0;layer<2;layer++){
    let x=-50;
    while(x<W){
      let a=.55+.5*abs(x-mid)/mid,h=150+layer*25-rnd()*78*a,w=15+29*rnd(),f=layer?'#52234e':'#d94a38';
      poly([[x,h],[x+w,h-9],[x+w,200],[x,200]],f);
      rect(x+3,h-14,4,25,f);
      if(rnd()<.44){
        rect(x+w*.54,h-24,9,27,f);rect(x+w*.54-2,h-23,13,4,f)
      }
      if(layer)for(let j=4;j<w-5;j+=8)if(rnd()<.58)rect(x+j,h+5,4,9,'#fe814a');
      x+=w+1
    }
  }
  function smoke(x,y){
    for(let i=0;i<10;i++){
      let X=x+7.5*i,Y=y-i*9,r=4+i*2.1;
      disc(X,Y,r,'#342042',ink,2.6);
      arc(X,Y,r-2,.5,2.52,'#a4345b',2.7);
    }
  }
  function stack(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    smoke(0,0);
    poly([[-9,0],[8,0],[14,145],[-16,145]],'#20132b',ink,4);
    rect(-13,-3,26,8,ink);rect(-9,3,3,135,scarlet);
    for(let k=0;k<3;k++){rect(-12,13+k*29,24,3,ink);rect(-12,10+k*29,17,2,'#b9474b')}
    c.restore()
  }
  function flag(x,y,s,col){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.105);
    line([[0,85],[0,0]],ink,5);
    let p=[[1,2],[33,-2],[65,5],[50,13],[62,17],[48,24],[55,33],[31,29],[2,35]];
    poly(p,col,ink,3);
    clanBadge(24,16,14,ivory);
    c.restore()
  }
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    stack(mid*.385,side===1?70:49,1);
    stack(mid*.434,side===1?84:67,.8);
    stack(mid*.848,35,1.2);
    stack(mid*.915,26,.89);
    let x=mid*.68;
    line([[x+2,66],[x-17,184],[x+24,184],[x+10,68]],ink,7);
    for(let j=0;j<5;j++)line([[x-2-j*2,68+j*20],[x+12+j*2,80+j*20],[x-9-j*2,93+j*20]],ink,3.5);
    poly([[x+26,79],[x+21,49],[x-4,41],[x-122,19],[x-120,26],[x-29,60],[x-24,76]],ink);
    poly([[x-22,64],[x-19,51],[x-8,55],[x-6,65]],'#f34930');
    line([[x-112,23],[x-112,63]],ink,3);arc(x-112,66,6,-2,1.2,ink,4);
    for(let j of [-1,1])line([[x-112,64],[x-112+j*11,76],[x-112+j*6,88]],ink,4);
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(x+9,51+j*8);c.quadraticCurveTo(mid*.54,171+j*12,mid*.388,84+j*6);
      c.strokeStyle=ink;c.lineWidth=j?1:3;c.stroke()
    }
    const band=x=>157-58*(x/mid)**2;
    let linePts=Array.from({length:66},(_,j)=>[mid*j/65,band(mid*j/65)]);
    poly([...linePts,[mid,H],[0,H]],'#19122c');
    for(let j=0;j<4;j++){
      let u=mid*(.24+j*.215);
      flag(u,band(u)-57-rnd()*15,.72+.36*rnd(),[mint,scarlet,gold,ivory][j])
    }
    // Rows of little ears, tusks, helmets and raised fists.
    for(let row=0;row<7;row++){
      let x=0;
      while(x<mid+9){
        let y=band(x)-6-rnd()*13+row*14;
        let a=row%2?'#321c42':'#521c46';
        let r=5+3*rnd(),hi=rnd()>.55?'#f55839':'#ffa739';
        if(rnd()<.2){
          poly([[x-2,y],[x-6,y-18],[x-2,y-18],[x+2,y]],ink);
          rect(x-10,y-21,9,8,ink);rect(x-9,y-21,7,2,hi)
        }
        poly([[x-r,y-r*.3],[x-1.7*r,y-r],[x-1.1*r,y+.4*r],[x,y+r],[x+1.1*r,y+.4*r],[x+1.7*r,y-r],[x+r,y]],ink);
        disc(x,y,r,a,ink,2);arc(x,y,r-1,3.44,5.59,hi,1.5);
        if(rnd()>.12){rect(x-4,y,2.5,1.7,ivory);rect(x+1,y,2.5,1.7,gold)}
        x+=r*2+2
      }
    }
    for(let z of [54,112,147]){
      const ledge=linePts.map(([x,y])=>[x,y+z]);
      line(ledge,ink,17);line(ledge,scarlet,5);line(ledge.map(([x,y])=>[x,y-4]),'#ff9949',2)
    }
    c.restore()
  }
  rect(0,290,W,H-290,grad(0,290,0,650,'#11142b00','#08091bed','#080819'));
  tone(0,237,W,H-237,'#7664aa',.23,9,.16);
  for(let k of [-1,1]){
    c.save();c.translate(k<0?0:W,0);c.scale(-k,1);
    for(let i=0;i<15;i++){
      let y=406+i*24;
      poly([[0,y],[mid*.45,y+200],[0,y+13]],i%3?'#292343':'#4a2040')
    }
    for(let j=0;j<3;j++){
      let x=mid*.03+j*23;
      line([[x,219],[x+17,236],[x,254]],ink,14);line([[x,219],[x+17,236],[x,254]],gold,7)
    }
    c.restore()
  }
}
// Gauntlet panoramas are printed once into the same background canvas as
// Scrapjaw Pit. No random draws, moving flashes or particles during play.
function ironLeagueSky(rnd){
  rect(0,0,W,228,grad(0,0,0,179,'#170959','#3945c6','#b044f1','#fc86ff'));
  rays(mid,161,W*.84,41,'#906aff7c',768,.01);
  tone(0,0,W,180,'#2a1154',.58,8,.156);
  for(let i=0;i<89;i++){
    let x=rnd()*W,y=rnd()*118;
    if(i%15)disc(x,y,.5+rnd()*1.05,'#b8dffb');
    else star(x,y,4,8,4,'#fffbe1','',0,i,.24)
  }
  // An offset moon behind long wind-sheared clouds. Keep the crest clear of
  // the centre health banner even on narrow screens.
  const mx=mid-min(mid*.195,148),my=74,r=62;
  glow(mx,my,r*2.65,'#48dbff',.7);
  disc(mx,my,r+5,'#94cbff');disc(mx,my,r,'#eaffff');
  poly([[mx-47,60],[mx-39,43],[mx-21,28],[mx-12,29],[mx-27,40],[mx-38,59]],'#a4def8');
  for(let [x,y,R] of [[24,-36,11],[33,-22,5],[13,-27,4],[-27,28,13],[-11,16,7],[8,35,7]]){
    disc(mx+x,my+y,R,'#b4e2ff');
    arc(mx+x,my+y,R,3.55,5.16,'#8abff8',2.3)
  }
  for(let i=0;i<2;i++){
    let x=mx-73+107*i,y=75+21*i;
    poly([[x-102,y+6],[x+59,y-15],[x+27,y-6],[x+81,y-9],[x+17,y+5]],'#473ec8ba')
  }
  // A skyline of stacked steel pylons with charged ceramic insulators.
  for(let x=-19;x<W;x+=19+rnd()*35){
    let y=105+rnd()*44,w=33+rnd()*30;
    rect(x,y,w,90,'#392a89');
    rect(x+7,y-14,4,16,'#392a89');
    for(let u=6;u<w-5;u+=8)if(rnd()>.43)rect(x+u,y+4,4,11,'#8edbff')
  }
  function pylon(x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    line([[-21,121],[-5,9],[5,9],[21,121]],ink,8);
    for(let j=0;j<4;j++){
      let u=j*26+24,v=7+j*3;
      line([[-v,u],[v,u+10],[-v-2,u+23]],ink,5);
      poly([[-23,u-9],[23,u-9],[14,u-3],[-15,u-3]],'#3f34a5',ink,3);
      line([[-18,u-8],[16,u-8]],'#6deafa',2.8)
    }
    line([[0,-13],[0,14]],ink,7);
    el(0,6,16,4,'#85f8ff',ink,3);
    disc(0,-11,6,'#edffff',ink,3);c.restore()
  }
  function flash(x,y,k,turn){
    c.save();c.translate(x,y);c.scale(turn?-k:k,k);
    const trunk=[[-74,-125],[-20,-88],[-30,-78],[14,-54],[-4,-49],[16,-39],[0,0],[35,-44],[19,-50],[47,-57],[-6,-86],[4,-96],[-52,-125]];
    const fork=[[19,-53],[73,-92],[62,-74],[117,-91],[54,-66],[55,-78],[21,-44]];
    glow(0,-10,88,'#8a97ff',.87);
    if(turn){
      let vein=[[16,-47],[62,-75],[54,-54],[104,-72],[91,-59],[150,-74]];
      line(vein,'#351266',8);line(vein,'#7feaff',4);line(vein,'#fbffff',2)
    }
    poly(fork,'#e9fbff','#553aea',4);
    poly(trunk,'#59eeff','#231967',6);
    poly([[-68,-125],[-14,-90],[-24,-81],[24,-54],[3,-49],[21,-41],[0,0],[31,-43],[13,-50],[41,-56],[-12,-85],[-1,-96],[-58,-125]],'#f6ffff');
    star(0,0,25,18,9,'#b6fbff','',0,49,.24);
    disc(0,0,6,'#ffffff');
    c.restore()
  }
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    for(let i=0;i<3;i++){
      const near=i===0&&side===1;
      let offset=near?min(mid*.293,199):mid*(.33+i*.28),hi=(i===0?100:71)-7*side;
      for(let j=0;j<2;j++){
        c.beginPath();c.moveTo(offset,hi+13+j*7);
        c.quadraticCurveTo(offset+mid*.13,164+7*j,offset+mid*.28,79+8*j);c.strokeStyle='#110f3a';c.lineWidth=2.7;c.stroke()
      }
      pylon(offset,hi,i===0?1.03:.86);
      flash(offset,hi-(i===0?11:9),i===0?(near?1.02:1):.76,near)
    }
    c.restore()
  }
  // Edged storm clouds over the two corners.
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    for(let j=0;j<9;j++){
      let x=mid*(.44+j*.09),y=-24+22*rnd(),rad=rnd()*29+40;
      disc(x,y,rad,'#221757','#100d32',4);
      arc(x,y,rad-4,1.05,2.41,'#7459f7',5)
    }
    c.restore()
  }
}
// Alternating open and edge-on chain links. The whole run is part of the
// sky plate, including the foundry reflection on each link.
function furnaceChain(x0,y0,x1,y1,sag,k){
  const dx=x1-x0,dy=y1-y0;
  const n=max(2,round((hypot(dx,dy)+abs(sag)*.83)/(14*k)));
  for(let i=0;i<=n;i++){
    let t=i/n;
    c.save();c.translate(x0+dx*t,y0+dy*t+4*sag*t*(1-t));
    c.rotate(atan2(dy+4*sag*(1-2*t),dx));
    c.scale(k,k);
    if(i%2){
      line([[-9,0],[9,0]],ink,9);line([[-8,1],[8,1]],'#873039',3.5);
      line([[-7,2],[6,2]],'#ff8b34',1.5)
    }else{
      el(0,0,10,6,null,ink,7);arc(0,0,7.9,.19,2.92,'#bf452c',1.7);
      line([[-5,-5],[5,-5]],'#644362',1.7)
    }
    c.restore()
  }
}
function grindmawSky(rnd){
  rect(0,0,W,247,grad(0,0,0,174,'#60081e','#f23820','#ff9719','#fff171'));
  rays(mid,179,W*.88,69,'#ffe46866',321,.005);
  tone(0,0,W,183,'#9f1230',.48,9,.19);
  function plume(x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    poly([[-59,5],[-44,-46],[-41,-27],[-32,-92],[-14,-45],[-13,-74],
      [13,-133],[9,-98],[20,-77],[27,-89],[30,-50],[43,-71],[41,-32],[53,-44],[62,6]],'#ffaa14');
    poly([[-48,5],[-31,-68],[-23,-30],[-2,-64],[7,-103],[17,-47],
      [25,-58],[26,-19],[37,-40],[43,5]],'#ffe955');
    poly([[-28,6],[-26,-36],[-15,-26],[3,-69],[17,-16],[22,-25],[31,5]],'#fffbd7');
    c.restore()
  }
  function chute(x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    // Iron mould, molten metal and alternating caution plates.
    poly([[-49,-126],[48,-126],[45,-18],[31,5],[-35,6],[-49,-21]],'#331331',ink,6);
    rect(-38,-96,7,74,'#93203a');rect(14,-103,19,86,'#54142b');
    poly([[-46,-23],[43,-23],[31,9],[-30,9]],'#6e2130',ink,5);
    hazard(-43,-21,86,11,'#c64324',ink,24);
    for(let t of [-1,1])boltHead(34*t,-34,6);
    glow(1,55,69,'#fe5804',.95,1.64);
    poly([[-24,0],[26,0],[20,43],[25,98],[28,153],[-24,153],[-18,38]],'#ff6310','#8b161f',3);
    poly([[-19,1],[20,1],[12,35],[21,147],[-16,147],[-10,37]],'#ffd724');
    poly([[-13,1],[11,1],[5,35],[6,132],[-7,68],[-5,29]],'#fff595');
    line([[-20,1],[21,1]],'#fffcea',3.6);
    c.restore()
  }
  for(let x=-30;x<W;x+=rnd()*51+23){
    const h=56+rnd()*73,w=17+38*rnd();
    rect(x,h,w,160,'#a21b26');
    rect(x-3,h,7+w,6,'#6e122b');
    for(let i=4;i<w-6;i+=10)rect(x+i,h+12,4,40,'#ffab24')
  }
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    plume(mid*.16,145,1.08);
    plume(mid*.53,147,.78);plume(mid*.85,133,1.03);
    chute(mid*.35,54+4*side,.94);
    chute(mid*.71,45-6*side,1.2);
    // Furnace doors with tusk-like cut-outs.
    for(let j=0;j<3;j++){
      let x=mid*(.25+.285*j),y=110+rnd()*7;
      poly([[x-66,y-19],[x-50,y-33],[x+15,y],[x+22,y-14],[x+47,y+1],[x+47,y+64],[x-63,y+65]],'#37102a',ink,4);
      poly([[x-54,y-21],[x-13,y+9],[x-52,y+2]],'#ff8712',ink,3);
      poly([[x-53,y-14],[x-21,y+6],[x-43,y-1]],'#fffc9d')
    }
    furnaceChain(mid*.135,-16,mid*.54,-19,72,1.14);
    furnaceChain(mid*.43,-28,mid*1.13,-3,126,1.39);
    furnaceChain(mid*.53,-34,mid*.47,143,0,1.24);
    c.restore()
  }
  // Small hot chips bend toward the exhaust flues.
  for(let i=0;i<149;i++){
    const x=rnd()*W,y=rnd()*160,w=1+rnd()*2.4;
    poly([[x,y],[x+w,y+1],[x+3*w,y-3.7*w]],i%3===1?'#ff683a':'#fff389')
  }
}
// Curved spectator boxes in the storm, furnace grates in the boss pit.
function leagueBackdrop(hot){
  const rnd=rng(hot?31459:7301);
  c.lineJoin=c.lineCap='round';
  rect(0,0,W,H,grad(0,194,0,H,hot?'#6f1728':'#3833a5',hot?'#330e21':'#100d34','#080819'));
  if(hot)grindmawSky(rnd);else ironLeagueSky(rnd);
  const accent=hot?'#ff7326':'#63ebff',dark=hot?'#4c162d':'#1c2261',light=hot?'#fff166':'#ccedff';
  const band=x=>155-54*((x-mid)/mid)**2;
  const edge=Array.from({length:129},(_,i)=>[W*i/128,band(W*i/128)]);
  poly([...edge,[W,280],[0,280]],ink,ink,5);
  if(hot){
    for(let x=0;x<W;x+=43){
      const y=band(x)+5;
      rect(x,y,36,95,grad(0,y,0,y+95,'#7b102c','#ff5508','#ffd348'));
      poly([[x,y],[x+35,y],[x+23,y+32],[x+11,y+37]],'#4c1425',ink,4);
      rect(x+9,y+55,4,39,'#fff276');
      rect(x+21,y+42,5,52,'#ffbd22')
    }
  }else{
    for(let row=0;row<6;row++)for(let x=5;x<W;x+=14+rnd()*7){
      const y=band(x)+row*15+rnd()*8;
      if(rnd()<.27){
        line([[x,y],[x-6,y-21]],ink,5);
        rect(x-10,y-25,8,7,ink);rect(x-9,y-25,7,2,accent)
      }
      poly([[x-11,y-8],[x,y-5],[x+12,y-8],[x,y+8]],ink,ink,3);
      disc(x,y,6.5,row%2?'#261e6d':'#431e80',ink,1.8);
      arc(x,y,5.8,3.6,5.6,rnd()<.42?'#b15aff':accent,1.9);
      rect(x-4,y,2,1.7,ivory);rect(x+1,y,2,1.7,light)
    }
  }
  for(let z of [43,95,129]){
    const rail=edge.map(([x,y])=>[x,y+z]);
    line(rail,ink,17);line(rail,accent,4);line(rail.map(([x,y])=>[x,y-3]),light,1.5)
  }
  for(let side of [-1,1]){
    c.save();c.translate(side<0?0:W,0);c.scale(-side,1);
    // The angled buttresses continue below the playing surface, so a
    // contraction reveals more machinery without moving any foreground art.
    for(let j=0;j<9;j++){
      const x=-39+j*67,y=229+24*j;
      poly([[x,y],[x+45,y+14],[x+165,H],[x+31,H]],'#0c0b20',ink,4);
      line([[x+2,y+9],[x+37,y+23],[x+140,H]],dark,7);
      line([[x+4,y+21],[x+35,y+37],[x+135,H]],accent+'7a',2)
    }
    for(let j=0;j<3;j++){
      const x=18+j*48,y=244+8*j;
      const shape=hot?[[x-10,y],[x+29,y+7],[x+13,y+46],[x+9,y+17]]:
        [[x+13,y-9],[x+34,y-7],[x+16,y+13],[x+31,y+13],[x,y+44],[x+10,y+21],[x-3,y+21]];
      poly(shape,accent,ink,4);
      line(shape.slice(0,2),light,2)
    }
    if(hot){
      furnaceChain(-34,323,mid*.59,325,117,1.71);
      furnaceChain(-39,455,mid*.53,529,71,1.19);
      glow(mid*.22,478,265,'#ff4216',.3,.84);
      for(let j=0;j<90;j++){
        const x=rnd()*mid*.57,y=306+rnd()*346,w=1+rnd()*1.7;
        poly([[x,y],[x+w,y+1],[x+2*w,y-4*w]],j%4?'#f04720':'#ffba34')
      }
    }else{
      for(let j=0;j<7;j++){
        const y=346+j*36;
        poly([[0,y],[mid*.36,y+101],[mid*.3,y+119],[mid*.68,y+211],[mid*.23,y+115],[mid*.26,y+103],[0,y+15]],j%2?'#2f2378':'#264faa')
      }
    }
    c.restore()
  }
  rect(0,361,W,H-361,grad(0,361,0,H,'#08091200','#08091a39','#080918f2'));
  tone(0,239,W,H-239,'#080b23',.57,8,.16)
}
// Later Gauntlet rounds reuse exactly two canvases, including in endless play.
// Each skyline has one large silhouette on either side of the rival's nameplate.
const pitStyles={
  4:{sky:['#112b3c','#67b53e','#dfff42'],floor:['#314f43','#254338','#1a3234','#121c2c'],rim:'#9fef32',shine:'#f5ff85',shadow:'#163737',inlay:[[-10,0],[10,0],[8,5],[4,5],[0,10],[-4,5],[-8,5]]},
  5:{sky:['#238dc0','#ffcb87','#ff7b41'],floor:['#715141','#543b3d','#3d3035','#232033'],rim:'#ec8b48',shine:'#ffda91',shadow:'#481e2d',inlay:[[-10,0],[10,0],[10,8],[5,8],[5,4],[-4,4],[-4,8],[-10,8]]},
  6:{sky:['#4b082f','#dc0f47','#ff756f'],floor:['#623051','#53203e','#381936','#24132e'],rim:'#ff2359',shine:'#ffb994',shadow:'#4c0e2b',inlay:[[-12,0],[12,0],[12,1],[-4,11],[-4,6]]},
  7:{sky:['#091543','#0071bc','#95faff'],floor:['#14537c','#174467','#162e56','#101636'],rim:'#32daff',shine:'#b7ffff',shadow:'#143076',inlay:[[-10,0],[0,4],[10,0],[10,5],[0,10],[-10,5]]},
  8:{sky:['#09091e','#4b0c20','#ff4b0b'],floor:['#493139','#302832','#242230','#101120'],rim:'#ff561c',shine:'#ffb737',shadow:'#461826',inlay:[[-2,0],[6,0],[1,3],[9,3],[-3,12],[0,6],[-9,6]]},
  9:{sky:['#361654','#a031a1','#ffd66d'],floor:['#663d81','#452965','#332256','#201536'],rim:'#ffbe25',shine:'#fff3ac',shadow:'#421464',inlay:[[-10,0],[10,0],[9,9],[4,4],[0,11],[-4,4],[-9,9]]}
};
function stampedCrown(x,y,k,fill){
  c.save();c.translate(x,y);c.scale(k,k);
  poly([[-34,23],[-48,-29],[-18,-8],[0,-45],[18,-8],[48,-29],[34,23]],fill,ink,5);
  poly([[-35,20],[35,20],[32,32],[-32,32]],fill,ink,4);
  poly([[0,-15],[10,1],[0,15],[-10,1]],'#eb2852',ink,4);
  for(let s of [-1,1])line([[s*33,-7],[s*26,11]],ivory,3);
  c.restore()
}
function grinderWheel(x,y,r,a,lit){
  c.save();c.translate(x,y);c.rotate(a);c.scale(r/50,r/50);
  let tooth=[];
  for(let i=0;i<14;i++){
    let t=i*TAU/14;
    tooth.push([cos(t)*40,sin(t)*40],[cos(t+.105)*40,sin(t+.105)*40],[cos(t+.38)*51,sin(t+.38)*51])
  }
  poly(tooth,lit,ink,2.7);
  disc(0,0,34,'#482741',ink,3);
  for(let j=0;j<6;j++){
    c.rotate(PI/3);
    poly([[-11,28],[-4,14],[5,14],[13,25]],'#100d22',ink,1.8);
    line([[-10,30],[7,28]],lit,2)
  }
  disc(0,0,14,lit,ink,3);boltHead(0,0,8);
  c.restore()
}
function forgeAnvil(x,y,k,color){
  c.save();c.translate(x,y);c.scale(k,k);
  poly([[-48,-18],[-17,-18],[-17,-30],[47,-30],[47,-12],[29,-6],[20,5],[23,14],[37,19],[39,31],[-26,31],[-23,19],[-9,13],[-7,2],[-19,-1],[-35,-4]],color,ink,5);
  line([[-12,-23],[41,-23]],ivory,3);
  line([[2,8],[7,-6],[14,-6],[9,8]],ink,3);
  c.restore()
}
function floorEmblem(zone,z,scale){
  c.scale(scale,scale);
  switch(zone){
    case 4:
      for(let j=0;j<3;j++){c.rotate(TAU/3);poly([[-16,-10],[-33,-27],[-15,-42],[14,-42],[31,-27],[16,-10]],z.shine,ink,4)}
      disc(0,0,12,z.shine,ink,4);break;
    case 5:
      for(let d of [-1,1]){
        c.save();c.rotate(.81*d);line([[-48,0],[48,0]],ivory,10);
        for(let u of [-47,47])for(let v of [-5,5])disc(u,v,7,ivory);
        c.restore()
      }
      clanBadge(0,0,32,z.shine);break;
    case 6:grinderWheel(0,0,46,.3,z.shine);break;
    case 7:
      for(let d of [-1,1]){
        c.save();c.scale(d,1);
        poly([[9,-37],[46,-17],[18,-3],[37,6],[6,40],[17,10],[1,0],[22,-15]],z.shine,ink,3);
        c.restore()
      }break;
    case 8:forgeAnvil(0,0,.94,z.shine);break;
    case 9:stampedCrown(0,0,.98,z.shine);break;
  }
}
// Off-centre ornaments remain visible around both boss portraits and gates.
function wasteland(rnd,span){
  disc(mid,104,92,'#e4fc51');
  tone(0,0,W,161,'#07332d',.34,8,.19);
  for(let i=0;i<50;i++){
    let x=rnd()*W,y=85+rnd()*79;
    poly([[x-54,y],[x,y-18],[x+8,y-37],[x+31,y],[x+48,178],[x-62,176]],'#588336')
  }
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    for(let j=0;j<3;j++){
      let x=span+j*mid*.323,y=side<0?65:48;
      if(j)y+=rnd()*26;
      // Crooked cooling stacks belching acid mist.
      for(let i=0;i<6;i++){
        let X=x+11*i,Y=y-i*14,r=16+i*4;
        disc(X,Y,r,'#274636','#14232b',3);arc(X,Y,r-2,1.38,3.23,'#baf233',3)
      }
      poly([[x-26,y],[x+24,y],[x+19,y+42],[x+45,155],[x-45,155],[x-21,y+42]],'#153836',ink,5);
      poly([[x-18,y],[x-6,y],[x-6,y+43],[x-17,153],[x-40,153],[x-16,y+42]],'#3e7061');
      hazard(x-27,y+7,54,11,'#d4fc37',ink,21);
      rect(x-29,y-3,58,7,ink);
      for(let i=0;i<3;i++)line([[x-23+i*17,y+1],[x-23+i*17,y+21+rnd()*24]],'#b5f636',5);
      disc(x,y+48,18,ink);disc(x,y+48,15,'#c8ff28');
      poly([[x,y+33],[x-5,y+49],[x+4,y+49],[x+1,y+54],[x+11,y+44],[x+4,y+44],[x+7,y+33]],ink)
    }
    c.restore()
  }
  for(let i=0;i<121;i++){
    let x=rnd()*W,y=50+rnd()*140,r=1+rnd()**2*7;
    disc(x,y,r,'#97ed34','#356e30',1.3);arc(x,y,r*.63,3.6,5.2,'#f4ffb8',1.4)
  }
}
function bastion(rnd,span){
  // Rustbone's steel battlements and fossil tusks.
  for(let x=-20;x<W;x+=25+rnd()*55){
    let y=32+rnd()*82;
    poly([[x-73,165],[x,y],[x+21,y-4],[x+89,163]],'#cb6845');
    poly([[x,y],[x+21,y-5],[x+46,70+y],[x-5,y+13],[x-11,y+29]],'#ffbf75')
  }
  for(let x=0;x<W;x+=33){rect(x,89+rnd()*16,24,25,'#6a3043')}
  rect(0,109,W,63,'#652f45');
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    for(let j=0;j<3;j++){
      let x=span+j*.34*mid,y=39+13*j;
      c.save();c.translate(x,y);
      line([[2,2],[2,-57]],ink,4);
      poly([[3,-39],[41,-28],[67,-32],[43,-16],[57,-10],[6,-18]],'#e52733',ink,3);
      poly([[-38,0],[-24,0],[-24,12],[-9,12],[-9,-1],[8,-1],[8,12],[22,12],[22,0],[38,0],[38,29],[30,35],[40,122],[-41,122],[-29,35],[-38,26]],'#78373a',ink,5);
      line([[-35,22],[36,22]],'#ef8b45',7);line([[-30,30],[30,30]],ink,4);
      for(let i of [-1,0,1])rect(i*17-4,39,8,20,ink);
      poly([[-23,66],[24,66],[20,97],[0,117],[-21,98]],'#c31d37',ink,3);
      clanBadge(0,85,15,ivory);
      for(let d of [-1,1]){
        c.save();c.scale(d,1);
        poly([[25,90],[64,68],[74,20],[61,42],[31,53]],ivory,ink,4);
        poly([[30,83],[59,65],[70,34],[51,59],[30,64]],'#df9e58');c.restore()
      }
      c.restore()
    }
    c.restore()
  }
}
function grinderSky(rnd,span){
  rays(mid,135,W,51,'#ff884768',712,.01);
  for(let x=0;x<W;x+=38)line([[x,0],[x-91,169]],'#58112e64',16);
  for(let d of [-1,1]){
    c.save();c.translate(mid,0);c.scale(d,1);
    for(let i=0;i<4;i++){
      let x=span+i*mid*.28,y=91+(i%2)*14;
      furnaceChain(x,-21,x,y,0,1);
      grinderWheel(x,y,i?57:76,.37*d,'#ffc2b4');
      poly([[x-16,y+5],[x-11,y-2],[x+11,y-2],[x+16,y+5],[x+25,187],[x-25,187]],'#62162b',ink,5);
      boltHead(x,y,10);hazard(x-11,y+20,22,8,gold,ink,13)
    }
    c.restore()
  }
  for(let i=0;i<99;i++){
    let x=rnd()*W,y=rnd()*167;
    poly([[x,y],[x+5,y],[x+rnd()*24,y-24]],i%3?'#fc554e':'#ffd781')
  }
}
function thunderDome(rnd,span){
  // Arched girders, stepped floodlights and paired lightning capacitors.
  rays(mid,172,W,54,'#14dbff62',18,.02);
  for(let i=0;i<4;i++){
    let y=-2+38*i;
    for(let [w,col] of [[16,ink],[9,'#2e608e'],[3,'#78fdff']]){
      c.beginPath();c.moveTo(0,y+152);c.quadraticCurveTo(mid,y-157,W,y+152);
      c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
  }
  for(let x=-.3*W;x<W*1.45;x+=W*.098){
    line([[x,-5],[mid+(x-mid)*.62,180]],ink,10);
    line([[x,-5],[mid+(x-mid)*.62,180]],'#4197bc',3)
  }
  for(let side of [-1,1]){
    c.save();c.translate(mid,0);c.scale(side,1);
    for(let j=0;j<3;j++){
      let x=span+j*mid*.32;
      line([[x-32,158],[x,69],[x+32,158]],ink,16);
      for(let n=0;n<4;n++){
        let y=85+15*n;
        el(x,y,27+n*4,6,'#20ccff',ink,3);line([[x-24,y-2],[x+24,y-2]],ivory,2)
      }
      glow(x,49,91,'#39ddff',.96);
      disc(x,52,31,'#173d8b',ink,5);
      disc(x,52,25,'#1cf4fb','#a0ffff',3);
      star(x,52,36,36,9,'#ffffff','',0,21,.37);
      for(let i=0;i<8;i++){
        const a=TAU*i/8;
        disc(x+cos(a)*26,52+sin(a)*26,3,'#fcffff')
      }
    }
    c.restore()
  }
  const zap=[[-1,52],[-.62,25],[-.67,53],[-.3,36],[-.42,58],[.07,40],[-.06,23],[.51,45],[.44,21],[1,52]].map(([x,y])=>[mid+span*x,y]);
  line(zap,ink,14);line(zap,'#9c48ff',10);line(zap,'#eaffff',5)
}
function blackForge(rnd,span){
  // Eclipse, black basalt and sparse streams of incandescent slag.
  const x=mid-span;
  glow(x,73,158,'#f7480b');rays(x,73,162,41,'#ff922073',110,.25);
  disc(x,73,61,'#fec335');disc(x+4,67,58,'#130c20');
  arc(x,73,57,.27,2.73,'#fff881',4);
  for(let i=0;i<2;i++)for(let x=-18;x<W;x+=60+rnd()*80){
    let h=48+i*45+rnd()*36;
    poly([[x-98,183],[x-21,h+6],[x+12,h],[x+89,180]],i?'#1c0f20':'#491129');
    poly([[x-62,137],[x-21,h+6],[x+12,h],[x+29,h+21],[x+9,h+16],[x-3,h+22],[x-24,h+15]],i?'#6e101e':'#a32723')
  }
  for(let d of [-1,1]){
    c.save();c.translate(mid,0);c.scale(d,1);
    for(let j=d===1?0:1;j<3;j++){
      let u=span+j*.34*mid;
      poly([[u-52,167],[u-37,39],[u-25,72],[u,11],[u+20,60],[u+37,29],[u+53,166]],'#211324',ink,6);
      forgeAnvil(u,87,.75,'#ffa521');
      line([[u-21,111],[u-39,177]],'#fc4216',5);line([[u+21,111],[u+36,177]],'#fc4216',5)
    }
    c.restore()
  }
  for(let i=0;i<153;i++){
    let x=rnd()*W,y=rnd()*168;
    poly([[x,y],[x+4,y],[x+1+rnd()*7,y-10]],i%5?'#ef3c19':'#ffc447')
  }
}
function warbossHall(rnd,span){
  rays(mid,127,W*.86,62,'#ffae4c9a',132,.008);
  for(let d of [-1,1]){
    c.save();c.translate(mid,0);c.scale(d,1);
    for(let j=0;j<3;j++){
      let x=span+j*mid*.31;
      poly([[x-107,-2],[x-51,27],[x-99,168],[x+108,168],[x+60,51],[x+104,-2]],'#4d1148',ink,4);
      poly([[x-65,-6],[x+65,-6],[x+51,108],[x,157],[x-54,103]],'#ca183c',ink,6);
      poly([[x+33,-3],[x+60,-3],[x+48,106],[x,149],[x-46,103],[x,122],[x+32,89]],'#871232');
      line([[x-59,0],[x-51,100],[x,146],[x+48,102],[x+60,0]],gold,5);
      stampedCrown(x,62,1.04,gold);
      for(let s of [-1,1]){
        c.save();c.translate(x+87*s,0);c.scale(s,1);
        poly([[-11,160],[-11,45],[0,-6],[11,45],[11,160]],gold,ink,5);
        rect(0,41,8,109,'#d67434');boltHead(0,63,6);c.restore()
      }
    }
    c.restore()
  }
  for(let i=0;i<65;i++){
    let x=rnd()*W,y=12+rnd()*154;
    if(i%5)poly([[x,y],[x+4,y],[x+10,y-9],[x+6,y-7]],'#ffc631');
    else star(x,y,7,11,4,'#fff6b6','',0,i,.24)
  }
}
const pitSky={4:wasteland,5:bastion,6:grinderSky,7:thunderDome,8:blackForge,9:warbossHall};
function newPit(zone){
  const z=pitStyles[zone],rnd=rng(zone*54321);
  c.lineJoin=c.lineCap='round';
  rect(0,0,W,H,grad(0,130,0,H,z.shadow,'#141128','#080919'));
  rect(0,0,W,190,grad(0,0,0,163,...z.sky));
  tone(0,0,W,165,ink,.39,9,.163);
  pitSky[zone](rnd,min(mid*.278,196));
  const h=x=>153-47*((x-mid)/mid)**2;
  const curve=Array.from({length:81},(_,i)=>[W*i/80,h(W*i/80)]);
  poly([...curve,[W,280],[0,280]],z.shadow,ink,4);
  for(let x=-20;x<W+45;x+=52){
    let y=h(x),r=h(x+52);
    if(zone===4){
      rect(x-4,y+6,53,102,'#284e3e');
      line([[x,y+72],[x+18,y+40],[x+18,y],[x+35,y]],ink,17);
      line([[x,y+72],[x+18,y+40],[x+18,y],[x+35,y]],'#598863',11);
      line([[x+35,y],[x+39,y+65]],z.rim,9);disc(x+40,y+67,6,z.shine)
    }else if(zone===5){
      for(let j=0;j<4;j++){
        const u=x+26*(j%2),v=h(u)+23*j;
        poly([[u,v],[u+51,h(u+51)+j*23],[u+51,h(u+51)+j*23+22],[u,v+22]],rnd()>.38?'#8b4234':'#a5563a',ink,2);
        line([[u+3,v+3],[u+29,v+4]],'#f89855',2)
      }
    }else if(zone===6){
      grinderWheel(x+26,y+44,25,x*.14,'#ad7288');
      poly([[x,y],[x+41,r],[x+35,y+6],[x+23,y+37]],'#ffd2b5',ink,4)
    }else if(zone===7){
      line([[x,y+10],[x+49,r+80],[x+49,r+7],[x,y+77]],ink,7);
      for(let j=0;j<3;j++){
        const v=y+22+j*19;
        line([[x+4,v],[x+35,v+2]],z.rim,6);line([[x+4,v-1],[x+24,v+1]],z.shine,2)
      }
    }else if(zone===8){
      poly([[x,y],[x+51,r],[x+40,y+59],[x+12,y+93]],'#161224',ink,5);
      line([[x+7,y],[x+19,y+32],[x+16,y+59],[x+42,y+94]],z.rim,6);
      line([[x+8,y],[x+20,y+32],[x+17,y+59],[x+42,y+94]],z.shine,2)
    }else{
      poly([[x,y],[x+49,r],[x+43,y+57],[x+28,y+84],[x+7,y+54]],'#a22147',gold,3);
      stampedCrown(x+25,y+33,.36,z.shine)
    }
  }
  for(let k of [0,96,120]){
    const guide=curve.map(([x,y])=>[x,y+k]);
    line(guide,ink,16);line(guide,z.rim,5);line(guide.map(([x,y])=>[x,y-1]),z.shine,2)
  }
  for(let s of [-1,1]){
    c.save();c.translate(s===1?0:W,0);c.scale(s,1);
    // Room exposed at the sides once only two teams remain.
    for(let j=0;j<10;j++){
      let x=j*56;
      poly([[x,237+x*.2],[x+43,249+x*.2],[x+93,H],[x+20,H]],ink,ink,4);
      line([[x+2,246+x*.2],[x+37,255+x*.2],[x+80,H]],z.rim+'65',3)
    }
    if(zone===4){
      const surface=[[0,353],[47,345],[89,362],[129,350],[235,363],[mid,487],[mid,H],[0,H]];
      poly(surface,grad(0,351,0,H,'#a9ef2e','#308744','#0f2635'));line(surface.slice(0,5),z.shine,4);
      for(let i=0;i<64;i++){
        let x=rnd()*mid*.48,y=358+rnd()*226,r=2+rnd()*14;
        disc(x,y,r,'#32694c88',z.rim,2);arc(x,y,r*.7,3.3,4.89,z.shine,1.8)
      }
    }else if(zone===5){
      for(let j=0;j<3;j++){
        let x=j*67,y=j*46+268;
        poly([[x,y+173],[x+48,y+178],[x+73,y+87],[x+19,y],[x+34,y+84]],'#ac6850',ink,6);
        line([[x+25,y+18],[x+43,y+93],[x+26,y+151]],ivory,4)
      }
    }else if(zone===6){
      grinderWheel(41,377,119,1.4,'#be5276');grinderWheel(160,518,78,.46,'#f4857b')
    }else if(zone===7){
      for(let j=0;j<5;j++){
        const y=272+j*54;
        line([[0,y],[28,y+3],[76,y+36],[110,y+17],[187,y+72]],'#2851b0',16);
        line([[0,y],[28,y+3],[76,y+36],[110,y+17],[187,y+72]],z.rim,3)
      }
    }else if(zone===8){
      furnaceChain(-41,269,mid*.38,384,93,1.64);
      glow(36,455,232,'#ff3914',.47);
      for(let i=0;i<49;i++){
        const x=rnd()*225,y=260+rnd()*330;
        poly([[x,y],[x+5,y],[x+23,y-24]],rnd()>.7?z.shine:z.rim)
      }
    }else{
      poly([[0,261],[101,273],[79,429],[31,487],[0,451]],'#be2142',gold,6);
      stampedCrown(48,369,.85,z.rim);
      line([[12,300],[76,308]],gold,6)
    }
    c.restore()
  }
  tone(0,167,W,H-167,ink,.41,8,.174);
  rect(0,268,W,H-268,grad(0,268,0,H,'#09091b00','#09092355','#060819ef'))
}
function floorInlays(z,at,R){
  const r=R-1.82;
  line(circle3(R-.38),z.rim+'9a',6);
  line(circle3(R-.38),z.shine+'a2',2);
  for(let j=0;j<24;j++){
    const a=j*TAU/24;
    poly(z.inlay.map(([x,y])=>at(a+x*.01,r-y*.095)),z.rim+'31',ink+'46',1.6);
    line(circle3(r+.48,a-.075,a+.075,5),ink+'ae',5.5);
    line(circle3(r+.48,a-.059,a+.059,5),z.rim+'be',2.2)
  }
}
function arenaZone(sim){
  return sim.zone>=1&&sim.zone<=9&&Number.isInteger(sim.zone)?sim.zone:sim.stage||0
}

function floorArt(sim){
  const zone=arenaZone(sim),z=pitStyles[zone];
  const R=camera.R,cold=zone===2,hot=zone===3,league=cold||hot;
  const edgeLight=z?z.rim:hot?'#ff6720':cold?'#57cfff':'#e54936';
  const f=z?grad(0,175,0,715,...z.floor):cold?grad(0,175,0,715,'#314e8a','#26466f','#282b60','#151641'):
    hot?grad(0,175,0,715,'#673047','#472537','#372030','#22162b'):
    grad(0,175,0,715,'#554167','#343d65','#232e53','#171c39');
  poly(circle3(R+1.16),ink,ink,11);
  const skirt=z?z.shadow:hot?'#54172a':cold?'#29235c':'#241933';
  for(let j=4;j>=0;j--)poly(circle3(R+.16,0,TAU,112,-j*.22),j===0?f:skirt,j===2?edgeLight:ink,j===2?5:4);
  c.save();cropPoly(circle3(R));
  const rnd=rng(9713);
  const at=(a,r,h=0)=>P(r*sin(a),r*cos(a),h);
  for(let j=0;j<20;j++){
    let a=j*TAU/20;
    const A=at(a,1.5),B=at(a,R);
    poly([A,B,at(a+.17,R),at(a+.09,1.5)],z?z.rim+'0d':hot?'#ff9a5113':cold?'#84cfff11':'#8e8ee111');
    line([A,B],'#090d214a',2)
  }
  tone(0,135,W,H-135,'#121126',.34,9,.149);
  // Worn racing paint and scuffed steel plate.
  for(let i=0;i<360;i++){
    let x=rnd()*W,y=165+rnd()*500,sz=1+rnd()**4*49;
    poly([[x,y],[x+sz,y-sz*.34],[x+sz*.15,y+1.9]],rnd()<.55?'#8690c629':'#0c0c2454')
  }
  for(let rr of [R-.48,R-1.16,R-1.74,R*.62,3.16,2.73,1.9]){
    line(circle3(rr),'#0f112e97',3.3);
    line(circle3(rr-.038),z?z.shine+'4a':hot?'#ffb2794a':cold?'#b0eaff59':'#adbfff50',1.9)
  }
  let sectors=80;
  for(let j=0;j<sectors;j++){
    let a=j*TAU/sectors;
    const stripe=z?(j%2?z.rim+'9c':z.shadow+'b0'):hot?(j%2?'#ff8c26a0':'#22091aa9'):cold?(j%2?'#6cdbff89':'#927bff74'):(j%2?'#fab45378':'#d8bad567');
    poly([at(a,R-.51),at(a+.04,R-.51),at(a+.072,R-1.1),at(a+.03,R-1.1)],stripe);
    if(!(j%2))disc(...at(a,R-1.37).slice(0,2),2.5,'#c0c5ef72',ink,1)
  }
  if(z)floorInlays(z,at,R);
  else if(league){
    // Etched steel teeth and backlit channels stop inside the scoring zones.
    const strip=hot?'#ff631f':'#6798ff',gleam=hot?'#ffce44':'#a3ffff';
    line(circle3(R-.38),strip+'81',7);
    line(circle3(R-.38),gleam+'ba',2);
    for(let j=0;j<24;j++){
      let a=j*TAU/24,r=R-1.79;
      const inset=hot?[at(a-.1,r),at(a+.1,r),at(a+.034,r-.55),at(a,r-1.02),at(a-.064,r-.48)]:
        [at(a-.08,r),at(a+.095,r),at(a+.012,r-.44),at(a+.089,r-.4),at(a-.055,r-1.08),at(a-.024,r-.58),at(a-.116,r-.61)];
      poly(inset,hot?'#ff853829':'#8adeff2a','#0a102968',1.5);
      line(circle3(r+.47,a-.074,a+.074,4),'#100c2399',6);
      line(circle3(r+.47,a-.069,a+.069,4),strip+'ba',2.2)
    }
  }
  for(let j=0;j<12;j++){
    let a=j*TAU/12;
    poly([at(a-.24,2.77),at(a+.08,4.52),at(a+.13,2.77)],z?z.shine+'24':hot?'#fb966931':cold?'#71cfff44':'#c4bfec42');
    line(circle3(2.46,a,a+.37,6),z?z.rim+'71':hot?'#ff9f427e':cold?'#b8f6ff69':'#ffddb852',4)
  }
  c.save();
  const center=P(0,0,0);
  c.translate(center[0],center[1]);c.scale(camera.wx,camera.si);c.globalAlpha=.43;
  if(z)floorEmblem(zone,z,center[2]/25);
  else if(cold){
    c.scale(center[2]/25,center[2]/25);
    poly([[-12,-45],[36,-45],[3,-8],[31,-8],[-26,49],[-11,9],[-37,9]],'#b7edff',ink,5)
  }else clanBadge(0,0,center[2]*1.74,hot?'#ffac5a':'#aeadd6');
  c.restore();
  c.restore();
}
// Keep the expensive scuffs and print texture cached. Project the moving
// gates and bumper separately so the scoring strips track the rig.
function gateArt(sim){
  const R=sim.R;
  c.save();cropPoly(circle3(R));
  for(let p of sim.players){
    if(!p.alive)continue;
    let C=colors[p.id],t=Math.asin(3.4/R),a=p.a;
    let q=P(sin(a)*R,cos(a)*R);
    glow(q[0],q[1],q[2]*6,C,.32,.8);
    poly([...circle3(R,a-t,a+t,18),...circle3(R-2,a+t,a-t,18)],C+'18');
    line(circle3(R-1.97,a-t,a+t,18),C+'9a',2);
    for(let i of [-1,1]){
      let b=a+i*t;
      line([P(sin(b)*R,cos(b)*R),P(sin(b)*(R-2),cos(b)*(R-2))],C,3)
    }
    for(let j=-2;j<=2;j++){
      let k=a+j*.85/R;
      let u=R-1.6;
      line([P(sin(k-.32/R)*u,cos(k-.32/R)*u),P(sin(k)*(u+.32),cos(k)*(u+.32)),P(sin(k+.32/R)*u,cos(k+.32/R)*u)],C+'77',3)
    }
  }
  c.restore();
  // Only the illuminated gate edges travel along the bumper.
  for(const p of sim.players)if(p.alive){
    const t=Math.asin(3.4/R),lo=Math.ceil((p.a-t)*64/TAU-.5),hi=floor((p.a+t)*64/TAU-.5);
    for(let i=lo;i<=hi;i++){
      const k=bumper[(i+64)%64],col=colors[p.id];
      line(k.top,col,5);line(k.foot,col+'94',2.4)
    }
  }
}
const bumper=[];
function stationaryRail(sim){
  const zone=arenaZone(sim),z=pitStyles[zone],R=sim.R,cold=zone===2,hot=zone===3;
  // A raised far bumper and a low, unobstructed foreground rail.
  for(let j=0;j<64;j++){
    let a=(j+.5)*TAU/64,t=PI/64-.0025;
    let h=.17+.67*max(0,-cos(a)*1.55);
    let A=P(sin(a-t)*R,cos(a-t)*R),B=P(sin(a+t)*R,cos(a+t)*R);
    let L=P(sin(a-t)*R,cos(a-t)*R,h),M=P(sin(a+t)*R,cos(a+t)*R,h);
    bumper[j]={top:[L,M],foot:[A,B]};
    let col=z?(j%4===0?z.shine:z.rim):hot?(j%4===0?'#ffe373':'#ff6a32'):cold?(j%4===0?'#9afcff':'#9b98ff'):j%4===0?'#ffd79e':'#9591bb';
    const face=z?(j%4===0?z.floor[0]:z.shadow):hot?(j%4===0?'#95282a':'#421933'):cold?(j%4===0?'#52449d':'#181d48'):j%4===0?'#72323e':'#22213c';
    poly([A,B,M,L],face,ink,3.3);
    line([L,M],col,3);line([A,B],col+'94',2.4);
    let inset=.06;
    const lamp=z?(j%4===0?z.shine:z.rim+'bc'):hot?(j%4===0?'#ffe46b':'#f34418'):cold?(j%4===0?'#9cf7ff':'#5e6dbc'):j%4===0?gold:'#555778';
    if(cos(a)<-.2)line([P(sin(a-t*.69)*(R-inset),cos(a-t*.69)*(R-inset),h*.54),P(sin(a+t*.69)*(R-inset),cos(a+t*.69)*(R-inset),h*.54)],lamp,3)
  }
}
// Combine the static scenery and neutral bumper in one opaque canvas.
// Keep the board in world coordinates, including during contractions.
function preparePit(sim){
  cameraAt(sim.R);
  const stage=arenaZone(sim)||1,key=sim.R.toFixed(2);
  if(ringTex&&stage===sceneStage&&(key===ringKey||(sim.shrink&&clock-ringTime<.045)))return;
  if(!ringTex)ringTex=sheet(cv.width,cv.height);
  const dest=c;
  c=ringTex.getContext('2d',{alpha:false});
  c.setTransform(D,0,0,D,0,0);c.lineJoin='round';
  const skyImage=document.getElementById('p-sky'+stage);
  if(skyImage?.complete&&skyImage.naturalWidth)c.drawImage(skyImage,0,0,W,H);
  else if(pitStyles[stage])newPit(stage);
  else if(stage===2||stage===3)leagueBackdrop(stage===3);
  else sky();
  floorArt(sim);stationaryRail(sim);
  c=dest;sceneStage=stage;ringKey=key;ringTime=clock
}
function arenaArt(sim){
  preparePit(sim);
  c.drawImage(ringTex,0,0,ringTex.width/D,ringTex.height/D);
  gateArt(sim)
}
