// Print textures are tiny, reusable tiles. Patterns can be shared by canvas contexts.
const printTiles=new Map(), scarlet='#fa4839', soot='#080a19', ivory='#fff2cf';
function tone(x,y,w,h,col=soot,alpha=.2,size=10,r=.19){
  const id=[col,size,r].join('/');
  let tile=printTiles.get(id);
  if(!tile){
    let t=sheet(size,size),p=t.getContext('2d');
    p.fillStyle=col;
    for(let a of [.25,.75]){p.beginPath();p.arc(size*a,size*a,r*size,0,TAU);p.fill()}
    tile=c.createPattern(t,'repeat');printTiles.set(id,tile)
  }
  c.save();c.globalAlpha*=alpha;rect(x,y,w,h,tile);c.restore()
}
function cropPoly(pts){
  c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.closePath();c.clip()
}
function star(x,y,w,h,n,color,stroke=soot,sw=4,seed=26,low=.67) {
  const rand=rng(seed);let pts=[];
  for(let i=0;i<n*2;i++){
    let a=(i+rand()*.49)*PI/n,r=i%2?low+rand()*.04:.81+rand()*.3;
    pts.push([x+w*cos(a)*r,y+h*sin(a)*r])
  }
  poly(pts,color,stroke,sw)
}
function rays(x,y,r,count,col,seed=128,u=.16){
  const rand=rng(seed);
  for(let j=0;j<count;j++){
    const a=(j+rand()*.6)*TAU/count, d=(.042+rand()*.38)*TAU/count,lo=r*(u+rand()*.36);
    poly([[x+cos(a)*lo,y+sin(a)*lo],[x+r*cos(a-d),y+r*sin(a-d)],[x+r*cos(a+d),y+r*sin(a+d)]],col)
  }
}
function boltHead(x,y,r){
  disc(x+1,y+2,r+.6,ink);disc(x,y,r,'#8b93aa',ink,r*.24);
  line([[x-.45*r,y+.27*r],[x+.45*r,y-.27*r]],ink,r*.3);
  arc(x,y,r*.69,3.61,4.8,ivory,r*.25)
}
function hazard(x,y,w,h,col=gold,bg=ink,step=h*1.9){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  rect(x,y,w,h,bg);
  for(let i=x-step-h;i<x+w;i+=step)poly([[i,y+h],[i+h*.75,y],[i+h*.75+step*.46,y],[i+step*.46,y+h]],col);
  c.restore()
}
function roar(str,x,y,size,col=paper,limit=W,angle=-.044,sw=size*.087,edge=ink){
  c.save();c.translate(x,y);c.rotate(angle);c.transform(1,0,-.055,1,0,0);
  font(size,'i');c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  let factor=min(limit/c.measureText(str).width,1);
  c.scale(factor,1);
  c.strokeStyle=edge;c.lineWidth=sw*2.2;
  c.strokeText(str,1.8,size*.075);c.strokeText(str,0,0);
  c.lineWidth=size*.034;c.strokeStyle=c.fillStyle=col;c.strokeText(str,0,0);c.fillText(str,0,0);
  c.restore()
}
// Cut steel with a chipped, printed corner and a solid offset shadow.
function slab(x,y,w,h,fill,stroke=soot,cut=12,sw=4,shadow=5,dots=true){
  const g=min(cut,w*.2,h*.35);
  let pts=[[x+g,y],[x+w,y],[x+w-g,y+h],[x,y+h]];
  if(shadow)poly(pts.map(([a,b])=>[a+2,b+shadow]),soot,soot,sw);
  poly(pts,fill,stroke,sw);
  if(dots){
    c.save();cropPoly(pts);cropPoly([[x-2,y+h*.7],[x+w+3,y+h*.24],[x+w+3,y+h+3],[x-2,y+h+3]]);
    tone(x,y,w,h,soot,.22,8,.19);c.restore()
  }
}
// A clan badge with a square jaw, bone tusks and the eye slit of a racing helmet.
function clanBadge(x,y,r,col=ivory){
  c.save();c.translate(x,y);c.scale(r/45,r/45);
  poly([[-39,-13],[-24,-29],[0,-38],[24,-29],[39,-13],[29,20],[16,33],[-16,33],[-29,20]],col,ink,5);
  for(let h of [-1,1]){
    c.save();c.scale(h,1);
    poly([[0,-4],[31,-15],[21,4],[6,8]],ink);
    poly([[14,20],[34,13],[45,-5],[41,18],[29,31],[18,32]],ivory,ink,4);
    c.restore()
  }
  for(let i of [-1,0,1])rect(i*9-2,15,4,20,ink);
  c.restore()
}
// Hand-cut title letters. Inner contours are punched out with even-odd fill.
const logoPaths={
  B:'M0 0H48L60 11V40L52 47L61 55V88L49 100H0Z M21 17V40H35L39 36V21L35 17Z M21 57V82H36L40 78V61L36 57Z',
  R:'M0 0H49L60 11V50L50 60L64 100H40L29 64H22V100H0Z M22 18V45H35L39 41V22L35 18Z',
  A:'M-2 100L15 0H49L65 100H42L40 81H22L20 100Z M24 63H38L31 18Z',
  M:'M0 0H24L39 44L54 0H77V100H56V45L42 82H34L21 45V100H0Z',
  L:'M0 0H23V80H53V100H0Z',
  E:'M0 0H54V19H22V40H48V58H22V81H55V100H0Z'
};
function titleArt(x,y,w){
  c.save();c.translate(x,y);c.rotate(-.066);c.scale(w/520,w/520);
  c.transform(1,0,-.115,1,0,0);c.lineJoin='round';
  for(let j=0;j<4;j++){
    let a=220+j*23;
    poly([[-3,a],[500-j*21,a-6],[480-j*21,a+12],[0,a+18]],j%2?gold:scarlet,ink,4)
  }
  for(let i of [-1,1]){
    c.save();c.translate(255,208);c.scale(i,1);
    poly([[152,27],[200,15],[246,-48],[261,-121],[271,-38],[253,12],[210,50],[169,57]],ivory,ink,12);
    poly([[199,28],[229,8],[262,-78],[253,-15],[234,15]],'#dd9f60');
    c.restore()
  }
  function row(s,x,y,scale,ys,hi,lo){
    c.save();c.translate(x,y);c.scale(scale,ys);
    let p=new Path2D(),n=0;
    for(let ch of s){
      p.addPath(new Path2D(logoPaths[ch]),new DOMMatrix().translate(n,0));
      n+=({M:83,L:59,A:70,E:60,R:68}[ch]||67)
    }
    function layer(dy,w,fill,stroke){
      c.save();c.translate(-dy*.18,dy);c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);c.fillStyle=fill;c.fill(p,'evenodd');c.restore()
    }
    layer(12,19,ink,ink);layer(0,18,ink,ink);layer(7,5,'#c03728',ink);layer(0,5,hi,ink);
    c.save();c.clip(p,'evenodd');
    poly([[-3,63],[n,48],[n,104],[0,104]],lo);
    tone(0,72,n,30,ink,.31,7,.17);
    for(let j=0;j<7;j++){
      let xx=(j*127+76)%n;
      poly([[xx,101],[xx+5,82+j],[xx+3,101]],ink);
      poly([[xx+8,0],[xx+14,0],[xx+8,9]],ink)
    }
    rect(0,0,n,3,ivory);c.restore();c.restore()
  }
  row('BRAMBLE',25,0,1.045,1.14,ivory,'#ffce57');
  row('BALL',90,117,1.36,1.33,'#75ffcd','#12dfba');
  c.restore()
}
// A slanted comic panel frames a detail of the actual cover illustration.
// Keep its natural aspect ratio when printing a detail inside the panel.
function inkFrame(x,y,w,h,part='eyes',lean=19){
  if(!jacket.naturalWidth)return;
  const [cx,cy,wide]=part==='eyes'?[775,302,408]:part==='face'?[818,395,813]:[1260,475,540];
  const shape=[[x+lean,y],[x+w,y],[x+w-lean,y+h],[x,y+h]];
  c.save();poly(shape,ink,ink,10);cropPoly(shape);
  const ratio=max(w/wide,h/600);
  c.drawImage(jacket,x+w/2-cx*ratio,y+h/2-cy*ratio,1536*ratio,1024*ratio);
  c.restore();line(shape,ivory,3,true)
}
function threatStrip(word) {
  const w=min(W-696,467),x=mid-w*.5;
  slab(x+7,10,w,50,'#dc382a',ink,17,4,3);
  const a=w*.4;
  inkFrame(x,9,a,52,'eyes',15);
  roar(word,x+a+(w-a)/2,34,32,paper,w-a-17,-.039)
}
function openingStrip(word){
  const w=min(845,W*.76),x=mid-w/2;
  c.save();c.translate(mid,343);c.rotate(-.051);c.translate(-mid,-343);
  slab(x-17,217,w+34,233,scarlet,ink,42,6,5);
  inkFrame(x-12,224,w*.5+39,218,'face',47);
  if(sim.stage&&(sim.zone%3===0||run?.rival)){
    let pts=[[mid+26,224],[x+w+10,224],[x+w-34,442],[mid-18,442]];
    c.save();cropPoly(pts);rect(mid-18,224,w*.5+40,221,'#ac2024');
    rays(mid+w*.246,333,568,41,'#ff7818',104,.126);
    c.drawImage(run?.rival?rivalArt(run.rival,colors[run.rival.id]):warlordArt(sim.zone),mid+w*.25-172,161,344,344);
    c.restore();poly(pts,null,ink,5)
  }else inkFrame(x+w*.5-16,224,w*.5+26,218,'ball',47);
  c.restore();
  star(mid,349,210,105,15,ink,ink,5,81,.61);
  star(mid,344,207,103,15,countdown>.53?gold:mint,ink,4,81,.61);
  roar(word,mid,340,71,paper,240,-.075,7);
  if(run?.rival){
    const r=run.rival;
    slab(mid-284,471,568,54,scarlet,ink,15,4,4);
    txt(r.name.toUpperCase()+' RETURNS    /    '+rivals[r.counter][0]+' '+r.tier,mid,497,29,ivory,'center','i',510);return
  }
  slab(mid-244,474,488,45,ivory,ink,13,4,4);
  txt(sim.stage?'ROUND '+sim.stage+'   /   '+locales[sim.zone-1]:'Drag to aim or hold TRACK',mid,495,22,ink,'center','b',452)
}
