// One player, one controller. Both the native host and standard browser
// gamepads use the W3C button order. The right stick points along a screen-space ray.
const {pad,padPoll,padDraw,padReset}=(()=>{
  const A=1,B=2,X=4,LB=16,RB=32,RT=128,START=512;
  const UP=4096,DOWN=8192,LEFT=16384,RIGHT=32768;
  const pad={move:0,aim:null,fire:false,track:false};
  let android=false,native=null,taps=0,browserId=null,disabled=false;
  let active=false,keyboard=false,last=0,locked=0,heldDir=0,again=0,focus=-1;
  let leftHeld=false,rightHeld=false,lockLeft=false,lockRight=false;

  function clear(){
    pad.move=0;pad.aim=null;pad.fire=pad.track=false
  }
  // A held button must never pick a card, resume play or buy a part.
  function padReset(){
    clear();taps=0;locked=last;lockLeft=leftHeld;lockRight=rightHeld;
    if(keyboard)active=keyboard=false;
    focus=-1;heldDir=0;again=0
  }
  function disconnect(){
    const wasActive=active;
    browserId=null;native=null;active=false;last=0;leftHeld=rightHeld=false;
    padReset();
    if(wasActive&&(page==='fight'||page==='countdown'))pause()
  }
  window.addEventListener('bramblepad',e=>{
    const a=e.detail;
    if(!Array.isArray(a))return;
    if(!a.length){disconnect();return}
    if(a.length!==5||!a.every(Number.isInteger)||a[0]<0||a[0]>65535||
        a.slice(1).some(n=>abs(n)>1000))return;
    // Some Android devices report the same hardware to the WebView. Once
    // native input has arrived use only that path, including after reconnect.
    android=true;
    const [bits,x,y,u,v]=a;
    taps|=bits&~(native?native.bits:last);
    native={bits,x:x/1000,y:y/1000,u:u/1000,v:v/1000}
  });
  window.addEventListener('gamepaddisconnected',e=>{
    if(!android&&browserId===e.gamepad?.index)disconnect()
  });
  // The host clears its snapshot on focus loss. Also discard the JS copy if
  // the page is parked before the host's release packet can be processed.
  function clearNative(){native=null;taps=0}
  window.addEventListener('thornshiftpause',clearNative);
  window.addEventListener('blur',clearNative);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearNative()});
  cv.addEventListener('pointerdown',()=>{active=false;focus=-1});

  function sample(){
    if(android)return native;
    if(disabled||!navigator.getGamepads)return null;
    let list;
    try{list=navigator.getGamepads()}catch(_){disabled=true;return null}
    for(const g of list){
      if(!g||g.connected===false||(browserId!==null&&g.index!==browserId))continue;
      const axis=i=>clamp(Number(g.axes[i])||0,-1,1);
      const x=axis(0),y=axis(1),u=axis(2),v=axis(3);
      let bits=0;
      for(const i of [0,1,2,4,5,7,9,12,13,14,15]){
        const b=g.buttons[i];
        if(b&&(b.pressed||(b.value??b)>(i===7 ? .35:.5)))bits|=1<<i
      }
      // Ignore idle pads, including their small center drift.
      if(browserId===null&&!bits&&hypot(x,y)<=.2&&hypot(u,v)<=.2)continue;
      browserId=g.index;
      return {bits,x,y,u,v}
    }
    if(browserId!==null)disconnect();
    return null
  }

  // The action rectangles are the ones used by touch. This also picks up
  // dynamic card names, run milestones, unlocked equipment and shop stock.
  function current(){
    if(focus<0||focus>=buttons.length){
      let wanted={home:'Battle',guide:helpFrom==='countdown'?'START MATCH':'GOT IT',
        pause:'RESUME',leave:'KEEP PLAYING',garage:'slot '+slot,jobs:jobs[selected]?.[0],
        army:ThornSim.branches[branchPick]?.name,book:bookPage?'PREVIOUS':'NEXT',
        gauntlet:run?'RESUME ROUND':'START GAUNTLET',end:'HOME'}[page];
      const i=wanted?buttons.findIndex(b=>b.label.startsWith(wanted)):-1;
      focus=i>=0?i:page==='draft'?0:max(0,buttons.findIndex(b=>b.label!=='back'))
    }
    return buttons[focus]
  }
  function navigate(dir){
    const from=current(),horizontal=dir===LEFT||dir===RIGHT;
    if(from.act==='volume'&&horizontal){
      const before=volumeLevel(from.channel);
      const after=setVolume(from.channel,before+(dir===LEFT?-5:5));
      if(after!==before){save();previewVolume(from.channel)}
      return
    }
    let best=Infinity,chosen=focus;
    for(const [i,b] of buttons.entries()){
      const dx=b.x+b.w/2-from.x-from.w/2,dy=b.y+b.h/2-from.y-from.h/2;
      const along=(horizontal?dx:dy)*(dir===LEFT||dir===UP?-1:1);
      if(along<5)continue;
      const across=abs(horizontal?dy:dx);
      const gap=max(0,across-(horizontal?from.h+b.h:from.w+b.w)/2);
      // Short perpendicular offsets to another row should not beat a
      // same-row target, even on narrow displays.
      const score=along+across*.42+gap*3.4+max(0,across-2*along)*5;
      if(score<best){best=score;chosen=i}
    }
    focus=chosen
  }
  function menu(edge,down,x,y){
    if(page==='pause'&&edge&START){go(backTo);return}
    if(edge&B){
      if(page!=='draft'&&page!=='home')window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));
      return
    }
    if(!buttons.length)return;
    current();
    const d=down|edge;
    const dir=d&LEFT?LEFT:d&RIGHT?RIGHT:d&UP?UP:d&DOWN?DOWN:
      max(abs(x),abs(y))<.58?0:abs(x)>abs(y)?(x<0?LEFT:RIGHT):(y<0?UP:DOWN);
    if(edge&(LB|RB)){
      // Sequential fallback also reaches irregularly placed menu icons.
      focus=(focus+buttons.length+(edge&RB?1:-1))%buttons.length
    }else if(dir&&(dir!==heldDir||clock>=again)){
      navigate(dir);again=clock+(dir===heldDir ? .15:.36);lastFrame=-1e6
    }
    heldDir=dir;
    const b=current();
    if(page==='garage'&&edge&X&&b.label.startsWith('slot ')){
      swapCells(slot,Number(b.label.slice(5)));return
    }
    if(edge&A&&b.act==='volume')previewVolume(b.channel);
    if(edge&A&&typeof b.act==='function'&&(page!=='draft'||clock-screenAt>=.27)){
      sound('tap');b.act()
    }
  }

  // Arrow keys share the pause menu focus and five-point slider steps.
  window.addEventListener('keydown',e=>{
    if(page!=='pause'||!buttons.length||volumeDrag)return;
    const dir={ArrowUp:UP,ArrowDown:DOWN,ArrowLeft:LEFT,ArrowRight:RIGHT}[e.code];
    if(!dir&&e.code!=='Enter'&&e.code!=='Tab')return;
    e.preventDefault();
    if(e.repeat&&!dir)return;
    enableAudio();active=keyboard=true;lastFrame=-1e6;
    if(dir)navigate(dir);
    else menu(e.code==='Enter'?A:e.shiftKey?LB:RB,0,0,0)
  });
  function padPoll(){
    clear();
    const state=sample();
    if(!state)return;
    const {bits,x,y,u,v}=state;
    const edge=((bits&~last)|taps)&~locked;
    taps=0;last=bits;locked&=bits;
    const down=bits&~locked;
    leftHeld=hypot(x,y)>.2;rightHeld=hypot(u,v)>.21;
    if(!leftHeld)lockLeft=false;
    if(!rightHeld)lockRight=false;
    if(volumeDrag||(!down&&!edge&&!leftHeld&&!rightHeld)){heldDir=0;return}
    if(!active||edge){enableAudio();lastFrame=-1e6}
    active=true;keyboard=false;
    if(page!=='fight'&&page!=='countdown'){
      menu(edge,down,lockLeft?0:x,lockLeft?0:y);return
    }
    if(edge&START){pause();return}
    const p=sim.players[0];
    if(!p.alive){
      if(edge&A&&page==='fight')finishBots();
      return
    }
    if(!lockLeft&&abs(x)>.2)pad.move=Math.sign(x)*(abs(x)-.2)/.8;
    if(!lockRight&&rightHeld)pad.aim=atan2(u,-v);
    pad.track=!!((down|edge)&A);
    pad.fire=!!((down|edge)&RT);
    if(page!=='fight')return;
    if(edge&X)requestReload();
    if(edge&B)cast();
    if(edge&(LB|RB)&&p.routes.length){
      sim.focus=(sim.focus+p.routes.length+(edge&RB?1:-1))%p.routes.length;sound('fit')
    }
  }
  function padDraw(){
    if(!active||page==='fight'||page==='countdown'||!buttons.length)return;
    const {x,y,w,h,label}=current();
    c.save();
    // A dark keyline over pale cards keeps the corner brackets legible.
    for(let sx of [-1,1])for(let sy of [-1,1]){
      const px=x+(sx>0?w+2:-2),py=y+(sy>0?h+2:-2);
      const points=[[px-19*sx,py],[px,py],[px,py-16*sy]];
      line(points,ink,12);line(points,gold,6)
    }
    if(page==='pause'||page==='home'){
      const home=page==='home',w=home?min(436,W-678):min(930,W-92);
      const X=home?mid-4:mid,Y=home?505:40;
      slab(X-w/2,Y-21,w,42,ink,mint,9,2,2,false);
      const hint=home?'D-PAD   MOVE     A   SELECT     B   BACK':
        keyboard?'TAB   SELECT      LEFT / RIGHT   VOLUME      ENTER   CONFIRM      ESC   RESUME':
        current().act==='volume'?'LEFT / RIGHT   VOLUME      UP / DOWN   SELECT      A   PREVIEW      START   RESUME':
        'L   MOVE     R   AIM     RT   FIRE     A   TRACK     B   POWER     X   RELOAD     LB / RB   LANE';
      txt(hint,X,Y-1,home?22:24,paper,'center','d',w-28)
    }
    if(page==='garage'&&label.startsWith('slot ')&&profile.grid[slot]&&label!=='slot '+slot){
      const width=(W-79)*.49-20,cx=29+(W-79)*.245;
      slab(cx-width*.5,498,width,33,ink,ink,6,1,0,false);
      txt('X   SWAP WITH SELECTED MOUNT',cx,514,21,gold,'center','d',287)
    }
    c.restore()
  }
  return {pad,padPoll,padDraw,padReset}
})();
