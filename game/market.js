// Bolts stay in this run. The stock and crate are seeded by the next fight,
// and confirmed buys live in the same checkpoint as the resulting gear.
const stalls=[
 ['repair','Patch Job',17,'plate','Repair up to 2 HP.'],
 ['core','Legend Core',40,'core','Spend it with a recipe in a crew draft.'],
 ['rare','Rare Card',32,'rare','Quick Hands gives your orcs 15% faster attack timers.'],
 ['crew','New Recruit',36,'Wisp','Add a Wisp and a roster slot for this run.'],
 ['mount','Loan Mount',28,'heavy','A Hammer fills an empty slot for the next round only.'],
 ['roll','Fresh Hand',14,'key','Reroll one card draft. Save it until you need it.'],
 ['box','Mystery Crate',25,'crate','Find a core, two rerolls or a rare card.']
];
function buyLimit(id){
  if(run.sold.includes(id))return 'SOLD';
  if(id==='repair'&&run.carry.hp>=run.carry.maxHp)return 'FULL HP';
  if(id==='mount'&&!run.kit.grid.includes(''))return 'NO SPACE';
  if(id==='crew'&&run.extra>=3||id==='rare'&&run.carry.deck.Quick>=3)return 'MAXED';
  return ''
}
function shopBuy(){
  if(!run||run.phase!=='pit'||page!=='shop')return;
  const [id,title,price]=stalls[marketPick],p=run.carry;
  if(buyLimit(id))return tip(buyLimit(id));
  if(run.bolts<price)return tip('Need '+(price-run.bolts)+' more bolts');
  run.sold.push(id);run.bolts-=price;
  let got=id;
  if(id==='box'){
    got=['core','roll','rare'][(stageSeed(run)>>>5)%3];
    if(got==='rare'&&p.deck.Quick>=3)got='core'
  }
  let note=title+' fitted!';
  if(got==='repair'){
    const heal=min(p.maxHp-p.hp,2);p.hp+=heal;
    note='Patched up!  +'+heal+' HP'
  }else if(got==='crew'){
    p.roster.push({kind:'Wisp',n:p.roster.filter(m=>m.kind==='Wisp').length});
    run.extra++;note='A Wisp joins your crew!'
  }else if(got==='core'){
    run.cores++;note='Legend core stashed!'
  }else if(got==='mount'){
    const j=[2,7,12,1,3,6,8,11,13,0,4,5,9,10,14].find(i=>!run.kit.grid[i]);
    run.mount={id:'heavy',slot:j};note='Hammer fitted in slot '+(j+1)+'!'
  }else if(got==='roll'){
    run.rolls+=id==='box'?2:1;note=id==='box'?'Two rerolls!':'Reroll stashed!'
  }else if(got==='rare'){
    p.deck.Quick=(p.deck.Quick||0)+1;
    note='Quick Hands   /   Rank '+p.deck.Quick
  }
  run.shopNote=(id==='box'?'Crate   /   ':'')+note;
  saveRun();cue('shop_buy');
  const crate=id==='box',delay=crate?.92:.25;
  if(crate)cue('crate_open',0,1,.22);
  if(got==='core')cue('core_gain',0,1,delay);
  if(got==='crew')cue('recruit',0,1,delay);
  cue('vo_sprocket_buy',0,1,delay+.12)
}
// Sprocket's truck. Drawn into a reusable illustration at 2x.
let truckInk;
function truck(){
  if(truckInk)return truckInk;
  truckInk=sheet(860,560);const prev=c;
  c=truckInk.getContext('2d');c.scale(2,2);c.lineJoin='round';
  const steel='#627c94',rust='#a63228',heat='#f25b24',high='#ffa223';
  const outline=(a,col,width=5)=>poly(a,col,ink,width);
  const rim=(x,y,r,fill)=>disc(x,y,r,fill,ink,5);
  el(210,247,183,22,'#070615ba');
  for(let [x,y] of [[83,215],[312,222],[364,207]]){
    rim(x,y,44,'#313651');rim(x,y,28,steel);rim(x,y,16,high);rim(x,y,7,ink);
    for(let i=0;i<14;i++){
      let a=TAU*i/14;line([[x+33*cos(a),y+33*sin(a)],[x+44*cos(a+.10),y+44*sin(a+.10)]],ink,5)
    }
  }
  outline([[40,115],[337,88],[384,119],[372,193],[324,206],[52,188]],rust);
  // A ridiculous heap of tires, crystals, chimneys and patched crates.
  for(let i=0;i<5;i++){
    let x=50+i*25,y=31+((i*47)%66);
    outline([[x,y+5],[x+13,y],[x+24,144],[x+7,146]],steel);
    rect(x+3,y+10,6,11,paper)
  }
  for(let [x,y] of [[112,89],[157,100],[79,128]]){
    rim(x,y,43,'#343550');rim(x,y,27,steel);rim(x,y,14,ink)
  }
  for(let [x,y,rot] of [[86,65,-.27],[181,63,.28],[134,30,.12]]){
    c.save();c.translate(x,y);c.rotate(rot);gameGem(0,0,23);c.restore()
  }
  for(let [x,y] of [[52,114],[133,104],[102,133]]){
    panel(x,y,78,54,'#ca6d22',ink,5,5);
    line([[x+6,y+6],[x+71,y+47]],ink,6);line([[x+71,y+6],[x+6,y+48]],ink,6);
    rect(x+5,y+2,64,5,ivory)
  }
  c.drawImage(unitArt('Runner',false,gold),181,14,160,160);
  // Goggles, cap and brass pennant.
  outline([[219,50],[243,22],[288,20],[311,40],[272,45],[242,61]],heat);
  outline([[225,47],[304,35],[329,45],[244,59]],gold);
  for(let x of [243,275]){rim(x,x===243?78:75,15,gold);rim(x,x===243?78:75,11,'#59f6ed');disc(x-3,x===243?75:72,4,ivory)}
  outline([[20,150],[203,158],[217,135],[348,119],[404,139],[385,194],[203,221],[178,201],[36,188]],heat);
  outline([[211,146],[346,127],[384,139],[231,164]],high);
  outline([[224,166],[391,142],[377,189],[235,208]],ink);
  for(let i=0;i<6;i++){
    const x=253+i*19,y=165-2.7*i;
    outline([[x,y],[x+14,y-2],[x+7,y+22]],ivory,2)
  }
  line([[240,203],[382,181]],steel,8);
  for(let [x,y] of [[230,173],[383,148]]){rim(x,y,16,gold);disc(x-1,y-3,8,ivory)}
  hazard(36,161,153,17,gold,ink,29);
  outline([[194,210],[387,184],[397,202],[205,232]],steel);
  for(let i=0;i<5;i++)boltHead(217+i*39,219-i*5,5.9);
  c=prev;return truckInk
}
function markArt(art,x,y,r){
  if(kit[art])glyph(art,x,y,r);
  else if(art==='Wisp')c.drawImage(unitArt(art,false,mint),x-r,y-r,r*2,r*2);
  else if(art==='core'){star(x,y,r,r,8,gold,ink,3,23,.72);gameGem(x,y,r*.61)}
  else if(art==='key')icon('key',x,y,r*.8,gold);
  else if(art==='rare'){
    panel(x-r*.62,y-r*.77,1.23*r,1.55*r,violet,ink,6,4);
    star(x,y,r*.53,r*.53,6,ivory,ink,2,50,.60)
  }else{
    panel(x-r*.79,y-r*.58,r*1.58,r*1.23,'#be5725',ink,6,3);
    rect(x-r*.74,y-r*.49,r*1.48,r*.23,gold);
    txt('?',x,y+r*.18,r*.95,paper,'center','d')
  }
}
function marketView(){
  header('SCRAP TRUCK',()=>go('pit'));
  const x=34,w=(W-92)*.37,rx=x+w+26,rw=W-rx-34;
  txt('ROUND '+run.stage+'  /  PIT SHOP',W-37,41,30,mint,'right','d',W*.35);
  txt('BOLTS ONLY LAST THIS RUN',W-37,76,21,muted,'right','d');
  const p=run.carry;
  panel(x,137,w,540,'#181d37',ink,17,5);
  const shape=[[x+8,161],[x+21,146],[x+w-8,146],[x+w-8,368],[x+8,404]];
  c.save();cropPoly(shape);rect(x,142,w,273,'#dc4b21');
  rays(x+w/2,264,w,30,'#ffc321cc',67,.05);tone(x,139,w,269,soot,.49,9,.18);
  const tw=min(w*1.02,433);c.drawImage(truck(),x+(w-tw)/2,260-tw*.322,tw,tw*.651);
  c.restore();poly(shape,null,ink,4);
  roar('SPROCKET',x+w*.47,386,48,gold,w-38,-.076,5);
  const v=x+w/2;
  txt(run.shopNote||'“Only fell off a truck once!”',v,440,23,paper,'center','b',w-32);
  slab(x+24,474,w-48,61,gold,ink,14,4,4);
  icon('coin',x+58,504,18,ink);txt(run.bolts+' BOLTS',v+14,503,37,ink,'center','i',w-102);
  txt('HP '+p.hp+'/'+p.maxHp+'   •   '+run.cores+' CORES   •   '+run.rolls+' REROLLS',v,585,23,mint,'center','d',w-25);
  txt('Stock refreshes after each win.',v,634,21,muted,'center','p',w-28);
  const cell=(rw-15)/2;
  for(let i=0;i<8;i++){
    const x=rx+(cell+15)*(i%2),y=138+97*floor(i/2);
    if(i===7){button('BACK TO PIT',x,y,cell,84,()=>go('pit'),'',27);continue}
    const [id,t,cost,art]=stalls[i],lock=buyLimit(id),sel=i===marketPick;
    const over=hit(x,y,cell,84,()=>{marketPick=i},t);
    const idcol=sel?ink:lock?muted:paper;
    slab(x,y,cell,84,sel?ivory:over?'#455086':'#232c50',ink,12,4,4,false);
    disc(x+46,y+42,31,ink,sel?scarlet:'#536386',2);
    markArt(art,x+46,y+42,29);
    txt(t.toUpperCase(),x+89,y+27,27,idcol,'left','i',cell-102);
    txt(lock||cost+' BOLTS',x+89,y+59,21,sel?'#97351c':!lock&&cost<=run.bolts?gold:muted,'left','d',cell-100)
  }
  const [id,t,cost,art,desc]=stalls[marketPick],locked=buyLimit(id);
  panel(rx,539,rw,137,'#0e142a','#344268',12,3);
  txt(t.toUpperCase(),rx+18,572,30,gold,'left','i',rw*.55);
  wrap(desc,rx+18,611,rw*.57,20,paper,'left',1.15);
  button(locked||('BUY   /   '+cost),rx+rw*.63,565,rw*.37-17,85,shopBuy,locked||cost>run.bolts?'':mint,29)
}
