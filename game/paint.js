// Shared drawing helpers. All dimensions use the same 720-unit logical height.
const cv=document.getElementById('arena'),ctx=cv.getContext('2d',{alpha:false});
let c=ctx,W=1280,H=720,D=1,mid=W/2,clock=0;
const {abs,cos,sin,sqrt,min,max,atan2,PI,hypot,round,floor}=Math,TAU=2*PI;
const ink='#080919',paper='#fff6da',muted='#c1c9e3',mint='#41ffd3',gold='#ffcb36',
  violet='#c8a5ff',red='#ff7375',colors=[mint,'#ff633b','#ff509b','#b493ff'];
const clamp=(x,a,b)=>min(b,max(a,x));
function tint(color,l) {
  let n=parseInt(color.slice(1),16);
  return '#'+[n>>16,(n>>8)&255,n&255].map(x=>round(l<0?x*(1+l):x+(255-x)*l).toString(16).padStart(2,'0')).join('');
}
function grad(x,y,X,Y,...stops) {
  let g=c.createLinearGradient(x,y,X,Y);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function glow(x,y,r,color,alpha=1,ratio=1) {
  c.save(); c.globalAlpha*=alpha;c.translate(x,y);c.scale(1,ratio);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  rect(-r,-r,r*2,r*2,g);c.restore();
}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function finish(f,s,t=1){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=t;c.stroke()}}
function poly(P,f,s,t,close=true) {
  c.beginPath();c.moveTo(P[0][0],P[0][1]);
  for(let i=1;i<P.length;i++) c.lineTo(P[i][0],P[i][1]);
  if(close)c.closePath();finish(f,s,t);
}
function line(P,s,t=1){poly(P,null,s,t,false)}
function el(x,y,w,h,f,s,t=1){c.beginPath();c.ellipse(x,y,max(0,w),max(0,h),0,0,TAU);finish(f,s,t)}
function disc(x,y,r,f,s,t=1){el(x,y,r,r,f,s,t)}
function arc(x,y,r,a,b,s,t){c.beginPath();c.arc(x,y,r,a,b);finish(null,s,t)}
function panel(x,y,w,h,f,s,cut=12,t=1.6){
  poly([[x+cut,y],[x+w,y],[x+w,y+h-cut],[x+w-cut,y+h],[x,y+h],[x,y+cut]],f,s,t)
}
function font(size,type='b'){
  c.font=(type==='i'?'italic ':'')+(type==='p'?'400 ':'700 ')+size+'px '+(type==='i'||type==='d'?'Cond,Impact,Arial':'Grotesk,Arial')+',sans-serif'
}
function txt(str,x,y,size,col=paper,align='left',type='b',limit=5000) {
  font(size,type); c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
  c.fillText(str,x,y,limit)
}
function wrap(str,x,y,width,size=23,color=muted,align='left',leading=1.28) {
  font(size,'p');let row='';
  for (let w of str.split(' ')) {
    if(row&&c.measureText(row+' '+w).width>width){txt(row,x,y,size,color,align,'p');y+=size*leading;row=''}
    row+=(row?' ':'')+w
  }
  if(row)txt(row,x,y,size,color,align,'p');return y
}
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function sheet(w,h){let o=document.createElement('canvas');o.width=round(w);o.height=round(h);return o}
function resize(){
  const port=innerHeight>innerWidth;
  const sw=port?innerHeight:innerWidth,sh=port?innerWidth:innerHeight;
  W=clamp(sw/sh*H,1040,1680);mid=W/2;
  const scale=min(sw/W,sh/H);
  // A dense phone display can otherwise make the WebView rasterize over
  // 2.5 million pixels per frame. Keep the same logical view and hit boxes.
  const cap=navigator.maxTouchPoints ? min(1.65,sqrt(1250000/(W*H))) : 1.65;
  D=clamp(scale*window.devicePixelRatio,.75,cap);
  cv.style.width=W*scale+'px';cv.style.height=H*scale+'px';
  cv.style.transform='translate(-50%,-50%)'+(port?' rotate(90deg)':'');
  cv.width=round(W*D);cv.height=round(H*D);
  ctx.setTransform(D,0,0,D,0,0);ctx.lineJoin='round';ctx.lineCap='round';ctx.imageSmoothingQuality='medium';
  invalidateScene()
}
function coords(e) {
  const q=cv.getBoundingClientRect();
  let x=(e.clientX-q.left)/q.width,y=(e.clientY-q.top)/q.height;
  return innerHeight>innerWidth?{x:y*W,y:(1-x)*H}:{x:x*W,y:y*H}
}
