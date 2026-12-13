// Offline image checks for the final bundled build. Use a fresh browser context.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined});
 try{
   const tab=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
   const failures=[];
   tab.on('pageerror',e=>failures.push(e.message));
   tab.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
   await tab.goto(pathToFileURL(path.resolve(__dirname,'..','Bramble-Ball.html')).href);
   await tab.evaluate(async()=>{await document.fonts.ready;await jacket.decode();draw()});
   const report=await tab.evaluate(()=>{
     const hashes=new Set(),clipped=[],uncached=[];
     for(let crew of ['Ward','Dart','Wisp',...branchIds])for(let col of colors)for(let stage of [0,1,2])for(let side of [0,1]){
       const key=[crew,stage===2,col,side,stage===1],sp=unitArt(...key);
       if(sp!==unitArt(...key))uncached.push(key);
       const {width:w,height:h}=sp;
       const pixels=new Uint32Array(sp.getContext('2d').getImageData(0,0,w,h).data.buffer);
       let hash=2166136261,edge=false;
       for(let n=0;n<pixels.length;n++){
         const px=pixels[n];
         hash=Math.imul(hash^px,16777619);
         if((px>>>24)>10&&(n<w||n>=w*(h-1)||n%w===0||n%w===w-1))edge=true
       }
       if(edge)clipped.push(key);hashes.add(hash);
     }
     return {count:hashes.size,clipped,uncached,art:[jacket.naturalWidth,jacket.naturalHeight],title:document.title}
   });
   assert.equal(report.count,216);assert.deepEqual(report.uncached,[]);assert.deepEqual(report.clipped,[]);
   assert.ok(report.art[0]>=1024&&report.art[1]>=720&&report.title.includes('Bramble Ball'));
   console.log('PASS title, cover art, 216 distinct crew variants with intact edges and working cache');
   for(const [width,height] of [[960,432],[1024,750],[393,851],[1280,720]]){
     await tab.setViewportSize({width,height});
     const out=await tab.evaluate(()=>{
       resize();const bad=[];
       const check=()=>{draw();for(const b of buttons){
         if(!Number.isFinite(b.x+b.y+b.w+b.h)||b.w<5||b.h<5||b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>H)bad.push([page,b.label])
       }};
       home();check();garage('home');check();preview=true;check();army('garage');check();go('jobs');check();
       for(const i of [0,6,7]){
         selected=i;check();start(i);go('countdown');check();go('fight');check();
         sim.cards=sim.draw(sim.players[0]);go('draft');check();
       }
       home();return bad
     });
     assert.deepEqual(out,[]);
   }
   assert.deepEqual(failures,[]);
   console.log('PASS four phone and tablet layouts, both bosses, control bounds and offline artwork');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
