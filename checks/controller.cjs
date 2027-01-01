// Run against the bundled game page. Feed the browser gamepad API and the
// numeric WebView event separately. These are input tests, not hardware tests.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../Bramble-Ball.html'));
const button={A:1,B:2,X:4,LB:16,RB:32,RT:128,Start:512,up:4096,down:8192,left:16384,right:32768};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const tab=await browser.newPage({viewport:{width:1280,height:720},offline:true});
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await tab.addInitScript(()=>{
      window.requestAnimationFrame=()=>0;
      Math.random=()=>454/4294967296;
      window.hardware={axes:[0,0,0,0],buttons:[],index:1,mapping:'standard',connected:true};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[null,hardware]})
    });
    await tab.goto(pathToFileURL(file).href);
    const ev=src=>tab.evaluate(src);
    await ev(()=>{
      profile.sound=false;
      window.timeForPad=100;
      window.feed=(bits=0,axes=[0,0,0,0],native=false)=>{
        if(native){
          window.dispatchEvent(new CustomEvent('bramblepad',{detail:[bits,...axes.map(n=>Math.round(n*1000))]}))
        }else{
          hardware.axes=axes;
          hardware.buttons=Array.from({length:17},(_,i)=>({
            pressed:!!(bits&1<<i)&&i!==7,value:bits&1<<i?(i===7 ? .6:1):0
          }))
        }
        frame(timeForPad+=17)
      };
      window.ballAimError=()=>{
        const p=sim.byId[0],angle=p.aim-p.a,b=sim.ball;
        const dx=b.x-p.x,dz=b.z-p.z,vx=sin(angle),vz=-cos(angle);
        return abs(atan2(vx*dz-vz*dx,vx*dx+vz*dz))
      };
      // Projection checks use the three opposing rail midpoints. The bots
      // themselves can leave those marks to chase the spike.
      window.landmarks=()=>[P(0,0),P(sim.R,0),P(0,-sim.R),P(-sim.R,0)];
      frame(timeForPad);
    });
    const feed=(...args)=>tab.evaluate(a=>window.feed(...a),args);
    const press=async name=>{await feed(button[name]);await feed()};
    const what=()=>ev('page');
    await feed(0,[.14,-.07,.1,.08]);
    await feed(0,[0,0,1,1]);
    assert.equal(await what(),'home');
    assert.ok(await ev('!pad.move && !pad.fire'));
    await feed(button.A);
    assert.equal(await what(),'guide');
    await feed(button.A);assert.equal(await what(),'guide');
    await feed();await feed(button.A);assert.equal(await what(),'countdown');
    await ev('update(2)');
    await feed(button.A);
    assert.equal(await what(),'fight');
    assert.ok(await ev('!pad.fire && sim.players[0].magazine===sim.players[0].capacity'));
    await feed(0,[.13,0,.05,.1]);
    assert.ok(await ev('!pad.move && !pad.fire'));
    await ev('Object.assign(sim.ball,{x:5,z:-2,vx:0,vz:0})');
    await feed(0,[1,0,-1,1]);
    assert.ok(await ev('sim.players[0].a>0 && ballAimError()<.025'));
    assert.ok(await ev('sim.players[0].magazine===sim.players[0].capacity'));
    await feed(button.RT,[-1,0,-1,1]);
    assert.ok(await ev('pad.move<0 && pad.fire && ballAimError()<.025 && sim.players[0].magazine<sim.players[0].capacity'));
    // A held trigger keeps following the ball while the unused right stick
    // points in every direction. Releasing the trigger must stop firing.
    for(const [x,z,u,v] of [[-5,-2,1,1],[5,1,-1,0],[-4,3,0,-1]]){
      await tab.evaluate(([x,z])=>{
        Object.assign(sim.ball,{x,z,vx:4,vz:-2});
        sim.byId[0].reload.fill(0)
      },[x,z]);
      const before=await ev('sim.byId[0].magazine');
      await feed(button.RT,[0,0,u,v]);
      assert.ok(await ev('pad.fire && ballAimError()<.025'));
      assert.ok(await ev('sim.byId[0].magazine')<before)
    }
    const afterFire=await ev('sim.byId[0].magazine');
    await feed(0,[0,0,1,1]);
    await feed(0,[0,0,-1,-1]);
    assert.ok(await ev('!pad.fire && ballAimError()<.025'));
    assert.equal(await ev('sim.byId[0].magazine'),afterFire);
    await press('X');assert.ok(await ev('sim.players[0].reloadLeft>1'));
    await press('B');assert.equal(await ev('sim.stats.casts'),1);
    await press('LB');assert.equal(await ev('sim.focus'),0);
    await press('RB');assert.equal(await ev('sim.focus'),1);
    console.log('PASS ignored right stick, moving-ball trigger tracking, release, reload, active and lane choice');

    // Move the rig along the rim without rotating the world beneath the user.
    const fixed=await ev('landmarks()');
    await feed(0,[1,0,0,0]);
    await ev(()=>{for(let n=0;n<180;n++)update(1/120);draw()});
    assert.ok(await ev('abs(sim.byId[0].a-PI/4)<1e-8'));
    assert.deepEqual(await ev('landmarks()'),fixed);
    await ev('Object.assign(sim.ball,{x:-5,z:0,vx:0,vz:0})');
    await feed(0,[0,0,1,1]);
    const error=await ev('ballAimError()');
    assert.ok(error<.025,'Collector lost the ball at the rail end by '+error+' radians');
    assert.deepEqual(await ev('landmarks()'),fixed);
    console.log('PASS fixed center and rail landmarks, automatic ball tracking at the rail end');

    await feed(button.Start|button.RT,[1,0,0,-1]);
    assert.equal(await what(),'pause');
    await feed(button.Start|button.RT,[1,0,0,-1]);
    assert.equal(await what(),'pause');
    await feed(button.RT,[1,0,0,-1]);
    await feed(button.Start|button.RT,[1,0,0,-1]);
    assert.equal(await what(),'fight');
    await feed(button.RT,[1,0,0,-1]);
    assert.ok(await ev('!pad.move && !pad.fire'));
    await feed();await feed(button.A);
    assert.ok(await ev('pad.fire && ballAimError()<.025'));
    await ev(()=>{
      const p=sim.players[0];
      p.xp=p.need;sim.levels();update(0);draw();clock+=.3
    });
    assert.equal(await what(),'draft');
    await feed(button.A);
    assert.equal(await what(),'draft');
    await feed();await press('right');await press('A');
    assert.equal(await what(),'fight');assert.equal(await ev('sim.players[0].level'),2);
    await feed(button.RT,[1,0,.3,-.8]);
    await ev('hardware=null;frame(timeForPad+=17)');
    assert.ok(await ev('page==="pause" && !pad.move && !pad.fire'));
    console.log('PASS controller pause, held input suppression, manual draft pick and disconnect');

    // Native snapshot, malformed data, sub-frame taps and a duplicate browser reading.
    await ev(()=>{
      home();draw();
      hardware={index:1,connected:true,axes:[1,0,1,0],buttons:[{pressed:true}]}
    });
    const native=(bits=0,axes=[0,0,0,0])=>feed(bits,axes,true);
    const tap=async key=>{await native(button[key]);await native()};
    await native();
    await ev("window.dispatchEvent(new CustomEvent('bramblepad',{detail:[1,1001,0,0,0]}));frame(timeForPad+=17)");
    assert.equal(await what(),'home');
    await tap('left');await tap('left');await tap('up');await tap('A');
    assert.equal(await what(),'garage');
    const before=await ev('profile.grid.slice(1,3)');
    await tap('left');await tap('X');
    assert.deepEqual(await ev('profile.grid.slice(1,3)'),before.reverse());
    await tap('B');assert.equal(await what(),'home');
    await ev(()=>{
      for(const n of [1,0])window.dispatchEvent(new CustomEvent('bramblepad',{detail:[n,0,0,0,0]}));
      frame(timeForPad+=17)
    });
    assert.equal(await what(),'countdown');
    await ev('update(2)');
    await ev('Object.assign(sim.ball,{x:5,z:-2,vx:0,vz:0})');
    await native(button.RT,[-.6,0,-1,1]);
    assert.ok(await ev('pad.move<-.45 && pad.fire && ballAimError()<.025'));
    await ev('Object.assign(sim.ball,{x:-4,z:2,vx:-3,vz:2})');
    await native(button.RT,[0,0,1,1]);
    assert.ok(await ev('pad.fire && ballAimError()<.025'));
    await native(0,[0,0,-1,1]);
    assert.ok(await ev('!pad.fire && !pad.move && ballAimError()<.025'));
    await native(button.A,[0,0,1,1]);
    assert.ok(await ev('pad.fire && ballAimError()<.025'));
    await ev("window.dispatchEvent(new CustomEvent('bramblepad',{detail:[]}));frame(timeForPad+=17)");
    assert.ok(await ev('page==="pause" && !pad.fire && !pad.move'));
    await tap('Start');assert.equal(await what(),'fight');
    await native(button.RT,[.7,0,0,-1]);
    await ev("window.dispatchEvent(new Event('thornshiftpause'));frame(timeForPad+=17)");
    assert.ok(await ev('page==="pause" && !pad.fire && !pad.move'));
    assert.deepEqual(errors,[]);
    console.log('PASS Android event path, Workshop swap, brief tap, duplicate suppression, disconnect and app pause')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
