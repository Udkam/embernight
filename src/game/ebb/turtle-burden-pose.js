import {Vector3} from '../../vendor/three.min.js';
import {clamp,wrap} from '../land.js';
import {lowerMoves} from './cast.js';
import {driftPos,cables,driftId} from './drift-layout.js';
import {driftHeight} from './drift.js';
import {jawWait,jawHold,jawReach} from './drift-jaw.js';
import {homes,shelf} from './turtle-burden-shell.js';

const {sin,cos,abs,max,PI}=Math;
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const joint=(m,name)=>m['BackCityTurtle'+name];

export function turtleSocket(e,m,place){
 if(e.model!=='BackCityTurtle')return null;
 const id=e.attack.id;
 if(id==='floatStamp'){
  const paw=side=>place(joint(m,'Arm'+side),side==='R'?.528:-.528,-.282,.462);
  return {heel:place(joint(m,'ArmR'),0,0,0),tip:paw('R'),accents:[paw('L')]};
 }
 if(id==='copperTurn'){
  const stock=joint(m,'TailR');
  return {heel:place(stock,0,-.35,-.631),tip:place(stock,-.063,-.42,-1.386)};
 }
 if(id==='bowPush'){
  const head=joint(m,'Head');
  return {heel:place(head,0,.12,.391),tip:place(head,0,.14,1.181),accents:[
   place(joint(m,'ArmL'),-.799,-.39,.476),place(joint(m,'ArmR'),.799,-.39,.476)]};
 }
 return null;
}

// The mask is authoritative even on a mixed rope/axle route. Only a fresh
// pull at that cable can animate a house. A save in mid-pull resumes the
// same ring clock. Older saves without that effect are already settled.
function release(s,q,i){
 if(!(q?.cords&(1<<i)))return 0;
 if(q.axle)return 1;
 const post=cables[i],x=driftPos[0]+post.x,y=driftPos[1]+post.y;
 const f=q.cool>0&&s.fx?.find(f=>f.kind==='ring'&&f.tone==='gold'&&f.time===.48&&f.r===1.273&&
  f.t>=0&&f.t<f.time&&abs(f.x-x)<.01&&abs(f.y-y)<.01);
 return f?f.t/f.time:1;
}
function settleHomes(s,q,m,reduced){
 let free=0,pitch=0,lean=0,bump=0;
 for(const [i,h] of homes.entries()){
  const unit=release(s,q,i),house=joint(m,h.name);
  const fall=smooth((unit-.081)/.777),catchUp=sin(PI*unit)*(reduced?.31:1);
  // The corner rises free of the tie, folds into the dark pressure mark,
  // then the shoulder on that side unloads. No detached object flies by.
  house.visible=fall<1;
  house.position.set(h.x*(1+.089*catchUp),shelf+.127*catchUp-.859*fall,h.z*(1+.096*catchUp));
  house.rotation.set(h.z*.51*catchUp,0,-h.x*.426*catchUp);
  house.scale.y=1-.61*fall;
  const spring=catchUp*(1-1.93*smooth((unit-.4)/.37));
  lean+=h.x*(.049*fall-.22*spring);
  pitch+=h.z*(.261*spring-.045*fall);
  bump+=catchUp;
  free+=fall/3;
 }
 return {free,lean,pitch,bump};
}

function bite(g,e,p){
 if(!g)return {open:0,brace:0,snap:0,carry:0,slip:0,reach:0,side:0};
 const age=g.age-jawWait;
 const brace=smooth(g.age/.391)*(1-smooth((age+.161)/.161));
 const open=smooth(g.age/.374)*(1-smooth((age+.139)/.139));
 const snap=smooth((age+.152)/.152)*(1-smooth(age/.152));
 const slip=g.land?0:smooth(age/.178)*(1-smooth((age-.361)/.449));
 const carry=g.land?1-smooth((age/jawHold-.769)/.231):0;
 const along=(p.x-e.x)*cos(g.a)+(p.y-e.y)*sin(g.a);
 const across=(p.x-e.x)*sin(g.a)-(p.y-e.y)*cos(g.a);
 const reach=clamp((g.land?along:Math.min(along,jawReach))/e.size-1.206,.43,2.107);
 return {open,brace,snap,carry,slip,reach,side:across*smooth(age/.066)/e.size};
}

function strike(s,e,reduced){
 const a=e.attack,wind=a?.stage==='wind',live=a?.stage==='live',back=a?.stage==='recover';
 const age=wind?a.wind-a.left:0;
 const weight=wind?smooth(age/.384):live?1:back?smooth(a.left/(a.recovery||.44)):0;
 const fire=wind?smooth(1-a.left/.163):1;
 const lift=weight*(1-fire),drop=weight*fire;
 const stamp=a?.id==='floatStamp',rush=a?.id==='bowPush',sweep=a?.id==='copperTurn';
 // The rudder is at the stern. Plant the feet and swing the whole shell
 // until the copper edge crosses the locked front on the first live tick.
 const turned=!a&&s.p.who===e.id&&s.p.parryGlow&&e.prev==='copperTurn';
 const guard=turned?smooth(s.p.parryGlow/.424):0;
 const follow=live?smooth(a.live/(a.duration||lowerMoves[a.id].release)):back?1:0;
 const settle=back?smooth(1-a.left/(a.recovery||.499)):0;
 const swing=wind?1.712*smooth(age/(a.wind-.133))+1.43*fire:PI+1.353*follow+(PI-1.353)*settle;
 const blade=(reduced?.12:.39)*weight*(fire*2-1);
 const pivot=e.flank*(sweep?swing-.418*blade:guard*PI);
 return {pivot,blade:sweep?e.flank*blade:0,spin:sweep?weight:guard,
  raise:stamp?lift:0,crash:stamp?drop:0,tuck:rush?weight:0,push:rush?drop:0,
  lock:a?(back?1-settle:1)*wrap(a.a-e.a):0};
}

const pad=new Vector3();
// The roof slope can run across a tilted shoulder. In that case translating
// a joint upward also changes its X/Z sample. Iterate in the parent's frame.
function placeOnDeck(s,part,x,y,z,rise){
 part.localToWorld(pad.set(x,y,z));
 const m=part.parent.matrixWorld.elements;
 let lift=0;
 for(let i=0;i<4;i++){
  const h=driftHeight(s,{x:pad.x+lift*m[4],y:pad.z+lift*m[6]});
  const delta=h+rise-pad.y-lift*m[5];
  lift+=delta/max(.1,m[5]);
  if(abs(delta)<.004)break;
 }
 return lift;
}
function feet(s,e,m,move,step,g,hit,loose){
 for(const i of [-1,1]){
  const label=i<0?'L':'R',ballast=joint(m,'Ballast'+label);
  const side=joint(m,'Body').rotation.z;
  ballast.rotation.z=i*(.413*clamp(-i*side*6)+.33*hit.raise-.225*hit.crash);
  for(const fore of [true,false]){
   const leg=joint(m,(fore?'Arm':'Leg')+label),k=fore?1:-1;
   const stride=i*k*step,up=max(0,i*k*move);
   const lift=fore?.897*hit.raise+.194*g.brace:.161*hit.tuck;
   const fold=fore?1.18*hit.tuck-.173*hit.push:.379*hit.tuck;
   leg.rotation.set(-.325*stride-k*(.976*lift+.172*up),i*k*(.34*loose-fold-.257*hit.spin),
     i*(.502*lift+.215*g.carry-.154*hit.crash+.195*loose),'YXZ');
   leg.position.y=-.372;
   // Anchor each ball of the foot on the actual roof or deck under it.
   // The shoulder can slide inside the shell, but cannot leave the belly.
   const correction=placeOnDeck(s,leg,i*.528,-.282,k*.462,(.291+lift+.194*up)*e.size);
   leg.position.y+=clamp(correction,-.699,.904)*smooth(1-e.gather/.518);
  }
 }
}

export function poseTurtle(s,e,{root,parts:m},reduced){
 const q=s.id===driftId?s.fight?.drift:null;
 const body=joint(m,'Body'),head=joint(m,'Head'),chin=joint(m,'Chin');
 const throat=joint(m,'Throat');
 const mast=joint(m,'TailL'),stock=joint(m,'TailR');
 if(!e.hp){
  if(q)settleHomes(s,q,m,reduced);
  chin.rotation.x=0;throat.visible=false;head.position.set(0,-.106,1.539);stock.position.y=-.285;
  body.position.y=1.002;
  for(const side of ['L','R'])for(const k of ['Arm','Leg'])joint(m,k+side).position.y=-.372;
  return;
 }
 const load=settleHomes(s,q,m,reduced);
 const g=bite(q?.jaw,e,s.p),hit=strike(s,e,reduced);
 const loose=q?.jaw?0:max(smooth(e.stagger/.248),.567*smooth(e.stun/.318));
 const roll=q?.roll||0;
 const facing=e.a+hit.lock-hit.pivot;
 const move=clamp(e.speedNow/2.35)*(1-loose)*(1-hit.spin);
 const pulse=reduced?.32:1,breath=pulse*sin(s.now*2.13+e.id);
 const step=move*sin(e.walk*1.786),drive=move*cos(e.walk*1.786);
 const pressure=clamp(roll/.104,-1,1)*(.057-.031*load.free);
 // Tilt around the deck's WORLD Z first. Then the lower rail takes either
 // a shoulder or the nose depending on which way the turtle faces.
 const pitch=load.pitch-pressure*cos(facing)+.081*loose-.218*hit.raise+.097*hit.crash
   -.127*g.brace+.044*g.snap+.063*g.slip-.029*load.free-.034*hit.tuck;
 const lean=load.lean+pressure*sin(facing)+pulse*(step*.042-.086*hit.blade);
 root.position.y=(q?driftHeight(s,e):e.floor||0)+e.z+.023;
 root.rotation.set(0,PI*.5-facing,Math.atan(roll),'ZYX');
 body.scale.setScalar(1);
 body.position.y=.964+.129*load.free+.096*load.bump+.014*breath+.031*abs(step)
   -.128*loose+.213*hit.raise-.128*hit.crash-.099*hit.tuck-.089*g.slip;
 body.rotation.set(pitch,0,lean,'YXZ');
 mast.rotation.set(-pitch*.84,0,-lean*.94);
 stock.position.y=-.285;
 stock.rotation.set(.131+.435*hit.spin+.191*hit.raise+.21*loose,hit.blade,hit.blade*.6);
 const tucked=.587*hit.spin+.628*hit.tuck+.313*hit.push+.315*loose;
 // Cock one cheek clear of a pilgrim standing between the feet. The head
 // straightens onto the locked axis before contact. Never chase a sidestep.
 const cock=-e.flank*g.brace;
 const headZ=1.667+.132*load.free-.394*g.brace+.125*g.slip-tucked;
 head.position.set(g.side*g.carry+.729*cock,-.065+.077*load.free+.525*g.brace+.094*hit.crash-.053*loose,
   headZ+(g.reach-headZ)*max(g.carry,g.snap));
 head.rotation.set(-.53*pitch-.536*g.open+.16*g.snap+.191*g.slip+.144*loose-.013*breath,
   -.091*hit.blade+.357*cock,.046*step-lean*.613-.188*cock,'YXZ');
 chin.rotation.x=1.063*g.open+.119*g.slip;
 const half=chin.rotation.x*.5;
 throat.visible=half>.001;
 throat.rotation.x=half;
 throat.scale.set(1,sin(half),cos(half));
 if(s.id===driftId&&!e.gather){
  head.position.y+=clamp(placeOnDeck(s,head,0,-.439,.713,.037),0,.68);
  const high=max(placeOnDeck(s,stock,-.187,-.562,-1.442,.032),placeOnDeck(s,stock,.089,-.556,-1.391,.032));
  if(high>0){
   stock.rotation.x+=clamp(high*.622,0,.551);
   stock.position.y+=clamp(max(placeOnDeck(s,stock,-.187,-.562,-1.442,.032),
    placeOnDeck(s,stock,.089,-.556,-1.391,.032)),0,.358);
  }
 }
 feet(s,e,m,drive,step,g,hit,loose);
}
