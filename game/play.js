// Pointer capture permits simultaneous targeting and active-power taps.
// A draft always clears existing holds so it cannot choose itself.
let dragging=null,pendingReload=false,trackId=null,aimId=null,aimInput=null,keyHeld=false,pending=false,aim=0;
let countdown=0,acc=0,effects=[],flash=0,then=0,lastFrame=0,screenAt=0;
const tracking=()=>keyHeld||trackId!==null||pad.track;
let volumeDrag=null;
function dragVolume(x){
  const {channel,start,span}=volumeDrag;
  setVolume(channel,(x-start)*100/span);
  lastFrame=-1e6
}
function endVolumeDrag(preview=false){
  if(!volumeDrag)return;
  const {channel}=volumeDrag;
  volumeDrag=null;save();lastFrame=-1e6;
  if(preview)previewVolume(channel)
}
function fullScreen(){
  try{
    if(!document.fullscreenEnabled)return tip('Fullscreen unavailable');
    (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>tip('Fullscreen unavailable'))
  }catch(e){tip('Fullscreen unavailable')}
}
function resetInput(){
  endVolumeDrag();
  dragging=null;trackId=aimId=aimInput=null;keyHeld=pending=pendingReload=false;
  resetRail();padReset();screenAt=clock
}
function handle(e) {
  let {type,x,z,id,text}=e;
  if(combatAudio(e))return;
  if(type==='resupply'){
    railMessage=text;railUntil=sim.time+1.1;return
  }
  if(type==='active'&&text==='Quick Reload'){
    railMessage='QUICK RELOAD';railUntil=sim.time+1.05
  }
  if(type==='enrage'){
    announce(sim.byId[id].name+' ENRAGED!',1.85);
    note(138,32,.78,.23,'sawtooth');note(118,24,.62,.16,'triangle',.16)
  }
  if(type==='legend'){
    announce(PitSim.recipes[text][0].toUpperCase()+'!',1.74);
    sound('draft');return
  }
  if(type==='shock'){note(106,24,.35,.13,'sawtooth');}
  if(type==='ko'){
    announce(text.toUpperCase()+' OUT');
    if(!id){
      resetInput();
      if(run&&sim.state==='play'){delete profile.gauntlet;save()}
    }
  }
  if(type==='goal'&&!id)flash=.38;
  if(type==='evolve'&&!id)announce(String(text||'EVOLVED').toUpperCase(),1.26);
  if(type==='push'&&!id)announce('BREACH  /  '+String(text).toUpperCase(),.93);
  const col=type==='heal'?'#b1fe4c':type==='steal'?'#ffacf1':type==='deposit'?'#c8acff':type==='goal'?gold:colors[id]||ivory;
  let label=type==='shock'?'BOOM!':type==='steal'&&!id?'SNATCH!':type==='goal'?'KRAK!':type==='deposit'&&!id?text:type==='block'?'CLANG!':type==='special'?(sim.stage?text+'!':'BRRRM!'):type==='active'&&text==='Burst'?'WHUMP!':'';
  if(type==='bounce'&&!effects.some(q=>q.type==='bounce'&&sim.time-q.time<.45))label='PONK!';
  if(type==='ko')label='K.O.!';
  let life=type==='spark'?.135:label?type==='bounce'?.38:type==='ko'?.85:.61:.29;
  if(label&&type!=='deposit'){
    for(let q of effects)if(q.label&&q.type!=='deposit'&&((q.id===id&&q.type!=='ko')||type==='ko'||hypot(x-q.x,z-q.z)<3.6))q.label='';
  }
  if(type==='deposit'&&!id){
    let last=effects.find(q=>q.type==='deposit'&&!q.id&&sim.time-q.time<.28&&q.label);
    if(last){label='+'+(Number(last.label)+Number(text));last.label=''}
  }
  effects.push({x,z,col,label,time:sim.time,life,type,id});
}
function particles(){
  effects=effects.filter(e=>sim.time-e.time<e.life).slice(-56);
  const ball=P(sim.ball.x,sim.ball.z,sim.ball.r),bb=ball[2]*sim.ball.r*1.6;
  for(let e of effects){
    let u=clamp((sim.time-e.time)/e.life,0,1),[x,y,s]=P(e.x,e.z,.42);
    let isHit=e.type==='goal'||e.type==='ko',small=e.type==='spark';
    c.save();c.globalAlpha=1-u**3;
    if(e.type==='heal'){
      x+=s*.4;y-=s*.58+u*19;
      rect(x-8,y-2,16,5,e.col);rect(x-2,y-8,5,16,e.col)
    }else{
      let m=small?15:isHit?67:e.type==='kill'?23:31;
      if(e.type==='kill'&&u<.42)star(x,y-7,16+u*17,14+u*14,7,ivory,ink,2,32,.41);
      if(e.type==='shock')el(x,y,s*u*3.5,s*u*1.87,null,'#ff9c22',6);
      if(e.type==='deposit'||e.type==='active')el(x,y,s*(.7+u*1.9),s*(.38+u*.8),null,e.col,3);
      let N=small?4:isHit?12:6;
      for(let j=0;j<N;j++){
        let a=j*TAU/N+e.x,dx=cos(a),dy=sin(a),k=m*(.29+u*1.1),w=(small?2:4)*(1-u*.85);
        let l=k+m*(j%2?.49:.89)*(1-u);
        poly([[x+dx*k-dy*w,y+dy*k+dx*w],[x+dx*l,y+dy*l],[x+dx*k+dy*w,y+dy*k-dx*w]],j%2?e.col:paper,small?'':ink,1.4)
      }
      if(e.label){
        if(e.type==='deposit'){
          x=mid+150;y=512-49*u;
          if(abs(x-ball[0])<bb+43&&abs(y-ball[1])<bb+22)x=mid-150;
          slab(x-43,y-20,86,40,'#251545',ivory,8,2,2,false);
          gameGem(x-21,y,11);txt(e.label,x+10,y-1,26,ivory,'center','d',46)
        }else{
          let large=e.type==='ko',size=large?49:isHit?38:30,ww=large?110:isHit?91:79;
          x=clamp(x+(x>mid?-39:39),ww+12,W-ww-12);
          y=clamp(y-49-41*u,140,530);
          if(y>455&&(x<247||x>W-247))y=442;
          if(abs(y-ball[1])<bb+46&&abs(x-ball[0])<bb+ww){
            x=clamp(ball[0]+(ball[0]>mid?-1:1)*(ww+bb+6),ww+8,W-ww-8)
          }
          c.save();c.translate(x,y);c.rotate(x<mid?-.135:.09);
          let zoom=.77+.23*min(1,u*9)+.105*sin(min(PI,u*11));
          c.scale(zoom,zoom);
          const color=isHit?gold:e.type==='block'?ivory:e.col;
          star(2,3,ww,size*1.18,13,ink,ink,5,16,.61);
          star(0,0,ww,size*1.18,13,color,ink,3,16,.61);
          roar(e.label,0,-2,size,isHit?scarlet:paper,ww*1.46,0,size*.09);
          if(e.type==='goal'){disc(ww*.79,19,19,scarlet,ink,3);txt('−1',ww*.79,18,23,paper,'center','d')}
          c.restore()
        }
      }
    }
    c.restore()
  }
  if(flash>0){
    c.save();c.globalAlpha=min(.92,flash*2.3);
    for(let j=0;j<26;j++){
      let x=j*W/25;
      poly([[x-44,H],[x+37,H],[x+(mid-x)*.12,H-34-(j*73)%122]],j%3?scarlet:gold,ink,4)
    }
    c.restore()
  }
}
function update(dt) {
  clock+=dt;
  flash=max(0,flash-dt);
  if(page==='countdown'){
    countdown-=dt;
    if(countdown<=0){page='fight';sound('fit')}
    return
  }
  if(page!=='fight')return;
  acc+=dt;
  while(acc>=1/120&&sim.state==='play'){
    const b=sim.ball,p=sim.players[0];
    if(!p.alive){aimInput=null;pending=false;keyHeld=false;trackId=null}
    if(aimInput){
      const [wx,wz]=pointAt(aimInput.x,clamp(aimInput.y,camera.cy-203,H-4));
      aim=clamp(bearingTo(p,wx,wz),-1.5,1.5);
      let pos=P(b.x,b.z,b.r);
      if(hypot(aimInput.x-pos[0],aimInput.y-pos[1])<pos[2]*.8)aim=bearingTo(p,b.x,b.z);
    } else if(pad.aim!==null){
      // Unproject the stick ray from the moving gate. The camera never orbits.
      const [sx,sy]=P(p.x,p.z);
      const [wx,wz]=pointAt(sx+10*sin(pad.aim),sy-10*cos(pad.aim));
      aim=clamp(bearingTo(p,wx,wz),-1.5,1.5)
    } else if(tracking()){
      let lead=.255*hypot(b.x-p.x,p.z-b.z)/31;
      aim=clamp(p.a?bearingTo(p,b.x+b.vx*lead,b.z+b.vz*lead):
        atan2(b.x+b.vx*lead,max(.1,p.z-b.z-b.vz*lead)),-1.48,1.48)
    }
    sim.step(1/120,{move:railInput(),aim,active:pending,fire:tracking()||!!aimInput||pad.fire,reload:pendingReload});
    pendingReload=false;
    pending=false;acc-=1/120;
    for(let e of sim.events)handle(e);sim.events.length=0
  }
  if(sim.state==='draft'){acc=0;go('draft');sound('draft')}
  else if(sim.state==='win'||sim.state==='loss')resolveMatch()
}
function openingWord(){return countdown>1.1?'READY':countdown>.53?'SET':'FIRE!'}
function draw(){
  c=ctx;buttons.length=0;
  ctx.imageSmoothingQuality=page==='fight'||page==='countdown'?'low':'medium';
  if(page==='home')homeView();
  else if(page==='fight'||page==='countdown'){
    world(sim,false,true);particles();combatHud();
    if(page==='countdown'){
      rect(0,0,W,H,'#060a1f42');
      openingStrip(openingWord())
    }
  } else {
    const menu=['shop','relic','book'].includes(page)||page==='gauntlet'||page==='pit'||page==='garage'||page==='jobs'||page==='guide'||page==='army';
    if(menu)arenaArt(homeSim);else world(sim,false,false);
    shade(menu?.88:.80);
    ({shop:marketView,relic:relicView,book:bookView,gauntlet:gauntletView,pit:pitView,jobs:jobView,garage:workshop,army:armyView,guide:guideView,draft,pause:paused,leave,end:results})[page]()
  }
  if(page==='garage'&&dragging&&hypot(dragging.start.x-dragging.xy.x,dragging.start.y-dragging.xy.y)>12){
    const {xy,part}=dragging;
    panel(xy.x-79,xy.y-87,158,58,mint,ink,8);
    txt(kit[part][0],xy.x,xy.y-59,25,ink,'center');
  }
  if(menuNotice&&clock<menuUntil){
    let size=min(W-100,menuNotice.length*15+85);
    panel(mid-size/2,18,size,70,'#080f24',gold,11);
    txt(menuNotice,mid,51,25,gold,'center','b',size-25)
  }
  padDraw()
}
let lastWord='';
function frame(t){
  const dt=then?clamp((t-then)/1000,0,.09):0;
  then=t;
  if(!document.hidden){
    padPoll();update(dt);syncAudio();
    const word=page==='countdown'?openingWord():'';
    // The countdown freezes gameplay. Repaint its three distinct frames,
    // still polling pads, updating the clock and accepting new touches.
    const repaint=word?word!==lastWord||!ringTex||lastFrame<0:
      page==='fight'||t-lastFrame>=(page==='home'?32:50);
    if(repaint||!buttons.length){draw();lastFrame=t;lastWord=word}
  }
  requestAnimationFrame(frame)
}
function inside(p,b){return p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h}
cv.addEventListener('pointerdown',e=>{
  if(e.button!==0||volumeDrag)return;
  e.preventDefault();enableAudio();cv.setPointerCapture(e.pointerId);
  const xy=coords(e),b=buttons.find(b=>inside(xy,b));
  if(b){
    if(page==='garage'){
      if(b.label.startsWith('slot ')){
        let i=Number(b.label.slice(5)),part=profile.grid[i];
        if(part)dragging={id:e.pointerId,i,part,start:xy,xy};
      }
      if(b.label.startsWith('part '))dragging={id:e.pointerId,i:-1,part:b.label.slice(5),start:xy,xy};
    }
    if(page==='draft'&&clock-screenAt<.27)return;

    if(b.act==='volume'){
      volumeDrag={...b,id:e.pointerId};dragVolume(xy.x)
    }else if(b.act==='move'){railPointer=e.pointerId;railTouch=railAxis(xy.x)}
    else if(b.act==='track'){trackId=e.pointerId}
    else{sound('tap');b.act()}
  }else if(page==='fight'||page==='countdown'){
    aimId=e.pointerId;aimInput=xy
  }
  lastFrame=-1e6
});
cv.addEventListener('pointermove',e=>{
  const xy=coords(e);if(e.pointerId===aimId)aimInput=xy;
  if(volumeDrag?.id===e.pointerId)dragVolume(xy.x);
  if(e.pointerId===railPointer)railTouch=railAxis(xy.x);
  if(dragging&&e.pointerId===dragging.id)dragging.xy=xy;
  hover=e.pointerType==='mouse'?xy:null;
  cv.style.cursor=buttons.some(b=>inside(xy,b))?'pointer':page==='fight'?'crosshair':'default'
});
for(let event of ['pointerup','pointercancel','lostpointercapture']){
  cv.addEventListener(event,e=>{
    if(volumeDrag?.id===e.pointerId){
      if(event==='pointerup')dragVolume(coords(e).x);
      endVolumeDrag(event==='pointerup')
    }
    if(dragging&&e.pointerId===dragging.id){
      if(page==='garage'&&event==='pointerup'){
        let dest=buttons.find(b=>b.label.startsWith('slot ')&&inside(coords(e),b));
        if(dest){
          const i=dragging.i,j=Number(dest.label.slice(5));
          if(i===-1&&tab===0)equip(dragging.part,j,true);
          else if(i>=0)swapCells(i,j);
        }
      }
      dragging=null;
    }
    if(e.pointerId===aimId){aimInput=null;aimId=null}
    if(e.pointerId===trackId)trackId=null
    if(e.pointerId===railPointer){railPointer=null;railTouch=0}
  })
}
cv.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(e.repeat)return;
  enableAudio();
  if(e.code==='Escape'){
    if(page==='army')exitArmy();
    else if(page==='pause')go(backTo);
    else if(page==='guide'){if(helpFrom==='countdown')home();else go(helpFrom)}
    else if(page==='garage'&&backTo==='jobs')go('jobs');
    else if(page==='book')go(bookFrom);
    else if(page==='shop')go('pit');
    else if(['jobs','garage','end','gauntlet','pit','relic'].includes(page))home();
    else if(page==='leave')go('pause');
    else pause()
  }
  if(page==='draft'&&/^[123]$/.test(e.key)){selectCard(+e.key-1);return}
  if(page==='fight'||page==='countdown'){
    if(railCodes.includes(e.code)){e.preventDefault();railKeys.add(e.code)}
    if(e.code==='Space'){e.preventDefault();keyHeld=true}
    if(e.code==='KeyE')cast();
    if(e.code==='KeyR')requestReload();
    if(/^[123]$/.test(e.key))sim.focus=min(sim.players[0].routes.length-1,+e.key-1);
  }
});
window.addEventListener('keyup',e=>{if(e.code==='Space')keyHeld=false;railKeys.delete(e.code)});
function requestReload(){
  const p=sim.players[0];
  if(page==='fight'&&p.alive&&!sim.shrink&&!p.reloadLeft&&p.magazine<p.capacity)pendingReload=true
}
function park(){pause();quietAudio();then=0}
window.addEventListener('blur',park);
window.addEventListener('thornshiftpause',park);
document.addEventListener('visibilitychange',()=>{if(document.hidden)park()});
window.addEventListener('resize',resize);
resize();save();draw();
// Warm just the common first pit and basic crew sheet when the menu is
// idle. Never replace the camera or an arena after a match has started.
function warmStart(){
  if(page!=='home'||document.hidden)return;
  const bg=document.getElementById('p-sky1');
  if(!bg?.decode)return;
  Promise.all([bg.decode(),crewSheets[0].decode()]).then(()=>{
    if(page==='home'&&!document.hidden&&!ringTex)preparePit(homeSim)
  }).catch(()=>{})
}
if(window.requestIdleCallback)requestIdleCallback(warmStart);
else setTimeout(warmStart,140);
if(document.fonts)Promise.all(['italic 700 32px Cond','700 32px Cond','400 24px Grotesk','700 24px Grotesk'].map(s=>document.fonts.load(s))).then(()=>{lastFrame=-1e6}).catch(()=>{});
requestAnimationFrame(frame);
