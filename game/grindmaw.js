// The pit champion. Two transparent, independently cached ink plates for the
// combat rig, gauntlet map and score cards. No simulation state is read here.
(() => {
  const cache=[];
  globalThis.bossArt = function bossArt(enraged=false) {
    const phase=+!!enraged;
    if(cache[phase])return cache[phase];
    const page=document.createElement('canvas');
    page.width=page.height=720;
    const pen=page.getContext('2d');
    pen.translate(360,360);pen.scale(1.74,1.74);
    pen.lineJoin=pen.lineCap='round';
    const black='#080510',deep='#1e1930',grey='#44516e',iron='#7285a0',silver='#c8deed',
      paper='#fff4d2',white='#fffef3',scarlet='#fc3732',rust='#a31126',wine='#54142a',
      yellow='#ffce29',amber='#ff8a12',hot='#fff163',red='#fc2a14',
      lime='#ccfa45',leaf='#83d10c',green='#449e28',pine='#1d5628',skinInk='#142d22';
    const dots=document.createElement('canvas');dots.width=dots.height=11;
    const brush=dots.getContext('2d');
    brush.fillStyle='rgba(16,5,35,.35)';
    for (const j of [2.75,8.25]){
      brush.beginPath();brush.arc(j,j,1.55,0,2*Math.PI);brush.fill();
    }
    const tone=pen.createPattern(dots,'repeat');
    const ink=(d,f,w=5,stroke=black)=>{
      const p=typeof d==='string'?new Path2D(d):d;
      if(f){pen.fillStyle=f;pen.fill(p)}
      if(w){pen.strokeStyle=stroke;pen.lineWidth=w;pen.stroke(p)}
    };
    const fill=(d,f)=>ink(d,f,0);
    const line=(d,f,w=3)=>ink(d,null,w,f);
    function disc(x,y,r,f,w=0){
      const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);ink(p,f,w);
    }
    function halo(x,y,r,rgba){
      const g=pen.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,rgba);g.addColorStop(1,'#ff2d0000');disc(x,y,r,g);
    }
    function bolt(x,y,r){
      disc(x+1,y+2,r+1,black);disc(x,y,r,iron,r*.37);disc(x-1,y-2,r*.66,silver);
      line('M'+(x-r*.5)+' '+(y+r*.34)+' l'+r+' '+(-r*.72),black,Math.max(1.6,r*.32));
    }
    function hatch(x,y,n,h,step=5,col=black){
      const p=new Path2D();
      for(let i=0;i<n;i++,x+=step,y-=1){
        p.moveTo(x,y);p.lineTo(x+step*.6,y-.5);p.lineTo(x+step*.55+h*.4,y-h*(1-i/(n*1.5)));p.closePath();
      }
      fill(p,col);
    }
    function spark(x,y,r){
      pen.save();pen.translate(x,y);pen.scale(r,r);pen.rotate(.22);
      fill('M0 -1 L.13 -.16 L.87 0 L.11 .13 L0 1 L-.13 .16 L-.9 0 L-.1 -.12Z',white);pen.restore();
    }
    function pair(fn) {
      for(const side of [-1,1]){pen.save();pen.scale(side,1);fn(side);pen.restore()}
    }
    // A broken crown of coals and twin blast-furnace vents behind his shoulders.
    ink('M-164 39 L-140 -53 L-48 -106 H55 L145 -52 L171 56 L131 157 H-144Z',deep,9);
    pair(side=>{
      pen.save();pen.translate(136,-61);pen.rotate(.26);
      if(phase){
        ink('M-22 -14 L-30 -61 L-12 -48 Q-27 -84 -2 -126 Q-7 -99 14 -86 L23 -104 L28 -62 L45 -73 L27 -14Z',scarlet,5);
        fill('M-12 -15 L-19 -44 L-8 -34 L0 -97 L14 -64 L18 -72 L24 -43 L12 -16Z',yellow);
        fill('M-8 -23 L2 -68 L9 -34 L17 -43 L13 -14Z',white);
      } else {
        ink('M-16 -20 Q-35 -42 -16 -61 Q-27 -83 -14 -94 L-5 -75 Q11 -84 18 -62 Q35 -48 13 -22Z',deep,5);
        fill('M-14 -21 L-14 -51 L-3 -43 L3 -71 L16 -38 L8 -21Z',scarlet);
        fill('M-6 -25 L4 -48 L9 -22Z',yellow);
      }
      ink('M-20 43 L-18 -31 H20 L23 33Z',iron,6);
      fill('M-14 -29 H-3 V32 H-14Z',silver);
      fill('M5 -29 H19 V39 H5Z',deep);
      ink('M-24 -30 V-43 H25 V-27 L14 -22 H-15Z',phase?yellow:grey,5);
      line('M-17 -37 H17',phase?white:yellow,4);
      for(let y of [-11,3,16])line('M-17 '+y+' h35',black,6);
      pen.restore();
      ink('M136 13 L186 -27 L174 35 L139 57Z',iron,6);
      fill('M146 10 L182 -20 L165 19Z',paper);
      ink('M72 14 L136 2 L176 21 L192 72 L172 119 L129 155 L77 141Z',rust,8);
      fill('M97 22 L137 7 L170 23 L185 64 L160 107 L107 94Z',scarlet);
      fill('M165 50 L186 63 L172 106 L123 134 L121 99Z',tone);
      ink('M113 17 L146 15 L162 24 L179 52 L128 44Z',yellow,5);
      fill('M125 18 L135 18 L145 43 L134 42Z M147 18 L157 22 L170 50 L159 47Z',black);
      ink('M125 95 L172 70 L188 81 L167 121 L118 153Z',yellow,6);
      fill('M131 126 L176 96 L164 119 L127 144Z',amber);
      hatch(151,124,4,17);
      bolt(171,91,8);
      line('M163 57 L174 61 L165 72',paper,3);
      if(side===1)fill('M173 31 L148 77 L166 60 L156 74 L176 48 L169 50Z',black);
      else spark(169,29,8);
    });
    // Exposed green head, notched ears, shaven sides and a welded red headpiece.
    pair(side=>{
      ink('M70 -57 L128 -55 L181 -79 L165 -41 L149 -35 L158 -31 L146 -7 L115 14 L72 7Z',leaf,7);
      fill('M91 -32 L168 -67 L145 -32 L130 -22 L122 -6 L93 6Z',pine);
      fill('M122 -37 L159 -58 L143 -37 L119 -21Z','#f88753');
      line('M120 -49 L166 -68',lime,4);
      hatch(139,-10,3,14,4);
      if(side===1){
        const ring='M138 -13 C169 -13 143 28 126 3';
        line(ring,black,14);line(ring,yellow,7);line('M148 -6 Q148 0 143 4',white,3);
      }
    });
    ink('M-117 -50 L-107 -88 L-79 -119 L-37 -141 L37 -146 L81 -127 L114 -85 L119 -32 L109 24 L67 86 L-69 87 L-113 34Z',leaf,9);
    fill('M35 -123 L92 -98 L114 -70 L110 -11 L94 14 L110 25 L63 74 L34 52 L66 8 L41 -20Z',green);
    fill('M63 -102 L110 -82 L111 -49 L96 -64 L85 -43 L51 -66Z',tone);
    fill('M-107 -80 L-80 -107 L-60 -97 L-89 -74 L-92 -61 L-106 -55Z',lime);
    ink('M-85 -102 L-63 -134 L-21 -160 L25 -162 L67 -142 L91 -98 L72 -80 L21 -90 L2 -78 L-41 -91 L-65 -80Z',rust,7);
    fill('M-78 -105 L-55 -133 L-18 -155 H13 L54 -144 L70 -113 L14 -117 L-9 -96Z',scarlet);
    fill('M-64 -129 L-21 -154 L-7 -154 L-33 -130Z',amber);
    fill('M36 -93 L48 -132 L75 -117 L80 -103 L68 -91Z',tone);
    ink(phase?'M-30 -122 L-54 -173 L-21 -157 L-10 -193 L11 -167 L42 -189 L37 -135 L4 -108Z':'M-24 -120 L-37 -169 L-16 -154 L-5 -181 L11 -155 L35 -170 L30 -131 L1 -104Z',phase?scarlet:deep,6);
    fill('M-23 -151 L-9 -136 L-4 -168 L9 -139 L26 -155 L19 -130 L4 -115 L-21 -129Z',phase?yellow:iron);
    ink('M-92 -110 L-31 -121 L28 -123 L87 -111 L102 -92 L52 -92 L-3 -83 L-49 -90 L-99 -86Z',grey,6);
    fill('M-88 -106 L-33 -116 L33 -119 L60 -110 L-5 -107 L-45 -101 L-92 -98Z',silver);
    ink('M-25 -115 L-3 -133 L24 -119 L14 -90 L-4 -80 L-19 -94Z',yellow,5);
    fill('M-11 -111 L-2 -126 L5 -117 L-4 -96Z',white);
    bolt(-3,-105,8);
    for(const x of [-58,58])bolt(x,-102,7);
    // Recessed sockets, split brow and a ragged war-paint mask.
    pair(side=>{
      ink('M3 -47 L18 -69 L49 -78 L80 -73 L106 -84 L98 -54 L80 -47 L94 -50 L74 -24 L64 -11 L60 -23 L38 -10 L46 -21 L19 -14 L8 -30Z',black,3);
      fill('M7 -53 L18 -79 L45 -88 L71 -83 L96 -92 L69 -67 L32 -57 L14 -45Z',pine);
      fill('M5 -60 L26 -85 L46 -83 L18 -69 L15 -57 L54 -76 L71 -75 L12 -42Z',lime);
      line('M13 -48 L29 -61 L52 -70',skinInk,4);
      fill('M94 -26 L74 -6 L78 7 L108 -23 L101 -30Z',phase?amber:lime);
      hatch(77,-14,3,15,6,pine);
      const fire=pen.createLinearGradient(22,-30,72,-62);
      fire.addColorStop(0,phase?white:'#ff8c00');fire.addColorStop(.44,phase?'#ffff72':'#ffed30');fire.addColorStop(1,red);
      ink(phase?'M15 -34 L80 -61 L63 -28 L35 -23Z':'M16 -35 L77 -54 L61 -31 L34 -26Z',fire,3,red);
      fill('M24 -35 L63 -49 L45 -31Z',white);
      if(phase){
        halo(34,-38,41,'#ff9c0066');
        line('M22 -32 L84 -48 L116 -47',yellow,3);
        spark(41,-38,11);
      }
    });
    fill('M-71 -108 L-56 -72 L-61 -74 L-55 -59 L-39 -54 L-52 -71 L-47 -70Z M-35 -27 L-47 -35 L-30 -11 L-30 -18 L-21 -8Z','#f65130');
    line('M-70 -102 L-50 -67 M-43 -75 L-63 -68 M-39 -33 L-30 -20',paper,2);
    ink('M-11 -49 L-28 -24 L-40 -17 L-32 0 L-7 -3 L0 -9 L11 -1 L31 -1 L38 -15 L20 -27 L11 -49Z',green,5);
    fill('M-28 -19 L-13 -44 L-2 -39 L4 -45 L22 -20 L8 -22 L-5 -17 L-15 -22Z',leaf);
    fill('M-16 -34 L-5 -40 L4 -34 L-5 -29Z',lime);
    fill('M-33 -7 L-23 -17 L-12 -5Z M8 -6 L21 -18 L29 -5Z',black);
    // Furnace mouth opens into a roar at half health.
    pen.save();pen.translate(0,phase?7:0);
    ink('M-91 24 L-61 4 L-23 -5 L5 -2 L30 -6 L63 5 L93 29 L70 99 H-62Z',black,7);
    fill('M-70 27 L-44 10 L5 11 L50 12 L71 30 L39 78 L-49 67Z',phase?'#c41617':wine);
    fill('M-54 36 Q-16 12 0 31 Q31 17 58 44 L38 65 H-34Z',phase?amber:scarlet);
    if(phase)fill('M-26 54 L-31 26 L-10 37 L6 14 L14 34 L41 24 L20 56Z',yellow);
    ink('M-58 8 L-47 4 L-34 23 L-29 0 L-13 0 L-6 15 L4 0 L20 -1 L27 23 L36 1 L56 10 L43 23 L32 35 L16 17 L-7 24 L-21 16 L-33 31Z',paper,4);
    fill('M-38 17 L-34 26 L-25 6 L-20 7 L-29 28 L-34 28Z M20 7 L30 29 L44 16 L28 33Z','#dc9453');
    // The jaw is a wraparound steel shoe with independently riveted cutting teeth.
    ink('M-134 10 L-105 -2 L-68 30 L-36 54 H42 L81 30 L114 -4 L138 11 L147 80 L108 146 L58 170 L-52 168 L-116 141 L-144 76Z',deep,9);
    pair(side=>{
      ink('M57 88 L84 30 L127 5 L150 41 L138 102 L115 131 L68 149 L44 124Z',grey,6);
      fill('M92 43 L123 13 L141 47 L130 78 L111 72Z',iron);
      fill('M110 91 L137 55 L130 96 L112 122 L83 130Z',tone);
      bolt(128,73,10);
      hatch(98,122,4,20);
      // Chipped bone tusks emerging from the rusty collars.
      ink('M49 65 Q111 29 105 -34 Q124 -17 124 12 L118 20 L126 17 Q131 72 77 96Z','#dc8d45',8);
      fill('M53 65 Q105 34 110 -20 L117 2 Q114 42 70 80Z',paper);
      fill('M55 64 Q94 41 107 1 Q95 56 66 68Z',white);
      line('M98 57 L114 47 L106 57 L116 52','#8e5437',3);
      ink('M48 63 L83 78 L94 96 L77 110 L38 91Z',yellow,5);
      bolt(76,90,6);
    });
    for(let i=-2;i<=2;i++){
      const x=26*i;
      pen.save();pen.translate(x,57-Math.abs(i)*2);pen.rotate(.12*i);
      const height=i===0?30:Math.abs(i)===1?23:39;
      ink('M-14 26 L-12 -11 L5 -'+height+' L12 -13 L15 26Z',iron,4);
      fill('M-10 11 L-9 -10 L4 -'+(height-4)+' L0 13Z',phase?yellow:white);
      line('M7 -8 L3 14',deep,2.5);pen.restore();
    }
    ink('M-97 69 L-54 60 L-8 68 L61 60 L101 75 L88 143 L45 173 H-46 L-91 140Z',grey,8);
    fill('M-91 78 L-52 68 L-9 75 L62 68 L93 78 L68 84 L-3 91 L-76 86Z',silver);
    fill('M-87 84 L-33 88 L-14 142 L-49 158 L-83 135Z',iron);
    fill('M2 87 L66 81 L43 106 L38 155 L8 166Z',tone);
    ink('M-76 89 L-34 83 L-6 92 L34 82 L78 92 L66 132 L36 155 H-35 L-67 133Z',black,5);
    for(let i=-2;i<=2;i++){
      pen.save();pen.translate(i*24,110);pen.rotate(.15*i);
      const h=37-Math.abs(i)*6;
      ink('M-7 -12 L5 -17 L8 '+(h-8)+' L-6 '+h+'Z',phase?red:grey,3);
      line('M-2 -10 L-1 '+(h-7),phase?yellow:silver,5);
      if(phase)halo(0,3,17,'#ffcb3e99');
      pen.restore();
    }
    for(const x of [-81,81])bolt(x,85,7);
    line('M-64 144 L-42 163 L31 164',iron,4);
    hatch(48,160,4,18);
    spark(-66,74,11);spark(111,4,8);
    pen.restore();
    if(phase){
      pair(()=>{
        fill('M106 -96 L96 -127 L105 -123 L116 -154 L118 -110Z',yellow);
        fill('M154 -112 L151 -134 L165 -148 L158 -118Z',white);
        spark(172,-82,8);
      });
    }
    // Single cream cut-line for separation against the bright sky and dark cards.
    const silhouette=document.createElement('canvas');silhouette.width=silhouette.height=720;
    const s=silhouette.getContext('2d');s.drawImage(page,0,0);s.globalCompositeOperation='source-in';
    s.fillStyle=phase?'#ffda42':'#fff3cd';s.fillRect(0,0,720,720);
    pen.resetTransform();pen.globalCompositeOperation='destination-over';
    for(let i=0;i<8;i++)pen.drawImage(silhouette,Math.round(Math.cos(i*Math.PI/4)*5),Math.round(Math.sin(i*Math.PI/4)*5));
    pen.globalCompositeOperation='source-over';
    cache[phase]=page;return page;
  };
})();
