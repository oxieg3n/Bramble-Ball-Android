// Elemental mounts. Effects are short-lived world coordinates, never screen
// positions or live references to units. The simulation owns their timestamps.
(() => {
  'use strict';
  const {sin,cos,min,max,abs,hypot}=Math;
  const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
  const place=q=>({x:q.x,z:q.z});
  const enemy=(m,team)=>m.hp>0&&m.team!==team;
  const state=sim=>sim.arsenal||(sim.arsenal={pools:[],flashes:[]});
  const RADIUS=2.35;

  function flash(sim,kind,life,data) {
    const list=state(sim).flashes;
    if(list.length===28)list.shift();
    list.push({...data,kind,start:sim.time,life});
  }

  // A fresh impact deals damage once. Existing clouds only refresh poison,
  // even under overlapping shells, so kills still pass through wound().
  function stain(sim,q,damage=0) {
    for(const m of sim.minions){
      if(!enemy(m,q.team)||d2(m,q)>(q.radius+m.r*.5)**2)continue;
      if(damage)sim.wound(m,damage,q.team);
      if(m.hp>0)sim.poison(m,q.team);
    }
    q.pulse=sim.time+.2;
  }

  function tick(sim) {
    const {pools,flashes}=sim.arsenal;
    for(let i=pools.length-1;i>=0;i--){
      const q=pools[i];
      if(sim.time-q.start>=q.life)pools.splice(i,1);
      else if(sim.time>=q.pulse)stain(sim,q);
    }
    for(let i=flashes.length-1;i>=0;i--){
      const q=flashes[i];
      if(sim.time-q.start>=q.life)flashes.splice(i,1);
    }
    if(!pools.length&&!flashes.length)sim.arsenal=null;
  }

  // One lob even with Scatter. Aim sets the line. The fuse ranges to the
  // spike or, when deliberately aiming away, the first enemy on that line.
  function lob(sim,p,slot,w,theta,origin=sim.mount(p,slot)) {
    const {x,z}=origin,dx=sin(theta),dz=-cos(theta);
    const along=q=>(q.x-x)*dx+(q.z-z)*dz;
    const side=q=>abs((q.x-x)*dz-(q.z-z)*dx);
    const b=sim.ball,axial=x*dx+z*dz;
    const rail=max(.01,Math.sqrt(max(0,(sim.R-.08)**2-x*x-z*z+axial*axial))-axial);
    let range=rail;
    if(along(b)>0&&side(b)<RADIUS) {
      // Adjust for range only. The requested lateral aim is never changed.
      const lead=(b.vx*dx+b.vz*dz)*min(.64,along(b)/w.speed);
      range=min(range,max(.35,along(b)+max(0,lead)));
    } else {
      for(const m of sim.minions){
        if(enemy(m,p.id)&&side(m)<m.r+.73&&along(m)>0)range=min(range,along(m));
      }
    }
    const shell={team:p.id,x,z,vx:dx*w.speed,vz:dz*w.speed,r:w.r,power:w.power,
      damage:w.damage,grenade:true,age:0,flight:range/w.speed,
      endX:x+dx*range,endZ:z+dz*range};
    sim.shots.push(shell);
    sim.event('shot',shell,p.id,'venom');
    p.reload[slot]+=w.delay;
  }

  function fly(sim,s,dt) {
    const step=min(dt,s.flight-s.age);
    s.age+=step;s.x+=s.vx*step;s.z+=s.vz*step;
    const b=sim.ball,d=d2(s,b);
    // The spike can detonate a shell mid-flight. Its impulse uses the
    // normal shot path, including overload, sudden death and hook rules.
    if(s.age<s.flight-1e-9&&d>(b.r+.82)**2)return true;
    const q={...place(s),team:s.team,start:sim.time,life:2.5,radius:RADIUS};
    const pools=state(sim).pools;
    if(pools.length===12)pools.shift();
    pools.push(q);
    stain(sim,q,s.damage);
    sim.event('acid',q,s.team);
    if(d<(RADIUS+b.r)**2){
      sim.tickShot({x:s.x,z:s.z,vx:s.vx,vz:s.vz,team:s.team,r:RADIUS,
        power:s.power*(1-.35*min(1,d/(RADIUS*RADIUS)))},0);
    }
    return false;
  }

  function freeze(sim,s,m) {
    if(m.hp>0)m.chilledUntil=sim.time+1.4;
    flash(sim,'frost',.26,place(s));
  }

  function chain(sim,p,i,at) {
    const path=[],hit=[];
    let from=at;
    for(const damage of [2.1,1.4,.9]){
      let t=null,best=path.length?3.8**2:7.8**2;
      for(const m of sim.minions){
        if(!enemy(m,p.id)||hit.includes(m))continue;
        const dist=d2(from,m);
        if(dist<best){t=m;best=dist}
      }
      if(!t)break;
      hit.push(t);path.push(place(t));from=t;
      sim.wound(t,damage,p.id);
    }
    if(!path.length)return;
    p.reload[i]=1.08;
    flash(sim,'tesla',.26,{at,path,slot:i,team:p.id});
    sim.event('shot',at,p.id,'tesla');
  }

  function scorch(sim,p,i,at) {
    const length=4.8;
    const target=sim.nearest(at,p.id,length);
    if(!target)return;
    const dist=hypot(target.x-at.x,target.z-at.z);
    const dx=dist>.01?(target.x-at.x)/dist:-sin(p.a);
    const dz=dist>.01?(target.z-at.z)/dist:-cos(p.a);
    if(!p.turretYaw)p.turretYaw=[];
    p.turretYaw[i]=Math.atan2(dx,-dz)+p.a;
    const spread=.54;
    for(const m of sim.minions){
      if(!enemy(m,p.id)||d2(m,at)>length**2)continue;
      const x=m.x-at.x,z=m.z-at.z;
      const ahead=x*dx+z*dz;
      if(ahead>=0&&abs(x*dz-z*dx)<=ahead*spread+m.r)sim.wound(m,1.12,p.id);
    }
    p.reload[i]=.39;
    flash(sim,'flame',.34,{at,dx,dz,length,spread,slot:i,team:p.id});
    sim.event('shot',at,p.id,'flame');
  }

  // Independent power like the Sentry. A normal reload leaves turrets
  // active, but a successful breach jams them along with the launchers.
  function turret(sim,p,i,dt) {
    p.reload[i]=max(0,p.reload[i]-dt);
    if(p.jam||p.reload[i])return;
    const at=sim.mount(p,i);
    if(p.mounts[i]==='tesla')chain(sim,p,i,at);
    else scorch(sim,p,i,at);
  }
  globalThis.Arsenal={tick,lob,fly,freeze,turret};
})();
