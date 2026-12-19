import {clamp, cos, PI, sin} from '../land.js';
import {origins} from '../pivots.js';
import {patterns} from '../catalog.js';

const sides = [['L', -1], ['R', 1]];
const ease = x => clamp(x)**2*(3-2*clamp(x));
const rise = (u,a,b) => ease((u-a)/(b-a));
const beat = (u,a,b,c) => rise(u,a,b)*(1-rise(u,b,c));

// A line attack moves the actor without updating its ordinary walking speed.
// Keep flight, ground contact and recovery on the simulation clock, including
// a shortened rush into a lamp. No previous rendered frame is needed.
export function houndMotion(e) {
  const a=e.attack, id=a?.id, film=e.arrivalPose;
  const spring=id==='houndSpring'||id==='nightSpring', fall=id==='nightFall';
  const cut=id==='houndRend'||id==='houndHook'||id==='nightRake';
  const wind=a?.stage==='wind', live=a?.stage==='live', recover=a?.stage==='recover';
  const windup=wind?clamp(a.winded/a.wind):a?1:0;
  const swing=live?clamp(a.live/(a.duration||patterns[id].release)):recover?1:0;
  const rest=recover?clamp(1-a.left/a.recovery):0;
  const phase=e.phaseTime>0&&e.phase===2?clamp(1-e.phaseTime/e.leap):0;
  const bound=e.loping?clamp(e.loping.t/.831):0;
  // devour() takes off at .038 and reaches the lamp at .514.
  const travel=film?.push??(phase?clamp((phase-.038)/.476):bound|| (spring?swing:0));
  const flight=sin(PI*travel), attackLoad=spring?rise(windup,.02,.84)*(1-rise(swing,0,.19)):0;
  const load=film?.load??(phase?beat(phase,0,.038,.10):attackLoad);
  const brace=film?.land??(phase?beat(phase,.49,.555,.64)
    :spring||fall?beat((live?swing-1:recover?rest:-1),-.065,.083,.49):0);
  const stamp=fall?rise(windup,.81,1)*(1-rise(swing,0,.93)):0;
  const rear=fall?rise(windup,.04,.68)*(1-rise(windup,.82,1)):0;
  const throat=beat(phase,.48,.606,.666)+.66*beat(phase,.68,.786,.851);
  const snap=beat(phase,.60,.64,.715)+.73*beat(phase,.78,.823,.91);
  // The first bite finishes on the side from which the hook starts. The
  // blade crosses the centre line precisely at the first damaging tick.
  const hook=id==='houndHook', rake=id==='nightRake';
  const pull=cut?(hook?.64+.36*rise(windup,0,.53):rise(windup,.02,.57))*(1-rise(windup,.72,1)):0;
  const follow=cut?rise(swing,0,.88)*(1-(id==='houndRend'?.36:1)*rise(rest,0,.94)):0;
  const reach=cut?rise(windup,.73,1)*(1-rise(swing,.16,1)):0;
  const twist=e.next==='houndHook'?.64:((hook?-1:1)*(follow-pull));
  return {spring,fall,rake,windup,swing,rest,phase,bound,travel,flight,load,brace,stamp,rear,
    throat,snap,twist,reach,pull,follow};
}

// A paw, a cuff and all three claws are one rigid mesh. Solve the height of
// its hinge from the lower support of the sole, claws and upper joint. Merely
// rotating the pivot would drive the front claws a third of a metre into stone.
function leg(part,name,angle,lift,forward,side,plant,yaw=0) {
  const [x,h,z]=origins[name], c=cos(angle), s=sin(angle);
  const sole=(.18-h)*c-.221*s-Math.hypot(.189*c,.486*s);
  const claw=(.04-h)*c-.812*s-.013;
  const upper=-.393*c+.173*s-Math.hypot(.398*c,.394*s);
  const height=-Math.min(sole,claw,upper)-.009;
  // During loading, keep the toe planted while the shoulders move over it.
  const anchor=(h-.04)*s+.812*(1-c);
  part.position.set(x+side,height+lift,z+forward+anchor*plant);
  part.rotation.set(angle,yaw,0,'YXZ');
}

export function houndPose(e,root,m,t,walk,moving,down,reduced) {
  if(e.loping===undefined&&!e.arrivalPose){
    // A pooled actor can next be used for a title or a legacy cut.
    for(const name of ['HoundFrontL','HoundFrontR','HoundRearL','HoundRearR']){
      m[name].position.set(...origins[name]);
      m[name].rotation.set(0,0,0,'XYZ');
    }
    m.HoundSpine.position.set(0,1.116,0);
    return false;
  }
  const q=houndMotion(e), film=e.arrivalPose;
  const {spring,rake,windup,travel,flight,load,brace,stamp,rear,throat,snap,twist,reach,pull,follow}=q;
  const night=e.attack?.id==='nightSpring', bank=q.bound?e.flank*flight:0;
  const gait=e.attack||film||q.phase||q.bound?0:moving;
  const breath=reduced?0:sin(t*3.115+e.id);
  const listen=film?.listening||0, call=film?film.look*(1-film.stop):0;
  const raise=side=>spring?beat(windup,...(side>0?[.02,.133,.245]:[.31,.423,.535])):0;
  const liftR=raise(1), liftL=raise(-1), rock=liftR-liftL;
  const arch=flight*(1-2*travel), push=stamp+.75*brace;
  const lean=.20*twist-.138*rock+.19*bank+(night?.105*load:0);
  // A living quadruped takes recoil at the shoulders, not by tipping all
  // four toes through the floor. Leave the final fall to the shared rig.
  const recoil=clamp((e.recoil||0)/.219);
  if(e.hp!==0){
    root.rotation.x=root.rotation.z=0;
    // The cut has already shown a full-size animal landing on this spot.
    // Its initial wait still runs, without shrinking it back into a spawn.
    if(e.gather>0&&e.loping!==undefined)root.scale.setScalar(e.size);
  }
  m.HoundSpine.position.set(lean-.105*recoil,
    1.116+.024*breath+.087*gait*Math.abs(sin(walk))-.152*load-.143*push+
    .438*rear+.087*flight+.126*throat-.089*snap-.121*reach-.103*down,
    -.279*load+.112*flight+.191*brace-.195*rear+.268*reach+.095*snap-.145*recoil);
  m.HoundSpine.rotation.set(
    .105*load-.54*arch+.116*push-.414*rear-.164*throat+.13*snap+(rake?-.21:.105)*pull-.134*recoil+.063*down,
    .454*twist+.213*bank-.091*rock, .181*rock-.224*bank+.193*twist+(night?.164*load:0)-.128*recoil);
  m.HoundHead.rotation.set(
    -.125-.067*load+.22*arch-.28*rear-.08*push-.402*throat+.099*snap-.235*listen-
    .312*call+(rake?-.174:.09)*pull+.27*flight*(travel-.35)+.411*down,
    .527*twist-.195*bank+.158*listen-.24*rock+.331*recoil,
    -.113*twist+.162*listen-.194*rock+(night?-.255*load:0));
  m.HoundJaw.rotation.set(.106+.047*breath+.322*load+.42*flight+.72*rear+.835*throat+
    .611*call+.54*pull+.229*follow+.13*reach+.19*brace+.23*down,0,0);
  for(const [key,k] of sides){
    const mantle=m['Mantle'+key], lift=k>0?liftR:liftL;
    mantle.visible=e.collar>=(k<0?1:2);
    const hinge=q.phase?beat(q.phase,k<0?.62:.80,k<0?.636:.82,k<0?.738:.932):0;
    mantle.rotation.set(-.21*load-.21*rear,k*(.413*hinge+.165*flight+.19*rear),k*(.327*hinge+.11*push));
    const stride=sin(walk)*gait*k, spread=.09*load+.156*push+.159*rear+.211*flight;
    const lead=flight*(1+(night?-.213:.142)*k);
    const swipe=Math.max(0,k*twist);
    const front=-.66*stride-.874*lift-.75*lead-.65*rear-.34*swipe-.154*load+.069*push;
    const hind=.61*stride+flight*(.707+.16*k-.192*travel)-.216*load-.132*rear-.09*brace;
    leg(m['HoundFront'+key],'HoundFront'+key,front,
      .174*Math.max(0,stride)+.512*lift+.394*lead+.84*rear+.161*swipe,
      .233*reach+.163*swipe+.108*lead,k*spread+.12*bank,load+.6*push,
      k*(.55*flight+.306*rear+.244*swipe));
    leg(m['HoundRear'+key],'HoundRear'+key,hind,
      .16*Math.max(0,-stride)+.12*flight,
      -.159*flight-.09*brace,k*.49*spread-.173*bank,load+.84*rear);
  }
  for(let i=0;i<5;i++){
    const delay=i*.024, arc=sin(PI*clamp(travel-delay));
    const sway=reduced?0:sin(t*3.71-i*.613);
    m['HoundTail'+i].rotation.set(.07*sway+.112*load-.174*arc+.078*brace-.085*rear,
      .161*sway-.219*twist-.156*bank+.089*rock+(night?.139:-.096)*arc,0);
  }
  return true;
}
