/* Bramble Ball · Arena simulation. Pure JS. No DOM, frame clock, audio or storage.
 * State advances only in fixed ticks. A seed and identical inputs replay a match.
 */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const { sin, cos, atan2, sqrt, min, max, abs, floor } = Math;
  const clamp = (x, lo, hi) => max(lo, min(hi, x));
  const sq = x => x*x;
  const dist2 = (a,b) => sq(a.x-b.x) + sq(a.z-b.z);
  const wrap = angle => angle - TAU * floor((angle+Math.PI) / TAU);
  const smooth = x => x*x*(3-2*x);
  // Full stacks in a short game. Late swarm cards give smaller, still
  // positive improvements instead of instant respawns or runaway speeds.
  const stacks = n => n<=5 ? n : 5+4*(n-5)/(n-1);

  // Local generator so bots and card draws never depend on visual effects.
  function generator(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let n = Math.imul(seed ^ seed >>> 15, seed | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }

  const STEP = 1/120, CONTRACT = 1.15, HALF_GATE = 3.4, SHIELD_CD = 12;
  const WAVE_PERIOD = 6, FIRST_WAVE = 1.5;
  const OVERLOAD_AT = 6, SUDDEN_AT = 14;
  const KINDS = ['Ward','Dart','Wisp'];
  const GEAR = { Ward:'Prism', Dart:'Spark', Wisp:'Halo' };
  const FORMS = { Ward:'Bulwark Tank', Dart:'Tempest Bot', Wisp:'Nova Walker' };
  const COOLDOWNS = { burst:9, repair:16, haste:11, quick:13 };
  const LAUNCHERS = {
    venom:  { delay:.85, speed:21, power:15, r:.27, damage:1.6, capacity:5 },
    frost:  { delay:.44, speed:28, power:11, r:.26, damage:1.75, capacity:10 },
    pulse:   { delay:.29, speed:31, power:8.6, r:.16, damage:2, capacity:16 },
    dartgun: { delay:.17, speed:35, power:5.1, r:.13, damage:1, capacity:24 },
    heavy:   { delay:.61, speed:25, power:14,  r:.24, damage:4, capacity:8 }
  };
  const OPTIONS = [
    ['Ward',  'Ward',  'MINION', 'Ward',      'Larger guard orc. +2 HP and speed.'],
    ['Prism', 'Ward',  'WEAPON', 'Prism',     'Guards fire at nearby enemies.'],
    ['Dart',  'Dart',  'MINION', 'Dart',      'Larger orcs. +1 hunter and +1 hunter HP.'],
    ['Spark', 'Dart',  'WEAPON', 'Spark',     'Hunters deal +1 damage on contact.'],
    ['Wisp',  'Wisp',  'MINION', 'Wisp',      'Larger orcs. +1 scout and +1 scout HP.'],
    ['Halo',  'Wisp',  'WEAPON', 'Halo',      'Scouts fire 35% faster.'],
    ['Hull',  '',      'SWARM',  'Ironhide',  'Give every minion +1 HP.'],
    ['Rally', '',      'SWARM',  'Rally',     'Reduce respawn time by 22%.'],
    ['Swift', '',      'SWARM',  'Slipstream','All minions move 18% faster.']
  ];
  const EFFECT = {
    Ward:'Hard rebounds and faster guard fire.',
    Dart:'Hunter strikes chain to a second foe.',
    Wisp:'Scout shots burst on impact.'
  };

  const BRANCHES = {
    Brute: {
      name:'Infantry', desc:'Heavy orcs strike nearby foes for 2 damage.',
      paths:[
        {title:'Frenzy',desc:'Strike twice as often below half health.'},
        {title:'Cleave',desc:'Hits also wound a second enemy nearby.'}
      ],
      gear:'Bloodstone', form:'War Chief', effect:'Recover 1 HP with every melee strike.'
    },
    Mech: {
      name:'Mechanized', desc:'Armored orcs fire heavy bolts from long range.',
      paths:[
        {title:'Carapace',desc:'Take 40% less damage from every hit.'},
        {title:'Double tap',desc:'Fire two bolts per volley.'}
      ],
      gear:'Blast Core', form:'Siege Walker', effect:'Bolts burst on impact, damaging nearby foes.'
    },
    Smith: {
      name:'Engineering', desc:'Repair a nearby wounded ally every 1.4 seconds.',
      paths:[
        {title:'Rampart',desc:'Return to guard the collector and deflect spikes.'},
        {title:'Sentry',desc:'Fire at enemy orcs while repairing allies.'}
      ],
      gear:'Forge Bell', form:'Forge Rig', effect:'Repair all injured allies in range each pulse.'
    },
    Runner: {
      name:'Scavenging', desc:'Race to loose crystals, even across the arena.',
      paths:[
        {title:'Fleetfoot',desc:'Run 50% faster while carrying crystals.'},
        {title:'Cutpurse',desc:'Knock rival cargo loose at close range.'}
      ],
      gear:'Lodestone', form:'Vault Hauler', effect:'Scoop up extra crystal piles on the way home.'
    },
    Rider: {
      name:'Beasts', desc:'Rush past defenders and jam enemy launchers.',
      paths:[
        {title:'Gate crash',desc:'Breaches jam launchers for 2 seconds.'},
        {title:'Trample',desc:'Wound nearby enemies while charging.'}
      ],
      gear:'Storm Horn', form:'Stampede', effect:'Sprint down the lane and hit every orc at the gate.'
    },
    Captain: {
      name:'Leadership', desc:'Nearby allies march 25% faster under the banner.',
      paths:[
        {title:'War drums',desc:'Nearby allies attack 50% faster.'},
        {title:'Honor guard',desc:'Nearby allies take 30% less damage.'}
      ],
      gear:'Crown Sigil', form:'War Marshal', effect:'Send one extra reinforcement each wave.'
    }
  };

  const isGuard = m=>m.kind==='Ward'||(m.kind==='Smith' && m.path===0);
  const branchStats = {
    Brute:[6,.43], Mech:[6,.42], Smith:[4,.35],
    Runner:[3,.31], Rider:[4,.4], Captain:[5,.39]
  };
  // Each expedition beyond the campaign revisits the last six zones.
  // A fresh enemy roster is independent of the player's saved crew.
  const CREWS = {
    4:[
      ['Sludge',['dartgun','pulse','nest'],'Runner','Rider'],
      ['Vex',['pulse','shield','dartgun'],'Runner','Smith'],
      ['Grime',['heavy','nest','dartgun'],'Runner','Captain']
    ],
    5:[
      ['Anvil',['heavy','shield','pulse'],'Brute','Smith'],
      ['Grunt',['dartgun','heavy','shield'],'Brute','Mech'],
      ['Riveter',['shield','pulse','heavy'],'Brute','Captain']
    ],
    7:[
      ['Volt',['pulse','dartgun','nest'],'Mech','Rider'],
      ['Tesla',['shield','pulse','heavy'],'Mech','Smith'],
      ['Surge',['dartgun','shield','pulse'],'Mech','Captain']
    ],
    8:[
      ['Cinder',['pulse','heavy','shield'],'Brute','Smith'],
      ['Magma',['heavy','dartgun','nest'],'Mech','Runner'],
      ['Onyx',['shield','heavy','pulse'],'Rider','Captain']
    ]
  };
  const CHAMPIONS = {
    3:{key:'grindmaw',name:'GRINDMAW',hp:8,powers:['REDLINE','RAID']},
    6:{key:'butcher',name:'SCRAP BUTCHER',hp:10,powers:['HOOK','CLEAVE']},
    9:{key:'gorruk',name:'GORRUK',hp:12,powers:['GRAVITY','STAMPEDE']}
  };

  class ThornSim {
    constructor(options = {}) {
      const { mode:requested='arena', seed = floor(Math.random()*4294967296),
        slots = ['shield','pulse','dartgun'], ammo='standard', active='burst', passive='armor' } = options;
      this.stage=Number.isSafeInteger(options.stage) && options.stage>0 ? options.stage :
        Number(Object.keys(CHAMPIONS).find(k=>CHAMPIONS[k].key===requested)||0);
      this.zone=this.stage<=9 ? this.stage : 4+(this.stage-4)%6;
      this.cycle=max(0,floor((this.stage-4)/6));
      // Accelerate long rallies as both armies gain heavier guards.
      this.overloadAt=this.zone>=6 ? 4.25 : this.zone>=4 ? 5 : OVERLOAD_AT;
      this.suddenAt=this.zone>=6 ? 10.5 : this.zone>=4 ? 12 : SUDDEN_AT;
      const boss=CHAMPIONS[this.zone], crew=CREWS[this.zone];
      const mode=boss ? boss.key : this.stage ? 'arena' : requested;
      const carry=this.stage ? options.carry : null;
      this.perks={plates:0,mills:0,escorts:0};
      if (this.stage) for (const key of Object.keys(this.perks)) {
        const count=options.perks?.[key] ?? carry?.perks?.[key];
        if (Number.isSafeInteger(count) && count>=0) this.perks[key]=count;
      }
      this.random = generator(seed);
      this.mode = mode;
      this.seed = seed;
      this.time = this.extra = this.shrink = this.rally = this.drift = 0;
      this.R = mode === 'arena' ? 12 : 8.5;
      this.state = 'play';
      this.events = [];
      this.shots = [];
      this.minions = [];
      this.crystals = [];
      this.scanIn = 0;
      this.cards = [];
      this.focus = -1;
      this.lanes = [];
      this.wave = FIRST_WAVE;
      this.waveNo = 0;
      this.stats = { kills:0, goals:0, hits:0, blocks:0, fusions:0, casts:0, elims:0, pushes:0, laneKills:0, crystals:0, deposits:0 };
      this.ball = { x:0, z:0, vx:0, vz:0, r:.68, owner:-1, spin:0, grace:0, hot:0, overload:false, closing:false };
      this.players = [];
      this.byId = [];
      this.add(0, 'You', slots.slice(), ammo, active, passive);
      if (crew) {
        for (const [i,[name,mounts]] of crew.entries()) this.add(i+1,name,mounts.slice());
      } else if (this.stage===2) {
        this.add(1,'Ironhide',['shield','heavy','pulse']);
        this.add(2,'Rivet',['pulse','dartgun','nest']);
        this.add(3,'Blitz',['dartgun','heavy','shield']);
      } else if (boss) {
        this.add(2,boss.name,['shield','heavy','pulse'],'standard','','',boss.hp+min(6,this.cycle));
      } else if (mode === 'arena') {
        this.add(1,'Rustjaw',['dartgun','pulse','nest']);
        this.add(2,'Zoggin',['shield','pulse','dartgun']);
        this.add(3,'Moglash',['heavy','pulse','shield']);
      } else if (mode === 'boss') {
        this.add(2,'Sentinel',['shield','heavy','pulse'], 'pierce', '', '', 6);
      } else if (mode === 'boss2') {
        this.add(2,'Hive',['nest','pulse','nest'], 'standard', '', '', 7);
      } else this.add(2,'Zoggin',['shield','pulse','dartgun']);
      const grid=Array.isArray(options.grid) && options.grid.length===15 ? options.grid : null;
      this.expanded=!!(this.stage || grid || BRANCHES[options.branch]);
      const branch=carry?.branch || (BRANCHES[options.branch] ? options.branch : 'Brute');
      const specialist=crew ? [branch,...crew.map(row=>row[2])] :
        this.stage===2 ? [branch,'Brute','Mech','Rider'] :
        [branch,'Rider',mode==='boss2'?'Runner':mode==='boss'?'Smith':mode==='grindmaw'?'Brute':'Mech','Captain'];
      for (const p of this.players) {
        this.configure(p,p.id===0 ? grid : null,this.expanded ? specialist[p.id] : '');
        if (p.id && this.zone>=4) {
          this.zoneCrew(p,crew?.[p.id-1]);
        } else if (p.elite) {
          p.hp++; p.maxHp++;
          p.second=['','Smith','Runner','Captain'][p.id];
          p.branches[p.second]={path:-1,evolved:false};
        } else if (p.grindmaw) {
          p.second='Runner';
          p.branches.Brute={path:1,evolved:false};
          p.branches.Runner={path:1,evolved:false};
        }
        if (p.bossKey) {
          p.bossTimer=2.3;
          p.power=boss.powers[0];
          p.casts=0;
        }
        if (p.id && this.stage && !p.boss && options.rival?.id===p.id) this.setRival(p,options.rival);
      }
      this.rebuildLanes();
      for (const p of this.players) {
        if (!p.id && this.stage) {
          this.assembleCrew(p,carry);
          if (carry) continue;
        }
        for (const kind of KINDS) this.deploy(p,kind,true);
        if (p.branch) this.deploy(p,p.branch,true);
        if (p.second) this.deploy(p,p.second,true);
        if (p.rival?.counter==='scout') this.deploy(p,'Wisp',true);
        for (const [slot,part] of p.mounts.entries()) {
          if (part==='nest') this.deploy(p,(p.grid ? slot%5<2 : slot===0) ? 'Dart' : 'Wisp',true);
          if (part==='beacon' && p.branch) this.deploy(p,p.branch,true);
        }
      }
      // The roster includes any escorts from prior legs. Only a new perk
      // grants another permanent Dart. A lane wave is never carried forward.
      const pilot=this.players[0];
      if (pilot.alive && pilot.mounts.includes('hauler')) {
        this.supply={x:-2.65,z:this.R*.43,wait:0,side:-1};
        this.dispatchHauler(pilot);
      }
      for (let i=pilot.roster.filter(u=>u.escort).length;i<this.perks.escorts;i++) {
        this.deploy(pilot,'Dart',true);
        pilot.roster[pilot.roster.length-1].escort=true;
      }
      this.spaceCrew();
    }

    zoneCrew(p,row) {
      // Longer runs add pressure without oversized health bars or
      // unbounded spawning. A late wave still obeys the usual lane cap.
      const zone=this.zone;
      const depth=min(6,this.cycle);
      p.tempo=1+(zone>=7 ? .05 : 0)+.04*depth;
      if (row) {
        p.elite=true;
        p.hp=p.maxHp=(zone>=7 ? 6 : 5)+min(4,depth);
      }
      const start=(kind,path,evolved=false)=>{
        p.branches[kind]={path,evolved};
        if (path>=0) p.deck[kind]=1;
        if (evolved) p.evolved.push(kind);
      };
      const robot=kind=>{
        p.deck[kind]=1;
        p.deck[GEAR[kind]]=1;
        p.evolved.push(kind);
      };
      p.second=row ? row[3] : p.bossKey==='butcher' ? 'Brute' : 'Rider';
      start(p.second,-1);
      if (zone===4) {
        start('Runner',p.id===2 ? 0:1);
        p.deck.Halo=1;
      } else if (zone===5) {
        start('Brute',p.id%2);
        p.deck.Ward=1;
      } else if (zone===6) {
        start('Brute',1,true);
        start('Mech',0);
      } else if (zone===7) {
        start('Mech',1);
        robot('Dart');
      } else if (zone===8) {
        start(p.branch,1,true);
        start(p.second,0,true);
        robot(['','Ward','Wisp','Dart'][p.id]);
      } else {
        start('Mech',1,true);
        start('Rider',1,true);
        robot('Ward');
        p.deck.Halo=1;
        p.tempo*=1.12;
      }
      // A veteran crew needs to contest deliveries and break through a
      // developed player's screen of evolved units before it can return.
      const tier=zone===9 ? 5 : zone>=7 ? 3 : zone===6 ? 2 : 1;
      p.deck.Hull=depth+tier;
      p.deck.Rally=tier-1;
      p.deck.Swift=Math.ceil(tier/2);
      p.tempo*=1+tier*.075;
      if (zone>=6) p.ammo='pierce';
    }

    setRival(p,rival) {
      const tier=clamp(floor(rival.tier)||1,1,3);
      p.rival=rival;
      p.name=rival.name||p.name;
      if (rival.counter==='shell') p.shell=tier;
      if (rival.counter==='shock') p.tempo*=1+.12*tier;
      if (rival.counter==='scout') p.scout=1+.18*tier;
    }

    // A fresh snapshot, with no live object references, timers, AI, loose
    // pickups or pending shots. The stage controller applies any healing.
    crewState() {
      const {hp,maxHp,level,xp,need,branch,branches,deck,roster,evolved}=this.players[0];
      return {hp,maxHp,level,xp,need,branch,deck:{...deck},evolved:[...evolved],
        branches:Object.fromEntries(Object.entries(branches).map(([k,v])=>[k,{...v}])),
        roster:roster.map(u=>({...u})),perks:{...this.perks}};
    }

    assembleCrew(p,carry) {
      // Hardware and cumulative perks rebuild the maximum, never adding
      // previously counted plates or mills twice.
      p.maxHp+=this.perks.plates;
      p.mills+=this.perks.mills;
      if (!carry) {p.hp=p.maxHp;return;}
      p.hp=clamp(carry.hp,0,p.maxHp);
      p.level=carry.level;
      p.xp=carry.xp;
      p.need=carry.need;
      p.deck={...carry.deck};
      p.evolved=[...carry.evolved];
      p.branches=Object.fromEntries(Object.entries(carry.branches).map(([k,v])=>[k,{...v}]));
      p.roster=carry.roster.map(u=>({...u}));
      if (!p.hp) {p.alive=false; this.state='loss'; return;}
      for (const unit of p.roster) this.deploy(p,unit.kind,true,false,unit);
    }

    add(id,name,slots,ammo='standard',active='',passive='',bossHp=0) {
      const a = id*Math.PI/2, hp = bossHp || 4 + (passive === 'armor' ? 1 : 0);
      const p = {
        id,name,a,homeA:a,drive:0,steerIn:.26+.071*id,railGoal:a,x:sin(a)*this.R,z:cos(a)*this.R,hp,maxHp:hp,alive:true,
        slots,ammo,active,passive,aim:0,cd:0,maxCd:(COOLDOWNS[active] || 0)*(passive==='charge' ? 0.7:1),
        haste:0, boss:bossHp>0, warning:0, bossTimer:5,
        elite:id!==0 && this.stage===2, grindmaw:id===2 && this.stage===3, power:'',enraged:false,
        bossKey:bossHp ? CHAMPIONS[this.zone]?.key||'' : '',tempo:1,
        level:1,xp:0,need:6,jam:0,jamGuard:0,routes:[],dispatch:0,evolved:[],deck:{}, roster:[], respawns:[],
        retarget:.28+this.random()*.28, target:0, burst:0, firing:false
      };
      this.players.push(p);
      this.byId[id] = p;
    }

    // The human chassis may have three legacy mounts or a 5 × 3 grid.
    // Combat reads a private copy of the chosen layout for the whole round.
    configure(p,grid,branch) {
      p.branch=BRANCHES[branch] ? branch : '';
      p.branches={};
      if (p.branch) p.branches[p.branch]={path:-1,evolved:false};
      p.grid=grid ? grid.slice() : null;
      p.mounts=p.grid || p.slots;
      p.shields=p.mounts.map(()=>0);
      p.reload=p.mounts.map(()=>0);
      p.relays=p.mounts.map(()=>0);
      // Each manual launcher expands the shared magazine. Sentries have
      // independent power. A fresh round always begins with a full load.
      if (!p.id) {
        p.capacity=ThornSim.magazineCapacity(p.mounts);
        p.magazine=p.capacity;
        p.reloadTime=ThornSim.reloadSeconds(p.mounts);
        p.reserve=p.mounts.includes('reserve') ? Math.ceil(.4*p.capacity) : 0;
        p.drive=0;
        p.reloadLeft=0;
      }
      p.mills=p.coils=0;
      if (!p.grid) return;
      for (let i=0;i<p.grid.length;i++) {
        switch(p.grid[i]) {
          case 'plate': p.hp++; p.maxHp++; break;
          case 'mill': p.mills++; break;
          case 'coil': p.coils++; break;
          case 'cooler': p.maxCd*=.8; break;
          case 'relay':
            for (const d of [-5,5,-1,1]) {
              const j=i+d;
              if (abs(d)===1 && floor(i/5)!==floor(j/5)) continue;
              if (LAUNCHERS[p.grid[j]]) p.relays[j]++;
            }
        }
      }
    }

    mount(p,i) {
      const offset=p.grid ? 1.30*(i%5-2) : 1.8*(i-1);
      const inset=p.grid ? 1.7-.55*floor(i/5) : .55;
      return {
        x:p.x-inset*sin(p.a)+cos(p.a)*offset,
        z:p.z-inset*cos(p.a)-sin(p.a)*offset
      };
    }

    // Multiple shields covering the same fifth recharge independently.
    availableShield(p,offset) {
      if (!p.grid) {
        const i=offset < -HALF_GATE/3 ? 0 : offset>HALF_GATE/3 ? 2 : 1;
        return p.slots[i]==='shield' && !p.shields[i] ? i : -1;
      }
      const col=clamp(floor((offset+HALF_GATE)*5/(2*HALF_GATE)),0,4);
      for (let i=col;i<15;i+=5) if (p.grid[i]==='shield' && !p.shields[i]) return i;
      return -1;
    }

    prism(p,i) {
      const at=this.mount(p,i);
      const target=this.nearest(at,p.id,8);
      if (!target) return;
      const origin={...at,team:p.id,kind:'Prism'};
      this.zap(origin,target,1);
      p.reload[i]=1;
      this.event('shot',at,p.id,'prism');
    }

    event(type, target, id, text) {
      this.events.push({type, x:target.x, z:target.z, id, text});
    }

    // Each lane is shared by both directions. The first survivor gets
    // the near seat, with routes ordered from left to right.
    rebuildLanes() {
      const live=this.players.filter(p=>p.alive);
      this.lanes=[];
      for (const p of this.players) { p.routes=[]; p.dispatch=0; }
      const connect=(from,to,bend=0)=>{
        const lane={from:from.id,to:to.id,bend,points:[]};
        this.lanes.push(lane);
        from.routes.push(lane);
        to.routes.push(lane);
      };
      if (live.length===2) {
        for (const sign of [-1,0,1]) connect(live[0],live[1],sign);
      } else {
        for (let i=0;i<live.length-1;++i) {
          for (let j=live.length-1;j>i;--j) connect(live[i],live[j]);
        }
      }
      this.focus=live[0].id===0 ? clamp(this.focus,-1,live[0].routes.length-1) : -1;
      this.lanePoints();
      for (const m of this.minions) {
        if (!isGuard(m) && m.kind!=='Porter') this.assignRoute(m,this.byId[m.team]);
      }
    }

    lanePoints() {
      for (const lane of this.lanes) {
        const a=this.byId[lane.from], b=this.byId[lane.to];
        const length=sqrt(dist2(a,b));
        lane.length=length;
        lane.dx=(b.x-a.x)/length;
        lane.dz=(b.z-a.z)/length;
        const sections=lane.bend ? 16 : 1;
        for (let i=0;i<=sections;++i) {
          const pt=lane.points[i] || (lane.points[i]={});
          this.pointOn(lane,i/sections,pt);
        }
      }
    }

    pointOn(lane,t,out) {
      const start=this.byId[lane.from];
      const side=lane.bend*this.R*.49*4*t*(1-t);
      out.x=start.x+t*lane.length*lane.dx-side*lane.dz;
      out.z=start.z+t*lane.length*lane.dz+side*lane.dx;
    }

    assignRoute(m,p,route) {
      m.route=route || p.routes[p.dispatch++ % p.routes.length];
      m.dest=m.route.from===p.id ? m.route.to : m.route.from;
    }

    nextWave() {
      this.wave+=WAVE_PERIOD;
      ++this.waveNo;
      for (const p of this.players) if (p.alive) {
        const marshal=p.branches.Captain?.evolved && this.minions.some(m=>m.team===p.id && m.kind==='Captain' && m.hp>0);
        const extraRoute=!p.id && this.focus>=0 ? this.focus : (this.waveNo-1)%p.routes.length;
        for (const [i,route] of p.routes.entries()) {
          let existing=0;
          for (const m of this.minions)
            if (m.wave && m.team===p.id && m.route===route) ++existing;
          const focused=p.id===0 && i===this.focus;
          // A long stalemate should not fill the board with unbounded units.
          const waveSize=1+(focused ? 1 : 0)+(marshal && i===extraRoute ? 1 : 0);
          const count=min(waveSize, waveSize+1-existing);
          for (let k=0;k<count;++k) this.deploy(p,'Dart',false,false,null,route,k);
        }
      }
    }

    // Permanent units have a respawn record. Marching waves and the Hive's
    // temporary reinforcements expire without adding to the permanent roster.
    deploy(p,kind,atStart=false,temp=false,unit=null,route=null,rank=0) {
      const n=unit ? unit.n : p.roster.filter(u=>u.kind===kind).length;
      if (!temp && !unit && !route) p.roster.push({kind,n});
      // Initialize optional fields here so upgrades, frost and knockouts
      // keep the same object layout in the inner collision loops.
      const m={
        team:p.id,kind,n,x:p.x,z:p.z,vx:0,vz:0,r:.34,
        hp:0,maxHp:0,evolved:false,action:.3+this.random()*.5,block:0,
        lane:this.random()*TAU, ttl:route ? 19 : temp ? 9 : Infinity,
        route:null,dest:-1,wave:!!route,waypoint:{x:0,z:0},
        cargo:0,pickup:null,reinforcement:rank>0,raider:false,
        armored:!!p.id && this.zone===5 && (kind==='Brute'||kind==='Ward'),
        venom:!!p.id && this.zone===4 && (kind==='Runner'||kind==='Wisp'),
        electric:!!p.id && this.zone===7 && (kind==='Mech'||kind==='Dart'),
        poison:0,poisonIn:0,poisonBy:-1,chilledUntil:0,
        big:false,ammoBox:false,legendary:false,legendTimer:0,oldX:0,oldZ:0,
        path:p.branches[kind]?.path ?? -1,skill:0,lock:0,banner:false,drums:false,cover:false
      };
      if (isGuard(m)) {
        m.x-=sin(p.a)*2.5;
        m.z-=cos(p.a)*2.5;
      } else {
        this.assignRoute(m,p,route);
        const lane=m.route;
        const distance=route ? 1.45+rank*1.15 : atStart ? (n ? 3.6 : 5.3) : temp ? 3.1 : 1.8;
        const frac=distance/lane.length;
        this.pointOn(lane,lane.from===p.id ? frac : 1-frac,m);
        // Keep newly deployed units off the exact same coordinates.
        const jitter=(this.random()-.5)*.25;
        m.x+=lane.dz*jitter;
        m.z-=lane.dx*jitter;
      }
      this.upgrade(m,p);
      this.minions.push(m);
      if (unit && !atStart && !p.id) this.event('respawn',m,p.id);
      return m;
    }

    retire(m,p) {
      m.hp=0;
      if (m.kind==='Porter') {
        this.supply.wait=4.5;
        return;
      }
      if (m.ttl===Infinity) {
        const left=(m.kind==='Ward'?5:4)*Math.pow(.78,stacks(p.deck.Rally||0));
        p.respawns.push({kind:m.kind,n:m.n,left});
      }
    }

    push(m,p,enemy) {
      // Successful lane pushes create a brief opening for the ball.
      // Staggered arrivals cannot lock out the same collector indefinitely.
      if (m.kind==='Rider') this.event('charge',m,m.team,m.legendary?'Mammoth':'Rider');
      if (m.kind==='Rider' && m.evolved) {
        for (const foe of this.minions) if (foe.team!==m.team && foe.hp>0 && dist2(foe,enemy)<sq(4.5))
          this.wound(foe,3,m.team);
      }
      this.retire(m,p);
      if (p.id===0) ++this.stats.pushes;
      if (enemy.jamGuard<=0) {
        enemy.jam=m.kind==='Rider' && m.path===0 ? 2 : 1;
        enemy.jamGuard=3.5;
      }
      this.event('push',enemy,p.id,enemy.name);
    }

    upgrade(m,p) {
      m.evolved = p.evolved.includes(m.kind);
      const spec=p.branches[m.kind];
      const hull=stacks(p.deck.Hull||0)+(p.shell||0);
      if (spec) {
        m.path=spec.path;
        m.big=m.path>=0 && !m.evolved;
        const [base,radius]=branchStats[m.kind];
        const hp=base+(m.path>=0 ? 2 : 0)+(m.evolved ? 2 : 0)+hull;
        m.hp+=hp-m.maxHp;
        m.maxHp=hp;
        m.r=radius+(m.evolved ? .105 : m.big ? .06 : 0);
        if (isGuard(m)) {m.route=null; m.dest=-1;}
        return;
      }
      const guard = m.kind==='Ward';
      const rank=p.deck[m.kind] || 0;
      m.big=rank>0 && !m.evolved;
      const hp = (guard ? 4 : m.wave ? 2 : 3) + hull + (guard ? 2 : 1)*rank + (m.evolved ? 1 : 0);
      m.hp += hp - m.maxHp;
      m.maxHp = hp;
      m.r = (guard ? 0.43 : .34) + (m.evolved ? 0.1 : m.big ? .06 : 0);
    }

    // A loose crystal belongs to no team. Adjacent drops merge, including
    // cargo from runners that get intercepted on the trip home.
    drop(m,value) {
      if (!value) return;
      const nearby=this.crystals.find(q=>dist2(m,q)<sq(.72));
      if (nearby) nearby.value+=value;
      else this.crystals.push({x:m.x,z:m.z,value,ready:this.time+.24,mask:0});
      this.event('crystaldrop',nearby||m,m.team??-1,m.cargo?'Spill':undefined);
      this.scanIn=0;
    }

    // Contact, a Vault Hauler sweep and a legendary vacuum each remove
    // one physical pile at a time. Only deposit() awards crew energy.
    collect(m,i) {
      const q=this.crystals[i];
      if (!q || !q.value) return;
      const sweep=m.cargo>0;
      m.cargo+=q.value;
      q.value=0;
      this.crystals.splice(i,1);
      this.event('crystalpickup',q,m.team,sweep?'Sweep':undefined);
    }

    // Reserve per team, never globally. Rivals can race for the same loot.
    // Scouts sweep a wide area. Hunters detour locally, while extra pressure
    // from a focused wave stays on the lane beyond the halfway mark.
    findLoot() {
      this.scanIn=.14;
      for (const q of this.crystals) q.mask=0;
      for (const m of this.minions) {
        m.pickup=null;
        if (m.hp<=0 || m.kind==='Porter' || m.cargo || m.lock>0 || (m.raider && m.kind==='Rider')) continue;
        const mask=1<<m.team;
        const p=this.byId[m.team];
        const guard=isGuard(m);
        if (m.kind==='Rider' && dist2(m,p)>sq(this.R*.65)) continue;
        if (m.reinforcement && dist2(m,p)>sq(this.R*.65)) continue;
        if (m.route && dist2(m,this.byId[m.dest])<sq(4.2)) continue;
        const seek=m.kind==='Runner' ? 25 : guard ? 2.55 : m.kind==='Wisp' ? 11 : m.reinforcement ? .72 : m.wave ? 1.6 : 2.5;
        let best=sq(seek);
        for (const q of this.crystals) {
          if (q.mask & mask) continue;
          if (guard && dist2(q,p)>sq(3.6)) continue;
          const d=dist2(m,q);
          if (d<best) {best=d; m.pickup=q;}
        }
        if (m.pickup) m.pickup.mask|=mask;
      }
    }

    // This is the only source of run XP. The ledger tracks the number of
    // physical crystals before any passive multiplier is applied.
    deposit(m,p) {
      const raw=m.cargo;
      if (!raw || m.hp<=0 || !p.alive || m.team!==p.id || dist2(m,p)>sq(1.35)) return false;
      m.cargo=0;
      p.xp+=raw*(1+.25*p.mills+(p.passive==='salvage' ? .25 : 0));
      if (p.id===0) {
        this.stats.crystals+=raw;
        this.stats.deposits++;
      }
      this.event('deposit',p,p.id,'+'+raw);
      return true;
    }

    // Always make progress available on the chosen specialty. Two mutually
    // exclusive paths appear together. Later drafts mix recruits, mechanical
    // evolutions and the original crew's upgrades.
    branchDraft(p,base) {
      const lines=Object.keys(p.branches);
      const pending=lines.find(k=>p.branches[k].path===-1);
      const ready=lines.filter(k=>p.branches[k].path>=0 && !p.branches[k].evolved);
      const free=Object.keys(BRANCHES).filter(k=>!p.branches[k]);
      const cards=[];
      if (pending) {
        const entry=BRANCHES[pending];
        for (const [path,talent] of entry.paths.entries()) {
          cards.push({id:pending+'-'+path,kind:pending,tag:'PATH',path,
            title:talent.title,desc:talent.desc,fusion:'+ '+entry.gear+' → '+entry.form});
        }
      } else {
        // Recruiting a second orc never obliges the player to finish the
        // previous weapon first. Keep both available once paths are chosen.
        for (const kind of ready.slice(0,2)) {
          const entry=BRANCHES[kind];
          cards.push({id:kind+'-gear',kind,tag:'FUSION',path:p.branches[kind].path,
            title:entry.gear,desc:entry.effect,fusion:'Evolve into '+entry.form});
        }
      }
      while (free.length && cards.length<(p.level%2===0?2:1)) {
        const kind=free.splice(floor(this.random()*free.length),1)[0];
        const entry=BRANCHES[kind];
        cards.push({id:kind+'-recruit',kind,title:kind,desc:entry.desc,tag:'RECRUIT',
          path:-1,fusion:entry.name+' → '+entry.form});
      }
      return cards.concat(base.slice(0,3-cards.length));
    }

    specialize(p,card) {
      const kind=card.kind;
      if (card.tag==='RECRUIT') {
        p.branches[kind]={path:-1,evolved:false};
        this.deploy(p,kind);
      } else {
        const spec=p.branches[kind];
        if (card.tag==='PATH') {
          spec.path=card.path;
          p.deck[kind]=1;
        } else {
          spec.evolved=true;
          p.evolved.push(kind);
          if (!p.id) this.stats.fusions++;
          this.event('evolve',p,p.id,BRANCHES[kind].form);
        }
        // An upgrade is visible immediately, even for a fallen specialist.
        for (let i=p.respawns.length-1;i>=0;--i) if (p.respawns[i].kind===kind) {
          this.deploy(p,kind,false,false,p.respawns.splice(i,1)[0]);
        }
      }
      for (const m of this.minions) if (m.team===p.id && m.kind===kind) this.upgrade(m,p);
    }

    draw(p) {
      const d = p.deck;
      const pool = OPTIONS.filter(([id,kind]) => !kind || (d[id]||0)<(id==='Prism'?1:2))
      .map(([id,kind,tag,title,desc]) => {
        let fusion = '', weight = kind ? (d[id] ? .7 : 2.4) : 1.1;
        if (!kind && d[id]>=5) desc=id==='Hull' ? 'Add a little more HP to every orc.' :
          id==='Rally' ? 'Trim your crew’s respawn time further.' : 'Boost crew speed a little further.';
        if (kind) {
          const partner = kind===id ? GEAR[kind] : kind;
          if (p.evolved.includes(kind) && kind===id) {
            desc=kind==='Ward' ? 'Tank gains 2 HP and speed.' :
              kind==='Dart' ? 'Add a bot. All bots gain 1 HP.' :
              'Add a walker. All walkers gain 1 HP.';
          }
          if (!p.evolved.includes(kind)) {
            if (d[partner]) {
              tag = 'FUSION';
              fusion = 'Evolve into '+FORMS[kind];
              desc = EFFECT[kind];
              weight = 6;
            } else fusion = '+ '+partner+' → '+FORMS[kind];
          }
        } else if ((d[id]||0)>=3) weight=.35;
        // Weighted draw, without duplicates.
        return { id,title,desc,kind,tag,fusion, roll:Math.pow(this.random(),1/weight) };
      });
      const base=pool.sort((a,b)=>b.roll-a.roll).slice(0,3);
      return p.branch ? this.branchDraft(p,base) : base;
    }

    apply(p,card) {
      const {id,kind} = card;
      p.xp -= p.need;
      ++p.level;
      p.need = min(48, 6+5*(p.level-1));
      p.deck[id] = (p.deck[id]||0)+1;
      if (BRANCHES[kind]) {
        this.specialize(p,card);
        return;
      }
      if (kind && p.deck[kind] && p.deck[GEAR[kind]] && !p.evolved.includes(kind)) {
        p.evolved.push(kind);
        this.event('evolve',p,p.id,FORMS[kind]);
        if (!p.id) this.stats.fusions++;
      }
      if (id==='Dart' || id==='Wisp') this.deploy(p,id);
      // A fallen guard still appears on the field when its unit card or
      // evolution is picked. Subsequent respawns preserve all upgrades.
      if (id==='Ward' || (id==='Prism' && p.deck.Ward)) {
        const i=p.respawns.findIndex(u=>u.kind==='Ward');
        if (i>=0) this.deploy(p,'Ward',false,false,p.respawns.splice(i,1)[0]);
      }
      for (const m of this.minions) if (m.team===p.id) this.upgrade(m,p);
    }

    choose(index) {
      if (this.state!=='draft' || !Number.isInteger(index) || !this.cards[index]) return false;
      this.apply(this.players[0],this.cards[index]);
      this.spaceCrew();
      this.cards=[];
      this.state='play';
      return true;
    }

    levels() {
      for (const p of this.players) {
        if (!p.alive || p.xp<p.need) continue;
        if (!p.id) {
          this.cards=this.draw(p);
          this.state='draft';
        } else {
          const cards=this.draw(p);
          const best=cards.find(c=>c.tag==='FUSION');
          this.apply(p,best || (p.branch && cards[0].tag==='PATH' ? cards[(p.id+p.level)%2] : cards[0]));
          this.spaceCrew();
        }
      }
    }

    // atan2 takes x first because a = 0 is the near side. Relative aim
    // rotates toward the player's right, opposite to increasing seat angle.
    think(p,dt) {
      p.retarget -= dt;
      p.burst -= dt;
      const b = this.ball, veteran=this.zone>=6;
      if (p.retarget <= 0) {
        const d = sqrt(dist2(b,p));
        const urgent = d<(veteran ? 8:6) && b.vx*(p.x-b.x)+b.vz*(p.z-b.z)>0;
        let target = b, lead = .5, error = p.boss ? .045 : p.elite ? .063 : .085;
        if (!urgent && this.random() < (p.boss ? 0.24:.34)) {
          const m = this.nearest(p, p.id, 2*this.R);
          if (m) { target=m; lead=.86; error=.045; }
        }
        p.retarget = (urgent ? 0.12:p.boss ? 0.2:.26)+this.random()*.16;
        if (p.elite) p.retarget*=.94;
        const willingness=veteran ? (p.boss ? .92:.83) : p.boss ? .79:.7;
        p.burst = this.random() < (urgent ? .91:willingness) ? p.retarget+.01 : 0;
        const offset = sqrt(dist2(target,p))/32*lead;
        const bearing = atan2(target.x-p.x+target.vx*offset, p.z-target.z-target.vz*offset);
        p.target = clamp(wrap(bearing + p.a) + (this.random()*2-1)*error,-1.48,1.48);
      }
      const turn=dt*(veteran ? 5:3.3);
      p.aim += clamp(p.target-p.aim,-turn,turn);
      p.firing = p.burst>0 && abs(p.aim-p.target)<.22;
      if (!p.boss) return;
      if (p.bossKey) {this.grindAttack(p,dt);return;}
      if (p.warning>0) {
        p.warning = max(0,p.warning-dt);
        if (!p.warning) {
          if (this.mode==='boss') {
            const human = this.players[0];
            const d = sqrt(dist2(b,human))||1;
            b.vx=16*(human.x-b.x)/d;
            b.vz=16*(human.z-b.z)/d;
            b.owner=p.id;
            b.hot=.3;
            this.event('special',b,p.id,'Surge');
          } else {
            this.deploy(p,'Dart',false,true);
            this.deploy(p,'Dart',false,true);
            this.event('special',p,p.id,'Reinforcements');
          }
          p.bossTimer = p.hp<=p.maxHp*.5 ? 5.5:8.5;
        }
      } else if ((p.bossTimer-=dt)<=0) p.warning=1.5;
    }

    // Each attack gets the full telegraph, even if rage starts mid-warning.
    // Opening with both powers quickly gives a short duel both mechanics.
    grindAttack(p,dt) {
      if (!p.warning) {
        if ((p.bossTimer-=dt)<=0) {
          p.power=CHAMPIONS[this.zone].powers[p.casts%2];
          p.warning=1.5;
        }
        return;
      }
      p.warning=max(0,p.warning-dt);
      if (p.warning>0) return;
      if (p.bossKey!=='grindmaw') {
        this.championAttack(p);
      } else if (p.power==='REDLINE') {
        const b=this.ball, human=this.players[0];
        const d=sqrt(dist2(human,b)) || 1, speed=p.enraged ? 20 : 16;
        b.vx=speed*(human.x-b.x)/d;
        b.vz=speed*(human.z-b.z)/d;
        b.owner=p.id;
        b.hot=p.enraged ? .38 : .22;
        b.redline=p.enraged ? .38 : 0;
        this.event('special',b,p.id,p.power);
      } else {
        // Cutpurses seek loose stacks and can dislodge carried crystals.
        // Armored melee escorts are temporary and cannot become roster units.
        for (let pair=0;pair<(p.enraged?2:1);++pair) {
          for (const kind of ['Runner','Brute']) {
            const m=this.deploy(p,kind,false,true);
            m.raider=true;
            m.armored=kind==='Brute';
          }
        }
        this.event('special',p,p.id,p.power);
      }
      p.casts++;
      p.bossTimer=p.casts===1 ? 1.7 : (p.enraged ? 4 : 6)-(this.zone===9 ? 1.2:0)-.18*min(6,this.cycle);
    }

    championAttack(p) {
      const b=this.ball, pilot=this.byId[0], rage=p.enraged;
      if (p.power==='HOOK') {
        // An arcing shot at alternating sides of the gate. Offset the
        // initial tangent by half the turn so the chord crosses the flank.
        const side=p.casts%4 ? -1:1;
        const dx=pilot.x+side*2.3*cos(pilot.a)-b.x, dz=pilot.z-side*2.3*sin(pilot.a)-b.z;
        const speed=rage ? 18:15, arc=side*(rage ? 1.18:.94);
        const a=atan2(dx,dz)-arc*.5;
        b.hook=clamp(sqrt(dx*dx+dz*dz)/speed,.12,1.25);
        b.turn=arc/b.hook;
        b.vx=speed*sin(a); b.vz=speed*cos(a);
        b.owner=p.id; b.hot=rage ? .34:.21;
        this.event('special',b,p.id,p.power);
      } else if (p.power==='CLEAVE') {
        // A fan clears orcs and can break up a push. The bolts pass
        // straight over the spike and cannot damage either collector.
        const width=rage ? 5:3;
        const bearing=atan2(pilot.x-p.x,pilot.z-p.z);
        for(let i=-width;i<=width;i++) {
          const a=bearing+i*.61/width;
          this.shots.push({team:p.id,x:p.x+sin(bearing),z:p.z+cos(bearing),vx:17*sin(a),vz:17*cos(a),r:.26,
            damage:rage ? 4:3,pierce:true,skip:null,drone:true,cleave:true});
        }
        this.event('special',p,p.id,p.power);
      } else if (p.power==='GRAVITY') {
        // Continuous acceleration leaves time to contest the pull.
        // A clean block, rail rebound or active return breaks the field.
        b.gravity=rage ? 1.6:1.25;
        b.pull=rage ? 48:35;
        b.owner=p.id;
        b.hot=rage ? .52:.36;
        this.event('special',b,p.id,p.power);
      } else {
        // One charge per lane. The second rank starts farther back.
        for (let rank=0;rank<(rage?2:1);rank++) for (const lane of p.routes) {
          const m=this.deploy(p,'Rider',false,true);
          m.raider=true;
          this.assignRoute(m,p,lane);
          this.pointOn(lane,1-(3.15-rank*1.7)/lane.length,m);
        }
        this.event('special',p,p.id,p.power);
      }
    }

    cast(p) {
      if (p.cd>0) return;
      if (!p.id) this.trackBall(p);
      const b=this.ball;
      switch (p.active) {
        case 'quick':
          if (p.magazine>=p.capacity) return;
          this.finishReload(p);
          this.event('active',p,p.id,'Quick Reload');
          break;
        case 'burst': {
          const d = sqrt(dist2(b,p));
          if (d>this.R+1) return;
          const dir = p.aim-p.a;
          b.vx=sin(dir)*16;
          b.vz=-cos(dir)*16;
          b.owner=p.id;
          b.hot=.32;
          if (b.redline) b.redline=0;
          if (b.hook||b.gravity) b.hook=b.gravity=0;
          this.event('active',b,p.id,'Burst');
          break;
        }
        case 'repair': {
          p.hp=min(p.maxHp,p.hp+1);
          for (const m of this.minions) if (m.team===p.id) m.hp=m.maxHp;
          for (const u of p.respawns) this.deploy(p,u.kind,false,false,u);
          p.respawns.length=0;
          this.event('active',p,p.id,'Repair');
          break;
        }
        case 'haste':
          p.haste=3;
          this.event('active',p,p.id,'Haste');
          break;
        default: return;
      }
      p.cd=p.maxCd;
      if (!p.id) this.stats.casts++;
    }

    trackBall(p) {
      const dx=this.ball.x-p.x,dz=this.ball.z-p.z,s=sin(p.a),c=cos(p.a);
      // The collector's position sets the shot angle. Input cannot steer it
      // away from the ball, including at either end of the movement rail.
      p.aim=dx||dz ? atan2(c*dx-s*dz,-s*dx-c*dz) : 0;
    }

    shoot(p,slot,weapon) {
      if (!p.id) this.trackBall(p);
      const aim=p.aim-p.a;
      let {x,z}=this.mount(p,slot);
      // Compensate for hardpoint offsets at the core's current distance.
      const distance=sqrt(dist2(this.ball,p)),dist=max(1,distance);
      // Pull the launch origin inward for a point-blank save. Otherwise a
      // front mount beyond the spike can fire back into its own scoring gate.
      if (!p.id) {
        const mx=x-p.x,mz=z-p.z,s=sin(p.a),c=cos(p.a);
        const gap=max(0,-(this.ball.x-p.x)*s-(this.ball.z-p.z)*c);
        const inset=max(0,-mx*s-mz*c);
        const scale=min(1,distance/(sqrt(mx*mx+mz*mz)+.25),gap/(inset+.25));
        x=p.x+mx*scale; z=p.z+mz*scale;
      }
      const theta = !p.id ? atan2(this.ball.x-x,z-this.ball.z) :
        atan2(p.x+sin(aim)*dist-x,z-p.z+cos(aim)*dist);
      if (p.mounts[slot]==='venom') return Arsenal.lob(this,p,slot,weapon,theta,{x,z});
      const split = p.ammo==='split';
      for (let i=split?-1:0; i<=(split?1:0); ++i) {
        const a = theta+i*.104;
        const s = {
          team:p.id, x,z, vx:sin(a)*weapon.speed, vz:-cos(a)*weapon.speed, r:weapon.r,
          power:weapon.power*(split ? 0.48:p.ammo==='pierce' ? 0.9:1),
          damage:split ? max(.55,weapon.damage*.47):weapon.damage,
          pierce:p.ammo==='pierce', skip:null, drone:false
        };
        if (p.mounts[slot]==='frost') s.frost=true;
        this.shots.push(s);
        if (!i) this.event('shot',s,p.id,p.mounts[slot]);
      }
      p.reload[slot] += weapon.delay;
    }

    finishReload(p) {
      p.reloadLeft=0;
      p.magazine=p.capacity;
      this.event('reloadend',p,0);
    }

    startReload(p) {
      if (p.reloadLeft || p.magazine===p.capacity) return;
      p.reloadLeft=p.reloadTime;
      p.firing=false;
      this.event('reloadstart',p,0);
    }

    tickPlayer(p,dt,keys) {
      if (p.id) this.think(p,dt);
      else {
        this.trackBall(p);
        if (p.reloadLeft>0) {
          p.reloadLeft-=dt;
          if (p.reloadLeft<=1e-9) this.finishReload(p);
        } else if (keys.reload) this.startReload(p);
        if (keys.active) this.cast(p);
        p.firing=!!keys.fire && !p.reloadLeft;
      }
      p.jam=max(0,p.jam-dt);
      p.jamGuard=max(0,p.jamGuard-dt);
      p.cd=max(0,p.cd-dt);
      p.haste=max(0,p.haste-dt);
      let spent=0;
      for (let i=0;i<p.mounts.length;i++) {
        p.shields[i]=max(0,p.shields[i]-dt);
        if (p.mounts[i]==='tesla'||p.mounts[i]==='flame') {
          Arsenal.turret(this,p,i,dt);
          continue;
        }
        if (p.mounts[i]==='prism') {
          p.reload[i]=max(0,p.reload[i]-dt);
          if (!p.jam && !p.reload[i]) this.prism(p,i);
          continue;
        }
        const weapon=LAUNCHERS[p.mounts[i]];
        if (!weapon) continue;
        const hive = p.boss && this.mode==='boss2';
        p.reload[i]-=dt*(p.haste>0 ? 2 : hive ? 1.65 : p.elite ? 1.1 : 1)*(1+.2*p.relays[i])*p.tempo;
        if (!p.jam && p.firing && p.reload[i]<=0) {
          this.shoot(p,i,weapon);
          spent++;
        }
        else p.reload[i]=max(0,p.reload[i]);
      }
      // Charge per launcher discharge, including a full Scatter fan.
      // Finish a synchronized volley even on the last remaining charge.
      if (!p.id && spent) {
        p.magazine=max(0,p.magazine-spent);
        if (!p.magazine && p.reserve) {
          p.magazine=p.reserve;
          p.reserve=0;
          this.event('resupply',p,0,'RESERVE  +'+p.magazine);
        } else if (!p.magazine) this.startReload(p);
      }
      for (let i=p.respawns.length-1; i>=0; --i) {
        const u=p.respawns[i];
        if ((u.left-=dt)<=0) {
          this.deploy(p,u.kind,false,false,u);
          p.respawns.splice(i,1);
        }
      }
    }

    nearest(source,team,range,except,route) {
      let best=range*range, unit=null;
      const units=this.minions,x=source.x,z=source.z;
      for (let i=0;i<units.length;i++) {
        const m=units[i],dx=x-m.x;
        if (abs(dx)>range || m.team===team || m.hp<=0 || m===except) continue;
        const dz=z-m.z,d=dx*dx+dz*dz;
        if (route && m.route && m.route!==route && d>1.2) continue;
        if (d<best) { best=d; unit=m; }
      }
      return unit;
    }

    wound(m,dam,by,protectedCargo=false) {
      if (m.hp<=0) return;
      const carapace=m.kind==='Mech' && m.path===0;
      const aboveHalf=m.hp>=m.maxHp*.5;
      if (m.armored) dam*=.65;
      if (carapace) dam*=.6;
      if (m.cover) dam*=.7;
      m.hp=max(0,m.hp-dam);
      if (m.hp>0) {
        if (dam>0) this.event('orchit',m,by,m.armored||carapace||m.cover||protectedCargo?'Armor':undefined);
        if (aboveHalf && m.hp<m.maxHp*.5 && m.kind==='Brute' && m.path===0)
          this.event('frenzy',m,m.team);
        this.event('spark',m,by);
        return;
      }
      if (by===0 && m.team!==0) {
        this.stats.kills++;
        if (m.route) this.stats.laneKills++;
      }
      this.drop(m,m.cargo+(m.wave ? 1 : 2)+(m.evolved ? 1 : 0));
      m.cargo=0;
      this.event('kill',m,by);
      this.retire(m,this.byId[m.team]);
    }

    poison(m,team) {
      if (m.hp<=0) return;
      if (m.poison<=0) {
        m.poisonIn=.5;
        this.event('poison',m,team);
      }
      m.poison=2;
      m.poisonBy=team;
    }

    zap(m,foe,delay,spread=0) {
      const dist=sqrt(dist2(foe,m)), speed=14;
      const t=dist/speed*.68;
      const angle=atan2(foe.x-m.x+foe.vx*t,foe.z-m.z+foe.vz*t)+spread;
      if (!spread && m.kind!=='Prism') this.event('bolt',m,m.team,m.kind);
      this.shots.push({
        x:m.x,z:m.z,vx:speed*sin(angle),vz:speed*cos(angle),r:.115,team:m.team,
        damage:m.kind==='Mech' ? 2 : 1,drone:true,splash:(m.kind==='Wisp' || m.kind==='Mech') && m.evolved,
        venom:!!m.venom,electric:!!m.electric
      });
      m.action=delay;
    }

    // Banners affect allies in physical range. Overlapping banners of the
    // same type do not multiply their bonuses.
    banners() {
      for (const m of this.minions) m.banner=m.drums=m.cover=false;
      for (const c of this.minions) if (c.kind==='Captain' && c.hp>0) {
        for (const m of this.minions) {
          if (m.team!==c.team || m===c || m.hp<=0 || dist2(c,m)>sq(5.5)) continue;
          m.banner=true;
          if (c.path===0) m.drums=true;
          if (c.path===1) m.cover=true;
        }
      }
    }

    mend(m) {
      if (m.skill>0) return;
      let target=null;
      for (const ally of this.minions) {
        if (ally===m || ally.team!==m.team || ally.hp<=0 || ally.hp>=ally.maxHp || dist2(m,ally)>sq(4.6)) continue;
        if (m.evolved) this.heal(ally);
        if (!target || ally.hp/ally.maxHp<target.hp/target.maxHp) target=ally;
      }
      if (!target) return;
      if (!m.evolved) this.heal(target);
      m.skill=1.4;
    }

    heal(m) {
      m.hp=min(m.hp+1,m.maxHp);
      this.event('heal',m,m.team);
    }

    // Cutpurses dislodge a physical pile. Neither theft nor scooping a pile
    // grants XP: a carrier still has to deliver the entire stack to base.
    raid(m) {
      if (m.path===1 && m.skill<=0 && !m.cargo) {
        for (const n of this.minions) {
          if (n.team===m.team || !n.cargo || n.hp<=0 || dist2(m,n)>sq(2.6)) continue;
          this.drop(n,n.cargo);
          n.cargo=0; n.lock=.85; n.pickup=null;
          if (m.venom) this.poison(n,m.team);
          m.skill=3;
          this.event('steal',n,m.team);
          break;
        }
      }
      if (m.evolved && m.cargo) {
        for (let i=this.crystals.length-1;i>=0;--i) {
          const q=this.crystals[i];
          if (q.ready>this.time || dist2(q,m)>sq(2)) continue;
          this.collect(m,i);
        }
      }
    }

    // Extra units follow the same lane waypoints and obey the same push,
    // respawn, interception, cargo and elimination rules as the basic crew.
    specialist(m,point) {
      const {kind,path,evolved,team}=m;
      if (kind==='Brute') {
        const foe=this.nearest(m,team,3.4,null,m.route);
        if (foe) {
          point.x=foe.x; point.z=foe.z;
          if (m.action<=0 && dist2(m,foe)<=sq(1.36)) {
            this.event('melee',m,team);
            this.wound(foe,2,team);
            if (path===1) {
              const second=this.nearest(foe,team,2.5,foe);
              if (second) {
                this.event('melee',second,team,'Cleave');
                this.wound(second,1.6,team);
              }
            }
            if (evolved) this.heal(m);
            m.action=.94;
          }
        }
        return 2.95;
      }
      if (kind==='Mech') {
        const foe=this.nearest(m,team,7.2);
        if (foe) {
          if (dist2(m,foe)<sq(5.8)) {point.x=m.x; point.z=m.z;}
          if (m.action<=0) {
            this.zap(m,foe,1.35);
            if (path===1) this.zap(m,foe,1.35,.055);
          }
        }
        return 2.25;
      }
      if (kind==='Runner') return 4.7;
      if (kind==='Rider') {
        if (path===1 && m.action<=0) {
          for (const foe of this.minions) if (foe.team!==team && foe.hp>0 && dist2(m,foe)<sq(1.46)) {
            if (m.action<=0) this.event('charge',m,team,m.legendary?'Mammoth':'Rider');
            this.wound(foe,2,team);
            m.action=.61;
          }
        }
        return evolved ? 5.95 : 4.25;
      }
      if (kind==='Captain') return 2.6;
      return 2.45;
    }


    // This field unit never enters a saved roster. A lost crate stays lost,
    // and only a living carrier at the moving gate can transfer its contents.
    dispatchHauler(p) {
      const m=this.deploy(p,'Porter',false,true);
      m.x=p.x-sin(p.a)*1.3;
      m.z=p.z-cos(p.a)*1.3;
      m.ttl=Infinity;
      m.ammoBox=false;
      m.route=null; m.dest=-1;
      this.supply.wait=0;
    }

    supplyRun(m,p) {
      const s=this.supply;
      if (!m.ammoBox && s.wait<=0 && dist2(m,s)<sq(.82)) {
        m.ammoBox=true;
        this.event('crate',m,0);
      }
      if (m.ammoBox && dist2(m,p)<sq(1.55)) {
        const qty=min(p.capacity-p.magazine,Math.ceil(p.capacity*.25));
        if (p.reloadLeft>0 || qty>=Math.ceil(p.capacity*.25)) {
          if (p.reloadLeft>0) {
            p.reloadLeft-=.55;
            if (p.reloadLeft<=1e-9) this.finishReload(p);
            this.event('resupply',p,0,'FASTER REFILL');
          } else {
            p.magazine+=qty;
            this.event('resupply',p,0,'AMMO  +'+qty);
          }
          m.ammoBox=false;
          s.wait=3.6;
          s.side*=-1;
          s.x=2.65*s.side;
        }
      }
    }

    tickMinion(m,dt) {
      if (m.hp<=0 || (!m.cargo && (m.ttl-=dt)<=0)) return;
      const p=this.byId[m.team], b=this.ball;
      if (m.poison>0) {
        m.poison=max(0,m.poison-dt);
        if ((m.poisonIn-=dt)<=1e-9) {
          this.wound(m,.5,m.poisonBy);
          if (m.hp<=0) return;
          m.poisonIn+=.5;
        }
      }
      let x,z,speed;
      const frenzy=m.kind==='Brute' && m.path===0 && m.hp<m.maxHp*.5;
      m.action-=dt*(m.drums ? 1.5 : 1)*(frenzy ? 2 : 1);
      m.block-=dt;
      m.lock-=dt;
      m.skill-=dt;
      if (m.kind==='Smith') {
        this.mend(m);
        if (m.path===1 && m.action<=0) {
          const foe=this.nearest(m,m.team,6.2);
          if (foe) this.zap(m,foe,.79);
        }
      }
      if (m.kind==='Runner') this.raid(m);
      if (m.pickup && !m.pickup.value) m.pickup=null;
      if (m.pickup && m.pickup.ready<=this.time && dist2(m,m.pickup)<sq(m.r+.36)) {
        this.collect(m,this.crystals.indexOf(m.pickup));
        m.pickup=null;
        this.scanIn=0;
      }
      if (m.kind==='Porter') {
        this.supplyRun(m,p);
        const target=m.ammoBox?p:this.supply;
        x=target.x;z=target.z;
        speed=m.ammoBox?7.6:4.8;
      } else if (m.cargo || m.pickup) {
        const target=m.cargo ? p : m.pickup;
        x=target.x; z=target.z;
        speed=m.kind==='Runner' ? 6.5 : m.kind==='Wisp' ? 5.3 : 4.5;
        if (p.scout) speed*=p.scout;
        if (m.cargo && m.kind==='Runner' && m.path===0) speed*=1.5;
        if (m.cargo && p.coils && dist2(m,p)<sq(6)) speed*=1+.35*p.coils;
        if (m.cargo && this.deposit(m,p)) return;
        if (m.kind==='Wisp' && m.action<=0) {
          const foe=this.nearest(m,m.team,4);
          if (foe) this.zap(m,foe,1.2/Math.pow(1.35,p.deck.Halo||0));
        }
      } else if (isGuard(m)) {
        // Guards shift laterally to catch incoming spikes.
        const side=cos(p.a)*b.x - sin(p.a)*b.z;
        const lane=clamp(side*.78+sin(this.time*1.5+m.lane)*.86,-3.25,3.25);
        x=p.x-sin(p.a)*2.5+cos(p.a)*lane;
        z=p.z-cos(p.a)*2.5-sin(p.a)*lane;
        speed=3.2+.55*(p.deck.Ward||0);
        if (m.kind==='Ward' && p.deck.Prism && m.action<=0) {
          const foe=this.nearest(m,m.team,8);
          if (foe) this.zap(m,foe,m.evolved ? 0.67:1.15);
        }
      } else {
        const lane=m.route, origin=this.byId[lane.from], enemy=this.byId[m.dest];
        if (dist2(m,enemy)<sq(1.8)) {
          this.push(m,p,enemy);
          return;
        }
        // Project the actual unit back onto its lane, then advance toward a
        // look-ahead point. Units can leave the line to fight and rejoin it.
        const dist=(m.x-origin.x)*lane.dx+(m.z-origin.z)*lane.dz;
        const ahead=origin===p ? 1.3 : -1.3;
        this.pointOn(lane,clamp((dist+ahead)/lane.length,0,1),m.waypoint);
        x=m.waypoint.x; z=m.waypoint.z;
        if (p.branches[m.kind]) {
          speed=this.specialist(m,m.waypoint);
          x=m.waypoint.x; z=m.waypoint.z;
        } else if (m.kind==='Dart') {
          // A breach runner sprints the final few steps. It can still be
          // destroyed, but will not turn around to chase a defender.
          const sprint=dist2(m,enemy)<sq(m.reinforcement ? 7 : 4.2);
          speed=sprint ? 4.6 : m.reinforcement ? 3.7 : m.wave ? 2.7 : 3.4;
          const foe=sprint ? null : this.nearest(m,m.team,2.2,null,lane);
          if (foe) {
            x=foe.x; z=foe.z;
            if (m.action<=0 && dist2(foe,m)<sq(foe.r+m.r+.38)) {
              this.event('melee',m,m.team);
              this.wound(foe,1+(p.deck.Spark||0),m.team);
              m.action=.93;
              if (m.evolved) {
                const other=this.nearest(foe,m.team,4.8,foe);
                if (other) {
                  this.event('chain',other,m.team);
                  this.wound(other,1.5,m.team);
                }
              }
              m.vx=(m.x-foe.x)*10;
              m.vz=(m.z-foe.z)*10;
            }
          }
        } else {
          speed=2.5;
          const foe=this.nearest(m,m.team,5.2,null,lane);
          if (foe) {
            if (dist2(m,foe)<sq(4.2)) {x=m.x; z=m.z;}
            if (m.action<=0) this.zap(m,foe,1.2/Math.pow(1.35,p.deck.Halo||0));
          }
        }
      }
      speed*=1+.18*stacks(p.deck.Swift||0);
      if (m.chilledUntil>this.time) speed*=.45;
      if (m.banner) speed*=1.25;
      let dx=x-m.x, dz=z-m.z;
      const d=sqrt(dx*dx+dz*dz);
      const step = min(speed/max(.001,d),4.4);
      dx*=step; dz*=step;
      // Most pairs are farther than one radius in X alone. Skip the
      // full distance for these, maintaining the order of nearby pushes.
      const units=this.minions,mx=m.x,mz=m.z,mr=m.r;
      for (let i=0;i<units.length;i++) {
        const n=units[i],rad=mr+n.r+.16,ax=mx-n.x;
        if (abs(ax)>=rad || n===m || n.hp<=0) continue;
        const az=mz-n.z,d2=ax*ax+az*az;
        if (d2<rad*rad) {
          const pull=12*(rad/max(.01,sqrt(d2))-1);
          dx+=pull*ax;
          dz+=pull*az;
        }
      }
      m.vx+=(dx-m.vx)*dt*10;
      m.vz+=(dz-m.vz)*dt*10;
      m.x+=m.vx*dt; m.z+=m.vz*dt;
    }

    tickShot(s,dt) {
      if (s.grenade) return Arsenal.fly(this,s,dt);
      const b=this.ball;
      s.x+=s.vx*dt;
      s.z+=s.vz*dt;
      if (sq(s.x)+sq(s.z)>sq(this.R+.08)) return false;
      if (!s.drone && dist2(s,b)<sq(b.r+s.r)) {
        const v=sqrt(sq(s.vx)+sq(s.vz));
        const power = s.power * (b.closing ? 0.1:b.hot>0 ? 0.25:1);

        // Off-centre contact bends the path, so bank shots have value.
        let nx=b.x-s.x,nz=b.z-s.z;
        const d=sqrt(sq(nx)+sq(nz))||1;
        nx=.76*s.vx/v+.24*nx/d;
        nz=.76*s.vz/v+.24*nz/d;
        b.vx+=nx*power;
        b.vz+=nz*power;
        if (!b.hot || b.vx*s.vx+b.vz*s.vz>0) b.owner=s.team;
        if (b.hook && b.owner===0) b.hook=0;
        if (!b.hot && b.overload) {
          b.vx=17.5*(.9*s.vx/v+.1*nx);
          b.vz=17.5*(.9*s.vz/v+.1*nz);
          b.hot=.85;
          b.owner=s.team;
        } else if (!b.hot && sq(b.vx)+sq(b.vz) > sq(13.5)) b.hot=.31;
        this.event('spikehit',s,s.team);
        this.event('spark',s,s.team);
        if (!s.team) this.stats.hits++;
        return false;
      }
      const units=this.minions,team=s.team,shotX=s.x,shotZ=s.z,sr=s.r;
      for (let i=0;i<units.length;i++) {
        const m=units[i],dx=m.x-shotX,r=m.r+sr;
        if (abs(dx)>r || m.team===team || m.hp<=0 || m===s.skip) continue;
        const dz=m.z-shotZ;
        if (dx*dx+dz*dz>r*r) continue;
        this.wound(m,s.damage,s.team);
        if (s.frost) Arsenal.freeze(this,s,m);
        if (s.venom) this.poison(m,s.team);
        if (s.electric) {
          const other=this.nearest(m,s.team,4.2,m);
          if (other) {
            this.event('chain',other,s.team);
            this.wound(other,1.5,s.team);
          }
        }
        if (s.splash) {
          this.event('blast',m,s.team);
          for (const n of this.minions) {
            if (n!==m && n.hp>0 && n.team!==s.team && dist2(n,m)<sq(2.45)) this.wound(n,1.4,s.team);
          }
        }
        if (!s.pierce) return false;
        s.pierce=false;
        s.skip=m;
      }
      return true;
    }

    intercept(m,b) {
      const p=this.byId[m.team];
      if (m.hp<=0 || m.block>0 || dist2(m,b)>sq(m.r+b.r)) return;
      if (b.owner===m.team && !isGuard(m)) return;
      const dx=b.x-m.x,dz=b.z-m.z;
      const dot=dx*b.vx+dz*b.vz;
      if (dot>=0) return;
      const inward=sin(p.a)*b.vx+cos(p.a)*b.vz;
      const guard = isGuard(m);
      if (b.owner===m.team && inward<=0) return;
      const by=b.owner;
      if (inward>0 && guard && !b.overload) {
        const dir=atan2(-sin(p.a)*1.6+dx,-cos(p.a)*1.6+dz);
        const v=m.evolved?14:9;
        b.vx=sin(dir)*v;
        b.vz=cos(dir)*v;
        b.owner=m.team;
        b.hot=m.evolved ? 0.24:.12;
        if (b.redline) b.redline=0;
        if (b.hook||b.gravity) b.hook=b.gravity=0;
        this.event('block',m,m.team,m.legendary&&m.kind==='Ward'?'Crusher':'Guard');
        if (!m.team) this.stats.blocks++;
      } else {
        this.event('trample',m,by);
        const f=-dot/max(.01,dx*dx+dz*dz) * (b.hot>0 || b.overload ? 0.07:.35);
        b.vx+=dx*f;
        b.vz+=dz*f;
      }
      this.wound(m, guard ? 4:3,by);
      m.block=1.5;
    }

    tickBall(dt) {
      const b=this.ball;
      this.rally+=dt;
      b.hot=max(0,b.hot-dt);
      if (b.redline) b.redline=max(0,b.redline-dt);
      if (b.hook>0) {
        const turn=b.turn*min(dt,b.hook), vx=b.vx;
        b.vx=vx*cos(turn)+b.vz*sin(turn);
        b.vz=b.vz*cos(turn)-vx*sin(turn);
        b.hook=max(0,b.hook-dt);
      }
      if (b.gravity>0) {
        b.hot=max(.045,b.hot);
        const pilot=this.byId[0], gain=b.pull*dt/max(.1,sqrt(dist2(b,pilot)));
        b.vx+=(pilot.x-b.x)*gain; b.vz+=(pilot.z-b.z)*gain;
        b.gravity=max(0,b.gravity-dt);
      }
      // Long rallies open defenses. The next clean hit carries farther. If
      // neither side scores, the arena steers the core toward the rival
      // closest to its heading. Active powers can still turn it back.
      b.overload=this.rally>this.overloadAt;
      if (this.rally>this.suddenAt && !b.closing) {
        const choices=this.players.filter(p=>p.alive && p.id!==b.owner);
        const alignment=p=>((p.x-b.x)*b.vx+(p.z-b.z)*b.vz)/sqrt(dist2(p,b));
        const target=choices.reduce((a,p)=>alignment(p)>alignment(a) ? p:a);
        const d=sqrt(dist2(target,b));
        b.vx=18*(target.x-b.x)/d;
        b.vz=18*(target.z-b.z)/d;
        b.hot=1.6;
        b.closing=true;
      }
      b.grace=max(0,b.grace-dt);
      const ms=sqrt(sq(b.vx)+sq(b.vz));
      this.drift= ms<2?this.drift+dt:0;
      if (this.drift>1.2) {
        const angle=this.random()*TAU;
        b.vx=sin(angle)*10;
        b.vz=cos(angle)*10;
        b.owner=-1;
        this.drift=0;
      } else if (ms>.01) {
        // Gradually restore the cruising speed after a series of glancing shots.
        const speed=clamp(ms+(10-ms)*dt*.45, 3, b.redline ? 20 : b.hook ? 18 : b.hot>0?16:14.5);
        b.vx*=speed/ms;
        b.vz*=speed/ms;
      }
      b.x+=b.vx*dt;
      b.z+=b.vz*dt;
      b.spin+=ms*dt/b.r;
      for (const m of this.minions) this.intercept(m,b);
      const r=sqrt(sq(b.x)+sq(b.z));
      const limit=this.R-b.r;
      if (r<limit) return;
      const nx=b.x/r,nz=b.z/r;
      const along=b.vx*nx+b.vz*nz;
      b.x=nx*(limit-.002);
      b.z=nz*(limit-.002);
      if (along<=0) return;
      let tagged=false;
      if (b.grace<=0) {
        for (const p of this.players) {
          if (!p.alive || nx*sin(p.a)+nz*cos(p.a)<0) continue;
          const offset=(nx*cos(p.a)-nz*sin(p.a))*this.R;
          if (abs(offset)>HALF_GATE) continue;
          const idx=this.availableShield(p,offset);
          b.grace=.46;
          if (idx>=0 && !b.overload) {
            p.shields[idx]=SHIELD_CD;
            this.event('block',b,p.id,'Shield');
          } else {
            this.goal(p);
            if (!p.alive) return;
            tagged=true;
          }
          b.owner=p.id;
          break;
        }
      }
      if (!tagged) this.event('bounce',b,b.owner);
      // Inelastic rail with a small inward bias prevents edge orbits.
      const impulse=1.84*along+2.8;
      b.vx-=nx*impulse;
      b.vz-=nz*impulse;
      b.hot=tagged ? 0.3:.08;
      if (b.redline) b.redline=0;
      if (b.hook||b.gravity) b.hook=b.gravity=0;
      b.closing=false;
    }

    goal(p) {
      const b=this.ball;
      this.rally=0;
      b.closing=b.overload=false;
      --p.hp;
      if (b.owner===0 && p.id!==0 && this.byId[0].alive) {
        this.stats.goals++;
        if (!p.hp) this.stats.elims++;
      }
      this.event('goal',p,p.id);
      if (p.bossKey && !p.enraged && p.hp>0 && p.hp<=p.maxHp*.5) {
        p.enraged=true;
        p.bossTimer=min(p.bossTimer,1.7);
        this.event('enrage',p,p.id,'ENRAGED');
      }
      if (p.hp>0) return;
      p.alive=false;
      p.firing=false;
      p.warning=0;
      this.event('ko',p,p.id,p.name);
      // An eliminated team forfeits unbanked cargo onto the live board.
      for (const m of this.minions) if (m.team===p.id) this.drop(m,m.cargo);
      for (const m of this.minions) {
        if (m.poisonBy===p.id) m.poison=0;
        if (!p.id) m.chilledUntil=0;
      }
      this.minions=this.minions.filter(m=>m.team!==p.id && m.hp>0);
      this.shots.length=0;
      if (this.arsenal) this.arsenal=null;
      if (!p.id) this.supply=null;
      const live=this.players.filter(q=>q.alive);
      // Losing the human seat starts spectating. Only the final knockout
      // ends play, including a last duel between two AI collectors.
      if (live.length===1) {
        this.state=live[0].id===0 ? 'win' : 'loss';
        return;
      }
      this.shrink=CONTRACT;
      this.rebuildLanes();
      this.oldRadius=this.R;
      this.newRadius=live.length===3 ? 10:8.5;
      for (const [i,q] of live.entries()) {
        q.oldAngle=q.a;
        q.homeA=TAU*i/live.length;
        q.newAngle=q.id===0 ? q.a : q.homeA;
        q.drive=0;
        q.railGoal=q.homeA;
        q.steerIn=.18+q.id*.06;
      }
      for (const m of this.minions) {
        m.oldX=m.x;
        m.oldZ=m.z;
      }
      for (const q of this.crystals) { q.oldX=q.x; q.oldZ=q.z; }
      b.oldX=b.x;
      b.oldZ=b.z;
      b.owner=-1;
      b.hot=b.grace=b.vx=b.vz=0;
    }

    contract(dt) {
      this.shrink=max(0,this.shrink-dt);
      const t=smooth(1-this.shrink/CONTRACT);
      this.R=this.oldRadius+(this.newRadius-this.oldRadius)*t;
      if (this.supply) this.supply.z=this.R*.43;
      const b=this.ball;
      b.x=b.oldX*(1-t);
      b.z=b.oldZ*(1-t);
      for (const q of this.players) if (q.alive) {
        q.a=q.oldAngle+(q.newAngle-q.oldAngle)*t;
        q.x=sin(q.a)*this.R;
        q.z=cos(q.a)*this.R;
      }
      this.lanePoints();
      for (const q of this.crystals) {
        q.x=q.oldX*this.R/this.oldRadius;
        q.z=q.oldZ*this.R/this.oldRadius;
      }
      for (const m of this.minions) {
        const q=this.byId[m.team];
        const delta=q.a-q.oldAngle;
        m.x=(m.oldX*cos(delta)+m.oldZ*sin(delta))*this.R/this.oldRadius;
        m.z=(m.oldZ*cos(delta)-m.oldX*sin(delta))*this.R/this.oldRadius;
      }
    }

    // Reserve the entire deck, including its front corners and a bumper.
    // Its half-angle exceeds the scoring strip at all three arena radii.
    railGap() { return 2*atan2(3.72,this.R-2.12); }

    // Pick a shooting line through the predicted spike toward a rival. Sample
    // it at reaction intervals rather than reading the player's next input.
    steer(p) {
      const b=this.ball,heavy=p.boss;
      if (p.warning>0) return 0; // brace throughout the warning
      if ((p.steerIn-=STEP)<=0) {
        const phase=this.time*(heavy ? 1.14 : .86)+p.id*2.07+(this.seed%61)*.103;
        p.steerIn=(heavy||p.rival ? .37 : .55)+.09*cos(phase);
        const sx=sin(p.a),sz=cos(p.a);
        const side=b.x*sz-b.z*sx,approach=b.vx*sx+b.vz*sz;
        const eta=(this.R-b.x*sx-b.z*sz)/max(.01,approach);
        const cross=side+eta*(b.vx*sz-b.vz*sx);
        let goal;
        if (approach>3 && eta<.72 && abs(cross)<HALF_GATE+.4) {
          // Try to slip a shoulder past a return. No instant dodges.
          goal=p.a+(cross>0 ? -.32 : .32);
        } else {
          const x=b.x+b.vx*.08,z=b.z+b.vz*.08;
          let best=Infinity,offset=0;
          for (const q of this.players) if (q!==p && q.alive) {
            const dx=x-q.x,dz=z-q.z,d2=dx*dx+dz*dz;
            if (d2<.01) continue;
            const t=-2*(q.x*dx+q.z*dz)/d2;
            const angle=wrap(atan2(q.x+t*dx,q.z+t*dz)-p.homeA);
            const cost=abs(angle)+.04*q.hp-(p.rival && !q.id ? .22 : 0);
            if (cost<best) {best=cost;offset=angle;}
          }
          const flank=heavy ? .29 : p.rival ? .24 : .18;
          goal=p.homeA+clamp(offset,-.63,.63)+flank*sin(phase);
        }
        p.railGoal=clamp(goal,p.homeA-Math.PI/4,p.homeA+Math.PI/4);
      }
      const speed=p.enraged ? .72 : heavy ? .51 : p.rival||p.elite ? .57 : this.zone>=4 ? .50 : .39;
      return clamp((p.railGoal-p.a)*7,-speed,speed);
    }

    // The neutral gate faces the centre. Changes to the rim position update
    // existing lane objects in place, so a moving collector keeps its routes.
    slide(p,input,defer=false) {
      const gap=this.railGap(),arc=Math.PI/4;
      let next=clamp(p.a+clamp(input,-1,1)*STEP*.61,p.homeA-arc,p.homeA+arc);
      for (const q of this.players) if (p!==q && q.alive) {
        const delta=wrap(q.a-next);
        if (abs(delta)>=gap) continue;
        const correction=Math.sign(delta)*(gap-abs(delta));
        // An adjacent bot yields toward its own neutral seat. This keeps
        // the human's full travel even at the wrap between seats 3 and 0.
        if (!p.id) {
          q.a+=correction;
          q.x=sin(q.a)*this.R;q.z=cos(q.a)*this.R;
        } else next-=correction;
      }
      p.drive=(next-p.a)/STEP;
      if (p.a===next) return false;
      const turn=next-p.a;
      if (p.id) p.target=clamp(p.target+turn,-1.48,1.48);
      p.a=next;p.x=sin(next)*this.R;p.z=cos(next)*this.R;
      if (!defer) this.lanePoints();
      return true;
    }

    // Soft avoidance handles approach. This final pass keeps two feet
    // circles disjoint even after a simultaneous spawn or a lane merge.
    spaceCrew() {
      const units=this.minions;
      for (let pass=0;pass<5;pass++) {
        let touched=false;
        for (let i=1;i<units.length;i++) {
          const u=units[i];
          if (u.hp<=0) continue;
          for (let j=0;j<i;j++) {
            const v=units[j],dx=u.x-v.x,dz=u.z-v.z,r=u.r+v.r;
            if (v.hp<=0 || abs(dx)>=r || abs(dz)>=r) continue;
            const d2=dx*dx+dz*dz;
            if (d2>=r*r) continue;
            touched=true;
            const d=sqrt(d2),push=(r+.012-d)*.5;
            const x=d>1e-6 ? push*dx/d : push*cos(u.lane);
            const z=d>1e-6 ? push*dz/d : push*sin(u.lane);
            u.x+=x;u.z+=z;v.x-=x;v.z-=z;
          }
        }
        if (!touched) return;
      }
      // A tightly packed wave may still have a trapped unit. Place each
      // remaining overlap in the nearest open pocket without displacing
      // any unit whose position has already been settled.
      for (let i=1;i<units.length;i++) {
        const u=units[i],x=u.x,z=u.z;
        if (u.hp<=0) continue;
        for (let n=0;n<600;n++) {
          let blocked=false;
          for (let j=0;j<i;j++) {
            const v=units[j];
            if (v.hp>0 && dist2(u,v)<sq(u.r+v.r)) {blocked=true;break;}
          }
          if (!blocked) break;
          const a=n*2.399963+u.lane,r=.27*sqrt(n+1);
          u.x=x+r*cos(a);u.z=z+r*sin(a);
          if (u.x*u.x+u.z*u.z>sq(this.R)) {u.x=x;u.z=z;}
        }
      }
    }

    tick(keys) {
      this.time+=STEP;
      if (this.shrink>0) { this.contract(STEP); this.trackBall(this.players[0]); this.spaceCrew(); return; }
      const pilot=this.players[0];
      let changed=false;
      if (pilot.alive && (keys.move || pilot.drive)) changed=this.slide(pilot,Number.isFinite(keys.move)?keys.move:0,true);
      for (const q of this.players) if (q.id && q.alive) {
        if (this.slide(q,this.steer(q),true)) changed=true;
      }
      if (changed) this.lanePoints();
      if (pilot.alive) {
        if (this.supply) {
          const s=this.supply;
          s.wait=max(0,s.wait-STEP);
          if (!s.wait && !this.minions.some(m=>m.kind==='Porter'&&m.hp>0)) this.dispatchHauler(pilot);
        }
      }
      if (this.arsenal) Arsenal.tick(this);
      if ((this.wave-=STEP)<=0) this.nextWave();
      for (const p of this.players) if (p.alive) this.tickPlayer(p,STEP,keys);
      if (this.expanded) this.banners();
      if ((this.scanIn-=STEP)<=0) this.findLoot();
      for (const m of this.minions) this.tickMinion(m,STEP);
      this.spaceCrew();
      // Compact arrays in place to avoid allocating every tick.
      let keep=0;
      for (const s of this.shots) if (this.tickShot(s,STEP)) this.shots[keep++]=s;
      this.shots.length=keep;
      this.tickBall(STEP);
      // Keep the visible barrel and guide on the ball's latest position,
      // including when the player releases FIRE or waits for a reload.
      if (pilot.alive) this.trackBall(pilot);
      keep=0;
      for (const m of this.minions) if (m.hp>0 && m.ttl>0) this.minions[keep++]=m;
      this.minions.length=keep;
      if (this.state==='play' && !this.shrink) this.levels();
    }

    // Call once per fixed tick or pass a small elapsed interval in seconds.
    // Inputs are rail movement, held fire and one-tick active/reload commands.
    // Player aim always follows the ball; a supplied aim value is ignored.
    // Draft and terminal states are true freezes, with no accumulated debt.
    step(dt,keys={}) {
      if (this.state!=='play' || dt<=0) return;
      this.extra+=min(.25,dt);
      while (this.extra+1e-10>=STEP && this.state==='play') {
        this.extra-=STEP;
        this.tick(keys);
      }
      if (this.state!=='play') this.extra=0;
    }
  }
  ThornSim.magazineCapacity=mounts=>mounts.reduce((n,key)=>n+(key==='drum'?12:LAUNCHERS[key]?.capacity||0),0);
  ThornSim.reloadSeconds=mounts=>1.5-.25*min(2,mounts.filter(key=>key==='loader').length);
  ThornSim.branches=BRANCHES;
  globalThis.ThornSim=ThornSim;
})();
