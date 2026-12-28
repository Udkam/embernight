import {chargeReady} from '../catalog.js';

// A-Que acts on the simulation clock. No per-draw springs or remembered poses:
// an old blade sample, a preview and a second visit may share the same rig.
const {PI,sin,cos,min,max,abs}=Math;
const cycle=2*PI;
const limit=(x,n=1)=>max(-n,min(n,x));
const unit=x=>max(0,min(1,x));
function ease(x){
  const k=unit(x);
  return k*k*(3-2*k);
}
function hold(t,a,b,c,d){
  return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
}
// Start and brake arrive as countdowns. Their first tick is the cue for
// the eyes. Body weight builds over the first quarter of each transition.
const transfer=remaining=>hold(1-remaining,0,.25,.31,1);

// Keep the low push and the trailing leg distinct from the airborne arc
// around a deflected blow. The back paw unfolds before the contact pose.
function vault(q,g=q.pose?.swing){
  return q.bank&&g?.key==='undertow'?q.bank*hold(g.t,.054,.127,.177,.287):0;
}
function winding(q){
  const from=q.entry?.from.charge;
  const held=q.charge||(from?from*(1-ease((q.t-q.entry.at)/.11)):0);
  return ease((held-.15)/(chargeReady-.15));
}

// Load at the shoulder, extend the elbow, then let the wrist pass through
// neutral at contact. Beats are in action seconds, already scaled by the game.
function cutTiming(g,weight){
  let draw=0,extend=0,release=0,coil=0;
  if(weight && g?.beats){
    for(let i=0;i<g.beats.length;i++){
      const hit=g.beats[i],dt=g.t-hit;
      // Bend into each turn and rise into contact, even on the shorter
      // opening beat. The bend is gone exactly at the authored strike.
      if(g.key==='wheel')coil+=hold(1+dt/(hit-(g.beats[i-1]??0)),.05,.43,.78,1);
      const lead=min(.12,hit,i?(hit-g.beats[i-1])*.6:hit);
      if(dt < -lead || dt>.11)continue;
      const side=(g.side??1)*(g.key==='flurry'&&i%2?-1:1);
      const wind=hold(dt,-lead,-lead*.57,-lead*.48,0);
      draw+=side*wind;
      extend+=hold(dt,-lead*.65,-.002,.012,.087);
      release+=side*hold(dt,0,.029,.046,.11);
    }
  }
  const overhead=weight&&g?.beats?.length&&(g.key==='cleave'||g.key==='quake'||g.key==='pounce'||
    g.key==='dive'||g.key==='execute'||g.key==='tide');
  const high=overhead?weight*(1-ease((g.t-g.beats[0]+.065)/.062)):0;
  const gather=overhead?weight*ease((g.t-g.beats[0]-.018)/.057):0;
  // Slip the cheek past the raised guard before pulling the arm down.
  // Follow the real beat, including an outgoing cut underneath a dodge.
  const cheek=overhead&&(g.key==='quake'||g.key==='cleave')?
    weight*hold(g.t-g.beats[0],-.142,-.049,-.006,.087)*(g.key==='quake'?1:.71):0;
  return {draw:draw*weight,extend:extend*weight,release:release*weight,high,gather,coil:coil*weight,cheek};
}

// Leave the chipped ear free to listen before the head follows. A full
// shutter is a fast close and a slower reopen. p.blink is damage immunity.
function shutter(t){
  const u=t%9.73;
  return max(hold(u,1.03,1.068,1.082,1.174),hold(u,4.22,4.259,4.275,4.351),
    .83*hold(u,4.46,4.495,4.507,4.578),hold(u,8.15,8.187,8.202,8.286));
}

// The pulse lives on the simulation clock. Moving off the mark releases
// the paw over the existing launch, never from a previous render sample.
function sightWeight(p,pose,m,story,run,effort,prior){
  const q=pose.sight;
  if(!q||!(q.age>0&&q.age<5.8)||!(q.strength>0)||!Number.isFinite(q.strength)||
    story||pose.fight||pose.inspect||pose.reduced||pose.ago||pose.source||effort||
    p.swing||p.dodge||p.charge||p.guard||p.guardHeld||p.guardTail||p.hurt||p.stun||p.z>.01||m.dash||m.land)return 0;
  // The gait still has residual speed for 137 ms after the feet stop.
  // Recover from accepted stationary time. A second tap can reset start
  // before the previous release ends, so sample the weight *before* each
  // launch in the last 132 ms. This needs no history reads at rest.
  const ready=(sample,age)=>sample.moving||sample.speed>.05?0:
    sample.idle+.01<age?ease(sample.idle/.22):1;
  let still=m.tracked?ready(m,q.age):run||m.moving||p.speed>.05||m.speed>.05?0:1;
  const launch=.132;
  if(m.tracked&&m.launchAge<launch){
    let ago=0,sample=m;
    while(sample.launchAge<launch){
      ago+=max(.001,sample.launchAge);
      if(ago>=launch)break;
      sample=prior(ago);
      // Unfold the elbow at a nearly uniform speed through the middle of
      // the transfer. The torso is already pivoting fastest at that point.
      const u=1-ago/launch;
      still=max(still,(.46*u+.54*ease(u))*ready(sample,q.age-ago));
    }
  }
  const distance=Math.hypot((p.x??q.x)-q.x,(p.y??q.z)-q.z);
  const nearby=Number.isFinite(distance)?1-ease((distance-.6)/1.4):1;
  return unit(q.strength)*still*nearby*(1-ease((q.age-3.8)/2));
}

// The right arm, blade and planted feet share the torso. Breathe through
// the free clavicle and the neck, downstream of the historical grip chain.
function watchSpring(p,q,w,head,arm,c,e){
  const t=q.age;
  const listen=w*hold(t,0,.15,.24,.54);
  const inhale=w*hold(t,.09,.46,.55,.94);
  const cup=w*hold(t,.18,.53,.63,1.04);
  const shoulder=w*ease((t-.55)/.4);
  const lift=w*ease((t-.6)/.57);
  const extend=w*ease((t-.69)/.5);
  const wrist=w*ease((t-.78)/.48);
  const spread=w*ease((t-.83)/.49);
  const push=w*hold(t,.83,1.31,1.38,2.08);
  e.earR[0]+=.42*listen;
  e.earR[2]+=.25*listen;
  e.earL[0]+=.22*w*hold(t,.1,.27,.35,.63);
  c.clavicleL[0]-=.075*shoulder;
  c.clavicleL[1]+=.19*shoulder+.054*push;
  c.clavicleL[2]+=.15*inhale-.147*shoulder;
  // Lead with the elbow to clear the porcelain cheek. Keep the open
  // palm forward of the collar even after the push subsides.
  arm[0]-=.213*cup+1.208*lift+.054*push-.165*shoulder;
  arm[1]-=.163*cup+.43*lift+.13*shoulder;
  arm[2]-=.305*cup+.716*lift+.058*push-.18*shoulder;
  c.forearmL[0]+=-.977*cup+.273*extend;
  c.forearmL[1]-=.353*cup+.653*extend;
  c.forearmL[2]+=.332*cup+.334*extend;
  c.wristL[0]-=1.25*cup+.654*wrist;
  c.wristL[1]+=.379*cup+.16*wrist;
  c.wristL[2]+=.129*cup+.15*wrist;
  c.gripL+=(.21-c.gripL)*cup-(c.gripL+.04)*spread;
  c.thumbL+=(.14-c.thumbL)*cup-(c.thumbL+.05)*spread;

  // Draw the two ginkgo ribbons behind the shoulder on the intake.
  // The longer leaf trails the knot, then curls out below the open paw.
  const short=w*ease((t-.04)/.43),knot=w*ease((t-.07)/.46),leaf=w*ease((t-.14)/.48);
  c.scarfR[0][1]-=.59*short;
  c.scarfR[0][2]+=.25*short;
  e.silkL[1]-=.38*knot+.23*cup;
  e.silkL[2]+=.129*knot;
  c.scarfL[0][1]-=.412*leaf+.115*cup;
  c.scarfL[0][2]+=.097*leaf;
  c.scarfL[1][1]+=.27*leaf;
  c.scarfL[1][2]-=.08*leaf;

  // Look down the empty palm, then up to the gold fissure on the lower
  // limb in spring-elder.js. The eyes lead; never rotate the player's aim.
  const dx=256.1-(p.x??q.x??256.1),dz=-166.18-(p.y??q.z??-91);
  const bearing=Math.atan2(dz,dx)-(p.a??-PI/2);
  const yaw=limit(Math.atan2(sin(bearing),cos(bearing)),.63);
  const pitch=min(.39,max(.14,Math.atan2(13.15-(p.floor??q.ground??0)-1.37,Math.hypot(dx,dz))));
  const down=w*hold(t,.15,.48,.9,1.26);
  const glance=w*ease((t-.9)/.29),look=w*ease((t-.98)/.63);
  head[0]+=.335*down-(pitch-.056)*look;
  head[1]+=(-.445-head[1])*(w-look)*ease((t-.15)/.33)+(yaw-head[1])*look;
  head[2]-=.112*down;
  c.gaze[0]+=-.0033*(w-glance)*ease((t-.15)/.33)+.004*limit(yaw*2)*glance;
  c.gaze[1]+=-.003*down+.0027*glance;
}

// All Euler triples are local [x,y,z] radians. head (Visor, YXZ) and armL
// (ArmL, XYZ) are complete poses. mantle and armR are offsets from the
// carrier's YXZ action. channels contains both absolute wrist poses, local
// joint offsets, tail [lift,side,roll] radians and binocular gaze [x,y] metres.
// past(ageSeconds) is relative to this sample, including for a replay.
export function martenPerformance(p,t,pose={},motion=null,past=null,story=null){
  const m=motion??{};
  const time=Number.isFinite(t)?t:0;
  const {strike=0,parry=0,charge=0,ouch=0,end=0,lean=0,shoulder=0}=pose;
  const detail=pose.reduced ? .27 : 1;
  const run=unit(m.run??pose.run??(p.speed||0)/5);
  const phase=cycle*(m.phase??(p.walk||0)*2.68/cycle);
  const dash=m.dash??unit((p.dodge?.t??(p.dodge===true ? .083 : 0))/.179);
  const rush=max(pose.roll||0,hold(dash,0,.21,.68,1));
  const grip=m.entry?strike+parry+charge:max(strike,parry,charge);
  const effort=unit(max(grip+(m.descent?pose.tuck||0:0),rush,ouch,end));
  const free=1-effort;
  const stride=run*free;
  const lift=(.79*cos(phase)+.21*limit((m.loadL??0)-(m.loadR??0)))*stride;
  const step=(m.armWave??cos(phase-.17))*stride;
  const side=(m.lateral??pose.lateral??0)*stride;
  const ahead=m.forward??pose.forward??1;
  const start=transfer(m.start||0)*free,brake=transfer(m.brake||0)*free;
  const land=(m.land||0)*(1-max(parry,strike,end));
  // In game coordinates positive heading increases clockwise. The scene
  // uses turnToThree(a) = PI/2 - a, hence the negative yaw.
  const turn=-limit(m.turn||0);
  const pivot=max(abs(turn),transfer(m.pivot||0))*free;
  const follow=turn*(1-.72*effort);
  // The travel bearings remain in game space even on the reflected rig.
  const redirect=sin((m.dashDir??m.yaw??0)-(m.yaw??0))*(pose.sample?.display?-1:1)*ease((dash-.67)/.28)*rush;
  const breath=sin(time*2.573);
  const idle=max(0,m.idle??time);
  const rest=free*(1-run)*ease((idle-.16)/.36)*(1-pivot);
  const home=Boolean(pose.returned||story?.home);
  const acting=free*(1-run);
  const hide=(story?.hide??0)*acting;
  const open=(story?.open??0)*acting;
  const reveal=home?0:(story?.reveal??0)*acting;
  // The paw opens first. Keep the tip behind the body until the reveal.
  const cover=unit(hide+open-reveal);
  const glance=(story?.glance??0)*acting;
  const recoil=(story?.recoil??0)*acting;
  // North: the notch is on the side carrying the hook. Lower that ear
  // toward the free paw. East: reach, then check the delayed ink stroke.
  const bend=(story?.bend??0)*acting;
  const touch=(story?.touch??0)*acting;
  const reach=(story?.reach??0)*acting;
  const echo=(story?.echo??0)*acting;
  const returning=(story?.step??0)*acting;
  const ripple=(story?.follow??0)*acting;
  const g=p.swing;
  const inherited=pose.inherited||0;
  let {draw,extend,release,high,gather,coil,cheek}=cutTiming(g,strike-inherited);
  if(inherited){
    const previous=cutTiming(m.entry.from.swing??m.entry.cut?.from.swing,inherited);
    draw+=previous.draw;extend+=previous.extend;
    release+=previous.release;high+=previous.high;gather+=previous.gather;
    coil+=previous.coil;
    cheek+=previous.cheek;
  }
  // Only a confirmed contact checks the follow-through. An empty cut
  // carries through. The body absorbs the blow after the actual beat.
  const age=g?.beats?.length===1?g.t-g.beats[0]:-1;
  const hit=m.contact?hold(age,.009,.034,.047,.131)*detail:0;
  const catchBlade=m.glow?hold(.424-m.glow,0,.026,.043,.152)*detail:0;
  const check=hit+.81*catchBlade;
  const sideHit=hit*(g?.side||1)-catchBlade;
  const swing=step*ahead;
  const rock=detail*(.048*lift-.036*side+.061*follow);
  const settle=detail*(.076*start-.092*brake+.112*land+.053*pivot)-.054*check;
  const counter=detail*((m.chestYaw??(.091*cos(phase-.17)))*stride*ahead+.052*side-.051*draw+.042*release);
  const mantle=[settle*.32+.093*reach,0,.33*rock-.038*touch];
  const armR=[detail*(-.085*swing+.066*draw-.052*extend+.097*brake),
    detail*(.052*side-.079*draw+.044*release),detail*(.063*start+.105*pivot+.138*land)];
  const channels={
    spine:[settle*.64+.024*stride-.046*recoil+.079*bend+.061*reach,
      -.26*counter+.042*follow*detail,rock*.46+.045*returning],
    chest:[detail*(.022*breath*rest-.048*draw+.055*release-.042*land)-.064*recoil+.09*reach-.045*check,
      counter+.083*(m.turnLag??follow)*detail+.105*recoil+.12*touch-.086*reach+.056*sideHit,rock*.31-.063*recoil],
    clavicleR:[detail*(.047*swing+.039*draw),detail*(.062*draw-.045*extend),
      detail*(.038*stride+.085*pivot+.057*land)],
    // Backhand reverses the twist, while the elbow still bends inward.
    forearmR:[-.061-.082*stride-.113*charge+detail*(-.088*abs(draw)+.049*extend-.062*abs(release)),
      detail*(.044*side+.061*draw),.046*parry],
    wristR:[-.163*parry+detail*(-.092*draw+.089*release),.14*stride+.069*draw*detail,
      .049*step+detail*(.092*draw-.076*release)]
  };
  // The porcelain head is wider than the shoulders. Raise the blade
  // outside the right ear, or across the front of the mask for a block.
  // The carrying arc ends before contact. Fold clear of the paving after it.
  high+=charge;
  const across=(strike-gather)*ease((-shoulder-.29)/.36);
  armR[0]+=.21*high+.2*parry+.182*across;
  channels.forearmR[0]+=.12*(high+parry)-.20*gather+.057*across;
  // Fan the held hook clear of the coiled white tail. Unwind with the
  // draw, leaving the actual overhead cut and the blocking plane intact.
  channels.forearmR[1]-=.2*charge;
  channels.wristR[0]+=.65*high+.43*parry-.22*gather+.165*across;
  channels.wristR[1]+=.61*parry+.185*across-.22*charge;
  channels.wristR[2]+=.25*charge-.14*parry;
  // Slip under the returning shaft, keeping the edge on the incoming side.
  // Even a fast riposte comes out of the knees slightly after the wrist.
  const yieldToHit=m.glow?hold(.424-m.glow,0,.03,.039,.084):0;
  const duck=pose.fight?(parry+.32*(1-parry)*yieldToHit)*(1-.68*run):0;
  // Work in the same time domain as the blade. A held hook reaches its
  // carry early. Let the knees and free paw finish loading until full power,
  // then carry that weight through the existing release into the first cut.
  const weight=pose.reduced||pose.story||pose.inspect||end?0:1;
  const press=weight*hold(dash,0,.246,.322,.575);
  const skim=weight*hold(dash,.185,.49,.655,.966);
  const plant=weight*land;
  const bank=weight*vault(m,g),air=abs(bank);
  const load=weight*charge*ease(((p.charge||m.entry?.from.charge||0)-.14)/(chargeReady-.14));
  const impact=weight&&g?.key==='quake'?hold(age,.012,.059,.092,.247):0;
  const spring=weight&&g?.key==='lift'?hold(g.t,0,.058,.069,g.beats[0]-.012):0;
  const crouch=.15*duck+.047*coil+.087*press+.034*skim+.045*plant+
    .039*air+.085*load+.037*impact+.058*spring;
  // The mask leads the arc. Bank into it from the spine, without spinning
  // the feet, changing the root heading or retargeting the strike.
  mantle[0]+=.072*press-.047*skim+.064*plant;
  // A low scoop can be cancelled directly into a dash. The shoulder
  // clears the paving first while the wrist still carries the long edge.
  if(m.entry?.from.swing?.key==='lift')armR[0]-=.178*press;
  mantle[2]-=.202*bank;
  channels.spine[2]-=.093*bank;
  channels.chest[1]-=.135*bank;
  channels.chest[2]+=.057*bank;
  if(duck){
    mantle[0]+=.388*duck;
    mantle[2]-=.34*duck;
    armR[0]+=.053*duck;
    armR[1]-=.43*duck;
    armR[2]-=.256*duck;
    channels.forearmR[0]-=.298*duck;
    // In a missed block the blade returns to a low hip carry. Turn its
    // edge up through that arc until the planted leg has straightened.
    channels.wristR[0]+=(.401-1.87*free)*duck;
    channels.wristR[1]-=.14*duck;
    // Let a caught blow turn the wrist by up to 2.3 degrees. Turning
    // earlier would skim the free sleeve as the hook rises past it.
    const catchWeight=parry*unit((m.glow||0)/.424);
    channels.wristR[2]+=(.384+.04*catchWeight)*duck;
  }
  // Historical weapon samples never need face, free hand or cloth. Keep
  // every ancestor of the cutting edge above this point deterministic.
  if(pose.edgeOnly)return {channels,mantle,armR,crouch,bank,skim};

  const prior=age=>past?.(age)??m;
  const near=prior(.03),mid=prior(.065),far=prior(.11),last=prior(.155);
  // Finish a single look on the way out, even if the player immediately
  // stops again. Do not fetch a second glance from the delayed cloth.
  const leave=m.departure?1-ease((m.t-m.departure.at)/.121):0;
  const sight=sightWeight(p,pose,m,story,run,effort,prior);
  // A second stop can reset the brake while the first is still loaded.
  // Carry it through the free elbow only as the palm rejoins the stride.
  let palmBrake=brake;
  if(sight&&m.brake){
    const before=(1-m.brake)*.146+1/120;
    if(before<.05){
      const load=transfer(prior(before).brake||0);
      palmBrake+=max(0,load-brake)*(1-ease(before/.05))*ease(sight/.1);
    }
  }
  const curious=pose.fight||story?0:max(rest,leave*free)*(1-sight);
  const phrase=(leave?m.departure.idle:idle)%8.51;
  const peek=curious*hold(phrase,1.57,1.63,2.22,2.36);
  const look=curious*hold(phrase,1.63,1.88,2.23,2.62);
  const listen=curious*hold(phrase,1.41,1.47,1.67,1.88);
  const tip=home?0:curious*hold(phrase,1.25,1.68,2.01,2.57);
  const headTurn=.28*turn-.72*(near.turn??-turn);
  const gaze=limit(turn+.76*redirect+.94*glance+(home ? .23 : 1)*peek-.24*draw+
    .62*touch-.71*reach+.48*echo+.39*ripple);
  const tilt=detail*(.115*look+.031*breath*rest+.051*step-.094*follow);
  const head=[
    -.156-.34*lean-.17*run-.23*rush+.176*end-.56*settle+
      detail*(.024*rest*cos(1.47*time)+(home ? .22 : .042)*look+.075*brake)+
      .088*hide-.106*recoil+.106*bend+.111*reach+.235*ripple-.369*duck,
    (pose.head??0)+.15*parry+detail*(.276*headTurn*(1-.82*strike)+.195*redirect+
      (home ? .105 : .322)*look-.045*step)+.361*glance-.084*recoil-.126*reach+.11*ripple,
    tilt-.136*ouch+.174*parry+.146*hide-.113*recoil-.193*touch+.071*echo-.081*sideHit-.17*duck
  ];
  // Let the ear on the free side dip. Keep the blade, its recorded path
  // and the grip fixed, even when the blow is interrupted mid-lift.
  head[0]-=.087*cheek*detail;
  head[2]+=.184*cheek*detail;
  const armL=[
    (.186+.76*swing+.42*strike+.23*hide)*(1-parry)-1.136*parry-.842*open-.339*land-
      .96*touch-.84*reach+.155*returning-.17*check,
    .55*shoulder-.42*open+.126*side+.108*draw+.45*touch,
    -.087-.319*stride-.374*rush-.263*open-.178*recoil-.202*reach-
      detail*(.246*pivot+.172*palmBrake)
  ];
  channels.clavicleL=[-.068*swing-.123*open-.172*touch,.083*draw-.069*side,-.084*start-.091*land];
  // Supinate from the elbow. The glove's pad points down its local -Y,
  // and its curled fingertips need a small extension to clear the palm.
  channels.forearmL=[-.159-.274*stride-.471*open-.247*parry-.25*hide-.214*rush-.40*touch,
    -.56*open-.106*side+.33*touch,.58*open-.156*palmBrake];
  channels.wristL=[-.163*parry-.59*open+.082*recoil+.121*hide+.186*reach,
    -.14*stride-.025*open-.086*recoil,-.049*step+.26*open-.157*land+.326*(reach-echo)];
  // The empty paw reaches into the push, streams back past the hip and
  // comes forward to arrest the slide. On the orbit it opens like a rudder.
  head[0]+=.109*load-.135*impact-.121*spring-.107*press+.079*plant;
  head[1]+=.321*bank;
  head[2]+=.131*bank-.152*load+.098*impact;
  armL[0]+=-.677*press+.909*skim-.517*plant-.893*load+.573*impact+.512*spring;
  armL[1]-=.417*load+.25*bank;
  armL[2]-=.323*skim+.309*plant+.678*air+.698*load+.455*impact+.398*spring;
  channels.clavicleL[2]-=.188*air+.142*load;
  channels.forearmL[0]-=.266*load+.342*air;
  channels.wristL[2]+=.467*load+.33*air-.211*plant;
  const curl=.12+.111*stride+.202*hide+.292*max(charge,rush,strike)+.039*rest*breath;
  channels.gripL=limit(curl*(1-max(open,.9*reach,.73*parry))-.04*open,.43);
  channels.thumbL=limit((.08+.104*(near.run??run)+.118*hide+.156*max(charge,rush,extend))*
    (1-max(ease(open/.81),.87*echo,.65*parry))-.05*open,.27);
  channels.gaze=[.0047*gaze,.0033*limit(-.83*hide+.42*reveal-.93*peek*Number(home)+
    .41*(m.start||0)-.63*land-.81*reach+.41*touch-.92*returning)];

  const blinkScale=(1-max(strike,rush,parry,glance,ouch))*(pose.reduced ? .65 : 1);
  const joy=unit(.31*parry+.73*open*(1-glance)+.83*ripple);
  const expression={
    run,joy,alert:unit(max(ouch,recoil,.54*start)),panic:rush,suspicion:max(strike,charge,.76*hide),
    wind:effort,turn:follow,shut:end,
    blinkL:max(end,blinkScale*shutter(time-.014)),blinkR:max(end,blinkScale*shutter(time)),
  };
  for(const s of [-1,1]){
    const right=s===1;
    const ear=detail*((right?listen:.29*look)+.61*max(0,s*follow)+.36*start);
    expression[right?'earR':'earL']=[
      -.091-.366*stride-.579*rush+.218*ear+.134*recoil+.139*land*detail-.212*check-.34*coil-.28*duck
        -.347*load-.253*air+.161*s*bank-.272*impact,
      s*(.093+.047*detail*breath-.072*effort)-.151*ear,
      s*(-.07-.13*joy-.154*stride-.205*ouch-.168*hide+.207*ear-.156*recoil-.129*brake*detail)-
        (right ? .247*touch : 0)
    ];
  }

  // The white tip has a voluntary lift of its own. Momentum travels down
  // the four skinning joints. Three successive cloth joints on each side
  // sample different past instants, so the two ginkgo leaves part on a stop.
  // A dash timer resets to zero on release. Sample the envelope so the
  // delayed tip cannot snap back a second time after the paws have landed.
  const wake=hold(mid.dash||0,0,.32,.68,.97)*(1-ease((mid.land||0)/.72));
  const stream=unit(.72*max(run,hold(dash,0,.32,.68,1))+.22*max(mid.run??run,wake)+.62*air);
  const flare=(1-stream)*unit(.264*reveal+.267*tip+.32*land+.29*effort);
  const toss=.81*brake+.64*land-.33*start+.42*check+.47*impact-.19*load;
  expression.stream=stream;
  expression.flare=flare;
  expression.brush=[detail*(.041*breath+.122*stride+.115*toss)-.103*cover+.175*duck,
    -.115+detail*(.064*cos(time*1.57)+.22*follow+.248*side)+1.15*cover-.147*reveal,
    .057+detail*(.039*sin(time*2.05)-.148*effort+.075*toss)-.166*cover-.006*reveal];
  const trail=[m,near,mid,far,last].map((q,i)=>{
    const v=unit(q.run??run);
    const delayedHit=q.pose?.swing;
    const tug=q.contact&&delayedHit?.beats?.length===1?
      hold(delayedHit.t-delayedHit.beats[0],0,.031,.053,.139)*(delayedHit.side||1):0;
    const bend=limit((q.turn??-turn)-.56*(q.lateral??0)*v+.55*tug-1.81*weight*vault(q)+.31*(q.weightBank||0));
    const slip=transfer(q.brake||0)+.73*(q.land??land)-.43*transfer(q.start||0)
      +weight*(.89*hold(q.dash||0,0,.22,.38,.78)+.72*winding(q))
      +.22*(q.weightDrop||0)-.36*(q.weightLean||0);
    const wave=cycle*(q.phase??phase/cycle)-i*.32;
    return {bend,slip,flap:v*cos(wave*2),sweep:v*sin(wave),speed:v};
  });
  channels.tail=trail.slice(0,4).map(({bend,slip,flap,sweep},i)=>{
    const cap=i===3 ? .202 : .12;
    const arch=i<2?1:-.69;
    return [
      limit(detail*(.051*slip-.027*flap+.017*breath)*arch+.039*reveal+.021*tip-.038*cover,cap),
      limit(detail*(.082*bend+.044*sweep-.032*draw)+.022+.041*reveal,cap),
      limit(detail*(.047*bend-.034*sweep+.019*slip),.1)
    ];
  });
  for(const s of [-1,1]){
    const left=s<0;
    expression[left?'silkL':'silkR']=[.061*s+.218*stream+detail*(.132*toss+.056*breath),
      -.073*s-.662*stream+detail*(.252*follow+.214*side+.086*release)+.307*bank-.297*skim,
      .137*s-.197*effort+detail*(.083*breath-.131*toss)];
    channels[left?'scarfL':'scarfR']=trail.slice(left?1:2,left?4:5).map(({bend,slip,flap,speed},i)=>[
      detail*(.129*slip+.082*flap+.022*s*breath),
      detail*(-.146*bend-.049*speed+.105*slip),
      detail*(.059*s*speed+.039*flap+.023*sin(time*2.79-i*.7+s))
    ]);
  }
  if(sight)watchSpring(p,pose.sight,sight,head,armL,channels,expression);
  return {channels,expression,head,armL,armR,mantle,crouch,bank,skim,sight};
}
