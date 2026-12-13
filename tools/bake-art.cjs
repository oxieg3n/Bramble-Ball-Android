// Optional rebuild of the bundled artwork when the vector sources change.
// Run with Playwright and Chromium. No game state or external assets are used.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const game=path.resolve(__dirname,'../game'),dest=path.join(game,'art/cache');
fs.mkdirSync(dest,{recursive:true});
function write(name,uri){
  assert.ok(uri.startsWith('data:image/webp;base64,'));
  const bytes=Buffer.from(uri.split(',')[1],'base64');
  fs.writeFileSync(path.join(dest,name+'.webp'),bytes);console.log(name,bytes.length)
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:720},offline:true});
    await page.setContent('<canvas id="arena" width="1440" height="720"></canvas>');
    for(const file of ['units','paint','press','arena']){
      await page.addScriptTag({path:path.join(game,file+'.js')})
    }
    const sprites=await page.evaluate(()=>{
      W=1440;mid=W/2;
      const poses=[];
      for(const kind of ['Ward','Dart','Wisp','Brute','Mech','Smith','Runner','Rider','Captain']){
        for(const t of colors)poses.push([kind,t,0]);
        poses.push([kind,mint,1])
      }
      for(const id of ['Brute','Runner']){
        for(const view of [0,1])poses.push([id,'#ff6725',view])
      }
      poses.push(['Rider','#ba5cff',0]);
      let result=[];
      for(let stage=0;stage<3;stage++){
        const keys=poses.slice();
        if(stage===0)keys.push(['Runner','#ffc333',0],['Runner','#ffc333',1]);
        if(stage===2){
          for(const kind of ['Ward','Dart','Wisp','Brute','Runner','Rider'])
            for(const view of [0,1])keys.push([kind,mint,view,true])
        }
        const tile=144,columns=8,out=sheet(columns*tile,Math.ceil(keys.length/columns)*tile);
        const pen=out.getContext('2d');pen.imageSmoothingQuality='high';
        for(const [i,[kind,t,view,legend]] of keys.entries()){
          const unit=unitArt(kind,stage===2,t,view,stage>0,!!legend);
          pen.drawImage(unit,(i%columns)*tile,floor(i/columns)*tile,tile,tile)
        }
        result.push({tile,columns,keys,uri:out.toDataURL('image/webp',.95)})
      }
      return result
    });
    const index={};
    for(const [stage,{tile,columns,keys,uri}] of sprites.entries()){
      write('crew'+stage,uri);
      keys.forEach(([kind,t,view,legend],i)=>{
        const id=[kind,t,view,legend?3:stage].join('/');
        assert.ok(!(id in index));
        index[id]=[stage,i%columns*tile,Math.floor(i/columns)*tile,tile]
      })
    }
    fs.writeFileSync(path.join(dest,'crew.json'),JSON.stringify(index,null,1)+'\n');
    for(let zone=1;zone<=9;zone++){
      const bg=await page.evaluate(zone=>{
        c=ctx;c.save();c.lineJoin='round';
        if(pitStyles[zone])newPit(zone);
        else if(zone===2||zone===3)leagueBackdrop(zone===3);
        else sky();
        c.restore();
        return cv.toDataURL('image/webp',.91)
      },zone);
      write('sky'+zone,bg)
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
