// Campaign-specific mechanics extend the fixed-step arena. All choices and
// unlocks live outside this class. No render timing or external randomness.
(() => {
'use strict';
const d2=(m,n)=>(m.x-n.x)**2+(m.z-n.z)**2;
const recipes={
 Brute:['Ironjaw Colossus','War Chief','Hull','Ironhide','Armored fists pound nearby enemies.'],
 Dart:['Walking Artillery Fortress','Tempest Bot','Rally','Rally','Permanent Darts fire heavy volleys.'],
 Ward:['Fortress Crusher','Bulwark Tank','Hull','Ironhide','Double guard fire and crushing rebounds.'],
 Wisp:['Storm Titan','Nova Walker','Swift','Slipstream','Storm shots hit a second nearby target.'],
 Runner:['Goblin Loot Convoy','Vault Hauler','Swift','Slipstream','Haul faster and vacuum up nearby crystals.'],
 Rider:['Armored Battle Mammoth','Stampede','Rally','Rally','Trample crowds and jam the gate for longer.']
};
const relicPool=[
 ['jaw','Iron Jaw','Deflect a goal every 28s. Overload breaks through.','shield'],
 ['heart','Furnace Heart','Every tenth enemy kill blasts nearby foes.','key'],
 ['horn','Raider’s Horn','Every wave calls two temporary crystal thieves.','Runner'],
 ['hide','Sawhide','Carriers take 40% less damage on the road home.','plate'],
 ['cleaver','Scrap Cleaver','Your launcher shots hit enemy orcs for +1 damage.','heavy'],
 ['magnet','Loot Magnet','Deliveries give 50% extra crew XP.','mill'],
 ['crown','Storm Crown','Send a temporary Mech with every wave.','Mech'],
 ['time','War Drum','Your active power recharges 30% faster.','cooler'],
 ['oath','Iron Oath','All crew members gain 3 max HP.','Brute']
];
class PitSim extends ThornSim {
 constructor(opts){
   super(opts);
   this.loot={...(opts.relics||{})};
   this.cores=opts.cores||0;this.rolls=opts.rolls||0;
   this.lastOut=null;this.nextJaw=0;this.legendCount=0;
   const p=this.players[0];
   if(this.loot.time)p.maxCd/=1+.3*this.loot.time;
   if(this.loot.magnet)p.mills+=2*this.loot.magnet;
   if(this.loot.oath)for(const m of this.minions)if(!m.team)this.upgrade(m,p);
 }
 eligible(p){
   return p.evolved.filter(k=>recipes[k]&&!p.deck['legend'+k]&&p.deck[recipes[k][2]])
 }
 draw(p){
   const cards=super.draw(p);
   if(p.id||!this.cores)return cards;
   const can=this.eligible(p);
   if(can.length){
     const k=can[0],[title,form,,card,desc]=recipes[k];
     return [{kind:k,id:'legend'+k,tag:'LEGEND',title,desc,fusion:form+' + '+card+' + 1 core'},...cards.slice(0,2)]
   }
   // The missing ingredient always appears as a choice if a core is ready.
   const k=p.evolved.find(t=>recipes[t]&&!p.deck['legend'+t]);
   if(k){
     const [title,,id,name]=recipes[k];
     const ready=cards.find(c=>c.id===id);
     const card={id,title:name,tag:'SWARM',kind:'',fusion:'Recipe for '+title,
       desc:{Hull:'Every orc gains 1 max HP.',Rally:'Orcs respawn 22% faster.',Swift:'All orcs move 18% faster.'}[id]};
     if(ready)cards[cards.indexOf(ready)]=card;
     else cards[2]=card
   }
   return cards
 }
 reroll(){
   if(this.state!=='draft'||this.rolls<1)return false;
   const previous=this.cards.map(q=>q.id),p=this.players[0];
   let unique=[],repeat=[];
   for(let i=0;i<16&&unique.length<3;i++){
     // Keep the usual specialist options in the pool. Sampling the base draw
     // too makes re-rolling useful when two paths would otherwise be forced.
     const deck=super.draw(p);
     for(let card of deck){
       if([...unique,...repeat].some(c=>c.id===card.id))continue;
       (previous.includes(card.id)?repeat:unique).push(card)
     }
   }
   if(!unique.length||unique.length+repeat.length<3)return false;
   this.cards=unique.concat(repeat).slice(0,3);this.rolls--;return true
 }
 apply(p,card){
   if(card.tag!=='LEGEND'){
     super.apply(p,card);
     if(!p.id&&this.stage>=4)p.need=this.cost(p);
     return
   }
   if(p.id||this.cores<1||!this.eligible(p).includes(card.kind))return;
   this.cores--;this.legendCount++;
   p.xp-=p.need;p.level++;p.need=this.cost(p);
   p.deck[card.id]=1;this.stats.fusions++;
   for(const m of this.minions)if(!m.team&&m.kind===card.kind&&m.hp>0)this.upgrade(m,p);
   this.event('legend',p,0,card.kind)
 }
 cost(p){
   return Math.min(48,6+5*(p.level-1))+(this.stage>=4?Math.min(54,Math.max(0,p.level-14)*3):0)
 }
 upgrade(m,p){
   super.upgrade(m,p);
   if(p.id)return;
   m.legendary=!!(p.deck['legend'+m.kind]&&m.ttl===Infinity);
   const hp=3*(this.loot?.oath||0)+(m.legendary?5:0);
   m.hp+=hp;m.maxHp+=hp;
   if(m.legendary){m.r+=.09;m.legendTimer=m.legendTimer||0}
 }
 nextWave(){
   super.nextWave();
   const p=this.players[0];
   if(!p.alive)return;
   if(this.loot.horn){
     for(let i=0;i<2;i++){
       const m=this.deploy(p,'Runner',false,true);
       m.path=1;m.raider=true;m.ttl+=2*(this.loot.horn-1)
     }
   }
   if(this.loot.crown){
     let m=this.deploy(p,'Mech',false,true);m.path=1;m.ttl+=3*(this.loot.crown-1)
   }
 }
 goal(p){
   if(!p.id&&this.loot.jaw&&this.time>=this.nextJaw&&!this.ball.overload){
     this.nextJaw=this.time+28-4*(this.loot.jaw-1);
     this.stats.blocks++;this.event('block',this.ball,0,'Iron Jaw');return
   }
   super.goal(p);
   if(p.id&&!p.alive&&!p.boss)this.lastOut={name:p.name,id:p.id,tier:p.rival?.tier||0}
 }
 shoot(p,slot,weapon){
   const n=this.shots.length;
   super.shoot(p,slot,weapon);
   if(!p.id&&this.loot.cleaver)for(let i=n;i<this.shots.length;i++)this.shots[i].damage+=this.loot.cleaver
 }
 wound(m,amount,by){
   if(m.hp<=0)return;
   const protectedCargo=!!(!m.team&&m.cargo&&this.loot.hide);
   if(protectedCargo)amount*=.60**this.loot.hide;
   const prev=this.stats.kills;
   super.wound(m,amount,by,protectedCargo);
   if(this.loot.heart&&this.stats.kills>prev&&this.stats.kills%10===0){
     this.event('shock',m,0,'Furnace');
     for(let n of this.minions)if(n.team&&n.hp>0&&d2(n,m)<12)this.wound(n,3+this.loot.heart,0)
   }
 }
 tickMinion(m,dt){
   if(!m.team&&this.players[0].deck.Quick)m.action-=dt*.15*this.players[0].deck.Quick;
   if(!m.legendary||m.hp<=0)return super.tickMinion(m,dt);
   const k=m.kind;
   if(k==='Ward')m.action-=dt;
   if(k==='Runner'&&m.cargo){
     for(let i=this.crystals.length-1;i>=0;--i){
       const q=this.crystals[i];
       if(q.ready<=this.time&&d2(q,m)<4.3**2){
         this.collect(m,i)
       }
     }
     m.vx*=1+dt*2;m.vz*=1+dt*2
   }
   if((m.legendTimer-=dt)<=0){
     if(k==='Brute'||k==='Rider'){
       const area=k==='Rider'?2.05:2.55;
       for(let n of this.minions)if(n.team&&n.hp>0&&d2(n,m)<area**2){
         if(m.legendTimer<=0)this.event(k==='Brute'?'slam':'charge',m,0,k==='Rider'?'Mammoth':undefined);
         this.wound(n,k==='Brute'?3:2,0);m.legendTimer=k==='Brute'?1.4:.75
       }
     }
     if(k==='Dart'||k==='Wisp'){
       const n=this.nearest(m,0,k==='Dart'?8:6);
       if(n){
         const a=m.action;
         this.zap(m,n,1);this.shots[this.shots.length-1].damage=k==='Dart'?3:2;
         if(k==='Wisp'){
           const second=this.nearest(n,0,5,n);
           if(second){this.event('chain',second,0);this.zap(m,second,1)}
         }
         m.action=a;m.legendTimer=k==='Dart'?1.12:.92
       }
     }
   }
   super.tickMinion(m,dt)
 }
 intercept(m,b){
   const was=this.stats.blocks;
   super.intercept(m,b);
   if(m.legendary&&m.kind==='Ward'&&this.stats.blocks>was){
     b.vx*=1.3;b.vz*=1.3;b.hot=.55;m.block=.7
   }
 }
 push(m,p,enemy){
   super.push(m,p,enemy);
   if(m.legendary&&m.kind==='Rider')enemy.jam=Math.max(enemy.jam,2.8)
 }
}
PitSim.recipes=recipes;PitSim.relics=relicPool;
globalThis.PitSim=PitSim;
})();
