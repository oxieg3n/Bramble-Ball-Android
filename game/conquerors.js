// Two more champions of the Gauntlet. Local offscreen inks keep portrait baking
// independent of the arena's context, resolution and animation clock.
(()=>{
  const panels=new Map();
  // The same scarred driver can appear on a rival introduction and at the rig.
  globalThis.rivalArt=function rivalArt(rival,color='#ff633b'){
    const tier=Math.min(3,Math.max(1,Number(rival?.tier)||1));
    const kind=rival?.counter==='scout'?'Runner':rival?.counter==='shock'?'Dart':'Brute';
    const key=[kind,tier,color].join('/');
    if(panels.has(key))return panels.get(key);
    const art=document.createElement('canvas');art.width=art.height=240;
    const ctx=art.getContext('2d');
    ctx.lineJoin=ctx.lineCap='round';ctx.drawImage(unitArt(kind,kind==='Brute',color,0,true),0,0);
    for(let i=0;i<tier;i++){
      ctx.save();ctx.translate(69+13*i,52-i*4);
      const d=new Path2D('M0 0 L8 30 L14 26 L35 74 L30 54 L25 37 L18 18 L14 20Z');
      ctx.lineWidth=4;ctx.strokeStyle='#120a1b';ctx.stroke(d);ctx.fillStyle='#fc322e';ctx.fill(d);
      ctx.strokeStyle='#fff7d4';ctx.lineWidth=2;
      ctx.stroke(new Path2D('M3 10 L12 25 M7 29 L21 21 M13 39 L26 33'));
      ctx.restore()
    }
    panels.set(key,art);return art
  };
  globalThis.warlordArt=function warlordArt(zone,enraged=false){
    const royal=zone===9||zone==='gorruk',angry=!!enraged;
    if(!royal&&zone!==6&&zone!=='butcher')return globalThis.bossArt(angry);
    const key=(royal?2:0)+Number(angry);
    if(panels.has(key))return panels.get(key);
    const art=document.createElement('canvas');art.width=art.height=720;
    const ctx=art.getContext('2d');
    ctx.translate(360,360);ctx.scale(1.74,1.74);ctx.lineJoin=ctx.lineCap='round';
    const ink='#080612',voidBlue='#211937',iron='#47506e',silver='#9db9cb',ice='#e5f5ff',
      paper='#fff3cf',white='#fffef3',gold='#ffbd23',light='#fff075',rust='#c95b18',
      ruby='#ee2644',flame='#ff6231',wine='#661232',violet='#8741ed',plasma='#e788ff',
      teal='#39ffe6',sky='#55cfff',lime='#d6ff48',pine=royal?'#12533f':'#2e5930',
      moss=royal?'#21985e':'#729e17',green=royal?'#5cdc7a':'#acf328',keyLight=royal?'#bcff89':lime;
    const tile=document.createElement('canvas');tile.width=tile.height=10;
    const dot=tile.getContext('2d');dot.fillStyle='#10062960';
    for(const k of [2.5,7.5]){dot.beginPath();dot.arc(k,k,1.6,0,Math.PI*2);dot.fill()}
    const dots=ctx.createPattern(tile,'repeat');
    function paint(d,f,t=5,s=ink){
      const v=typeof d==='string'?new Path2D(d):d;
      if(f){ctx.fillStyle=f;ctx.fill(v)}
      if(t){ctx.strokeStyle=s;ctx.lineWidth=t;ctx.stroke(v)}
    }
    const fill=(d,f)=>paint(d,f,0),line=(d,s,t=3)=>paint(d,null,t,s);
    function circle(x,y,r,f,t=0,s=ink){
      let d=new Path2D();d.arc(x,y,r,0,Math.PI*2);paint(d,f,t,s)
    }
    function at(x,y,angle,fn){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);fn();ctx.restore()
    }
    function mirror(fn){
      for(let q of [-1,1]){ctx.save();ctx.scale(q,1);fn(q);ctx.restore()}
    }
    function hatch(x,y,n,h,col=ink){
      for(let i=0;i<n;i++,x+=5,y--)fill('M'+x+' '+y+' l3 -1 5 -'+(h-2*i)+'Z',col)
    }
    function shine(x,y,r){
      at(x,y,.3,()=>{ctx.scale(r,r);fill('M0 -1 L.16 -.13 L1 0 L.16 .15 L0 1 L-.15 .13 L-1 0 L-.13 -.12Z',white)})
    }
    function halo(x,y,r,hue){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,hue+'bd');g.addColorStop(1,hue+'00');circle(x,y,r,g)
    }
    function rivet(x,y,r=8){
      circle(x,y,r,iron,3.5);circle(x-1,y-1,r*.72,silver);
      line('M'+(x-r*.51)+' '+(y+r*.39)+' l'+r+' -'+r*.8,ink,2.7)
    }
    function jewel(x,y,r,hue){
      at(x,y,0,()=>{
        ctx.scale(r,r);paint('M0 -1 L.78 -.05 L0 1 L-.78 -.05Z',hue,.18);
        fill('M0 -.85 L.64 -.05 L0 .1 L-.64 -.05Z',white);
        fill('M0 .1 L.64 -.05 L0 .83Z','#24125898');shine(-.36,-.28,.4)
      })
    }
    function chain(x,y,count,angle){
      at(x,y,angle,()=>{
        for(let i=0;i<count;i++)at(0,23*i,0,()=>{
          const d=i%2?'M-4 -14 H4 L6 10 L3 16 H-3 L-6 12Z':'M-10 -8 L-5 -15 H6 L10 -8 V9 L6 15 H-5 L-10 9Z';
          if(i%2)paint(d,silver,4);else{line(d,ink,13);line(d,iron,7);line('M-10 0 V-9 L-5 -15 H6',ice,4)}
        })
      })
    }
    function butcherGear(){
      // Saw wheel, stamped cleaver and loose iron hook.
      circle(0,1,163,iron,8);
      for(let j=0;j<27;j++)at(0,1,j*Math.PI*2/27,()=>{
        paint('M-21 -149 L-11 -180 L17 -187 L7 -156 L12 -149Z',silver,5);
        fill('M-9 -177 L13 -183 L-1 -159 L-14 -156Z',angry?gold:paper)
      });
      circle(0,1,153,voidBlue,6);
      circle(0,1,140,null,7,angry?gold:flame);
      at(135,-69,.34,()=>{
        paint('M-24 -107 L23 -109 L31 -80 L21 -68 L31 -65 L27 14 L1 31 L-32 19 L-31 -84Z',iron,8);
        fill('M10 -100 L20 -101 L26 -81 L15 -67 L25 -63 L22 6 L6 19Z',ice);
        fill('M-22 -52 L17 -83 L8 -43 L-23 -20Z',silver);
        fill('M-26 -22 L7 -45 L3 18 L-26 14Z',dots);
        circle(-8,-88,8,pine,5);circle(-8,-88,5,ink);
        line('M-19 -32 L-5 -43 M-19 -22 L0 -38',paper,3);
        paint('M-33 10 H26 L28 29 H-36Z',flame,5);
      });
      chain(-128,-81,7,-.072);
      paint('M-148 -48 Q-208 -134 -154 -162 Q-120 -179 -93 -139 L-120 -112 L-123 -134 Q-151 -148 -143 -105 L-119 -67Z',iron,7);
      fill('M-158 -78 Q-191 -158 -138 -159 L-117 -145 Q-165 -160 -157 -111Z',ice);
      fill('M-113 -139 L-116 -124 L-124 -140Z',silver);
      paint('M-163 -73 L-122 -90 L-105 -61 L-148 -47Z',gold,5);
      line('M-146 -74 L-131 -57 M-135 -80 L-120 -64',ink,7);
      mirror(s=>{
        paint('M81 2 L134 -22 L175 5 L193 72 L170 118 L97 155 L25 125Z',wine,8);
        fill('M98 10 L139 -14 L169 10 L184 65 L156 105 L105 121Z',ruby);
        fill('M104 34 L145 -3 L169 13 L180 50 L141 76Z',flame);
        fill('M160 49 L186 69 L168 110 L121 129Z',dots);
        paint('M99 118 L161 66 L188 63 L174 106 L125 147Z',iron,6);
        rivet(168,82);hatch(133,123,4,15);
        if(s>0)chain(143,17,5,-.13);else{
          line('M135 4 L163 14 L176 45',paper,5);
          line('M139 24 L168 51 M135 37 L156 57',ink,5)
        }
      })
    }
    function butcher(){
      butcherGear();
      // Asymmetric, shaved scalp with a riveted welding band and a blazing crest.
      paint('M-71 -64 L-89 -130 L-52 -120 L-66 -177 L-25 -157 L-39 -194 L21 -167 L55 -194 L54 -160 L91 -170 L71 -105 L88 -109 L52 -59Z',wine,8);
      fill('M-53 -86 L-68 -113 L-41 -105 L-56 -164 L-15 -138 L-30 -182 L12 -149 L47 -181 L45 -143 L80 -159 L50 -95Z',angry?gold:ruby);
      fill('M-43 -105 L-46 -149 L-17 -119 L-22 -157 L10 -134 L31 -155 L27 -121 L60 -139 L43 -106Z',angry?white:flame);
      line('M-29 -147 L-17 -126 M-12 -156 L-3 -137 M34 -143 L45 -160',angry?gold:light,4);
      ears();
      paint('M-113 -50 L-101 -89 L-53 -118 L13 -126 L81 -104 L107 -68 L117 -23 L98 24 L121 66 L86 122 L38 149 L-42 149 L-106 118 L-119 59 L-101 32Z',moss,9);
      fill('M-108 -50 L-96 -82 L-52 -111 L20 -117 L92 -86 L60 -31 L88 13 L61 50 L20 107 L-74 112 L-102 63 L-92 29Z',green);
      fill('M-102 -60 L-83 -85 L-38 -98 L-62 -78 L-60 -56 L-85 -46 L-94 -22Z',lime);
      fill('M-31 -80 L-6 -96 L48 -92 L31 -82 L12 -83 L-4 -72Z',moss);
      fill('M86 -93 L107 -70 L112 -20 L96 -3 L69 -26Z',dots);
      paint('M-58 -98 L6 -127 L63 -119 L86 -101 L64 -89 L5 -106 L-27 -90Z',iron,5);
      rivet(-16,-109,6);rivet(45,-111,6);rivet(70,-102,6);
      // Sawtooth paint around the left eye, a stitched scar and one huge optical lens.
      fill('M-107 -49 L-87 -35 L-95 -67 L-15 -34 L-3 -2 L-28 3 L-36 28 L-56 5 L-76 28 L-79 2 L-98 -1 L-91 -14Z',ink);
      fill('M-96 -59 L-48 -59 L-23 -49 L-13 -58 L-3 -32 L-17 -25Z',pine);
      line('M-76 -57 L-32 -46 L-19 -31',lime,5);
      paint('M-83 -39 L-18 -19 L-30 -9 L-59 -10Z',gold,3,ruby);
      fill('M-66 -30 L-24 -19 L-45 -14Z',white);
      if(angry){halo(-48,-21,51,flame);line('M-132 -42 L-61 -24 L-30 -18',light);shine(-45,-20,14)}
      line('M-79 -89 L-62 -65 L-43 -46 M-34 0 L-22 28',ruby,7);
      line('M-81 -84 L-65 -64 M-74 -65 L-53 -75 M-64 -52 L-46 -63 M-40 7 L-23 1 M-33 17 L-17 10',paper,2.5);
      paint('M29 -60 L95 -92 L114 -65 L88 -18 L120 4 L106 25 L61 5 L21 -15Z',voidBlue,6);
      line('M72 -59 L95 -77 M98 9 L108 -3',silver,6);
      at(56,-31,.19,()=>{
        for(let i=0;i<8;i++)at(0,0,i*Math.PI/4,()=>paint('M-8 -37 L-6 -52 L10 -52 L11 -33Z',iron,4));
        circle(0,0,41,angry?gold:iron,7);circle(0,0,32,ink,3,silver);
        const heat=angry?flame:teal;
        circle(0,0,25,heat);circle(0,0,18,angry?ruby:'#14599f');circle(0,0,11,white);
        halo(0,0,41,heat);shine(-9,-12,10);
        if(angry){line('M-45 9 L126 -18',gold,5);line('M-6 3 L105 -16',white)}
      });
      nose();
      paint('M-91 39 L-56 10 L-25 8 L1 16 L24 11 L56 12 L89 40 L85 85 L54 118 L0 125 L-57 114 L-87 87Z',ink,8);
      fill('M-73 42 L-36 29 L19 36 L65 33 L70 75 L37 111 L-35 103 L-67 67Z',wine);
      fill('M-53 82 Q-38 51 -5 70 Q38 52 55 87 L23 109 L-35 108Z',angry?flame:ruby);
      line('M-40 78 Q-29 71 -17 77 M8 71 Q25 67 38 78','#ff9d77',4);
      paint('M-71 30 L-52 15 L-24 11 L-3 15 L24 11 L55 17 L71 32 L45 55 L33 26 L17 37 L5 25 L-13 40 L-21 24 L-35 35 L-45 53Z',paper,4);
      paint('M-68 90 L-51 66 L-32 98 L-16 84 L1 104 L14 82 L28 97 L50 64 L64 93 L27 114 L-27 114Z',paper,5);
      fill('M-41 38 L-34 19 L-26 17 L-38 45Z M43 42 L55 34 L48 50Z',rust);
      mirror(s=>{
        paint('M51 85 Q103 52 92 -2 Q137 32 102 88 L80 110Z',rust,7);
        fill('M57 85 Q103 52 99 15 Q112 53 72 92Z',s>0?paper:gold);
        line('M69 83 Q98 57 99 33',s>0?white:light,4);
        if(s<0){line('M81 72 L100 87',ink,6);rivet(88,79,5)}
        hatch(77,122,3,13,pine)
      });
      // Heavy butcher's apron hanging from the shoulder chains.
      paint('M-126 92 L-80 102 L-50 130 L15 135 L75 115 L112 92 L125 124 L76 168 L31 182 L-51 176 L-117 139Z',voidBlue,8);
      fill('M-108 117 L-56 147 L23 153 L101 118 L64 161 L18 175 L-58 166Z',ruby);
      mirror(()=>{rivet(93,128,9);line('M52 139 L59 155 M65 134 L72 149',paper,5)});
      jewel(0,155,26,angry?gold:teal);shine(43,-49,13)
    }
    function ears(){
      mirror(q=>{
        paint('M72 -49 L114 -51 L174 -84 L161 -45 L144 -37 L157 -31 L133 -7 L93 12Z',green,7);
        fill('M107 -37 L161 -69 L125 -14 L105 -4Z',pine);
        fill('M116 -35 L151 -57 L124 -26Z','#ec805d');
        line('M111 -44 L164 -73',keyLight,4);
        if(royal||q===-1){
          const d='M129 -15 C163 -23 144 25 118 4';
          line(d,ink,14);line(d,gold,7);line('M142 -7 L139 1',white)
        }
      })
    }
    function nose(){
      paint('M-8 -37 L-22 -9 L-39 -3 L-30 13 L-11 15 L-1 8 L12 15 L33 10 L37 -4 L22 -8 L10 -36Z',pine,5);
      fill('M-32 -3 L-17 -9 L-9 -30 L-2 -22 L5 -29 L20 -6 L31 -4 L7 3 L-4 0 L-16 5Z',green);
      fill('M-12 -13 L-5 -22 L3 -13 L-3 -9Z',keyLight);
      fill('M-29 8 L-22 0 L-12 10Z M14 9 L23 0 L31 5Z',ink)
    }
    function gorruk(){
      // A broken gravity halo and ancient scale pauldrons behind the warlord.
      const haze=angry?plasma:teal;
      circle(0,-8,160,voidBlue,8);circle(0,-8,144,null,8,violet);
      mirror(s=>{
        if(angry){
          const r='M11 -132 L81 -194 L72 -156 L127 -178 L114 -98 L177 -138 L162 -59 L194 -69 L169 -31 L151 24 L92 -37Z';
          paint(r,violet,6);fill('M80 -128 L117 -166 L96 -78 L163 -115 L146 -45 L126 -71Z',plasma);
          line('M87 -117 L111 -152 L92 -73 L161 -111 L142 -52',white,4)
        }
        paint('M77 3 L146 -29 L159 17 L187 -7 L177 47 L195 41 L175 110 L124 151 L50 112Z',rust,8);
        fill('M115 -2 L141 -20 L154 29 L180 5 L168 61 L189 50 L158 110 L109 107Z',gold);
        fill('M133 -4 L142 -16 L143 11 L125 35 L133 4Z M155 30 L177 12 L163 60 L148 66Z',light);
        paint('M95 17 L129 3 L178 45 L164 84 L130 128 L79 101Z',voidBlue,6);
        fill('M109 23 L131 12 L167 48 L154 83 L118 98Z',royal&&angry?violet:iron);
        fill('M165 45 L150 83 L123 98 L133 34Z',dots);
        paint('M86 110 L166 56 L189 51 L183 75 L146 129 L112 151Z',gold,6);
        fill('M118 133 L179 73 L145 125 L121 142Z',rust);
        jewel(153,68,21,haze);hatch(133,123,4,17);
        // Hammered curling horns with sharp gold caps.
        paint('M56 -92 Q123 -65 157 -161 Q195 -78 128 -33 L86 -30Z',iron,8);
        fill('M94 -77 Q133 -81 154 -139 Q160 -87 115 -66 L99 -59Z',silver);
        fill('M139 -57 L162 -101 L151 -58 L116 -35Z',voidBlue);
        paint('M124 -100 Q149 -129 157 -166 L168 -132 L168 -98 L151 -86Z',gold,5);
        fill('M132 -102 L156 -151 L149 -107Z',paper);
        line('M108 -86 L135 -64 M117 -95 L147 -77',ink,5);
        if(s===-1)shine(139,-107,11)
      });
      ears();
      paint('M-106 -66 L-48 -127 L71 -109 L108 -62 L113 -5 L102 21 L114 62 L90 103 L24 141 L-42 134 L-100 88 L-115 47 L-105 18 L-114 -15Z',pine,8);
      fill('M-101 -60 L-50 -90 L75 -86 L94 -57 L99 9 L67 68 L46 83 H-49 L-105 36 L-96 17Z',moss);
      fill('M-99 -57 L-52 -88 L48 -85 L88 -62 L63 -8 L21 0 L3 47 L-73 61 L-97 20Z',green);
      fill('M-87 0 L-71 14 L-76 39 L-99 4Z',keyLight);
      fill('M82 -36 L97 -66 L104 -28 L78 17 L66 -1Z',dots);
      // Thick black beard with individual metal-bound braids.
      paint('M-125 12 L-86 49 L-38 69 L48 69 L88 51 L123 8 L118 76 L132 65 L108 123 L82 118 L71 151 L58 134 L24 173 L-6 190 L-46 151 L-52 160 L-82 129 L-95 136 L-130 80 L-110 88Z',voidBlue,8);
      mirror(()=>{
        fill('M95 68 L117 33 L104 92 L121 79 L95 121 L69 115 L57 143 L42 118Z',iron);
        for(let i=0;i<3;i++)at(61+i*9,131-i*24,.43,()=>{
          paint('M-17 -13 L0 -23 L18 -9 L19 6 L-3 24 L-20 11Z',iron,5);
          fill('M-14 -10 L1 -18 L12 -11 L-4 -3Z',silver);
          fill('M-17 -1 L-3 6 L11 -5 L12 6 L-5 18 L-15 10Z',voidBlue)
        });
        at(56,141,.45,()=>{paint('M-19 -12 H19 V9 L0 25 L-19 5Z',gold,5);jewel(0,0,11,haze)})
      });
      paint('M-36 112 L-8 97 L24 114 L37 129 L23 159 L0 185 L-29 158Z',iron,6);
      line('M-22 130 L2 144 L21 126 M-17 152 L0 165 L10 155',voidBlue,6);
      jewel(0,132,24,haze);
      // Flat brow below a three-pointed crown, gemstone suspended over the eyes.
      paint('M-114 -64 L-107 -108 L-88 -145 L-56 -159 L0 -170 L49 -160 L88 -141 L109 -106 L115 -59 L80 -68 L35 -56 L-2 -71 L-41 -55 L-80 -69Z',voidBlue,8);
      mirror(()=>{
        paint('M15 -94 L62 -117 L97 -163 L91 -117 L116 -125 L111 -86 L81 -60 L22 -48Z',rust,7);
        fill('M26 -91 L63 -112 L89 -144 L80 -105 L107 -115 L102 -90 L75 -70 L22 -59Z',gold);
        fill('M45 -92 L80 -125 L68 -97 L103 -109 L76 -91 L32 -72Z',light);
        hatch(77,-79,3,16,rust);
        paint('M14 -128 L42 -166 L57 -118 L32 -84Z',gold,5);
        fill('M23 -128 L40 -156 L43 -124Z',paper);
        line('M50 -73 L86 -93',ink,5)
      });
      paint('M-44 -116 L-18 -153 L0 -195 L21 -151 L42 -116 L29 -71 L0 -43 L-30 -71Z',gold,7);
      fill('M-35 -112 L-14 -148 L0 -182 L3 -140 L-22 -97Z',paper);
      fill('M8 -84 L32 -118 L27 -78 L0 -49Z',rust);
      jewel(0,-108,40,angry?plasma:violet);shine(-18,-117,13);
      mirror(s=>{
        paint('M1 -32 L31 -61 L48 -58 L108 -76 L94 -49 L103 -54 L80 -11 L89 -20 L83 5 L66 -5 L54 11 L33 3 L15 -3Z',ink,4);
        fill('M16 -41 L50 -55 L93 -66 L48 -47 L21 -33Z',keyLight);
        paint('M13 -20 L83 -51 L64 -16 L38 -11Z',angry?plasma:gold,3,angry?violet:rust);
        fill('M20 -20 L71 -43 L50 -17Z',white);
        fill('M73 9 L98 -20 L97 2 L83 12 L100 6 L89 26 L72 34Z',angry?plasma:keyLight);
        if(angry){
          halo(51,-26,44,plasma);
          line('M27 -21 L84 -45 L122 -32 L165 -40',plasma,6);
          line('M29 -21 L84 -45 L106 -38',white,2.7);shine(59,-31,12)
        }else if(s===-1){
          line('M60 -71 L47 -48 M42 -15 L29 11',gold,5);
          line('M62 -67 L52 -52 M40 -13 L33 1',paper,2)
        }
        fill('M9 10 L52 4 L89 43 L62 34 L73 52 L20 34 L-3 46 L-2 19Z',ink)
      });
      nose();
      paint('M-74 42 L-42 20 L-2 23 L29 17 L61 29 L79 53 L57 87 L12 105 L-46 94 L-71 73Z',ink,8);
      fill('M-48 43 L-24 29 L47 39 L56 71 L5 91 L-39 85Z',angry?violet:wine);
      if(angry){
        fill('M-47 79 Q-34 45 -2 61 Q28 44 49 66 L12 93 L-31 86Z',plasma);
        fill('M-39 74 L-32 53 L-16 64 L4 33 L7 52 L31 36 L28 66 L43 62 L20 79 L-4 78 L-23 71Z',light)
      }
      paint('M-59 38 L-33 24 L-3 29 L31 20 L58 32 L44 56 L29 33 L9 46 L3 34 L-15 49 L-29 35 L-40 59Z',paper,4);
      paint(angry?'M-48 79 L-37 59 L-15 80 L0 67 L14 79 L33 57 L44 77 L10 95 L-35 87Z':
        'M-51 67 L-34 45 L-22 60 L-13 52 L0 62 L13 48 L20 56 L35 43 L54 62 L16 80 L-31 78Z',paper,4);
      mirror(()=>{
        paint('M27 77 Q95 43 119 -10 Q138 63 69 103Z',rust,8);
        fill('M33 77 Q95 49 116 7 Q108 63 54 89Z',paper);
        fill('M43 76 Q93 50 111 22 Q94 61 60 79Z',white);
        line('M78 55 L103 62 M68 61 L96 73',rust,3);
        paint('M36 67 L58 70 L81 91 L74 104 L56 114 L14 91Z',gold,5);
        fill('M24 88 L39 73 L51 76 L36 91Z',light);
        rivet(60,91,6)
      });
      if(angry)halo(0,44,58,violet)
    }
    if(royal)gorruk();else butcher();
    const mask=document.createElement('canvas');mask.width=mask.height=720;
    const cut=mask.getContext('2d');cut.drawImage(art,0,0);cut.globalCompositeOperation='source-in';
    cut.fillStyle=angry?(royal?'#fbd2ff':gold):paper;cut.fillRect(0,0,720,720);
    ctx.resetTransform();ctx.globalCompositeOperation='destination-over';
    for(let i=0;i<8;i++)ctx.drawImage(mask,Math.round(Math.cos(Math.PI*.25*i)*5),Math.round(Math.sin(Math.PI*.25*i)*5));
    ctx.globalCompositeOperation='source-over';
    panels.set(key,art);return art;
  }
})();
