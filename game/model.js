// Layered, chamfered prisms form the live sockets and the raised receiver.
// Each surface is projected independently, including the tips that follow aim.
const rigInk='#090818',rigIvory='#fff3cd',rigSteel='#7183ac';
const rigDyes=new Map();
function rigTint(color,amount){
  const k=color+amount;
  if(!rigDyes.has(k))rigDyes.set(k,tint(color,amount));
  return rigDyes.get(k)
}
const rigChampion=p=>p.boss&&(p.bossKey||(p.grindmaw?'grindmaw':''));
function rigSaw(x,y,r,angle,heat){
  c.save();c.translate(x,y);c.scale(r,r);c.rotate(angle);
  const rim=[];
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    rim.push([cos(a),sin(a)],[.71*cos(a+.04),.71*sin(a+.04)],[.79*cos(a+.38),.79*sin(a+.38)])
  }
  poly(rim,'#dfedfb',rigInk,.099);
  disc(0,0,.58,'#748aa2',ink,.1);
  for(let j=0;j<4;j++)disc(cos(j*PI/2)*.412,sin(j*PI/2)*.412,.08,ink);
  disc(0,0,.285,heat,ink,.09);disc(-.055,-.055,.115,paper);
  c.restore()
}
// A crackling filament with an opaque core and deterministic kinks.
function rigArc(x,y,X,Y,heat,weight=4){
  const d=hypot(X-x,Y-y),w=min(14,d*.16)/(d||1),points=[[x,y]];
  for(let i=1;i<6;i++){
    const u=i/6,k=sin(i*23.17+floor(clock*11)+x)*w;
    points.push([x+(X-x)*u+(Y-y)*k,y+(Y-y)*u-(X-x)*k])
  }
  points.push([X,Y]);line(points,ink,weight*1.6);line(points,heat,weight);line(points,paper,weight*.42)
}
// Spiked jets are also the identifying mark of the boss's summoned crew.
function furnaceJet(x,y,w,h,phase){
  const f=sin(clock*15+phase),k=cos(clock*19-phase);
  const flame=(u,v)=>[x+w*u,y-h*v];
  poly([flame(-.75,0),flame(-1.14,.64+.14*k),flame(-.53,.47),flame(f*.28-.17,1+.11*f),
    flame(.32,.64),flame(.97,.8+.09*k),flame(.73,0)],'#ff3c15',ink,max(1,w*.19));
  poly([flame(-.6,0),flame(-.74,.45),flame(-.34,.32),flame(-.1+.18*f,.81+.08*f),
    flame(.24,.44),flame(.67,.58),flame(.39,0)],'#ffcd1e');
  poly([flame(-.29,0),flame(-.19,.49),flame(.15,.23),flame(.44,.36),flame(.33,0)],paper);
}
function collector(p,project=P,show=false) {
  const maw=rigChampion(p),butcher=maw==='butcher',king=maw==='gorruk',a=p.a;
  const t=king?(p.enraged?'#e55aff':'#9759ff'):butcher?(p.enraged?'#ff9033':'#f3284a'):
    maw?(p.enraged?'#ff7713':'#fb382d'):colors[p.id];
  const black=rigInk,metal='#415581',cream=rigIvory;
  const ca=cos(a),sa=sin(a);
  const F=(x,z,h)=>project(p.x+x*ca-z*sa,p.z-z*ca-x*sa,h);
  let sw=clamp(F(0,0,0)[2]*.057,1.65,3.8);
  function parts(offset,yaw=0,v=0,rise=0) {
    const cy=cos(yaw),sy=sin(yaw);
    const to=(x,z,h)=>F(offset+x*cy+z*sy,v+z*cy-x*sy,h+rise);
    function hull(w,d,x,z,h,l,top,front,bevel=.12,outline=black){
      const r=w*.5,q=d*.5;
      // Narrow bands have subpixel bevels. Use four projected corners and
      // omit hidden bottom faces on painted strips. Main plates keep all
      // eight faces and their detail, including in the Workshop preview.
      if(!show&&(w<.54||d<.38)){
        const a=x-r,b=x+r,Y=z-q,Z=z+q;
        const topFace=[to(a,Z,h+l),to(b,Z,h+l),to(b,Y,h+l),to(a,Y,h+l)];
        if(l>.07){
          const base=[to(a,Z,h),to(b,Z,h),to(b,Y,h),to(a,Y,h)];
          for(let j=0;j<4;j++){
            const i=(j+1)%4,U=base[j],V=base[i],T=topFace[j];
            if((V[0]-U[0])*(T[1]-U[1])-(V[1]-U[1])*(T[0]-U[0])>=0)
              poly([U,V,topFace[i],T],front,outline,sw*.54)
          }
        }
        poly(topFace,top,outline,sw*.60);
        return
      }
      const k=min(w*.43,d*.43,bevel);
      const pts=[[-r+k,q],[r-k,q],[r,q-k],[r,-q+k],[r-k,-q],[-r+k,-q],[-r,-q+k],[-r,q-k]];
      const T=pts.map(([u,v])=>to(x+u,z+v,h+l));
      if(!show&&l<=.07){poly(T,top,outline,sw*.60);return}
      const B=pts.map(([u,v])=>to(x+u,z+v,h));
      const broad=w>.57&&l>.11, deep=rigTint(front,-.34),lit=rigTint(front,.23);
      for(let j=0;j<8;j++){
        let i=(j+1)%8;
        if((B[i][0]-B[j][0])*(T[j][1]-B[j][1])-(B[i][1]-B[j][1])*(T[j][0]-B[j][0])<0)continue;
        const face=j%2?(j<4?deep:lit):j%4===2?deep:front;
        poly([B[j],B[i],T[i],T[j]],face,outline,sw*(broad?.84:.54));
        if(broad && l>.24 && j%2===0){
          // A crisp diagonal cut across the lower face, like a second ink pass.
          const U=T[j],V=T[i],Q=B[i],R=B[j];
          poly([U,[(U[0]+V[0]*2)/3,(U[1]+V[1]*2)/3],Q,R],'#07052651');
          line([R,Q],black,sw*.72)
        }
      }
      poly(T,top,outline,sw*(broad?1:.60));
      if(broad){
        const plane=h+l;
        poly([T[1],T[2],T[3],T[4],to(x+w*.08,z-q,plane),to(x+w*.28,z+q,plane)],'#0b0a3246');
        line([T[7],T[0],T[1]],cream,sw*.57);
        line([T[4],T[5]],outline,sw*.76)
      }
    }
    function stripe(x,z,h,w,d,num){
      const left=x-w*.5,right=x+w*.5,low=z-d*.5,high=z+d*.5;
      const flat=(u,v)=>to(u,v,h);
      poly([flat(left,low),flat(right,low),flat(right,high),flat(left,high)],'#ffae2c',black,sw*.65);
      const step=d/num;
      for(let j=0;j<num;j++){
        const y=low+step*j;
        poly([flat(left,y),flat(right,y+step*.42),flat(right,y+step),flat(left,y+step*.58)],black)
      }
      line([flat(left,low),flat(left,high)],cream,sw*.42)
    }
    function bolt(x,z,h,r){
      const [u,v,k]=to(x,z,h);
      disc(u,v,k*r,black);
      disc(u-k*r*.09,v-k*r*.15,k*r*.57,cream)
    }
    return {to,hull,stripe,bolt}
  }
  // Carved tusks lashed into scrap collars, with a chipped ivory lit face.
  function tusk(side,x,z,y,size=1){
    const T=(u,v,h)=>F(side*(x+size*u),z+size*v,y+size*h);
    const A=T(-.17,0,0),B=T(.2,0,0),C=T(.31,.08,.54);
    const D=T(.04,.27,1.19),E=T(-.038,.14,.56);
    poly([A,B,C,D,E],'#ce8a4a',black,sw*1.4);
    poly([A,T(.016,0,0),T(.16,.08,.57),D,E],cream);
    line([A,B,C,D,E,A],black,sw*.77);
    line([T(.032,.07,.38),T(.206,.07,.43)],'#84502a',sw*.64);
    const root=parts(x*side,0,z);
    root.hull(.46*size,.51*size,0,0,y-.07,.19,gold,'#be5028',.065);
    root.bolt(0,0,y+.135,.084*size)
  }
  // Checkers are painted on the armor, not attached to screen coordinates.
  function checkers(to,x,z,h,w,d){
    const point=(i,j)=>to(x-w*.5+i*w/4,z-d*.5+j*d/2,h);
    poly([point(0,0),point(4,0),point(4,2),point(0,2)],black,black,sw*.58);
    for(let i=0;i<4;i++){
      let j=i%2;
      poly([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],cream);
    }
  }
  if(p.grid){
    // The near deck has five sectors. Raise rear sockets slightly so their
    // silhouettes and sight lines remain distinct in this perspective.
    const deck=parts(0,0,1.04);
    deck.hull(7.14,3.28,0,0,-.32,.52,'#465370','#16162f',.37);
    deck.hull(7.08,3.18,0,0,.2,.15,t,rigTint(t,-.18),.25);
    deck.hull(6.98,3.1,0,0,.35,.13,'#454f78','#131631',.22);
    for(let side of [-1,1]){
      const col=3.34*side;
      deck.hull(.39,2.91,col,0,.46,.29,t,rigTint(t,-.35),.09);
      deck.stripe(col,0,.76,.245,1.98,6);
      for(let j of [-1,1])deck.bolt(col,j*1.22,.76,.117)
    }
    for(let i=0;i<15;i++){
      const id=p.grid[i],row=floor(i/5),off=(i%5-2)*1.30;
      const z=1.98-row*.94,alt=.46+row*.075;
      const {to,hull,stripe,bolt}=parts(off,0,z);
      hull(1.24,.91,0,0,alt,.13,'#384269','#09091d',.12);
      if(!id){
        hull(1.09,.76,0,0,alt+.14,.03,'#4d6084','#192338',.13);
        hull(.71,.44,0,0,alt+.18,.02,'#17203b','#0b1428',.09);
        line([to(-.23,-.16,alt+.215),to(.23,-.16,alt+.215)],'#98adb9',sw*.62);
        for(let k of [-1,1])bolt(.45*k,0,alt+.2,.058);
        continue
      }
      const col=modules[id][2],h=alt+.16;
      const lit=p.relays?.[i]||id==='relay'&&p.grid.some((v,n)=>gun(v)&&neighbors(i,n));
      hull(1.16,.84,0,0,h,.23,lit?'#ffcc46':'#a3b4c3',lit?'#e1712b':'#424f77',.16);
      if(id==='venom'||id==='frost'||id==='tesla'||id==='flame'){
        const auto=id==='tesla'||id==='flame',delay={venom:.85,frost:.44,tesla:1.08,flame:.39}[id];
        const kick=clamp((p.reload[i]-delay+.18)/.18,0,1);
        const yaw=auto?p.turretYaw?.[i]||0:p.aim-off*.057;
        const r=parts(off,yaw,z-kick*.18),v=h+.34+row*.10;
        const dark=tint(col,-.48),ice=tint(col,.65);
        r.hull(1.1,.79,0,0,h+.21,.32,col,dark,.23);
        r.hull(.89,.74,0,0,h+.54,.19,rigSteel,black,.19);
        if(id==='venom'){
          // A fat mortar, raised in steps and charged with luminous goo.
          for(let j=0;j<4;j++){
            const rim=j===3;
            r.hull(rim?1:.77,.52,0,.36+j*.34,v+.155*j,.56,rim?col:j%2?cream:metal,rim?dark:j%2?rigSteel:metal,.13);
          }
          r.hull(.68,.32,0,1.37,v+1.03,.04,black,metal,.12);
          r.hull(.4,.2,0,1.37,v+1.08,.03,col,dark,.09);
          const [X,Y,S]=r.to(0,-.11,h+.85);
          disc(X,Y,.322*S,col,black,sw*1.4);
          disc(X-S*.094,Y-S*.085,.092*S,ice);
          for(let side of [-1,1])r.bolt(side*.46,.1,h+.58,.062)
        }else if(id==='frost'){
          // Twin conducting rails and a glowing single crystal.
          for(let side of [-1,1]){
            r.hull(.22,1.76,.34*side,.8,v,.46,metal,black,.05);
            r.hull(.125,1.33,.34*side,1.03,v+.48,.075,col,dark,.05);
            r.hull(.29,.33,.34*side,1.4,v+.03,.55,ice,dark,.06)
          }
          const A=r.to(0,1.99,v+.43),B=r.to(.248,.61,v+.37),C=r.to(0,.33,v+.56),D=r.to(-.248,.61,v+.37);
          poly([A,B,C,D],col,ink,sw);poly([A,C,D],ice);
          checkers(r.to,0,-.025,h+.75,.65,.38)
        }else if(id==='tesla'){
          for(let j=0;j<4;j++){
            r.hull(.36,.31,0,0,v+.26+j*.214,.23,metal,dark,.08);
            r.hull(.87,.59,0,0,v+.40+j*.214,.076,j%2?col:ice,dark,.16)
          }
          const [X,Y,S]=r.to(0,0,v+1.35);
          glow(X,Y,.78*S,col,.5+kick*.38);
          disc(X,Y,S*.245,col,black,sw);disc(X-S*.045,Y-S*.076,S*.128,ice);
          for(let side of [-1,1]){
            const end=r.to(.43*side,0,v+.75);
            rigArc(X,Y,end[0],end[1],col,sw*.87)
          }
        }else{
          r.hull(.46,1.42,0,.71,v+.17,.39,rigSteel,metal,.09);
          r.hull(.76,.72,0,1.21,v+.14,.53,col,dark,.11);
          r.stripe(0,1.21,v+.69,.55,.48,2);
          for(let side of [-1,1])r.hull(.28,.77,side*.38,-.04,v+.06,.54,col,dark,.089);
          const [X,Y,S]=r.to(0,1.69,v+.43);
          furnaceJet(X,Y,S*(.13+.16*kick),S*(.25+.49*kick),i)
        }
        if(!auto&&kick>.22){
          const [X,Y,S]=r.to(0,id==='venom'?1.52:2.02,v+(id==='venom'?1.17:.42));
          rigFlash(X,Y,S*kick*.56,col,yaw)
        }
        continue
      }
      if(id==='drum'||id==='loader'||id==='reserve'||id==='hauler'){
        const dark=tint(col,-.56),top=h+.73;
        hull(1.06,.75,0,0,h+.23,.42,col,dark,.12);
        hull(.86,.64,0,0,h+.65,.07,black,metal,.11);
        if(id==='drum'||id==='loader'){
          // Feed drum or blue starwheel. The teeth run during a reload.
          const [X,Y,S]=to(0,0,top+.13);
          const rad=S*.425,spin=(show?clock:p.reloadLeft||0)*(id==='drum'?2.1:5.6);
          el(X,Y,rad,rad*.77,metal,black,sw*1.12);
          for(let j=0;j<6;j++){
            const a=TAU*j/6+spin;
            const A=[X+cos(a)*rad*.66,Y+sin(a)*rad*.5];
            if(id==='drum')disc(...A,rad*.176,gold,black,sw*.65);
            else line([[X,Y],A],col,sw*1.44)
          }
          disc(X,Y,rad*.26,cream,black,sw*.68)
        }else if(id==='hauler'){
          for(let j of [-1,0,1])hull(.185,.53,j*.236,0,top,.093,gold,dark,.058);
          stripe(0,-.16,top+.108,.79,.18,1);
          for(let side of [-1,1])hull(.15,.77,side*.45,0,h+.43,.43,col,metal,.05)
        }else{
          const [X,Y,S]=to(0,0,top+.08);
          const f=p.reserve===0?rigSteel:col;
          rect(X-S*.28,Y-S*.07,S*.56,S*.14,f);
          rect(X-S*.075,Y-S*.21,S*.15,S*.42,f);
          for(let side of [-1,1])bolt(.445*side,0,top,.07)
        }
        continue
      }
      if(gun(id)){
        const twin=id==='dartgun',big=id==='heavy',kick=max(0,(p.reload[i]||0)-({pulse:.19,dartgun:.09,heavy:.46}[id]))*1.5;
        const r=parts(off,p.aim-off*.057,z-kick);
        const baseHeight=h+.3+row*.14;
        for(let dx of twin?[-.238,.238]:[0]){
          let w=big?.75:twin?.33:.51,len=(big?1.28:twin?1.66:1.89)+row*.18;
          r.hull(w,len,dx,len/2,baseHeight,.36,'#95b0c4','#29314e',.07);
          r.hull(w*.64,len*.84,dx,len*.5,baseHeight+.37,.026,p.haste?gold:t,metal,.06);
          for(let v of [.57,.81])r.hull(w*1.1,.12,dx,v,baseHeight-.04,.47,cream,metal,.025);
          r.hull(w*1.41,.56,dx,len-.22,baseHeight-.08,.58,'#394867','#121328',.11);
          r.hull(w*1.42,.15,dx,len-.28,baseHeight-.09,.63,big?gold:t,big?'#f48629':rigTint(t,-.13),.045);
          r.hull(w*1.20,.175,dx,len+.05,baseHeight-.04,.5,'#a7c2cd',black,.045);
          r.hull(w*.70,.11,dx,len-.12,baseHeight+.51,.03,cream,t,.03);
          if(kick>.06){
            let [x,y,s]=r.to(dx,len+.19,baseHeight+.21);
            rigFlash(x,y,s*(twin?.32:big?.69:.51),t,p.aim)
          }
        }
        r.hull(1.14,.94,0,0,h+.26,.49,t,rigTint(t,-.23),.24);
        r.hull(.78,.75,0,-.03,h+.76,.15,rigSteel,black,.11);
        r.hull(.66,.62,0,-.03,h+.9,.03,black,black,.1);
        for(let j of [-1,0,1]){
          const P=(x,z)=>r.to(x,z+j*.164-.06,h+.943);
          line([P(-.213,-.022),P(.01,.059),P(.213,-.022)],j===1?cream:lit?gold:t,sw*.93)
        }
        for(let j of [-1,1])r.bolt(j*.468,.017,h+.774,.067);
        continue
      }
      if(id==='shield'){
        let idle=p.shields[i]>0;
        hull(1.09,.68,0,0,h+.22,.27,idle?metal:col,'#20426c',.14);
        hull(.82,.25,0,0,h+.49,.05,black,metal,.055);
        let arc=[[-.61,.16],[-.62,.89],[0,1.23],[.62,.89],[.61,.16],[0,-.03]].map(([x,y])=>to(x,.31,h+.37+y));
        poly(arc,idle?'#25406568':'#208cf9c9',black,sw*1.57);
        poly([arc[5],arc[2],arc[3],arc[4]],idle?'#17204478':'#3828a18a');
        poly(arc,null,idle?'#7484a3':'#92f7ff',sw*.72);
        if(!idle){
          line([arc[1],arc[2],arc[3]],cream,sw*.76);
          for(let j=0;j<2;j++)line([to(-.32,.3,h+1.12+j*.22),to(0,.3,h+.91+j*.22),to(.32,.3,h+1.12+j*.22)],paper,sw*1.08);
        }
        continue
      }
      if(id==='plate'){
        for(let j=0;j<3;j++)hull(1.12-j*.1,.78-j*.09,0,0,h+.22+.112*j,.13,j===2?col:'#435f88','#253b6a',.11);
        checkers(to,0,0,h+.601,.65,.34);
        for(let k of [-1,1])bolt(k*.392,0,h+.595,.058);
        continue
      }
      if(id==='nest'){
        hull(1.12,.83,0,0,h+.19,.49,col,'#446048',.12);
        for(let u of [-1,1])for(let v of [-1,1]){
          hull(.46,.34,.246*u,.17*v,h+.69,.1,black,metal,.07);
          hull(.24,.18,.246*u,.17*v,h+.79,.034,col,black,.04)
        }
        continue
      }
      hull(1.05,.8,0,0,h+.23,.29,col,tint(col,-.58),.18);
      hull(.83,.61,0,-.02,h+.52,.08,black,metal,.1);
      if(id==='beacon'||id==='prism'){
        hull(.26,.4,0,0,h+.59,.52,metal,black,.08);
      }
      const [x,y,s]=to(0,0,h+(id==='beacon'||id==='prism'?1.12:.82));
      glyph(id,x,y,s*.42)
    }
    for(let side of [-1,1])tusk(side,3.31,2.17,.76,1.08);
    return
  }
  let base=parts(0);
  base.hull(6.9,1.89,0,-.34,-.29,.65,'#465481','#252343',.48);
  base.hull(6.7,1.74,0,-.32,.36,.23,t,rigTint(t,-.19),.35);
  base.hull(6.52,1.7,0,-.33,.59,.2,'#536383','#222840',.28);
  for(let side of [-1,1]){
    base.hull(.76,1.89,3*side,-.29,.58,.45,t,rigTint(t,-.33),.22);
    base.stripe(3*side,-.39,1.045,.47,1.12,3);
    base.bolt(3*side,-1.044,1.063,.107)
  }
  if(maw){
    const hot=p.enraged,warn=p.warning>0,raid=warn&&p.power==='RAID';
    const vent=king?(hot?'#ed6eff':'#50fbea'):butcher?(hot?'#ff762c':'#36ffe0'):
      warn?(raid?gold:'#ff4231'):hot?'#ffbd28':'#f85023';
    const flare=.5+.5*sin((warn?17:6)*clock);
    const [X,Y,S]=F(0,-1,3.14);
    const windup=warn?clamp(min(1.5-p.warning,p.warning)*8,0,1):0;
    const size=S*(4-.36*windup),pilotY=Y+13*windup+sin(clock*5)*(hot?2.8:1.7);
    glow(X,pilotY,size,vent,.48+.18*flare);
    base.hull(5.14,1.12,0,-1.17,.64,1.87,'#8292ab',king?'#33206a':'#392033',.22);
    base.hull(4.92,1.03,0,-1.17,2.48,.24,gold,king?'#8c4ceb':'#ae2625',.18);
    // Paired pressure stacks around the cockpit. They flare as he winds up.
    for(let side of [-1,1]){
      const x=2.67*side,z=-1.12;
      const [cx,cy,u]=F(x,z,3.06);
      if(king||butcher){
        base.hull(1.06,1.29,x,z,1,1.74,t,king?'#4e328b':'#53344e',.18);
        for(let j of [1.28,2.05,2.63])base.hull(1.26,1.34,x,z,j,.19,cream,king?gold:t,.18);
        base.hull(1.13,1.27,side*2.92,-.4,1.02,.61,t,rigTint(t,-.44),.23);
        if(king){
          for(let i of [-1,1]){
            let a=cx+i*u*.62;
            poly([[cx,cy+u],[a,cy+u*.34],[a+i*u*.17,cy-u*.88],[cx+i*u*.29,cy-.18*u]],gold,ink,sw*1.6);
            line([[a,cy+u*.16],[a+i*u*.13,cy-.64*u]],cream,sw)
          }
          let yy=cy-u*(.29+.16*flare);
          glow(cx,yy,u*1.6,vent,.72);
          if(warn||hot)rigArc(cx,yy,cx-side*u*1.55,cy,vent,5);
          rigArc(cx,yy,cx,cy+u*.5,vent);
          gameGem(cx,yy,u*(warn?.48:.39));
          checkers(base.to,side*2.92,-.4,1.645,.91,.86)
        }else{
          glow(cx,cy,u*1.38,vent,.62);
          for(let i=0;i<4;i++)el(cx,cy+u*(.36+i*.26),u*(i%2?.053:.147),u*.19,null,i%2?cream:'#9fbacc',sw*1.6);
          rigSaw(cx,cy-u*.1,u*(warn?.96:.83),clock*side*(warn?10:hot?5:2.3),vent);
          base.stripe(side*2.92,-.36,1.65,.79,.96,3)
        }
        continue
      }
      const h=(warn?1.43:hot?1.05:.56)+flare*.18;
      glow(cx,cy-h*u*.36,u*1.26,vent,.5+.31*flare);
      furnaceJet(cx,cy,u*.37,u*h,side);
      base.hull(.81,.84,x,z,1.2,1.72,'#8495b5','#384965',.13);
      for(let j of [1.83,2.16,2.51]){
        base.hull(.69,.11,x,z+.4,j,.21,black,black,.04);
        base.hull(.48,.13,x,z+.41,j+.035,.13,vent,warn&&flare>.5?cream:vent,.03)
      }
      base.hull(1.08,1.02,x,z,2.79,.24,gold,'#aa391c',.13);
      base.hull(.78,.86,x,z,3.03,.12,'#232340',black,.12);
      base.hull(.59,.56,x,z,3.15,.035,warn?cream:vent,vent,.12);
      base.hull(1.14,1.27,side*2.92,-.4,1.02,.61,t,'#a91c2f',.23);
      base.stripe(side*2.92,-.36,1.65,.79,.96,3);
      base.bolt(side*3.31,-.57,1.67,.11);
      base.bolt(side*3.31,-.14,1.67,.11)
    }
    c.drawImage(warlordArt(maw,hot),X-size*.5,pilotY-size*.5,size,size);
    // A second iron jaw wraps the lip of the collector.
    base.hull(5.93,.34,0,.64,-.21,.73,'#7e8fa5','#26334f',.12);
    base.hull(5.15,.17,0,.81,-.12,.58,black,king?'#3f107c':hot?vent:'#77152c',.05);
    const lip=(x,h)=>F(x,.93,h);
    for(let i=-4;i<=4;i++){
      const x=i*.547;
      if(king){
        const [a,b,k]=lip(x,.19);
        poly([[a,b-k*.28],[a+k*.21,b],[a,b+k*.25],[a-k*.21,b]],vent,ink,sw);
        line([[a,b-k*.18],[a-k*.11,b]],cream,sw*.9);
        continue
      }
      const left=lip(x-.24,.46),right=lip(x+.24,.46),point=lip(x+.045,-.065);
      poly([left,right,point],hot?gold:cream,black,sw*.96);
      poly([lip(x,.42),right,point],hot?'#e73b18':'#8394b7')
    }
    for(let side of [-1,1]){
      const [x,y,k]=lip(side*2.69,.15);
      disc(x,y,k*.13,hot?gold:cream,black,sw);
      line([[x-2,y+2],[x+2,y-2]],black,sw*.7)
    }
  }else if(p.rival){
    // The returned driver crouches between spiked armor flanges.
    for(let side of [-1,1]){
      const x=2.98*side;
      base.hull(.78,1.32,x,-.78,1.01,.7,gold,rigTint(t,-.49),.13);
      base.hull(.69,1.27,x,-.78,1.69,.18,t,gold,.12);
      for(let j=0;j<3;j++){
        const v=-1.26+j*.34;
        line([F(x-.22,v,1.89),F(x+.24,v+.22,1.89)],j<p.rival.tier?cream:black,sw*1.45)
      }
    }
    const [x,y,k]=F(0,-1,2.07),size=clamp(k*2.44,65,97);
    c.drawImage(rivalArt(p.rival,t),x-size*.5,y-size*.87,size,size)
  }else if(p.boss){
    for(let x of [-1,1]){
      base.hull(.55,.7,2.62*x,-.9,.63,1.58,red,tint(t,-.55));
      base.hull(.39,.62,2.62*x,-.9,2.21,.42,gold,'#f36436')
    }
    let q=F(0,-.86,1.83);glow(q[0],q[1],q[2]*2.2,t,.7);
    poly([[-1.2,1.63],[-1.48,2.85],[-.51,2.22],[0,3.34],[.51,2.22],[1.48,2.85],[1.2,1.63]].map(([x,y])=>F(x,-.86,y)),gold,ink,3);
  }
  let order=[0,1,2].sort((u,v)=>F((u-1)*1.8,0,0)[1]-F((v-1)*1.8,0,0)[1]);
  const forward=maw?.32:0,drop=maw?-.28:0;
  for(let i of order){
    let part=p.slots[i],offset=(i-1)*1.8;
    const {to,hull}=parts(offset,0,forward,drop);
    hull(1.76,1.81,0,-.13,.72,.22,'#181f36','#0a0e1e',.28);
    hull(1.54,1.58,0,-.15,.94,.17,'#687a94',metal,.32);
    if(part==='shield'){
      hull(1.54,.87,0,-.44,1.09,.38,t,tint(t,-.63),.24);
      hull(1.14,.56,0,-.45,1.47,.09,black,metal);
      for(let j=-1;j<=1;j++)hull(.16,.36,.32*j,-.44,1.58,.02,p.shields[i]>0?red:paper,t,.04);
      let pts=[[-.93,.79],[-.98,1.8],[-.78,2.1],[0,2.37],[.78,2.1],[.98,1.8],[.93,.79],[0,.6]].map(([x,y])=>to(x,.48,y));
      let warm=p.shields[i]>0;
      poly(pts,warm?'#3045667e':t+'a3',black,sw*2.4);
      poly([pts[3],pts[4],pts[5],pts[6],pts[7]],'#180a3459');
      poly(pts,null,warm?'#71829c':t,sw*1.24);
      if(!warm)line([pts[2],pts[3],pts[4]],cream,sw);
      if(!warm)for(let j=0;j<2;j++)line([to(-.48,.44,1.56+j*.31),to(0,.44,1.34+j*.31),to(.48,.44,1.56+j*.31)],'#f1ffff',sw*1.5);
      continue
    }
    if(part==='nest'){
      hull(1.46,1.5,0,-.13,1.05,.53,t,tint(t,-.42),.18);
      hull(1.2,1.2,0,-.13,1.58,.09,metal,black,.29);
      for(let j of [-1,1])for(let k of [-1,1]){
        hull(.52,.52,j*.29,-.13+k*.29,1.67,.17,black,metal,.1);
        hull(.26,.26,j*.29,-.13+k*.29,1.84,.03,gold,gold,.08);
      }
      continue
    }
    const thick=part==='heavy',twin=part==='dartgun';
    let kick=max(0,(p.reload[i]||0)-({pulse:.19,dartgun:.09,heavy:.45}[part]))*1.85;
    const r=parts(offset,p.aim-offset*.078,forward-.08-kick,drop);
    const tubes=()=>{
    for(let dx of twin?[-.32,.32]:[0]){
      let w=twin?.46:thick?1.11:.78,len=thick?1.8:twin?1.98:2.34;
      r.hull(w,len,dx,1.02,1.28,.53,metal,'#1a2742',.12);
      r.hull(w*.48,len*.82,dx,1,1.82,.045,p.haste?gold:t,t,.03);
      for(let j of [.75,1.06])r.hull(w*1.15,.17,dx,j,1.24,.68,'#9ab0c6',metal,.06);
      r.hull(w*1.25,.58,dx,len-.21,1.19,.8,'#364b6b','#152237',.13);
      r.hull(w*1.28,.15,dx,len-.1,1.17,.85,t,tint(t,-.24),.05);
      r.hull(w*1.08,.17,dx,len+.12,1.25,.64,'#6b80a5',black,.06);
      r.hull(w*.75,.29,dx,len-.27,2.002,.02,black,metal,.04);
      r.hull(w*.53,.175,dx,len-.27,2.029,.02,thick?gold:paper,t,.04);
      if(cos(a-p.aim)<-.1){
        let [bx,by,bw]=r.to(dx,len+.22,1.57);
        el(bx,by,bw*w*.4,bw*.24,ink,t,bw*.037);
        el(bx,by,bw*w*.23,bw*.13,t);
      }
      if(kick>.07) {
        let [x,y,s]=r.to(dx,len+.4,1.56);rigFlash(x,y,s*(thick?.91:twin?.41:.64),t,p.aim-a)
      }
    }
    };
    const rear=cos(a-p.aim)<-.2;
    if(!rear)tubes();
    r.hull(1.58,1.62,0,-.18,1.09,.78,t,rigTint(t,-.20),.37);
    r.hull(1.09,1.55,0,-.31,1.78,.24,'#293653','#111d35',.22);
    r.hull(.78,.9,0,-.37,2.02,.11,'#071326','#4b5980',.17);
    checkers(r.to,0,-.36,2.15,.66,.62);
    for(let j of [-1,1])r.hull(.22,.91,j*.66,-.2,1.79,.14,'#dbe9f8',metal,.05);
    if(rear)tubes();
  }
  for(let side of [-1,1])tusk(side,maw?3.02:2.93,.29,maw?1.58:1.12,maw?1.52:p.boss||p.rival?1.37:1);
}
// Rotating outer spikes and a self-righting painted battle mask.
function rigFlash(x,y,r,color,angle) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  const contour=[[-.65,.3],[-.42,-.15],[-.99,-.41],[-.36,-.47],[-.16,-1.51],[.10,-.59],[.87,-1.08],[.48,-.25],[1.16,.06],[.38,.2],[.18,.65],[-.16,.26]];
  poly(contour,color,rigInk,.117);
  c.scale(.62,.62);poly(contour,'#fff9d3');
  c.restore()
}
function rigSpark(x,y,r,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(r,r);
  poly([[0,-1.25],[.19,-.19],[.87,0],[.18,.18],[0,1.17],[-.17,.19],[-.83,0],[-.16,-.18]],'#fffde3',rigInk,.115);
  c.restore()
}
function thorn(x,y,r,angle,on=false) {
  const black=rigInk,light='#fffbd6',sun=on?'#ffb232':'#ffe046',orange=on?'#ff3744':'#ff8a16',
    shade=on?'#bd133b':'#d13b0f',deep=on?'#6a102f':'#8d1d18',pale=on?'#ffd9ad':'#ffefaa';
  c.save();c.translate(x,y);c.scale(r,r);
  c.save();c.rotate(angle);
  const points=[];
  for(let i=0;i<16;i++){
    let a=i*PI/8,d=i%2?.94:i%4?1.51:1.72;
    points.push([sin(a)*d,-cos(a)*d])
  }
  poly(points,shade,pale,.245);
  poly(points,shade,black,.158);
  for(let i=0;i<8;i++){
    c.save();c.rotate(i*PI/4);
    const tip=[0,-(i%2?1.51:1.72)];
    poly([[-.36,-.88],tip,[.36,-.88]],orange);
    poly([[-.36,-.88],tip,[-.055,-.81]],light);
    poly([[.06,-.9],tip,[.36,-.88]],shade);
    line([[-.36,-.88],tip,[.36,-.88]],black,.092);
    c.restore()
  }
  c.restore();
  disc(0,0,1.03,deep,black,.111);
  disc(-.023,-.045,.939,shade);
  disc(-.079,-.099,.83,orange);
  c.save();c.beginPath();c.arc(0,0,.924,0,TAU);c.clip();
  poly([[-1,-.96],[.91,-1],[.78,-.39],[.4,-.45],[.56,-.65],[-.06,-.33],[.12,-.59],[-.8,-.16],[-1,.63]],sun);
  poly([[-.91,.16],[-.72,.10],[-.84,.65],[-.47,.91],[-1,.9]],sun);
  poly([[.75,-.36],[.95,-.49],[1,.15],[.44,.86],[.65,.49],[.51,.59]],shade);
  c.restore();
  arc(0,0,.919,-PI*.96,-PI*.23,light,.093);
  arc(0,0,.92,.13,1.23,sun,.052);
  // One unmistakable expression even at the far rail. The tusks echo the rigs.
  c.save();c.rotate(.195*sin(angle*1.61)-.086);
  poly([[-.85,-.39],[-.14,-.175],[0,-.038],[.14,-.175],[.85,-.39],[.68,.077],[.30,.19],[0,.095],[-.30,.19],[-.68,.077]],black);
  for(let side of [-1,1]){
    c.save();c.scale(side,1);
    poly([[.206,-.043],[.635,-.196],[.549,-.006],[.414,.048]],on?'#fff':light);
    c.restore()
  }
  poly([[-.65,.482],[-.31,.22],[0,.182],[.32,.206],[.65,.45],[.399,.697],[-.032,.792],[-.438,.671]],black);
  poly([[-.32,.606],[0,.533],[.33,.582],[0,.72]],'#ff4350');
  for(let side of [-1,1]){
    c.save();c.scale(side,1);
    poly([[.232,.519],[.41,.34],[.669,.137],[.534,.584]],light,black,.064);
    c.restore()
  }
  poly([[-.24,.284],[.192,.26],[.141,.397],[-.134,.423]],pale);
  c.restore();
  c.restore();
  rigSpark(x-r*.59,y-r*.74,r*(.32+.075*sin(clock*6)),.37)
}
// Three offset strokes convey velocity without obscuring nearby couriers.
function brambleTrail(x,y,r,b) {
  const v=hypot(b.vx,b.vz);
  if(v<2.3)return;
  const q=P(b.x-b.vx*.139,b.z-b.vz*.139,b.r);
  const slope=atan2(q[1]-y,q[0]-x),d=clamp(hypot(q[0]-x,q[1]-y)/r,1.2,4);
  const heat=b.overload?'#ff3759':'#ff9426';
  c.save();c.translate(x,y);c.rotate(slope);c.scale(r,r);
  poly([[0,-.75],[d+.44,-.25],[d*.75,-.10],[d+.97,.25],[d*.67,.26],[d+.25,.57],[0,.77]],heat+'93');
  for(let side of [-1,1]){
    const k=d+.34+side*.33+sin(41*clock+side)*.18;
    c.save();c.scale(1,side);
    poly([[.34,.57],[.87,1.01],[k,.731]],rigInk);
    poly([[.67,.68],[1.05,.877],[k-.07,.75]],b.overload?'#ffb35b':'#fff0a4');
    poly([[1.57,.996],[2,1.09],[k+.24,1.041]],rigInk);
    c.restore()
  }
  poly([[.93,-.23],[d-.16,-.01],[.76,.16]],'#fff1ba');
  c.restore()
}
function gameGem(x,y,r) {
  c.save();c.translate(x,y);c.scale(r,r);
  const outline=[[0,-1.32],[.789,-.32],[.61,.48],[0,1.25],[-.61,.48],[-.789,-.32]];
  poly(outline,'#773ee1',rigInk,.36);
  poly([[0,-1.32],[.79,-.32],[0,-.035],[-.79,-.32]],'#fff9fb');
  poly([[-.789,-.32],[0,-.035],[0,1.24],[-.61,.48]],'#3be1f9');
  poly([[0,-1.32],[.789,-.32],[.156,-.52]],'#a99aff');
  poly([[.789,-.32],[.61,.48],[0,1.25],[.334,.18]],'#d372ff');
  poly([[-.79,-.32],[-.12,-.096],[-.44,.28],[0,1.23],[-.62,.47]],'#a7fbff');
  poly(outline,null,'#fffde6',.077);
  c.restore()
}
// The pool rim and the landing mark use the same projection as the arena.
function rigVenom(sim){
  function ring(x,z,r,time,steps=22){
    const pts=[];
    for(let j=0;j<steps;j++){
      const a=TAU*j/steps;
      const d=r*(time===null?1:1+.065*sin(5*a+time*3)+.047*cos(8*a-time*2));
      pts.push(P(x+cos(a)*d,z+sin(a)*d,.025))
    }
    return pts
  }
  if(sim.arsenal?.pools.length){
    c.save();cropPoly(circle3(sim.R,0,TAU,72));
    for(const q of sim.arsenal.pools){
      const t=sim.time-q.start,r=q.radius*min(1,.42+t*5);
      c.globalAlpha=clamp((q.life-t)*2.7,0,1);
      const pts=ring(q.x,q.z,r,t);
      poly(pts,'#7ed62159',rigInk,4);
      poly(pts,null,'#c7ff36',1.9);
      poly(ring(q.x,q.z,r*.67,t+4),'#246d1b6b','#d0ff5e9f',1.38);
      if(t<.25){
        c.save();c.globalAlpha=1-4*t;
        poly(ring(q.x,q.z,r*(.61+t*2.9),null),'#e1ff7099',ivory,4);
        c.restore()
      }
      for(let j=0;j<9;j++){
        const a=j*2.399+q.x,u=(t*1.5+j*.435)%1,d=r*(.25+.29*(j%3));
        const [x,y,k]=P(q.x+cos(a)*d,q.z+sin(a)*d,.92*u);
        const size=k*.119*(1-u*.61);
        disc(x,y,size,'#c1f52e',ink,1.26);
        disc(x-size*.23,y-size*.29,size*.35,ivory)
      }
    }
    c.restore()
  }
  for(const s of sim.shots)if(s.grenade){
    const pts=ring(s.endX,s.endZ,.67+.41*(1-s.age/s.flight),null,16);
    line(pts,ink,4,true);
    c.save();c.setLineDash([5,3]);line(pts,'#cdff37',2,true);c.restore()
  }
}
function rigFlares(sim){
  for(const q of sim.arsenal.flashes){
    const t=clamp((sim.time-q.start)/q.life,0,1);
    c.save();c.globalAlpha=1-t*t;
    if(q.kind==='tesla'){
      let [x,y]=P(q.at.x,q.at.z,2.11);
      for(const m of q.path){
        const [X,Y,s]=P(m.x,m.z,.81);
        glow(X,Y,s*.84,'#d070ff',.68);
        rigArc(x,y,X,Y,'#bd75ff',6-2*t);
        rigSpark(X,Y,s*(.38-.17*t),t*2.4);
        x=X;y=Y
      }
    }else if(q.kind==='flame'){
      // Overlapping tongues flare into the same cone used for targeting.
      const point=(f,side,h)=>{
        const d=q.length*f,w=side*d*q.spread;
        return P(q.at.x+q.dx*d-q.dz*w,q.at.z+q.dz*d+q.dx*w,h)
      };
      const base=point(.29,0,1.52);
      const reach=min(1,.51+t*2.4);
      poly([base,point(reach,-1,.18),point(reach,1,.18)],'#ff43142f');
      for(let j=-2;j<=2;j++){
        // Raise the tips over the front mounts, even from the back row.
        const side=j*.42,u=reach*(.88+.09*sin(t*13+j*2)),l=1.38+cos(t*14+j)*.34;
        const tip=point(u,side,l);
        poly([base,point(.53*u,side-.24,1.02),point(.62*u,side-.11,1.21),tip,
          point(.71*u,side+.05,1.08),point(.61*u,side+.19,.79)],'#ff4d15bb','#7c1420',1.3);
        poly([base,point(.54*u,side-.11,1.16),point(.83*u,side,l),
          point(.59*u,side+.08,.95)],'#ffd43b');
        poly([base,point(.44*u,side-.15,1.26),point(.57*u,side,1.24)],ivory);
        const [x,y,s]=point(u,side,l+t*.43);
        rigSpark(x,y,s*.095,j-t)
      }
    }else if(q.kind==='frost'){
      const [x,y,k]=P(q.x,q.z,.57);
      glow(x,y,k*.94,'#5cefff',.66);
      for(let i=0;i<6;i++){
        const a=i*PI/3,d=k*(.38+t*.62),u=cos(a),v=sin(a);
        poly([[x+d*u,y+d*v],[x+d*(u*.47-v*.13),y+d*(v*.47+u*.13)],
          [x+d*(u*.47+v*.13),y+d*(v*.47-u*.13)]],'#92faff',rigInk,1.2)
      }
    }
    c.restore()
  }
}
function rigShot(s){
  if(s.grenade){
    const t=s.age/s.flight,h=.22+1.39*(1-t)+4*t*(1-t)*min(3.1,s.flight*5.8);
    const [x,y,k]=P(s.x,s.z,h),r=max(6,k*s.r*1.16);
    const [sx,sy]=P(s.x,s.z);
    el(sx,sy,r*.96,r*.46,'#10082fa0');
    glow(x,y,2.8*r,'#bcfe29',.62);
    c.save();c.translate(x,y);c.rotate(t*7);
    rect(-r*.42,-1.38*r,r*.84,r*.59,ink);
    disc(0,0,r,'#aada28',rigInk,r*.25);
    disc(-r*.29,-r*.23,r*.31,'#faffd0');
    rect(-r,r*.16,r*2,r*.32,ink);
    c.restore();return
  }
  const [x,y,k]=P(s.x,s.z,.36),r=max(s.drone?2.7:3.56,s.r*k);
  const tone=s.frost?'#81f7ff':s.venom?'#c1ff32':s.electric?'#50ecff':s.cleave?'#ff5131':colors[s.team];
  const end=P(s.x-s.vx*.037,s.z-s.vz*.037,.36);
  const dx=end[0]-x,dy=end[1]-y,mag=hypot(dx,dy)||1;
  const nx=-dy/mag*r,ny=dx/mag*r;
  poly([[x-nx*.78,y-ny*.78],[end[0],end[1]],[x+nx*.78,y+ny*.78]],tone+'b9');
  line([[x,y],[x+dx*.66,y+dy*.66]],tone,r*.48);
  if(s.cleave){rigSaw(x,y,r*1.21,clock*12,tone);return}
  if(s.frost){
    const tip=[x-ny*1.52,y+nx*1.52],tail=[x+ny*1.45,y-nx*1.45];
    glow(x,y,2.36*r,tone,.45);
    poly([tip,[x-nx,y-ny],tail,[x+nx,y+ny]],tone,rigInk,max(.94,r*.21));
    poly([tip,[x-nx*.69,y-ny*.69],tail],'#f2fdff');
    return
  }
  disc(x,y,r,tone,rigInk,max(.94,r*.28));
  disc(x-r*.16,y-r*.2,r*.49,'#fffde1');
}
function rigField(b,x,y,r){
  if(b.hook>0){
    const a=atan2(b.vz,b.vx);
    c.save();c.translate(x,y);c.rotate(a);c.scale(1,b.turn>0?1:-1);
    // Short curling chain follows the arcing shot.
    for(let i=0;i<8;i++){
      const q=i*.18;
      c.save();c.translate(-r*(.87+1.71*sin(q)),r*1.64*(1-cos(q)));c.rotate(-q);
      el(0,0,r*.21,r*(i%2?.061:.14),ink,ink,5);el(0,0,r*.21,r*(i%2?.061:.14),null,i%2?gold:paper,2.6);
      c.restore()
    }
    c.restore()
  }
  if(b.gravity>0){
    glow(x,y,r*2.9,'#a03eff',.68);
    for(let i=0;i<3;i++){
      let a=TAU*i/3-clock*5,rad=r*(1.65+((clock*1.85+i/3)%1)*.72);
      arc(x,y,rad,a,a+1.45,ink,8);arc(x,y,rad,a,a+1.45,'#db91ff',4.3);
      rigSpark(x+cos(a)*rad,y+sin(a)*rad,r*.21,a+.2)
    }
  }
}
function lanes(sim,focus){
  let n=0;
  for(let l of sim.lanes||[]){
    const personal=l.from===0||l.to===0,selected=personal&&n===focus;
    if(personal)n++;
    let pts=l.points.map(q=>P(q.x,q.z));
    line(pts,selected?'#4cfff629':'#8699ff15',selected?17:11);
    c.setLineDash([10,10]);c.lineDashOffset=-clock*(selected?49:23);
    line(pts,selected?'#69ffddaa':personal?'#9ad8fa62':'#f1b9ff31',selected?3:1.7);
    c.setLineDash([]);c.lineDashOffset=0;
  }
}
// Only the battle uses the sprite sheets. Cards, the Workshop and the
// roster can still draw the original 240 px ink portraits at full size.
const crewSheets=[0,1,2].map(i=>document.getElementById('p-crew'+i));
function drawCrew(kind,t,view,stage,x,y,u){
  const box=crewIndex[kind+'/'+t+'/'+view+'/'+stage];
  const image=box&&crewSheets[box[0]];
  if(image?.complete&&image.naturalWidth){
    c.drawImage(image,box[1],box[2],box[3],box[3],x,y,u,u)
  }else{
    const portrait=stage===3?legendArt(kind,t,view):unitArt(kind,stage===2,t,view,stage===1);
    c.drawImage(portrait,x,y,u,u)
  }
}
function world(sim,home,playing) {
  const b=sim.ball,p=sim.players[0];
  arenaArt(sim);
  lanes(sim,home?-1:sim.focus);
  if(sim.arsenal?.pools.length||sim.shots.some(s=>s.grenade))rigVenom(sim);
  for(let q of sim.players)if(q.alive&&q.id!==0){
    if(!home&&abs(q.drive)>.018&&!sim.shrink){
      const sign=Math.sign(q.drive);
      for(let i=0;i<6;i++){
        const age=(sim.time*2.15+i/6)%1,a=q.a-sign*(3.18+.95*age)/sim.R;
        const [x,y,scale]=P(sin(a)*sim.R,cos(a)*sim.R,.12+age*(.75+.28*cos(i)));
        line([[x,y],[x+sign*scale*.22*cos(a),y+3]],i%2?gold:colors[q.id],3*(1-age)+.35)
      }
    }
    collector(q)
  }
  if(!home&&p.alive){
    railSight(sim,p);
    if(sim.supply)drawSupply(sim)
  }
  for(let q of sim.crystals){
    let [x,y,s]=P(q.x,q.z,.22),r=clamp(s*(.21+min(q.value,6)*.024),8,18);
    const bob=sin(clock*4+q.z);
    glow(x,y,r*2.3,'#b684ff',.54);
    gameGem(x,y+2*bob,r);
    if(bob>.4)rigSpark(x+r*.64,y-r*.6,r*(bob-.25),.23)
  }
  const units=[...sim.minions].sort((a,b)=>a.z-b.z);
  for(let m of units){
    let big=m.big,t=m.raider?'#ff6725':colors[m.team];
    let [x,y,s]=P(m.x,m.z),u=clamp(s*(m.evolved?1.96:big?1.72:m.wave?1.16:1.51),27,96);
    if(home)u*=1.14;
    if(ThornSim.branches[m.kind]){
      u*=1.13;
      if(m.kind==='Captain'||m.kind==='Smith'&&m.evolved){
        el(x,y,u*.86,u*.29,null,m.kind==='Captain'?'#ffcc6491':'#64ffcb91',1.7);
      }
    }
    if(m.legendary){
      u=clamp(s*2.63,69,132);
      glow(x,y-u*.44,u*.74,gold,.49);
      el(x,y,u*.52,u*.188,'#392215aa',gold,2.5);
      for(let side of [-1,1]){
        const k=sin(clock*4+side);
        rigSpark(x+side*.435*u,y-(.54+.22*k)*u,u*(.062+.022*k),side*.22)
      }
    }
    if(m.raider){
      u*=1.09;
      if(m.kind==='Rider'){
        t='#ba5cff';
        glow(x,y-u*.36,u*.82,t,.64);
        el(x,y,u*.55,u*.20,'#712caa99','#efb6ff',2.3);
        for(let side of [-1,1])rigArc(x+u*.36*side,y-u*.14,x+u*.46*side,y-u,t,4)
      }else{
        glow(x,y-u*.36,u*.82,'#ff5117',.64);
        el(x,y,u*.55,u*.20,'#ff6c1d99',gold,2.3);
        for(let side of [-1,1])furnaceJet(x+side*u*.37,y-u*.16,u*.147,u*.83,m.lane+side)
      }
    }
    if(m.armored&&!m.raider)el(x,y,u*.52,u*.21,null,'#ffca5a',3);
    if(m.electric){
      const side=sin(clock*4+m.lane)>0?1:-1;
      rigArc(x-u*.33*side,y-u*.42,x-u*.5*side,y-u*.93,'#41fbff',3)
    }
    if(m.chilledUntil>sim.time){
      el(x,y,u*.55,u*.21,'#74ecff6e','#bff7ff',2);
      for(const side of [-1,1])rigSpark(x+u*.43*side,y-u*.27,u*.114,clock)
    }
    if(m.venom||m.poison>0){
      const col=m.poison>0?'#b6ff40':'#7ad822';
      glow(x,y-u*.21,u*.69,col,.43);
      for(let i=0;i<3;i++){
        const q=(clock*.85+i/3)%1;
        disc(x+(i%2?1:-1)*u*(.37+.13*q),y-u*(.25+.65*q),u*.078*(1-q*.75),col,ink,1.15)
      }
    }
    el(x,y,u*.46,u*.141,'#050419ce',rigInk,3.7);
    el(x,y,u*.46,u*.141,null,t,1.7);
    let v=y-u*.91+sin(clock*5+m.lane)*u*.04;
    const view=m.team===0&&!m.cargo?1:0;
    if(m.kind==='Porter')drawPorter(m,x,y,u,v);
    else drawCrew(m.kind,t,view,m.legendary?3:m.evolved?2:big?1:0,x-u/2,v,u);
    if(m.cargo){
      const r=clamp(u*.24,8,15);
      disc(x,v-13,r*1.52,'#160d34',rigInk,4);
      disc(x,v-13,r*1.49,null,t,1.9);
      gameGem(x,v-13,r)
    }
    if(m.hp<m.maxHp&&!home){
      rect(x-u*.29,v-4,u*.58,4,ink);rect(x-u*.29,v-4,u*.58*m.hp/m.maxHp,3,t)
    }
  }
  if(sim.arsenal)rigFlares(sim);
  for(let s of sim.shots)rigShot(s);
  let [x,y,u]=P(b.x,b.z,b.r*(home?1.55:1));
  let r=u*b.r*(home?1.55:1),f=b.overload?'#ff3462':'#ff922e';
  let shadow=P(b.x,b.z);
  el(x,shadow[1],r*1.21,.42*r,'#0c0c1ab5');
  if(!home)brambleTrail(x,y,r,b);
  if(b.hook>0||b.gravity>0)rigField(b,x,y,r);
  glow(x,y,r*(3.15+.2*sin(clock*5)),f,.62);
  if(b.overload){
    for(let i=0;i<3;i++){
      const a=clock*7+i*TAU/3;
      arc(x,y,r*1.86,a,a+1.39,'#ff4261',max(2.3,r*.105))
    }
  }
  if(p.alive)collector(p);
  thorn(x,y,r,clock*.38+b.spin*.15,b.overload);
  if(home)return;
  const nameplates=[];
  for(let q of sim.players)if(q.id&&q.alive){
    if(rigChampion(q)){
      // Keep the cockpit and center warning strip clear on narrow tablets.
      const [cx,,s]=P(q.x,q.z,1.67),offset=max(145,3.98*s*camera.wx);
      const color=q.bossKey==='gorruk'?(q.enraged?'#ed80ff':'#b595ff'):
        q.enraged?'#ff8730':'#ff5340',w=q.bossKey==='butcher'?234:204;
      const x=clamp(cx>mid+30?cx-offset-w:cx+offset,24,W-w-24),y=x<344||x+w>W-316?140:103;
      slab(x,y,w,66,'#141326',q.enraged?gold:ivory,12,3,4);
      txt(q.name.toUpperCase(),x+13,y+20,26,paper,'left','d',w-82);
      txt(q.hp+'/'+q.maxHp,x+w-13,y+21,24,color,'right','d',56);
      for(let i=0;i<q.maxHp;i++){
        const step=(w-23)/q.maxHp;
        rect(x+13+i*step,y+41,step-3,13,i<q.hp?color:'#454162')
      }
      if(q.enraged||q.jam>0){
        slab(x+15,y+66,w-30,31,q.jam>0?mint:gold,ink,8,3,2);
        txt(q.jam>0?'JAMMED':'ENRAGED!',x+w/2,y+81,22,ink,'center','d')
      }
      continue
    }
    let [X,Y]=P(q.x,q.z,q.rival?4.63:q.boss?3.65:2.9);
    const inline=q.rival&&(X<443||X>W-417);
    let col=colors[q.id],w=q.boss?172:q.rival?(inline?207:150):112;
    X=clamp(X,q.rival?w/2+12:79,W-(q.rival?w/2+12:79));
    // Keep the name and HP bars clear of warnings, ammo notices and
    // adjoining labels when two collectors meet near the far rail.
    const cap=X-w/2<343||X+w/2>W-318 ? 162 : q.rival&&!inline ? 126 : 96;
    Y=clamp(Y-24,cap,(X<271||X>W-271)?365:cos(q.a)>.72?H-192:H-184);
    for (const box of nameplates) {
      if(abs(X-box.x)<(w+box.w)/2+9 && abs(Y-box.y)<66)Y=box.y+66;
    }
    nameplates.push({x:X,y:Y,w});
    if(q.rival){
      col=gold;
      if(!inline){
        slab(X-56,Y-52,112,27,gold,ink,8,2,2);
        txt('RIVAL  '+q.rival.tier,X,Y-39,20,ink,'center','d')
      }
    }
    panel(X-w*.5,Y-26,w,48,'#070f23e9',col,7,1.4);
    if(inline){
      slab(X-98,Y-23,78,25,gold,ink,7,2,2);
      txt('RIVAL '+q.rival.tier,X-59,Y-10,19,ink,'center','d');
      txt(q.name.toUpperCase(),X+40,Y-8,22,paper,'center','d',109)
    }else txt(q.name.toUpperCase(),X,Y-8,23,paper,'center','d',w-8);
    for(let i=0;i<q.maxHp;i++)rect(X-w*.5+9+i*(w-16)/q.maxHp,Y+7,(w-16)/q.maxHp-3,7,i<q.hp?col:'#333857');
    if(q.jam>0)txt('JAM',X,Y+38,19,gold,'center','d')
  }
}
