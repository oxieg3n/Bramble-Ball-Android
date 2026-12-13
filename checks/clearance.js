// Probe all adjacent rail pairs, including the wrap across zero and all
// knockout orders. Check the deck corners independently from the AI limits.
'use strict';
const assert=require('node:assert/strict');
require('../game/sim.js');require('../game/arsenal.js');require('../game/forge.js');
const dt=1/120,half=Math.PI/4,eps=1e-8;
let frames=0,contacts=0,closest=10,crewChecks=0;
function inspect(s,testCrew=false){
 const live=s.players.filter(q=>q.alive);
 for(let i=0;live.length>1&&i<live.length;i++){
  const a=live[i],b=live[(i+1)%live.length];
  const gap=(b.a-a.a+2*Math.PI)%(2*Math.PI);
  // A deck fits in a 7.14 by 3.28 rectangle. Its inner corners must stay
  // to the correct side of the bisector between neighboring collectors.
  const angle=Math.min(gap/2,Math.PI/2);
  const free=2*((s.R-1.64)*Math.sin(angle)-3.57*Math.cos(angle));
  assert.ok(free>0,'Overlapping decks at '+s.time);
  assert.ok(gap>2*Math.asin(3.4/s.R),'Overlapping scoring strips');
  assert.ok(gap+eps>=s.railGap());
  if(!s.shrink)assert.ok(Math.abs(a.a-a.homeA)<=half+eps);
  if(Math.abs(gap-s.railGap())<eps)contacts++;
  closest=Math.min(closest,free);
 }
 if(testCrew){
  for(let i=1;i<s.minions.length;i++){
   const m=s.minions[i];
   for(let j=0;j<i;j++){
    const n=s.minions[j];crewChecks++;
    assert.ok((m.x-n.x)**2+(m.z-n.z)**2+eps>=(m.r+n.r)**2,'Unit overlap at '+s.time+' '+m.kind+' '+n.kind)
   }
  }
 }
 frames++
}
function drive(s,id,axis,count){
 for(let k=0;k<count;k++){s.slide(s.byId[id],axis);inspect(s)}
}
for(let first=0;first<4;first++)for(let second=0;second<4;second++)if(first!==second){
 for(const side of [-1,1]){
  const s=new ThornSim({seed:53});
  for(let j=0;j<4;j++)drive(s,j,j%2?-side:side,175);
  assert.equal(s.byId[0].a,side*half);
  for(const id of [first,second]){
   const q=s.byId[id];q.hp=1;s.goal(q);
   while(s.shrink>0){s.step(dt,{move:side});inspect(s,true)}
   const live=s.players.filter(q=>q.alive);
   for(let i=live.length-1;i>=0;i--)drive(s,live[i].id,i%2?side:-side,325);
  }
 }
}
assert.ok(contacts>0);
console.log('PASS all 12 knockout orders, both directions, '+frames+' motion and shrink frames, minimum deck clearance '+closest.toFixed(3));
for(const stage of [0,2,3,5,6,7,9,10,15]){
 const s=new PitSim({stage,seed:5,grid:['tesla','venom','frost','hauler','flame','drum','reserve','','','','','','','','']});
 const p=s.byId[0];
 for(let j=0;j<2160&&s.state==='play';j++){
  s.step(dt,{move:Math.sin(j/155),aim:Math.sin(j/102),fire:true});
  inspect(s,true);
  if(s.state==='draft')s.choose(0);
  s.events.length=0
 }
}
const s=new ThornSim({mode:'duel',seed:128});
for(let i=0;i<18;i++)s.deploy(s.byId[0],'Dart');
for(const m of s.minions)m.x=m.z=0;
s.spaceCrew();inspect(s,true);
console.log('PASS '+crewChecks+' unit pair checks across moving lanes, bosses, Endless, supply and a forced pileup');
