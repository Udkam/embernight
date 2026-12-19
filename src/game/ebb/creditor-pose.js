import {clamp,direction,wrap} from '../land.js';
import {receiptKnots,stallAt} from './foil-layout.js';

const ease=n=>{const u=clamp(n);return u*u*(3-2*u);};
const desks=receiptKnots.map(p=>({x:stallAt[0]+p.x,y:stallAt[1]+p.y}));

// Each pan dips on its own saved mark. The left side of a world-space
// heading corresponds to negative local X on this forward-facing rig.
function pans(e){
 const arm=[0,0],fall=[0,0];
 for(const z of e.accounts?.beads||[]){
  if(z.owner!==e.id||z.verbBeat!==e.attack?.verbBeat||z.cut||z.t>=z.life)continue;
  const second=z.verbStep===2,i=(second?-1:1)*z.verbSide>0?1:0;
  if(second&&!z.verbThrown)continue;
  const left=z.wind-z.t;
  const raised=second?ease(1-left/.294):ease(z.t/(z.wind*.54));
  arm[i]=raised*ease((left+.016)/.112);
  if(z.verbThrown&&left<=0)fall[i]=ease(-left/.064+.19)*ease((z.life-z.t)/.11);
 }
 return {arm,fall};
}

export function poseCreditor(e,g,reduced=false){
 const body=g('Body'),head=g('Head'),scale=g('Plate'),pin=g('Spool');
 const a=e.attack,receipt=e.accounts;
 const strength=reduced?.8:1;
 const wind=a?.stage==='wind',live=a?.stage==='live',back=a?.stage==='recover';
 // A heavy palm needs to start its descent before the damaging frame.
 // Keep the pressure through release so the stamp does not pop between
 // the last wind pose and first contact at low frame rates.
 const lead=a?.id==='redSeal'?.109:.069;
 const strike=wind||live?ease((lead+(live?a.live:-a.left))/(lead+.047)):0;
 const load=(wind?ease((1-a.left/a.wind)/.6):live?1:0)*(1-strike);
 const follow=back?ease(a.left/a.recovery):0;
 const drop=wind||live?strike:follow;
 let pitch=0,turn=0,lean=0,balance=0,tip=0,reach=0,look=0;
 const arms=[[0,0,0],[0,0,0]];
 if(a?.id==='tallySeal'&&a.verbBeat){
  const {arm,fall}=pans(e);
  for(const i of [0,1]){
   const side=i?1:-1,up=arm[i],down=fall[i],weight=up+down;
   arms[i]=[-.84*up+.49*down,-side*.8*weight,side*(.13*up-.31*down)];
   balance+=side*(.42*up-.59*down);
   lean+=side*(.122*up-.196*down);
   pitch+=.18*down;reach+=.18*weight;
  }
 }else if(a?.id==='redSeal'){
  // Lift one palm clear of the brim, then stamp across the body.
  arms[1]=[-1.22*load+.48*drop,-.95*drop,.37*load];
  arms[0]=[.24*load,-.12*drop,-.47*load];
  turn=.38*load-.51*drop;balance=-.19*load+.27*drop;
 }else if(a?.id==='rushTill'){
  // Brace on both sides of the weighing beam before driving straight.
  const slide=live?ease(a.live/(a.duration||.367)):back?1:0;
  const thrust=drop*(1-.41*slide);
  pitch=-.21*load+.37*thrust;reach=.14*thrust;
  for(const i of [0,1])arms[i]=[.62*load-.16*thrust,(i?1:-1)*(.22*load-.49*thrust),0];
 }else if(a?.id==='tallySeal'){
  // Older battles can still throw the original three-shot fan.
  for(const i of [0,1])arms[i]=[-.52*load,(i?1:-1)*(-.43*load+.51*drop),(i?1:-1)*.29*drop];
  tip=-.38*load+.18*drop;
 }else if(receipt&&!a&&!e.phaseTime&&!e.transform&&!e.stagger){
  const {key,lift,stamp,index}=receipt;
  const open=e.stun>0?receipt.open*ease(e.stun/.15):0;
  if(desks[index])look=-clamp(wrap(direction(e,desks[index])-e.a),-1,1)*lift*(1-stamp);
  pitch=.16*lift+.46*open-.12*stamp;lean=.32*open;
  tip=.31*lift+.76*open;balance=.15*lift-.63*open;
  arms[0]=[.47*lift+.37*open-.29*stamp,0,-.46*lift-.64*open];
  arms[1]=[-.52*stamp+.63*open,0,0];
  if(key==='charged')arms[1][0]-=lift*.98;
  if(key==='brace')arms[1][2]+=lift*.63;
  if(key==='step'){arms[1][1]-=lift*.684;arms[1][0]+=lift*.318;}
  if(key==='form')arms[1][2]+=lift*.831;
  if(key==='quick')arms[1][1]-=.57*lift;
 }
 body.rotation.x+=strength*pitch;
 body.rotation.y+=strength*(turn+.17*look);
 body.rotation.z+=strength*lean;
 head.rotation.x+=strength*(pitch*.62+tip*.11);
 head.rotation.y+=strength*(.47*look-.26*turn);
 head.rotation.z-=strength*lean*.33;
 // The original balance pivot is inside the coat. Show the two actual
 // pans in front of the chest and reset the hat pin on every draw.
 scale.position.set(.035,.056,.485+strength*reach);
 scale.rotation.set(strength*tip,0,strength*balance,'YXZ');
 pin.rotation.set(0,0,-strength*lean*.22);
 for(const [i,suffix] of [[0,'L'],[1,'R']]){
  const hand=g('Arm'+suffix),[x,y,z]=arms[i];
  hand.rotation.x+=strength*x;hand.rotation.y+=strength*y;hand.rotation.z+=strength*z;
 }
}
