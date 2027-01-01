// Only the bundled game can request the Android document picker. Keep the
// profile a single storage write, including rigs, progress and the run.
function checkedSave(raw){
  if(typeof raw!=='string'||raw.length>256*1024)throw Error('Invalid save size');
  const a=JSON.parse(raw,(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid field');
    return v
  });
  if(!a||!['xp','games','wins','points'].every(k=>Number.isSafeInteger(a[k])&&a[k]>=0)||
     !Array.isArray(a.owned)||!a.owned.every(id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(kit,id))||
     !Array.isArray(a.done)||!a.done.every(Number.isSafeInteger)||
     ![0,1,2].includes(a.rig)||!Array.isArray(a.rigs)||a.rigs.length!==3||
     !a.rigs.every(r=>validRig(r,a))||typeof a.sound!=='boolean'||
     (a.gauntlet&&!checkpoint(a))||
     (a.throne&&(!checkpoint({...a,gauntlet:a.throne})||a.throne.stage!==9))||
     (a.discovered&&!Array.isArray(a.discovered)))throw Error('Invalid profile');
  return a
}
function exportSave(){
  if(page!=='home'||!saved)return null;
  const raw=localStorage.getItem(key);
  checkedSave(raw);
  return JSON.stringify({format:'bramble-ball/1',profile:raw})
}
function importSave(text){
  if(page!=='home')return false;
  try{
    const file=JSON.parse(text);
    if(file.format!=='bramble-ball/1')return false;
    checkedSave(file.profile);
    const previous=localStorage.getItem(key);
    if(previous!==null)localStorage.setItem(key+'.beforeImport',previous);
    localStorage.setItem(key,file.profile);
    return true
  }catch{return false}
}
