// Genuine two-pointer input on the standalone or APK-extracted game.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
 try{
  for(const [width,height] of [[1040,720],[850,393],[1280,720]]){
   const tab=await browser.newPage({viewport:{width,height},offline:true,hasTouch:true});
   const errors=[];
   tab.on('pageerror',e=>errors.push(e.message));
   tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await tab.addInitScript(()=>{window.requestAnimationFrame=()=>0;Math.random=()=>359/4294967296});
   await tab.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'..','Bramble-Ball.html'))).href);
   const ev=code=>tab.evaluate(code);
   await ev(()=>{
    profile.sound=false;profile.helped=true;start(-1);update(2);draw();
    window.marks=()=>[[0,0],[7,0],[-7,0],[0,-9],[1,4]].map(([x,z])=>P(x,z));
    window.initial=marks();
    window.toTouch=([x,y])=>{const r=cv.getBoundingClientRect();return {x:r.left+x*r.width/W,y:r.top+y*r.height/H}};
    window.pt=(label,off=0)=>{const b=buttons.find(q=>q.label===label);return toTouch([b.x+b.w/2+off,b.y+b.h/2])}
   });
   const cdp=await tab.context().newCDPSession(tab),touch=new Map();
   const down=async(id,xy)=>{
    touch.set(id,{id,...xy});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...touch.values()]})
   };
   const up=async id=>{
    const xy=touch.get(id);touch.delete(id);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[xy]})
   };
   const step=async n=>tab.evaluate(n=>{
    for(let i=0;i<n;i++)update(1/120);
    draw();const p=sim.byId[0];
    return {a:p.a,x:P(p.x,p.z)[0],full:p.magazine===p.capacity,held:tracking(),input:railInput(),
     same:JSON.stringify(marks())===JSON.stringify(initial),page}
   },n);
   const from=await step(0);
   await down(1,await ev("pt('MOVE',-74)"));await down(2,await ev("pt('FIRE')"));
   const mid=await step(80),left=await step(100);
   assert.ok(left.same&&mid.same&&left.x<mid.x&&mid.x<from.x&&left.held&&!left.full);
   assert.equal(left.a,-Math.PI/4);
   await up(2);await up(1);
   const stopped=await step(2);assert.ok(!stopped.held&&!stopped.input&&stopped.a===left.a);
   await down(3,await ev('toTouch(P(3.6,-2.7))'));
   await step(2);
   assert.ok(await ev('!tracking() && !sim.byId[0].firing && Math.abs(sim.byId[0].aim-bearingTo(sim.byId[0],sim.ball.x,sim.ball.z))<1e-8'));
   await down(4,await ev("pt('FIRE')"));
   for(const [x,z] of [[-4,-3],[5,2],[-3,3]]){
    await tab.evaluate(([x,z])=>Object.assign(sim.ball,{x,z,vx:2,vz:-1}),[x,z]);
    await step(2);
    assert.ok(await ev('tracking() && Math.abs(sim.byId[0].aim-bearingTo(sim.byId[0],sim.ball.x,sim.ball.z))<1e-8'))
   }
   await up(4);
   await up(3);
   await tab.keyboard.down('KeyD');const right=await step(315);await tab.keyboard.up('KeyD');
   assert.ok(right.same&&right.x>from.x&&right.a===Math.PI/4,JSON.stringify(right));
   await tab.keyboard.down('ArrowLeft');await step(6);
   await ev("window.dispatchEvent(new Event('thornshiftpause'))");
   assert.ok(await ev("page==='pause'&&!railInput()&&!tracking()&&fireId===null"));
   assert.deepEqual(errors,[]);
   console.log('PASS '+width+'x'+height+' fixed world markers, dual touch, full sweep, mandatory ball targeting, ignored arena touch, key release on pause');
   await tab.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
