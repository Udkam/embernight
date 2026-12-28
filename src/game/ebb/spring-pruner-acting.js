import {sweepHold} from './spring-pruner-opening.js';

// Performance in the keeper's local metres. The actor owns no clock.
// Only the short release of an interrupted motion needs a previous pose.
const {abs,sin,cos,atan2,hypot,min,max,PI,round}=Math;
const clamp=x=>max(0,min(1,x));
function ease(x){
 const t=clamp(x);
 return t*t*(3-2*t);
}
const arc=(t,start,peak,end)=>ease((t-start)/(peak-start))*ease((end-t)/(end-peak));

function foot(t,distance,spin,x,z,turn){
 t-=round(t);
 const lift=sin(PI*clamp(2*abs(t)-.5))**2;
 // During support travel back exactly one metre per metre travelled.
 // Return through the air with zero speed relative to the ground at
 // both ends. Carry the toe around the turning hip, not through it.
 const travel=distance*(Math.sign(t)*ease(2*abs(t)-.5)-t);
 let dx=travel*x,dz=travel*z,angle=travel*spin;
 if(turn){
  // Keep the stand foot in the frame it was planted in. Release it
  // through the next swing, once the other foot has taken the weight.
  const at=t-turn.time-round(t-turn.time);
  const out=at<-.25?-.25-at:.75-at;
  const before=distance*(Math.sign(at)*ease(2*abs(at)-.5)-at);
  const keep=before*(1-ease(at<-.25?turn.time/max(.18,out):1+2*(turn.time-out)));
  dx+=keep*(turn.x-x);dz+=keep*(turn.z-z);
  angle+=keep*(turn.spin-spin);
 }
 return {dx,dz,lift,angle};
}
function pace(e,yaw,prior,dt){
 const a=e.attack;
 const braking=a?.stage==='wind'&&a.winded<.146&&a.id!=='bough';
 if(!e.walk||!braking&&(a||!e.speedNow||e.speedNow<.32))return null;
 // A close body separation may overwrite drift with a short shove after
 // the chase step. On the way round a rock use the real path tangent.
 const waypoint=e.route?.[0];
 const drift=waypoint&&e.speedNow>3.7?e.a-atan2(waypoint.y-e.y,waypoint.x-e.x):e.a-e.drift;
 const running=braking?cos(drift)>.58:e.speedNow>3.7;
 const period=running?1.64:.704,phase=e.walk/period;
 const speed=braking?e.speed*(running?1:.254):e.speedNow;
 const fade=braking?1-ease(a.winded/.146):1;
 const distance=period/e.size*fade;
 const rate=e.turn*e.size/max(1.2,speed);
 const spin=max(-1,min(1,yaw*2.2))*rate,x=sin(drift),z=cos(drift);
 const turn=!running&&dt>=0?{time:dt*speed/period,x:-sin(prior),z:-cos(prior),
  spin:max(-1,min(1,prior*2.2))*rate}:null;
 const left=foot(phase,distance,spin,x,z,turn),right=foot(phase+.5,distance,spin,x,z,turn);
 return {left,right,
  lift:(running?.168:.102)*fade,weight:fade*cos(2*PI*phase),swing:fade*sin(2*PI*phase)};
}

export function prunerImpact(e){
 const flash=e.flash||0,recoil=e.recoil||0;
 // Both counters count down together, but a light contact starts at
 // .144/.068 and a heavy contact at .219/.107.
 return ease(1-flash/(recoil-flash>.097?.107:.068))*ease(recoil/.126);
}

// A through-dodge can leave the gardener turning for several ticks with
// no attack, but with the return cut already queued. Keep a low grip
// through that interval, with the front foot still forward.
export function pruningPair(e,pose){
 const a=e.attack;
 const waiting=!a&&e.next==='bough'&&e.prev==='prune'&&!e.pivot&&!e.phaseTime&&!e.transform;
 if(!waiting&&a?.id!=='prune'&&a?.id!=='bough')return null;
 const back=a?.id==='bough',wind=a?.stage==='wind',rest=a?.stage==='recover';
 const relay=waiting||!back&&rest;
 const pass=waiting?1:relay?1-pose.cast:back&&wind?ease(1-pose.u/.67):0;
 const time=rest&&back?a.recovery-a.left:0;
 // A spent hook has no second impact. The glancing cut can turn
 // immediately, whereas an empty stroke has to lift its weight first.
 const pause=a?.contact?.108:sweepHold;
 const sink=(a?.contact?.54:1)*ease(time/.15)*ease((pause+.314-time)/.314);
 const tell=wind?ease(pose.u/.38)*ease((a.left-.065)/.178):0;
 return {waiting,back,pass,
  ready:relay||back&&wind,
  cup:!back?tell:0,open:back&&wind?min(1,pass+tell):pass,
  spent:sink,cast:time>0?ease(a.left/max(.01,a.recovery-pause)):pose.cast};
}

// Alternate support while turning through a missed cut. The remaining
// angle is continuous across the queued tick and the next wind-up. One
// quarter turn is one cycle, so +/- pi give the very same foot positions.
function wheel(e,yaw,pair){
 const a=e.attack;
 const facing=e.a-(a?.a??e.a);
 const turning=a?.stage==='recover'?ease(abs(atan2(sin(facing),cos(facing)))/.24):
  pair.waiting?1:pair.back&&a.stage==='wind'?ease(1-a.winded/.19):0;
 const strength=turning*ease(abs(yaw)/.32);
 if(!strength)return null;
 const phase=yaw/(PI*.5),stride=PI*.5*strength;
 return {pivot:true,left:foot(phase,stride,-1,0,0),right:foot(phase+.5,stride,-1,0,0),
  weight:.66*strength*cos(2*PI*phase),swing:.47*strength*sin(2*PI*phase),lift:.091*strength};
}

export function prunerAct(e,p,pose,down,pair,parry){
 const dx=p.x-e.x,dz=p.y-e.y,d=hypot(dx,dz);
 const target=e.a-atan2(dz,dx);
 const yaw=atan2(sin(target),cos(target));
 // A blink can take the marten across the defender on one tick. Finish
 // following the departing silhouette before looking for the new one.
 const g=p.swing,from=g?.started,dt=g?.t-g?.beats?.[0];
 const blink=g?.key==='flurry'&&from&&dt>=0&&hypot(p.x-from.x,p.y-from.y)>2.6;
 const blend=blink?1-ease(dt/.157):0;
 const old=blink?e.a-atan2(from.y-e.y,from.x-e.x):target;
 const prior=atan2(sin(old),cos(old));
 const angle=atan2((e.floor||0)+e.z+2.01*e.size-(p.floor||0)-(p.z||0)-1.34,max(d,.75));
 const a=e.attack,wind=a?.stage==='wind',recover=a?.stage==='recover';
 const jump=e.pivot,flying=jump||e.phaseTime>0;
 // On the very first deflection tick the hook is still extended and
 // down is zero. Sampling idle here would flash the mask and free hand
 // back to guard for the entire hit-stop.
 const free=!a&&!pair&&!flying&&!down&&!e.gather&&!parry;
 const gait=flying||down||e.gather||parry?null:
  pair&&(pair.ready||recover)?wheel(e,yaw,pair):pace(e,yaw,prior,blink?dt:-1);
 const weight=gait?.weight||0,swing=gait?.swing||0;
 const close=ease((4.6-d)/2.8);
 const aware=free||pair?.waiting?1:wind?1-ease(pose.u/.52):recover?ease(1-pose.follow):0;
 const meet=e.gather?arc(.518-e.gather,.038,.31,.518):0;
 const look=(sin(yaw)*(1-blend)+sin(prior)*blend)*(.78+.31*max(0,-cos(yaw)))*(aware+.58*meet);
 const recoil=clamp((e.recoil||0)/.219);
 const broken=e.stagger?ease((1.142-e.stagger)/.18)*ease(e.stagger/.24):0;
 const catchUp=down?sin(PI*down):0;
 const flinch=down?catchUp*recoil:free?prunerImpact(e)*.48:0;
 // Separate the right-hand cut, the returning hook, the braced plant
 // and the open-hand throw. The pressure moves first, the far shoulder
 // stops later. The cutting hand is still resolved on its authored path.
 const side=a?.id==='bough'?-1:1;
 const cut=a?.id==='prune'||a?.id==='bough';
 const cast=a?.id==='sow'&&!a.verbBeat,plant=!!a?.verbBeat;
 const thrust=a?.id==='gild';
 const load=wind?arc(pose.u,.025,plant?.61:thrust?.65:.44,.9):0;
 const clock=!a||wind?0:recover?(a.duration||a.live||0)+a.recovery-a.left:a.live;
 const drive=thrust?arc(clock,.023,.237,.61):arc(clock,.021,.119,.31);
 const trail=thrust?arc(clock,.119,.36,.77):arc(clock,.065,.192,.38);
 const torque=cut?side:cast?-.85:plant?.48:thrust?.65:0;
 // Settle towards the back heel and measure the opponent over the flower.
 // Carry the quiet shift across the tell, never between the paired cuts.
 const quiet=free&&!gait?1:wind&&!pair?.back&&!gait?1-ease(pose.u/.24):
  recover&&!pair?.ready?ease(1-a.left/.178):0;
 const breath=quiet*sin(2.23*e.age+e.id*.63);
 const balance=quiet*sin(1.72*e.age+e.id*.63-.82);
 const protect=close*aware+.82*broken;
 const press=plant?arc(clock,.01,.19,.73):0;
 const turn=jump?jump.side*arc(jump.t,jump.hold*.31,jump.hold+.05,jump.hold+jump.dur*.6):0;
 const mode=a||pair?'attack':flying?'air':e.stagger?'break':e.stun?'hit':e.gather?'meet':gait?'walk':'still';
 const brace=pair?.pass||0,spent=pair?.spent||0;
 const recoilCut=parry?arc(.431-e.windCD,0,.093,.218):0;
 return {gait,mode,age:e.age,id:e.id,
  hipX:-.056*weight-.048*broken+.029*look+.039*torque*drive+.052*spent+.032*balance,
  hipZ:-.064*load+.077*drive-.038*flinch-.079*broken-.058*brace+.059*spent-.078*recoilCut,
  dip:.045*abs(swing)+.061*load+.068*drive+.069*press+.112*broken+.041*meet
   +.043*brace+.075*spent+.035*recoilCut+.013*(quiet-breath),
  swivel:-.092*swing+torque*(.118*load-.162*trail)+.09*look+.111*turn-.092*brace+.047*balance,
  yaw:.211*look+torque*(.121*load-.21*drive+.058*trail)-.108*broken+.123*turn-.132*brace,
  roll:.054*weight+.071*flinch-.078*broken-.062*torque*trail-.104*spent+.068*recoilCut,
  pitch:.032*breath+.054*protect+.117*meet-.123*flinch+.129*broken
   +.093*press+(thrust?.124:.057)*drive-.082*load+.132*spent-.119*recoilCut,
  gaze:.47*look-.094*turn-.056*balance,
  nod:(aware+.48*meet)*min(.42,.68*angle)-.149*flinch+.188*broken-.067*trail-.043*breath,
  guard:.147*protect+.084*flinch+.069*load+.133*(pair?.cup||0),
  offer:.062*breath+.21*meet+.086*drive-.081*flinch,
  bough:.115*torque*trail+.134*flinch-.091*turn+.055*swing,
  hem:.105*look-.113*weight-.126*torque*drive,
 };
}

// Breaking a wind-up erases the attack on the simulation tick. Retain
// just the outgoing joint targets per costume. Only mix *out* of a tell
// into a non-attacking pose. A fresh rig, seek, retry, jump or parry
// always resolves the canonical pose. Age stands still in hit-stop.
export function prunerTransfer(){
 let past={},last={},age=-1,id,mode,start=-1,span=0;
 const take={alpha:0,blend(key,value){
  const before=past[key];
  if(take.alpha&&before){
   if(value.isQuaternion)value.slerp(before,take.alpha);
   else value.lerp(before,take.alpha);
  }
  if(last[key])last[key].copy(value);
  else last[key]=value.clone();
 }};
 return act=>{
  if(!act?.mode){mode=null;return;}
  const next=act.mode,dt=act.age-age;
  if(!mode||id!==act.id||dt<0||dt>.087||next==='attack'||next==='air'||act.parry)span=0;
  else if(next!==mode){
   const swap=past;past=last;last=swap;
   span=next==='break'?.17:next==='hit'?.139:.092;
   start=age;
  }
  id=act.id;age=act.age;mode=next;
  take.alpha=span?1-ease((age-start)/span):0;
  act.take=take;
 };
}

// A broken guard becomes a bow. First stop the ferrule, then release the
// left hand. The old 632 ms disappearance still owns the final frame.
export function yieldFlower(e,p,root,g,outfit,reduced){
 const t=clamp((.632-e.fallen)/.632);
 const brace=ease(t/.57),give=ease((t-.17)/.47),release=ease((t-.55)/.37);
 const bend=arc(t,.018,.52,.93),fall=1-.989*ease((t-.59)/.41);
 const direction=e.a-atan2(p.y-e.y,p.x-e.x);
 const behind=ease(-cos(direction));
 const glance=arc(t,.33,.65,.94)*behind;
 const gaze=sin(direction);
 const back=e.ai==='broken'?1:0,quiet=reduced?.47:1;
 const held=back*(1-brace);
 const act={yield:true,brace,give,back,behind,
  hipX:-.048*held+.066*brace,hipZ:-.079*held-.119*brace,dip:.112*held+.165*brace,
  swivel:-.16*brace,yaw:-.108*held-.167*give+.18*gaze*give-.281*glance,roll:-.078*held+.037*bend,
  pitch:.173*held+.078*brace,nod:.188*held+.238*bend-.174*release,
  gaze:.19*give+.24*gaze*give-.763*quiet*glance,bough:-.176*quiet*arc(t,.27,.64,.989),hem:.17*quiet*bend};
 root.scale.setScalar(e.size*fall);
 root.position.y=(e.floor||0)+e.z*(1-brace)+.023*fall;
 root.rotation.x=root.rotation.z=0;
 const body=g('Body'),spine=outfit.spine;
 body.scale.set(1,1,1);body.position.y=1.033;body.rotation.set(0,0,0);
 spine.position.set(0,.009*held-.126*brace,0);
 spine.rotation.set(.261*held+.358*brace+.166*bend,-.288*held,-.082*brace,'YXZ');
 g('Head').rotation.set(.218*held-.158*give,.104*(1-brace),.074-.18*give);
 g('ArmR').rotation.set(-.561*back*(1-brace)-.129*brace,.071*brace,.2*back*(1-brace)-.086*brace,'YXZ');
 g('ArmL').rotation.set(.236*back*(1-brace)-.297*give,.561*give,-.105-.459*give,'YXZ');
 for(const side of [-1,1])g(side<0?'WingL':'WingR')?.rotation.set(-.148*brace,.115*side,-side*.21*brace);
 outfit.step(0,-.112*brace,0,.05*held+.178*brace,0,.18*brace,0,0,0,act);
 outfit.arms(0,1,0,0,false,0,null,reduced,bend);
 outfit.fan.rotation.set(-.176*brace-.182*quiet*bend,.047*give,.155*brace);
 outfit.leaves.rotation.set(-.37*brace,.148*quiet*give,.069*bend);
}
