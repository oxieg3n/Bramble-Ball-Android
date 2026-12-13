// Bramble Ball • scrapyard orcs, beasts and machines. All outlines and shading are baked once.
(() => {
  const atlas = new Map();
  // Shared print texture and silhouette mask. Only the finished portrait is cached per unit.
  let dots, matte;
  function screenTone(){
    if(dots)return dots;
    dots=document.createElement('canvas');
    dots.width=dots.height=11;
    const ctx=dots.getContext('2d');
    ctx.fillStyle='#050322';
    for(const x of [2.75,8.25]){
      ctx.beginPath();ctx.arc(x,x,1.56,0,Math.PI*2);ctx.fill();
    }
    return dots;
  }
  globalThis.legendArt = function legendArt(kind,color='#41ffd3',view=0){
    return globalThis.unitArt(kind,true,color,view,true,true)
  };
  globalThis.unitArt = function unitArt(kind, evolved, color, view = 0, big = false, legendary = false) {
    const key = [kind, +!!evolved, color, view, +!!legendary, +!!(big && !evolved)].join('|');
    if (atlas.has(key)) return atlas.get(key);
    const art = document.createElement('canvas');
    art.width = art.height = 240;
    const c = art.getContext('2d');
    c.translate(120, 120);
    c.scale(1.142, 1.142);
    c.lineJoin = c.lineCap = 'round';
    const ink = '#05030d', deep = '#1b1941', steel = '#455582', chrome = '#b9dbf8', white = '#ffffff';
    const mix = (target, amount) => {
      const v = parseInt(color.slice(1),16), w = parseInt(target.slice(1),16);
      return 'rgb(' + [16,8,0].map(s => Math.round((v>>s&255)*(1-amount)+(w>>s&255)*amount)).join(',') + ')';
    };
    const ice = mix(white,.74), light = mix(white,.31), shade = mix(deep,.38), dusk = mix(deep,.72);
    const stipple=c.createPattern(screenTone(),'repeat'), printed=new Set();
    function grad(x,y,u,v,...swatches) {
      const g = c.createLinearGradient(x,y,u,v);
      swatches.forEach((val,i) => {
        if (Array.isArray(val)) g.addColorStop(...val);
        else g.addColorStop(i/(swatches.length-1),val);
      });
      return g;
    }
    // Stepped ink separations keep the highlights crisp when the card is scaled to a pawn.
    const plate=(a,b,hi,lit,body,shadow,rim)=>{
      const d=(b-a)*.16;
      const g=grad(-d,a,d,b,hi,[.045,hi],[.045,lit],[.14,lit],[.14,body],[.72,body],
        [.72,shadow],[.91,shadow],[.91,rim],rim);
      printed.add(g);return g;
    };
    const enamel=(a,b)=>plate(a,b,white,ice,color,shade,dusk);
    const metal=(a,b)=>plate(a,b,chrome,'#7186af',steel,deep,'#12142e');
    const gold=(a,b)=>plate(a,b,'#fffdf3','#ffec79','#ffba25','#ff7215','#ab3312');
    const orange='#ff7218', sun='#ffe144', hot='#fff9d3';
    function draw(shape,fill,line=ink,w=4) {
      const p = typeof shape==='string' ? new Path2D(shape) : shape;
      if (fill) {
        c.fillStyle=fill;c.fill(p);
        if(printed.has(fill)){
          c.fillStyle=stipple;c.globalAlpha=.30;c.fill(p);c.globalAlpha=1;
        }
      }
      if (line) {c.strokeStyle=line; c.lineWidth=line===ink&&w>2?w*1.14:w; c.stroke(p)}
    }
    const paint = (shape,fill) => draw(shape,fill,null);
    const edge = (shape,line,w=2) => draw(shape,null,line,w);
    function oval(x,y,w,h,fill,line=ink,t=4) {
      const p = new Path2D();
      p.ellipse(x,y,w,h,0,0,Math.PI*2);
      draw(p,fill,line,t);
    }
    function sides(fn) {
      for (const sign of [-1,1]) {c.save(); c.scale(sign,1); fn(sign); c.restore()}
    }
    function bolt(x,y,r=3) {
      oval(x,y,r,r,chrome,ink,2.1);
      oval(x+.15*r,y+.32*r,.63*r,.48*r,steel,null);
      oval(x-.3*r,y-.32*r,.37*r,.37*r,white,null);
    }
    function hatch(x,y,n,len,step=4,tone=ink){
      // Tapered parallel brush strokes across the plane of a cheek or armor plate.
      const strokes=new Path2D();
      for(let i=0;i<n;i++,x+=step,y-=.64) {
        const h=len*(1-i/(n*1.5));
        strokes.moveTo(x,y);strokes.lineTo(x+2.8,y-.5);
        strokes.lineTo(x+h*.45,y-h);strokes.closePath();
      }
      c.fillStyle=tone;c.fill(strokes);
    }
    function glint(x,y,r){
      c.save();c.translate(x,y);c.rotate(.25);c.scale(r,r);
      paint('M0 -1 L.13 -.17 L.87 0 L.14 .14 L0 1 L-.13 .16 L-.88 0 L-.14 -.15Z',white);
      c.restore();
    }
    // Hand-painted team emblems follow the jersey hue: split fang, spark, bite or wing.
    const rgb=parseInt(color.slice(1),16),r=rgb>>16,g=rgb>>8&255,b=rgb&255;
    const clan=g>r?0:b>r?3:b>g*1.3?2:1;
    function crest(x,y,size,angle=0){
      c.save();c.translate(x,y);c.scale(size,size);c.rotate(angle);
      const shape=[
        'M-20 -9 L-5 -5 L-3 12 L-16 2Z M3 -6 L19 -12 L13 2 L1 12Z',
        'M-8 -12 H13 L3 -3 L19 -3 L-11 14 L-5 3 H-19Z',
        'M-20 -9 L-4 -1 L0 -10 L5 -1 L20 -10 L10 7 L-1 12 L-12 6Z',
        'M-20 -11 L-3 -8 L0 1 L4 -7 L20 -12 L14 -2 L7 1 L13 1 L0 13 L-14 1 L-7 1 L-14 -3Z'
      ][clan];
      draw(shape,color,ink,3.2);
      paint('M-13 -7 L-7 -6 L-9 -3Z',white);c.restore();
    }
    function shoulder(x,y,size){
      c.save();c.translate(x,y);c.scale(size,size);
      draw('M-16 1 L0 -11 L17 -7 L12 9 L-2 16Z',deep,ink,3);
      crest(2,2,.62,-.18);
      edge('M-15 9 L-6 17 M-11 16 L-8 19',white,2.4);
      c.restore();
    }
    function rimLight(){
      if(!matte){
        matte=document.createElement('canvas');
        matte.width=matte.height=240;
      }
      const m=matte.getContext('2d');
      m.globalCompositeOperation='copy';m.drawImage(art,0,0);
      const rim=m.createLinearGradient(35,20,174,222);
      for(const [p,t] of [[0,white],[.28,ice],[.28,color],[.75,color],[.75,shade],[1,dusk]])rim.addColorStop(p,t);
      m.globalCompositeOperation='source-in';m.fillStyle=rim;m.fillRect(0,0,240,240);
      c.resetTransform();c.globalCompositeOperation='destination-over';
      c.drawImage(matte,-3,-4);c.drawImage(matte,3,-3);
      c.drawImage(matte,-3,2);c.drawImage(matte,3,2);
      m.fillStyle=ink;m.fillRect(0,0,240,240);
      c.drawImage(matte,2,5);
      c.globalCompositeOperation='source-over';
    }
    function exhaust(x,y,r,glow) {
      c.save();c.translate(x,y); c.scale(r,r);
      oval(0,0,1,1,metal(-1,1),ink,.2);
      oval(0,-.07,.70,.70,ink,chrome,.06);
      oval(0,-.07,.57,.57,glow?orange:color,null);
      oval(0,-.10,.33,.33,white,null);
      c.restore();
    }
    const tank=kind==='Ward', racer=kind==='Dart', flyer=kind==='Wisp';
    const fighter=kind==='Brute', mech=kind==='Mech', smith=kind==='Smith',
          scout=kind==='Runner', rider=kind==='Rider', captain=kind==='Captain';
    const elite=!!(big||evolved);
    const bone=(a,b)=>grad(0,a,0,b,white,[.5,hot],[.5,'#ffde96'],[.8,'#ffde96'],[.8,'#d99145'],'#d99145');
    const leaf='#92ed21', grass='#4dbb21', pine='#177334', bark='#093d29', lime='#dcff63';
    function orc(x,y,size,brute) {
      c.save();
      // Wider jaw than the helmet, short neck and asymmetrical ears. Pilots lean out of their cabs.
      if(evolved&&!fighter&&!captain){
        y-=rider||flyer?5:4;
        size*=rider||racer?1.05:1.09;
      }
      if(!evolved&&!brute)size*=1.08;
      if(brute&&racer)size*=.96;
      c.translate(x,y-2); c.scale(size,size);
      const skin=grad(-37,-18,29,24,lime,[.14,lime],[.14,leaf],[.72,leaf],[.72,grass],[.95,grass],[.95,pine],pine);
      sides(sign=>{
        draw('M35 -24 L55 -29 L95 -49 L87 -22 L79 -20 L83 -12 L66 6 L43 12 Z',skin,ink,6);
        paint('M45 -10 L87 -39 L75 -18 L74 -13 L51 4Z',view?pine:bark);
        paint('M54 -10 L82 -31 L69 -12Z',view?grass:'#ff8056');
        edge('M60 -27 L88 -43',lime,3);
        hatch(69,-4,3,8,3,bark);
        if(sign===1||brute) {
          edge('M68 -4 C89 9 58 22 58 4',ink,11);
          edge('M68 -4 C89 9 58 22 58 4',sun,5);
          edge('M70 9 L74 5',hot,3);
        }
      });
      c.save();c.scale(1.22,1.08);
      draw('M-54 -35 L-59 -12 L-51 2 L-53 15 L-47 29 L-26 39 L9 40 L36 35 L51 22 L49 8 L57 -10 L50 -36 L23 -59 L-31 -57Z',skin,ink,6);
      paint('M28 -40 L49 -32 L54 -11 L44 7 L46 21 L32 32 L13 36 L33 21 L37 4 L32 -9Z',grass);
      paint('M-51 -12 L-45 4 L-32 9 L-50 12 L-40 25 L-21 32 L-7 28 L-40 9Z',lime);
      if(!view){
        // The split black paint accentuates a low, knitted brow. A hot core keeps
        // each eye bright against its socket, even on the smallest lane orcs.
        const roar=fighter||rider||captain||brute, snarl=mech||scout||smith;
        c.save();c.translate(racer||scout?-4:-2,-3);
        sides(sign=>{
          if(sign<0)c.translate(2,1);
          paint('M4 -8 L12 -26 L43 -34 L34 -24 L51 -26 L38 -10 L48 -14 L32 1 L27 11 L23 5 L15 13 L17 1 L7 3Z',ink);
          paint('M9 -19 L36 -33 L29 -24 L12 -14Z',leaf);
          const ember=c.createRadialGradient(20,-9,1,20,-9,21);
          ember.addColorStop(0,'#ffffc2');ember.addColorStop(.32,'#ffbe00');
          ember.addColorStop(.72,'#ff4a00');ember.addColorStop(1,'#e71c00');
          draw('M6 -9 L38 -23 L29 -7 L16 -2 L9 -4Z',ember,'#ff4a0a',1.4);
          paint('M11 -8 L30 -16 L21 -7 L16 -5Z','#fff68a');
          edge('M7 -12 L24 -22 L38 -27',ink,5);
          paint('M3 -10 L8 -23 L24 -30 L15 -20 L33 -27Z',lime);
          paint('M26 -3 L38 -10 L35 -5 L28 0Z',grass);
          // Clan chevrons taper under the zygomatic ridge.
          paint('M35 -2 L51 -11 L44 -3 L32 4Z M41 4 L52 -5 L48 4 L38 11Z',color);
        });
        // Old split across one brow, bent nose and flaring nostrils.
        const scar=(fighter||racer||captain)?1:-1;
        c.save();c.scale(scar,1);
        paint('M31 -34 L26 -20 L29 -23 L24 -14 L39 -30 L34 -29 L38 -36Z M23 -5 L19 5 L23 2 L21 10 L28 -3Z','#ff6347');
        edge('M27 -22 L34 -30 M23 1 L25 -2','#ffd2a9',1.7);
        c.restore();
        draw('M-1 -11 L-15 -2 L-17 3 L-12 6 L-2 3 L9 6 L14 3 L10 -3 L3 -9Z',leaf,bark,2.5);
        paint('M-13 -2 L-3 -12 L7 -6 L2 -4 L-4 -7Z',lime);
        paint('M-16 3 L-11 -2 L-6 3Z M4 3 L9 -2 L13 4Z',ink);
        if(roar){
          draw('M-31 15 L-16 7 L0 8 L15 6 L32 14 L24 32 L9 39 H-12 L-25 32Z',ink,ink,4);
          paint('M-22 24 Q4 12 25 26 L17 35 L1 39 L-15 35Z','#a30738');
          paint('M-20 31 Q-15 21 -3 23 L-1 27 L4 23 Q17 22 20 31 L14 35 L-5 38Z','#ff3654');
          edge('M-14 29 L-9 26','#ffb992',2);
          paint('M-23 11 L-18 22 L-11 9 L-6 15 L1 9 L7 14 L11 8 L18 20 L23 11 L15 7 L-16 8Z',white);
          paint('M-20 31 L-15 23 L-10 34Z M11 34 L16 22 L20 31Z',hot);
        } else if(snarl) {
          draw('M-34 17 L-15 6 L13 7 L33 15 L23 27 L-4 33 L-25 26Z',ink,ink,4);
          paint('M-23 13 L-14 10 L-11 21 L-9 10 L-1 10 L3 16 L7 10 L16 11 L13 19 L22 13 L28 18 L-23 21Z',hot);
          paint('M-23 23 L-17 18 L-10 25 L-6 20 H4 L8 24 L11 20 L19 20 L17 25 L-3 29Z',white);
        } else {
          draw('M-32 18 L-12 7 L6 6 L28 12 L23 28 L-1 37 L-24 30Z',ink,ink,4);
          paint('M-21 14 L-12 10 L-9 20 L-4 10 L3 9 L8 17 L14 10 L20 13 L13 21 L-15 23Z',white);
          paint('M-13 31 Q4 20 17 28 L6 34 L-2 36Z','#fc3f53');
        }
        // Thick chipped tusks curl outside the jaws. Clear negative space around
        // the mouth keeps the open shout separate from the teeth.
        sides(sign=>{
          if(sign<0)c.translate(2,2);
          const tusk=brute?'M16 23 Q42 13 48 -18 L51 -8 L49 -1 L53 -4 Q55 26 32 33 L21 31Z':
            'M16 21 Q38 15 43 -9 Q50 18 32 29 L22 29Z';
          draw(tusk,bone(13,31),ink,3.7);
          paint('M21 22 Q36 15 41 4 Q36 21 26 25Z',white);
          if(brute)edge('M40 16 L47 14 M32 27 L37 22','#ae5529',2.1);
        });
        if(flyer) {
          exhaust(24,-12,17,true);
          glint(14,-18,7);
        }
        c.restore();
      } else {
        // Club war paint, chinstrap and ear guards seen from behind.
        paint('M-51 -30 L51 -31 L49 -5 L28 7 L-24 5 L-46 -4Z',pine);
        draw('M-50 -16 L-41 -20 L-38 5 L-22 24 L-35 25 L-49 12Z',deep,ink,3);
        edge('M-36 8 L-29 17',chrome,2.8);
        hatch(15,25,5,15,4,bark);
        crest(-7,8,1.01,.04);
        edge('M-28 12 L-19 20',lime,3);
        sides(()=>{
          draw('M39 16 Q60 5 57 -15 Q70 18 47 26Z',bone(5,24),ink,3);
        });
      }
      c.restore();
      // Lower the crown for pilots while keeping the face and tusks full size.
      const crown=fighter?95:mech?71:smith?73:scout?71:rider?87:captain?82:tank?84:racer?94:92;
      c.translate(0,view?-4:-13);
      c.scale(1.14,Math.min(1,((view?94:85)+y)/(size*crown)));
      if(fighter) {
        // A hammer-beaten kettle helm with curled ivory horns.
        draw('M-52 -27 Q-49 -65 -5 -67 Q39 -69 51 -29 L35 -17 L-41 -18Z',enamel(-70,-23),ink,6);
        sides(()=>{
          draw(brute?'M26 -47 Q58 -44 68 -85 Q85 -40 46 -23 L31 -30Z':'M28 -46 Q56 -43 63 -71 Q78 -36 41 -27Z',bone(-68,-22),ink,5);
          edge('M48 -44 L56 -34',brute?orange:steel,4);
          if(evolved)draw('M33 -43 Q54 -63 46 -88 Q75 -63 52 -39Z',gold(-78,-32),ink,4);
        });
        draw('M-51 -35 L0 -28 L50 -37 L53 -26 L0 -14 L-53 -22Z',brute?gold(-36,-17):steel,ink,4);
        draw('M-11 -61 L2 -70 L13 -59 L6 -27 L-2 -16 L-13 -27Z',brute?gold(-64,-23):enamel(-65,-21),ink,4);
        bolt(-2,-33,5);
        if(evolved){
          draw('M-27 -75 L-12 -68 L1 -92 L14 -66 L30 -79 L19 -49 L-1 -36 L-21 -51Z',gold(-92,-45),ink,4);
          draw('M0 -73 L10 -59 L-1 -46 L-10 -59Z','#ef355d',ink,2);
          edge('M-4 -58 L0 -64',white,3);
        }
      } else if(mech){
        draw('M-51 -26 L-48 -53 L-32 -67 H24 L49 -50 L53 -26 L37 -17 L-4 -23 L-43 -12Z',enamel(-69,-18),ink,6);
        draw('M-28 -68 H24 L39 -53 L20 -30 H-13 L-34 -49Z',metal(-68,-24),ink,4);
        for(let i=0;i<3;i++)edge('M-15 '+(-57+i*8)+' h27',brute?sun:color,4);
        sides(()=>{
          draw('M37 -29 L54 -40 L62 -24 L58 -4 L44 2 L37 -5Z',brute?gold(-36,-3):steel,ink,3);
          bolt(49,-17,5);
        });
        if(!view) {
          draw('M-44 -24 L0 -21 L33 -27 L37 -9 L3 -2 L-35 -4Z',ink,ink,3);
          edge('M-39 -17 L-13 -10 L-6 -11 M5 -12 L30 -18',orange,6);
          edge('M-35 -17 L-19 -13 M9 -13 L24 -17',white,2);
        }
      } else if(smith){
        draw('M-51 -32 L-46 -54 L-27 -66 H24 Q49 -54 50 -33Z',gold(-66,-23),ink,5);
        draw('M-12 -70 H9 L14 -38 H-19Z',enamel(-70,-35),ink,4);
        draw('M-60 -35 L-49 -43 H46 L59 -37 L52 -25 L-5 -21 L-63 -25Z',gold(-42,-18),ink,4);
        edge('M-49 -34 L-17 -33',hot,3);
        if(!view) {
          draw('M-49 -24 L-44 -50 L31 -53 L41 -28 L32 -20 H-37Z',metal(-52,-19),ink,3);
          draw('M-38 -43 H24 L28 -31 H-38Z',enamel(-45,-27),ink,3);
          edge('M-24 -43 L-32 -32 M-12 -42 L-18 -32',ice,3);
        } else edge('M-28 -36 H28',ink,4);
        if(brute)sides(()=>bolt(47,-33,4));
      } else if(scout){
        draw('M-49 -28 Q-43 -68 -7 -68 Q40 -68 52 -37 L42 -23Z',enamel(-71,-26),ink,5);
        draw('M-61 -26 L-31 -45 L46 -40 L58 -32 L-6 -21 L-66 -14Z',brute?gold(-45,-14):enamel(-47,-13),ink,4);
        edge('M-51 -27 L-27 -40 L7 -38',white,3);
        if(view) {
          draw('M-40 -31 H37 V-15 H-39Z',deep,ink,3);
          edge('M-1 -27 H28',color,3);
        } else {
          draw('M-43 -20 Q-19 -23 -7 -14 Q11 -23 30 -23 L35 -8 L15 3 L-7 -4 L-25 2 L-42 -5Z',ink,ink,3);
          paint('M-38 -17 L-11 -12 L-18 -5 L-32 -6Z M-2 -12 L29 -19 L22 -6 L6 -5Z',orange);
          edge('M-29 -15 L-35 -10 M15 -14 L9 -8',white,3);
        }
        draw('M32 -46 L51 -65 L65 -55 L43 -29Z',shade,ink,3);
      } else if(rider){
        draw('M-54 -22 Q-48 -64 0 -65 Q46 -64 56 -25 L20 -18 L-7 -28 L-40 -17Z',grad(-41,-70,5,-18,'#f8ac56','#b14f2a','#733731'),ink,6);
        sides(()=>{
          draw('M18 -48 L36 -70 L49 -62 L36 -38Z',bone(-70,-39),ink,4);
        });
        draw('M-42 -36 L-4 -48 L38 -40 L52 -23 L-4 -18 L-55 -24Z',enamel(-48,-20),ink,4);
        draw('M-13 -49 Q-23 -76 20 -84 L14 -71 L29 -74 L10 -49Z',brute?gold(-82,-43):enamel(-88,-43),ink,4);
        draw('M-17 -33 L-1 -48 L14 -34 L-3 -18Z',bone(-47,-21),ink,3);
        bolt(-2,-33,4);
      } else if(captain){
        draw('M-53 -31 Q-54 -62 -17 -69 H17 Q44 -62 49 -36 L47 -21 L-40 -20Z',metal(-72,-24),ink,5);
        draw('M-50 -33 L-65 -72 L-34 -53 L-3 -77 L28 -55 L59 -74 L48 -29 L-4 -21Z',enamel(-74,-25),ink,5);
        draw('M-54 -42 L-6 -32 L51 -45 L50 -29 L-5 -16 L-55 -25Z',gold(-45,-17),ink,3);
        if(brute)sides(()=>{
          draw('M15 -48 L56 -79 L50 -60 L64 -64 L48 -45 L28 -39Z',gold(-85,-44),ink,3);
        });
        draw('M-18 -46 L-2 -65 L14 -47 L-4 -25Z',gold(-63,-22),ink,3);
        paint('M-13 -46 L-3 -58 L7 -47 L-4 -35Z',view?ink:shade);
        edge('M-9 -45 L-3 -52',white,3);
      } else if(tank) {
        draw('M-54 -26 L-46 -56 L-29 -69 H27 L47 -56 L54 -26Z',enamel(-74,-18),ink,6);
        paint('M26 -65 L44 -53 L50 -29 L31 -31Z',shade);
        paint('M-13 -66 H3 L8 -29 H-17Z',brute?sun:deep);
        edge('M-43 -48 L-31 -62 H-21',white,3);
        draw('M-59 -34 L-2 -30 L54 -37 L59 -25 L-3 -16 L-60 -22Z',enamel(-39,-17),ink,4);
        bolt(42,-29,3);bolt(-42,-28,3);
        if(brute) {
          draw('M-24 -61 L-15 -81 L7 -81 L18 -61 L0 -50Z',gold(-83,-51),ink,4);
          paint('M-13 -66 L-4 -76 L6 -67 L-4 -60Z',ink);
        }
      } else if(racer) {
        draw('M-54 -31 Q-41 -60 -6 -59 Q39 -60 55 -30 L59 -20 L-4 -14 L-53 -19Z',metal(-62,-15),ink,6);
        // A swept, dyed crest.
        draw('M-33 -40 L-38 -66 L-21 -58 L-13 -88 L-3 -78 L26 -90 L19 -73 L47 -76 L27 -40 L-4 -25Z',enamel(-90,-38),ink,5);
        paint('M-19 -47 L-11 -77 L-6 -60 L16 -82 L4 -51 L34 -70 L17 -43 L-8 -31Z',shade);
        edge('M-22 -48 L-12 -79',ice,4);
        draw('M-55 -34 L-35 -45 L-4 -36 L33 -48 L56 -35 L50 -24 L-5 -14 L-52 -21Z',brute?gold(-45,-16):enamel(-48,-15),ink,4);
        edge('M-46 -30 L-33 -35 M25 -36 L38 -39',white,3);
        if(view) {
          draw('M-19 -25 L29 -27 L39 -4 L31 5 L-5 1Z',shade,ink,4);
          edge('M0 -18 L25 -17 L30 -10',color,4);
        }
      } else {
        draw('M-54 -21 Q-53 -69 -5 -68 Q40 -68 53 -30 L43 -18 L-8 -25 L-44 -13Z',enamel(-70,-15),ink,6);
        edge('M12 -61 Q22 -82 46 -79',ink,6);
        oval(46,-79,10,10,brute?sun:color,ink,4);
        oval(43,-82,3,3,white,null);
        draw('M-53 -32 Q-7 -55 49 -35 L55 -24 Q-3 -39 -51 -17Z',deep,ink,4);
        if(!view) {
          exhaust(-24,-40,16,false);
          exhaust(9,-46,18,brute);
        } else {
          draw('M-18 -47 H21 V-29 H-18Z',brute?gold(-46,-28):metal(-48,-24),ink,3);
          edge('M-8 -38 L10 -38',brute?ink:color,4);
        }
        draw('M-57 -22 L-43 -27 L-40 -5 L-48 6 L-58 0Z',enamel(-28,3),ink,3);
      }
      if(view&&tank)draw('M-22 -19 L24 -22 L27 0 H-22Z',metal(-24,2),ink,3);
      if(!scout&&!mech)hatch(27,-32,4,13,4,ink);
      if(tank||smith||fighter){
        paint('M-40 -45 L-29 -57 L-24 -57 L-35 -45Z M-32 -45 L-25 -53 L-21 -53 L-28 -45Z',white);
      }
      if(brute||evolved)glint(smith?-36:-24,smith?-46:-50,8);
      if(!rider&&!flyer&&!mech&&!racer){
        edge('M-41 -26 L-38 -24 M-33 -25 L-30 -23',hot,2.5);
        if(view&&scout)hatch(-25,-45,5,14,4,dusk);
      }
      c.restore();
    }
    function boots(scale,robot=false){
      sides(()=>{
        c.save(); c.scale(scale,1);
        draw('M12 43 H45 L51 67 L61 78 L58 89 H10 L5 79Z',metal(45,90),ink,5);
        draw('M11 63 L45 59 L56 75 L11 77Z',enamel(54,81),ink,3);
        edge('M16 83 H52',steel,3);
        if(robot){
          draw('M9 40 L49 40 L55 57 L22 72 L10 61Z',gold(36,69),ink,4);
          bolt(31,53,6);
        }
        c.restore();
      });
    }
    function gem(x,y,s,turn=0){
      c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s);
      draw('M0 -29 L17 -8 L12 14 L0 27 L-14 14 L-17 -8Z','#bf94ff',ink,4);
      paint('M0 -26 L14 -8 L0 -2 L-14 -8Z','#f2dfff');
      paint('M14 -8 L10 13 L0 25 V-2Z','#7650e3');
      paint('M-14 -8 L-10 12 L0 24 V-2Z','#8ddaff');
      edge('M-11 -8 L-2 -20 M-8 -6 L1 -3 L10 -6',white,2);
      glint(-8,-13,7);
      c.restore();
    }
    function wrench(x,y,s,a){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
      draw('M-7 51 V-3 Q-33 -16 -9 -42 L-8 -23 L5 -20 L13 -40 Q34 -16 8 -1 L9 51 Q-1 64 -7 51Z',
        grad(-15,-12,22,3,white,chrome,steel),ink,5);
      edge('M-2 6 V39',steel,4);
      draw('M-9 26 H10 V46 H-9Z',elite?gold(23,49):enamel(21,47),ink,3);
      edge('M-15 -31 Q-20 -18 -9 -11',white,3);
      c.restore();
    }
    function pennant(){
      edge('M38 42 L53 -82',ink,11);
      edge('M38 42 L53 -82',sun,4);
      draw('M45 -82 L54 -95 L61 -81 L54 -70Z',gold(-93,-72),ink,4);
      draw('M53 -76 Q72 -88 94 -85 L90 -55 L94 -28 L76 -35 L48 -25Z',enamel(-87,-32),ink,4);
      paint('M54 -66 L75 -75 L89 -75 L86 -51 L74 -43 L51 -39Z',dusk);
      paint('M62 -56 L69 -68 L82 -71 L79 -58 L69 -49Z',sun);
      edge('M57 -73 Q76 -83 89 -81',ice,3);
      edge('M54 -33 L77 -41 L89 -37',sun,3);
    }
    function infantry(){
      // Base and veteran foot units share a common stride.
      boots(elite ? .93 : .74);
      if(captain){
        draw('M-45 -5 Q-84 28 -83 76 L-63 65 L-47 89 H49 L69 70 L84 73 L68 16 L35 -11Z',enamel(-7,75),ink,5);
        if(evolved)sides(pennant);else pennant();
      }
      if(scout){
        gem(56,-39,.91,.36); if(elite)gem(-60,-45,.96,-.41);
      }
      if(smith&&elite){c.save();c.scale(-1,1);wrench(64,-28,.94,.35);c.restore()}
      if(mech)sides(()=>{
        draw('M36 12 L49 -53 L71 -69 L86 -55 L80 15Z',metal(-72,17),ink,5);
        draw('M53 -35 L57 -50 L81 -49 L78 -34Z',enamel(-52,-34),ink,3);
        if(elite)edge('M57 -28 H77',sun,3);
      });
      draw('M-52 12 L-30 0 H29 L52 12 L38 63 L6 75 L-34 68Z',metal(6,73),ink,6);
      sides(()=>{
        draw('M31 8 L53 1 L76 13 L69 41 L78 51 L67 68 L49 60 L41 37Z',grad(46,9,52,69,lime,grass,pine),ink,5);
        if(fighter||mech||elite) {
          draw('M42 42 L49 25 L80 17 L93 32 L90 58 L74 71 L44 61Z',enamel(22,69),ink,5);
          draw('M46 51 L88 41 L93 56 L76 70 L48 64Z',elite?gold(37,68):metal(40,64),ink,3);
          edge('M58 53 L60 62 M72 49 L74 60',ink,4);
          bolt(71,36,5);
          hatch(52,42,3,10,3,dusk);
        }
        draw('M29 3 L59 -6 L80 5 L86 25 L56 38 L32 23Z',enamel(-5,37),ink,5);
        edge('M53 28 L81 18',elite?sun:ice,4);
        if((fighter&&elite)||captain){
          draw('M55 17 L73 -8 L89 -12 L83 9 L95 6 L88 19 L63 26Z',gold(-12,25),ink,4);
        } else shoulder(64,15,.77);
        if(fighter||mech){
          draw('M63 8 L83 -16 L87 9 L79 16Z',elite?gold(-14,17):metal(-15,13),ink,3);
          edge('M77 2 L81 -7',white,2.5);
        }
      });
      orc(0,elite?-5:1,elite ? .98 : .88,elite);
      if(fighter){
        draw('M-40 25 L0 35 L44 23 L41 52 L10 76 L-30 65Z',enamel(25,70),ink,4);
        edge('M-27 39 L19 63 M27 37 L-20 61',ink,8);
        if(evolved){
          draw('M-34 34 L-8 44 L0 31 L9 44 L34 36 L22 62 L-1 76 L-21 62Z',gold(34,67),ink,4);
          oval(0,55,9,9,'#fc5353',ink,3);
          edge('M-5 54 L-1 50',white,3);
        } else if(view)crest(0,51,.88);else bolt(0,50,10);
      } else if(smith){
        draw('M-41 24 L-29 17 L-12 36 L16 33 L28 17 L42 25 L35 68 H-35Z',enamel(21,72),ink,4);
        draw('M-40 48 H39 V62 H-40Z',gold(39,71),ink,3);
        for(let i=-1;i<=1;i++)edge('M'+(i*18)+' 60 l9 -10',ink,5);
        wrench(66,11,1.08,.21);
      } else if(mech){
        draw('M-47 16 L0 31 L44 16 L47 46 L23 70 H-26 L-43 46Z',enamel(26,71),ink,5);
        if(view)sides(()=>exhaust(19,48,15,elite));
        else {
          exhaust(0,45,21,elite);
          edge('M-11 37 L-6 34',white,3);
        }
      } else if(scout){
        draw('M-37 21 L-6 42 L35 24 L29 63 L-9 76 L-33 53Z',enamel(22,68),ink,4);
        edge('M-31 34 L18 65 M-29 53 L30 34',dusk,7);
        if(view){
          gem(-19,31,.82,-.33);gem(9,31,1,.19);
          draw('M-41 33 H41 L36 69 H-33Z',enamel(32,69),ink,4);
          edge('M-28 42 V65 M27 40 V65',ink,6);
          gem(0,51,.57);
        } else gem(53,31,1.22,.5);
      } else if(captain) {
        draw('M-48 24 L0 36 L50 22 L26 70 L-2 83 L-31 65Z',enamel(21,74),ink,5);
        edge('M-3 39 L-3 72 M-36 33 L-19 57 M32 32 L11 57',sun,4);
        draw('M-20 45 L0 34 L19 44 L-2 70Z',gold(37,68),ink,4);
        if(evolved)gem(-2,49,.44);else bolt(-2,48,5);
      }
    }
    function beast(){
      // A tusked rust boar grows from a piglet into a plated giant.
      const fur=grad(-44,4,29,81,'#ffc572','#c16239','#78313b');
      const mane=grad(-11,-5,8,55,'#ed8c35','#9e4034','#572537');
      const s=evolved?1:big ? .86 : .73;
      sides(()=>{
        draw('M28 -1 L65 6 L78 59 L61 73 L39 46Z',enamel(0,64),ink,5);
        draw('M28 40 L68 29 L79 72 L68 90 H34 L28 77Z',fur,ink,5);
        draw('M31 70 L73 67 L78 82 L72 92 H34Z',metal(66,94),ink,4);
        edge('M55 76 V90',ink,5);
      });
      oval(0,30,72,48,mane,ink,5);
      draw('M-47 -19 L-31 -33 H31 L49 -18 L60 13 H-60Z',enamel(-33,11),ink,5);
      edge('M-25 -15 Q-7 0 27 -15',elite?sun:ink,4);
      sides(()=>{
        draw('M31 -22 L47 -27 L58 -12 L53 7 L31 10Z',enamel(-24,10),ink,4);
        if(evolved)draw('M37 -12 L54 -14 L57 -3 L41 2Z',gold(-14,0),ink,3);
      });
      orc(0,evolved?-38:big?-30:-24,evolved ? .65 : .74,elite);
      c.save();c.translate(0,evolved?1:big?8:17);c.scale(s,s);
      sides(()=>{
        draw('M34 5 Q51 -18 95 -18 L86 13 L58 29Z',fur,ink,5);
        paint('M53 6 L86 -11 L71 13Z','#7b332e');
        if(elite)draw('M42 20 L55 0 L82 -2 L89 39 L63 59Z',enamel(-3,47),ink,4);
        if(evolved)edge('M61 9 L74 4 L81 27',sun,4);
      });
      if(view){
        oval(0,34,66,44,fur,ink,5);
        draw('M-62 4 Q-9 -15 62 6 L50 57 L26 43 L-27 42 L-52 58Z',enamel(0,53),ink,5);
        edge('M-34 5 L-26 40 M32 7 L23 38',elite?sun:steel,5);
        const tail='M0 45 Q-8 82 22 70 C44 56 14 40 12 60 Q11 76 41 84';
        edge(tail,ink,12);edge(tail,'#f49a65',6);
        draw('M33 81 L46 75 L55 93 L36 90Z',mane,ink,4);
      } else {
        draw('M-68 1 L-43 4 L-27 -10 L-13 -2 L3 -19 L15 -3 L39 -13 L44 2 L65 -2 L71 34 L56 67 L20 80 H-29 L-66 59Z',mane,ink,6);
        draw('M-55 16 L-21 4 L27 4 L56 21 L49 64 L5 80 L-44 67Z',fur,ink,4);
        sides(()=>{
          draw('M10 29 L49 16 Q44 49 17 39Z',sun,ink,4);
          oval(26,32,4,6,ink,null);
          draw(evolved?'M32 56 Q74 46 82 4 Q98 62 57 74Z':'M32 56 Q60 54 74 21 Q81 65 52 70Z',bone(13,70),ink,5);
          if(evolved)edge('M58 49 L67 66',orange,5);
        });
        draw('M-53 5 L-1 -9 L53 5 L26 15 L0 34 L-27 15Z',enamel(-3,30),ink,4);
        if(evolved) {
          draw('M-58 -3 L-12 -12 L0 -19 L14 -13 L58 -4 L50 11 L20 17 L0 31 L-18 16 L-52 12Z',enamel(-17,24),ink,4);
          edge('M-48 2 L-27 -3 M29 -3 L48 1',ice,3);
        }
        if(elite)draw('M-14 4 L0 -11 L14 5 L0 23Z',gold(-8,23),ink,3);
        draw('M-44 54 Q-7 36 40 48 L34 75 Q0 106 -38 77Z',ink,ink,5);
        paint('M-31 68 L-18 67 L-21 81 L-10 69 L1 80 L11 69 L22 78 L26 66 L33 69 L30 74 L-4 86Z',hot);
        oval(-4,53,36,19,grad(0,32,0,74,'#ffae85','#ff8862','#a53545'),ink,5);
        oval(-18,53,6,10,ink,null);oval(9,53,6,10,ink,null);
        edge('M-9 39 H2','#ffdca7',4);
        sides(()=>{
          hatch(58,58,3,11,4,'#9a501f');
          edge('M37 14 L43 13',ice,2);
        });
      }
      c.restore();
    }
    function walker(){
      // Wide crab-like legs under a sprung cockpit.
      sides(()=>{
        draw('M35 -6 L78 -40 L92 -31 L91 36 L71 62 L50 46Z',metal(-34,64),ink,5);
        draw('M46 -19 L77 -51 L94 -36 L88 -7 L69 6Z',enamel(-48,3),ink,4);
        edge('M82 6 V35 L70 50',chrome,7);
        draw('M63 40 L88 33 L95 68 L76 65 L61 74Z',gold(33,70),ink,4);
        draw('M20 2 L69 18 L54 64 L37 77 L26 61Z',metal(5,71),ink,5);
        draw('M13 13 L56 7 L75 25 L59 51 L29 52Z',enamel(3,51),ink,5);
        bolt(51,29,10);
        draw('M28 52 L57 52 L67 80 L41 91 L15 88Z',enamel(56,87),ink,5);
        draw('M23 70 L60 65 L66 82 L31 92 H14Z',gold(64,89),ink,4);
        edge('M35 75 L31 85 M50 73 L47 81',ink,4);
      });
      draw('M-63 -33 L-46 -53 H48 L63 -29 L48 22 H-47Z',metal(-56,34),ink,6);
      orc(0,-42,.7,true);
      draw('M-65 -24 L-5 -15 L62 -26 L55 11 L21 38 H-25 L-59 9Z',enamel(-21,33),ink,5);
      if(view){
        sides(()=>exhaust(27,-2,17,true));
        edge('M-15 23 H12',ink,4);
      }else{
        draw('M-47 -9 H44 L20 23 H-25Z',metal(-8,17),ink,4);
        for(let i=-1;i<=1;i++)edge('M'+(i*13-2)+' -3 v19',sun,5);
        sides(()=>exhaust(52,-11,14,false));
      }
    }
    function forge(){
      sides(()=>{
        draw('M45 -17 L51 -62 L71 -65 L74 -25Z',metal(-62,-17),ink,4);
        draw('M45 -65 L49 -77 L73 -80 L77 -66 L66 -58Z',gold(-76,-61),ink,4);
        draw('M31 -25 L68 -36 L90 -8 L76 39 L57 67 L33 40Z',enamel(-33,59),ink,6);
        draw('M48 29 L75 44 L81 76 L39 84 L21 69Z',metal(27,80),ink,5);
        edge('M46 68 L73 64',sun,4);
      });
      orc(0,-42,.68,true);
      draw('M-62 -17 L4 -15 L58 -20 L68 39 L47 70 H-46 L-64 43Z',enamel(-24,69),ink,5);
      draw('M-49 4 Q0 -19 47 4 L43 51 L21 64 H-27 L-45 51Z',gold(-8,67),ink,4);
      draw('M-38 10 Q0 -6 38 9 L32 44 L18 54 H-20 L-34 46Z',ink,ink,4);
      if(view){
        for(let i=0;i<3;i++)edge('M-25 '+(13+i*12)+' H23',orange,6);
      } else {
        draw('M-18 51 Q-33 44 -25 21 L-15 29 L-4 5 L10 29 L22 16 Q35 50 12 52Z',gold(51,9),null);
        paint('M-9 51 L-2 25 L9 45 L4 50Z',white);
      }
      sides(()=>wrench(71,10,.93,.12));
    }
    function hauler(){
      sides(()=>{
        gem(60,-42,1.26,.48);gem(78,-10,.95,.38);
        draw('M43 -16 L89 -38 L94 31 L64 54 L34 30Z',enamel(-29,51),ink,6);
        edge('M76 -27 L81 23 L64 35',sun,5);
        draw('M37 16 L80 11 L92 28 L88 71 L77 81 H42 L30 67Z',metal(9,77),ink,6);
        for(let i=0;i<4;i++)edge('M51 '+(29+i*12)+' l30 -2',steel,6);
        edge('M89 28 L88 54',chrome,3);
      });
      orc(0,-37,.7,true);
      draw('M-72 -7 L0 -12 L68 -7 L61 53 L26 72 H-40 L-69 53Z',enamel(-17,65),ink,5);
      if(view){
        gem(-32,5,.95,-.4);gem(28,7,1.05,.39);gem(-3,4,1.17,0);
        draw('M-70 12 H66 L64 52 L34 71 H-43 L-69 53Z',metal(5,65),ink,4);
        edge('M-43 21 H41 M-41 36 H38 M-39 53 H35',color,5);
      }else {
        draw('M-53 -6 L47 -7 L37 10 H-46Z',ink,ink,4);
        edge('M-35 1 H29',sun,4);
        draw('M-56 23 H52 L42 59 L-8 73 L-48 57Z',metal(14,62),ink,5);
        sides(()=>exhaust(34,36,13,true));
        gem(-2,41,1.05);
      }
      sides(()=>draw('M17 54 L59 42 L64 58 L25 73Z',gold(42,77),ink,4));
    }
    // The six legendary silhouettes have independent undercarriages, insignia,
    // and rear views. Reuse the orc pilots so each unit keeps its own clan.
    function ironjaw(){
      boots(1.03,true);
      draw('M-52 -16 H54 L50 55 L0 82 L-54 55Z',metal(-16,84),ink,6);
      sides(()=>{
        draw('M37 -31 L51 -64 L62 -46 L77 -83 L83 -49 L96 -58 L89 -14Z',gold(-79,-17),ink,5);
        draw('M28 -33 L67 -50 L92 -29 L95 6 L58 23 L36 -2Z',enamel(-45,16),ink,5);
        draw('M48 -9 L94 -20 L96 -2 L45 23Z',gold(-14,25),ink,4);
        bolt(78,-6,5);
        draw('M38 14 L71 3 L94 17 L97 60 L80 76 L41 59 L33 35Z',metal(5,70),ink,6);
        draw('M37 18 L71 8 L93 21 L86 35 L41 40Z',enamel(9,43),ink,4);
        for(let k=0;k<3;k++) {
          c.save();c.translate(50+k*15,36-k*2);c.rotate(-.19);
          draw('M-8 0 H6 L8 23 L-4 33 L-10 17Z',gold(3,33),ink,3);
          edge('M-4 7 V19',hot,3);c.restore();
        }
      });
      orc(0,-11,.89,true);
      if(view){
        draw('M-48 -4 L0 22 L50 -4 L38 49 L0 76 L-39 51Z',enamel(3,70),ink,5);
        sides(()=>exhaust(25,24,14,true));
        draw('M-18 34 L0 20 L18 33 L0 62Z',gold(21,62),ink,4);
        crest(0,39,.68);
      }else{
        draw('M-65 1 L-36 23 L0 28 L37 20 L65 -2 L57 46 L31 63 H-32 L-58 42Z',enamel(2,67),ink,6);
        sides(()=>{
          draw('M31 35 Q59 20 66 -16 Q81 33 48 48Z',bone(1,44),ink,4);
          bolt(47,40,4)
        });
        for(let k=-2;k<=2;k++){
          c.save();c.translate(13*k,30-Math.abs(k)*2);c.rotate(.08*k);
          draw('M-7 13 L-6 -5 L5 -15 L7 14Z',metal(-14,15),ink,2.7);
          paint('M-5 3 L-4 -4 L4 -12 L1 3Z',white);c.restore()
        }
        draw('M-42 31 L-2 37 L42 31 L33 56 L0 69 L-35 56Z',gold(30,69),ink,4);
        edge('M-23 41 L-17 54 M-8 44 L-6 57 M9 43 L7 57 M24 40 L19 53',ink,5);
        glint(-29,36,9)
      }
    }
    function artillery(){
      // Six walking legs and a raised pair of recoil pods.
      sides(()=>{
        draw('M22 15 L77 -1 L95 18 L97 66 L76 49 L56 60Z',metal(0,60),ink,5);
        draw('M39 26 L81 30 L89 76 L63 66 L44 78Z',enamel(23,81),ink,5);
        draw('M10 42 L48 35 L65 61 L58 90 H22 L9 69Z',metal(33,88),ink,6);
        draw('M13 41 L47 33 L58 61 L30 75 L14 65Z',enamel(34,78),ink,4);
        draw('M22 71 L58 62 L57 78 L22 86Z',gold(59,88),ink,3);
        bolt(34,54,7);
        draw('M35 -14 L25 -66 L35 -88 L69 -91 L87 -81 L90 -16 L68 11Z',metal(-85,12),ink,5);
        draw('M28 -73 L73 -84 L87 -67 L88 -30 L38 -14Z',enamel(-77,-10),ink,4);
        draw('M26 -67 L85 -79 L85 -66 L32 -53Z',gold(-78,-54),ink,3);
        edge('M39 -44 L77 -53 M42 -37 L79 -46',ink,5);
        bolt(37,-73,4);
        if(view)exhaust(59,-25,21,true);
      });
      draw('M-65 -14 H63 L65 42 L3 67 L-63 46Z',metal(-11,69),ink,5);
      orc(0,-23,.56,true);
      draw('M-66 -3 L0 9 L67 -3 L55 39 L1 61 L-56 38Z',enamel(-3,63),ink,5);
      sides(()=>{
        draw('M39 -7 L79 -30 L96 -4 L84 29 L52 46 L32 32Z',gold(-20,48),ink,4);
        if(view){
          draw('M42 7 L76 -10 L90 3 L81 25 L51 35Z',metal(-7,32),ink,4);
          edge('M54 12 L77 1 M58 20 L80 10',ice,4);
        }else{
          draw('M34 -8 L62 -38 L86 -22 L83 6 L65 31 L42 29Z',metal(-22,26),ink,4);
          oval(56,13,26,24,gold(-11,38),ink,5);
          oval(56,13,19,18,ink,null);
          oval(56,13,11,10,orange,null);
          oval(54,11,6,6,white,null);
          glint(67,-5,7)
        }
      });
      draw('M-23 12 H23 L18 38 L0 53 L-19 37Z',metal(11,54),ink,4);
      if(view)exhaust(0,29,16,true);else crest(0,29,.86);
    }
    function crusher(){
      // Tower shields flank a great ram. Five alternating treads stay visible below.
      sides(()=>{
        draw('M13 3 L81 -14 L93 14 L89 73 L72 88 L25 84Z',metal(-2,90),ink,6);
        for(let k=0;k<4;k++)edge('M42 '+(39+k*13)+' l37 -5',chrome,4);
        draw('M36 -23 L35 -64 L49 -55 L58 -87 L70 -53 L93 -68 L90 -10 L67 24Z',gold(-83,12),ink,5);
        draw('M35 -28 L62 -44 L95 -39 L89 39 L68 67 L33 56Z',enamel(-40,67),ink,5);
        paint('M60 -34 L87 -31 L83 26 L64 49Z',shade);
        edge('M43 -10 L67 -22 L89 -20 M45 1 L69 -10 L88 -8',ink,6);
        draw('M45 23 L91 9 L90 36 L64 56 L39 51Z',gold(10,53),ink,4);
        bolt(79,27,6)
      });
      draw('M-46 -18 L-21 -48 L31 -48 L49 -21 L60 45 L-53 49Z',metal(-48,38),ink,5);
      orc(0,-40,.55,true);
      draw('M-55 -16 L1 -10 L56 -16 L66 42 L0 81 L-67 42Z',enamel(-14,81),ink,6);
      if(view){
        sides(()=>{
          draw('M6 -1 L47 -6 L53 34 L8 62Z',metal(-7,58),ink,4);
          exhaust(28,22,19,true)
        });
        edge('M-54 46 L0 72 L54 46',sun,5);bolt(0,63,5)
      }else{
        draw('M-78 21 L-4 5 L76 20 L66 52 L0 88 L-67 56Z',gold(9,86),ink,5);
        draw('M-65 28 L0 14 L63 27 L55 48 L1 75 L-56 49Z',enamel(14,78),ink,4);
        sides(()=>{
          draw('M25 41 Q69 9 69 -23 Q98 17 49 63Z',bone(-15,64),ink,5);
          edge('M50 24 L63 39',orange,6);bolt(43,45,5)
        });
        draw('M-29 27 L0 9 L28 26 L20 53 L0 68 L-23 49Z',metal(10,63),ink,4);
        draw('M-19 30 L0 16 L19 31 L0 54Z',gold(11,50),ink,4);
        edge('M-15 30 L0 15 L-2 38',white,3)
      }
    }
    function titan(){
      const electric='#b597ff',arcBlue='#5ce8ff';
      // The hovering titan has a golden halo, lightning wing tips and a
      // crackling suspended power core where its engine would normally be.
      oval(0,-19,68,66,'#372368',gold(-84,58),10);
      oval(0,-19,56,54,null,arcBlue,5);
      sides(()=>{
        draw('M27 -27 L66 -47 L94 -87 L89 -46 L71 -19 L95 -31 L85 4 L56 31 L32 3Z',enamel(-57,27),ink,5);
        draw('M48 -24 L90 -76 L67 -27 L86 -36 L48 12 L61 -17Z',gold(-65,8),ink,4);
        draw('M28 0 L69 -3 L85 23 L77 57 L50 69 L28 49Z',metal(-1,69),ink,5);
        draw('M36 8 L68 1 L79 17 L48 31 L34 29Z',enamel(2,32),ink,4);
        exhaust(58,39,17,false);
        const boltPath='M88 -36 L75 -4 L94 -10 L81 21 L95 12 L76 70 L81 36 L64 49';
        edge(boltPath,ink,10);edge(boltPath,electric,7);edge(boltPath,white,2.2)
      });
      draw('M-38 34 L43 29 L17 61 L34 57 L0 95 L-22 75 L-17 59 L-42 61Z',enamel(39,93),ink,4);
      orc(0,-25,.65,true);
      draw('M-53 -12 L-10 3 L0 9 L46 -13 L54 18 L0 65 L-49 21Z',enamel(0,54),ink,5);
      oval(0,34,28,28,gold(8,58),ink,5);
      oval(0,34,22,22,'#372368',ink,3);
      if(view)gem(0,33,.88);
      else draw('M10 9 L-21 35 L-4 36 L-11 60 L19 27 L4 28Z',arcBlue,white,2);
      glint(-13,16,9)
    }
    function convoy(){
      // Two goblin outriders balancing stacks of gems beside the lead driver.
      sides(()=>{
        gem(54,-44,1.4,-.29);gem(75,-21,1.07,.37);
        draw('M24 -19 L87 -44 L95 25 L81 54 L37 52Z',gold(-35,42),ink,5);
        draw('M36 -10 L90 -29 L94 18 L56 30Z',enamel(-18,29),ink,3);
        oval(74,42,22,30,metal(9,75),ink,5);
        oval(72,43,13,19,gold(20,64),ink,3);
        bolt(72,45,6);
        c.save();c.translate(69,-2);c.rotate(.19);c.scale(.9,.9);
        orc(0,0,.29,false);c.restore();
        draw('M39 0 L91 10 L81 33 L44 36Z',enamel(1,31),ink,4);gem(76,15,.54,.1)
      });
      draw('M-50 0 L-35 -27 H30 L50 10 L45 69 H-46Z',metal(-23,67),ink,5);
      sides(()=>{
        draw('M24 20 L48 22 L65 42 L61 84 L41 90 L21 84Z',metal(19,88),ink,5);
        for(let k=0;k<4;k++)edge('M36 '+(42+k*12)+' l19 -2',chrome,3)
      });
      orc(0,-30,.63,true);
      draw('M-58 -5 L0 1 L56 -6 L47 59 L0 79 L-46 54Z',enamel(3,75),ink,5);
      if(view){
        gem(-29,-1,.96,-.4);gem(27,1,1.04,.42);gem(0,4,1.31);
        draw('M-52 15 H51 L43 54 L0 81 L-45 53Z',metal(16,80),ink,4);
        edge('M-44 27 H44 M-39 39 H37 M-30 52 H29',color,6)
      }else{
        draw('M-41 6 L0 17 L45 6 L36 27 L0 41 L-38 26Z',metal(9,37),ink,5);
        edge('M-30 15 L-17 21 M30 15 L17 21',sun,5);
        sides(()=>exhaust(30,44,14,true))
      }
      draw('M-42 45 L0 59 L40 44 L38 60 L0 84 L-39 62Z',gold(49,83),ink,4);
      gem(0,44,.86);glint(-9,31,8)
    }
    function mammoth(){
      const hide=plate(-10,77,'#ffe6ab','#e67637','#bc5630','#853241','#4f1e34');
      sides(()=>{
        draw('M25 -17 L80 -43 L97 6 L79 51 L39 34Z',hide,ink,5);
        draw('M36 -11 L77 -37 L87 0 L80 18 L49 22Z',enamel(-32,23),ink,4);
        edge('M49 -4 L72 -22 L79 -4',sun,4);
        draw('M18 23 L65 18 L79 61 L75 84 L51 91 L25 84Z',hide,ink,6);
        draw('M22 47 L70 42 L74 60 L24 67Z',gold(43,67),ink,4);
        draw('M32 84 L36 73 L43 82 L49 72 L56 83 L65 71 L73 83 L49 89Z',bone(74,88),ink,3)
      });
      oval(0,17,69,54,hide,ink,4);
      draw('M-65 -20 L-40 -40 H38 L63 -22 L59 9 H-57Z',metal(-38,2),ink,5);
      orc(0,-44,.61,true);
      sides(()=>{
        draw('M22 43 Q76 62 94 -19 Q107 67 43 77Z',bone(38,72),ink,5);
        edge('M58 47 L69 67',orange,5);glint(83,23,8)
      });
      if(view){
        draw('M-56 -8 L1 0 L56 -7 L57 40 L32 66 L16 54 L5 77 L-12 55 L-35 65 L-58 38Z',hide,ink,5);
        draw('M-58 -13 L0 -22 L56 -13 L51 29 L0 54 L-54 29Z',enamel(-18,54),ink,5);
        edge('M-46 2 L0 26 L44 2 M-49 23 L0 44 L48 23',sun,5);
        draw('M-5 36 Q-16 60 -5 71 L-13 89 L4 94 L15 83 L4 67 L5 37Z',hide,ink,4);
        gem(0,10,.56)
      }else{
        draw('M-60 3 L-41 -25 L0 -11 L42 -24 L61 9 L47 47 L16 59 L0 49 L-23 60 L-46 51Z',hide,ink,5);
        sides(()=>{
          draw('M9 13 L51 3 L42 28 L23 35Z',ink,ink,3);
          paint('M16 16 L46 10 L34 24 L22 24Z',sun);
          oval(27,20,3.7,6,ink,null);
          draw('M27 35 L45 28 L53 41 L34 57Z',gold(28,57),ink,4)
        });
        draw('M-56 -13 L0 -21 L59 -12 L50 4 L22 15 L0 37 L-22 13 L-49 6Z',enamel(-18,35),ink,4);
        draw('M-16 20 H16 L15 52 Q12 78 -13 84 L-27 74 L-24 62 L-13 57Z',hide,ink,4);
        edge('M-12 34 L10 37 M-13 46 L8 48 M-13 57 L4 60','#673040',4);
        oval(-19,69,13,10,metal(57,77),ink,4);
        oval(-21,67,6,5,ink,null);
        draw('M-15 1 L0 -21 L17 1 L0 25Z',gold(-18,23),ink,4);
        gem(0,0,.42)
      }
    }
    if(legendary){
      c.scale(.96,.96);
      if(fighter)ironjaw();
      else if(racer)artillery();
      else if(tank)crusher();
      else if(flyer)titan();
      else if(scout)convoy();
      else mammoth();
    } else if(rider) {
      beast();
    } else if(fighter||mech||smith||scout||captain){
      if(evolved&&mech)walker();
      else if(evolved&&smith)forge();
      else if(evolved&&scout)hauler();
      else {
        if(!elite)c.scale(.89,.89);
        else if(!evolved)c.scale(.955,.955);
        infantry();
      }
    } else if(!evolved) {
      if(!big)c.scale(.91,.91);
      if(racer)c.rotate(view ? .055 : -.065);
      boots(big ? .97 : .79);
      if(racer){
        draw('M-33 6 L-69 -1 L-93 -11 L-82 13 L-89 22 L-37 30Z',enamel(-4,33),ink,4);
        edge('M-80 5 L-49 16',ice,3);
      }
      draw('M-49 18 L-29 6 H26 L47 18 L36 62 L14 73 H-16 L-39 60Z',metal(4,75),ink,5);
      sides(()=>{
        draw('M32 15 L54 9 L70 18 L66 38 L74 45 L68 64 L50 65 L39 54Z',grad(31,11,58,61,lime,leaf,pine),ink,5);
        edge('M60 51 V60 M53 50 V59',pine,2);
        if(big) {
          draw('M45 36 L77 25 L91 49 L80 69 L45 61Z',metal(28,68),ink,4);
          edge('M55 49 L76 44 M60 56 L80 51',color,4);
          draw('M34 -1 L67 -7 L87 3 L95 27 L56 43 L40 24Z',enamel(-6,42),ink,5);
          draw('M48 30 L94 16 L95 29 L55 44Z',gold(13,45),ink,3);
          shoulder(72,9,.85);
          draw('M79 8 L87 -9 L92 8 L86 16Z',gold(-8,14),ink,3);
        } else {
          draw('M37 19 L55 4 L70 8 L78 28 L55 37Z',enamel(3,38),ink,4);
          shoulder(63,18,.70);
        }
      });
      orc(0,big?-3:1,big?1:.91,big);
      if(tank&&!view){
        draw('M-56 27 L-10 32 L49 28 L41 65 L-8 89 L-52 66Z',big?gold(24,90):metal(23,92),ink,5);
        draw('M-47 35 L-9 41 L40 35 L34 58 L-8 79 L-42 59Z',enamel(34,79),ink,3);
        paint('M-9 43 L37 37 L31 55 L-8 76Z',shade);
        hatch(8,51,5,10,4,dusk);
        edge('M-34 48 L-9 60 L24 47',ink,9);
        edge('M-34 47 L-9 59 L24 46',big?sun:ice,4);
      }else if(flyer){
        if(view){
          draw('M-37 23 H33 L42 42 L32 69 H-31 L-42 46Z',enamel(23,67),ink,5);
          sides(()=>exhaust(18,46,15,big));
        }else{
          draw('M-36 33 L32 35 L29 57 L-1 69 L-30 61Z',enamel(30,63),ink,4);
          exhaust(-3,48,13,big);
        }
        edge('M56 70 L71 10',ink,10);edge('M56 70 L71 10',chrome,4);
        exhaust(73,15,big?21:17,true);
        edge('M70 4 L80 10 L71 16',white,3);
      }else if(racer) {
        draw('M-37 29 L-11 39 L34 25 L25 56 L-3 72 L-27 58Z',enamel(23,69),ink,5);
        if(view)exhaust(-4,47,16,big);
        else edge('M-22 44 L-6 53 L18 41',ink,5);
        draw('M43 45 L89 24 L78 44 L88 40 L62 67 L41 62Z',big?gold(28,65):enamel(24,68),ink,4);
      }else{
        draw('M-43 14 L40 14 L43 52 L32 67 H-31 L-44 52Z',enamel(15,71),ink,5);
        draw('M-31 25 H30 V51 L17 58 H-20 L-31 51Z',metal(22,62),ink,3);
        edge('M-19 35 H20 M-19 44 H20',big?sun:color,4);
      }
    } else if(tank){
      // A compact siege crawler with a driver standing in the hatch.
      sides(()=>{
        draw('M24 3 L69 -6 L92 13 L92 69 L77 84 H35 L17 67Z',metal(3,84),ink,6);
        for(let i=0;i<4;i++){
          c.save();c.translate(0,i*15);
          draw('M49 17 L85 14 V23 L50 26Z',steel,ink,2);
          edge('M59 18 L78 16',chrome,2);
          c.restore();
        }
        draw('M37 14 L50 -33 L68 -36 L91 -10 L93 21 L47 26Z',enamel(-34,25),ink,5);
        edge('M65 -27 L85 -6 L86 6',ice,3);
        draw('M51 3 L91 -1 L93 15 L50 20Z',gold(0,17),ink,3);
        bolt(78,8,4);
      });
      draw('M-54 -28 L-39 -48 H36 L54 -24 V18 H-50Z',metal(-51,16),ink,6);
      orc(0,-38,.71,false);
      draw('M-69 -12 L-37 -20 L37 -18 L66 -6 L62 37 L29 62 H-35 L-65 42Z',enamel(-22,64),ink,6);
      if(view){
        sides(()=>{
          draw('M7 -7 H46 L51 33 L24 52 H7 Z',metal(-9,55),ink,4);
          exhaust(28,16,18,true);
        });
        edge('M-43 48 L-28 60 M43 48 L28 60',sun,4);
      }else{
        draw('M-58 16 L-10 9 L56 15 L52 48 L-9 77 L-52 55Z',gold(12,74),ink,6);
        draw('M-49 23 L-11 17 L48 21 L43 43 L-9 68 L-46 49Z',enamel(19,64),ink,3);
        paint('M-11 17 L-9 66 L41 42 L46 24Z',shade);
        edge('M-33 43 L-9 55 L28 38',ink,8);
        draw('M-25 -6 L16 -5 L7 29 L-42 29Z',metal(-10,28),ink,5);
        oval(-20,21,29,22,gold(-3,33),ink,5);
        oval(-21,21,20,15,ink,null);
        oval(-21,21,13,9,color,null);
        oval(-23,20,8,5,white,null);
      }
    } else if(racer) {
      // A piston-legged brawler. The orc rides between the shoulder housings.
      boots(1.05,true);
      sides(()=>{
        draw('M36 -14 L80 -23 L89 15 L77 41 L45 26Z',metal(-34,31),ink,5);
        draw('M43 20 L76 8 L94 23 L88 56 L72 66 L44 59 L39 38Z',enamel(12,61),ink,6);
        draw('M47 36 L74 28 L91 35 L87 56 L75 66 L49 60Z',metal(30,63),ink,4);
        edge('M57 45 L59 55 M68 42 L70 58 M79 42 L80 54',sun,4);
        draw('M32 -40 L61 -51 L84 -38 L95 -1 L58 10 L39 -7Z',enamel(-57,10),ink,6);
        draw('M44 -28 L74 -67 L87 -57 L74 -31 L88 -35 L72 -7Z',gold(-65,-8),ink,4);
        edge('M60 -34 L76 -56',hot,3);
        bolt(84,-12,4);
      });
      draw('M-49 -32 L49 -32 L40 34 L2 55 L-40 34Z',metal(-36,54),ink,6);
      orc(0,-35,.66,false);
      draw('M-57 -20 L-4 -8 L54 -22 L43 16 L-3 43 L-43 17Z',enamel(-22,44),ink,5);
      if(view){
        sides(()=>exhaust(22,5,15,true));
        edge('M-9 24 H10',ink,4);
      }else{
        draw('M-40 -6 L-3 4 L36 -7 L23 12 L-3 31 L-25 14Z',ink,ink,3);
        draw('M-3 -8 L11 8 L-3 26 L-18 8Z',gold(-6,24),ink,3);
        edge('M-3 0 L3 8 L-3 15',white,3);
      }
    } else {
      // A hovering salvage pod with a clear windscreen and three ion thrusters.
      sides(()=>{
        draw('M41 11 L74 12 L69 51 L47 76 L41 48Z',enamel(15,77),ink,5);
        paint('M48 25 H67 L52 60Z',ice);
        draw('M35 -13 L70 -48 L83 -35 L91 5 L78 39 L52 44Z',gold(-40,34),ink,5);
        draw('M47 -12 L73 -37 L82 -8 L73 22 L54 32Z',enamel(-40,32),ink,3);
        edge('M76 -15 L70 9',ice,3);
      });
      draw('M-24 33 L22 33 C35 57 -5 65 12 93 Q-29 84 -27 55Z',enamel(38,90),ink,5);
      paint('M-17 53 Q-13 75 6 86 Q-3 72 10 53Z',ice);
      oval(0,-13,62,55,metal(-76,33),ink,5);
      orc(0,-23,.75,false);
      edge('M-57 -13 Q-56 -69 -4 -70 Q55 -70 58 -14',ice,3);
      edge('M-48 -29 Q-43 -50 -25 -56',white,4);
      draw('M-74 -15 Q0 12 74 -15 L65 26 Q0 89 -65 26Z',enamel(-14,59),ink,6);
      draw('M-69 -12 Q0 13 69 -12 L64 4 Q0 27 -65 4Z',gold(-13,14),ink,3);
      if(view){
        draw('M-39 9 Q0 17 39 9 L32 31 L3 45 L-33 32Z',ink,ink,4);
        for(let i=-2;i<=2;i++){
          const x=i*11;edge('M'+x+' 18 V'+(36-Math.abs(i)*4),sun,5);
        }
      } else {
        exhaust(-4,24,26,true);
        edge('M-13 11 L-19 18',white,3);
      }
      sides(()=>{bolt(49,16,5);bolt(37,25,3);});
    }
    rimLight();
    atlas.set(key,art);
    return art;
  };
})();
