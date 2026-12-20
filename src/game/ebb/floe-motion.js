import {lowerMoves} from './cast.js';
import {lakeFight,foxReturn} from './floe-cue.js';

const {min,max,PI,sin}=Math;
const ease=x=>{const u=min(1,max(0,x));return u*u*(3-2*u);};
const owner={foxStep:'Fox',foxFeint:'Fox',slideOtter:'Otter',biteOtter:'Otter'};

// The twin tail, lowered nose and forefeet follow the real attack clock.
// A wall can shorten a slide; do not play the nominal animation length.
export function iceStride(e){
 const a=e.attack;
 if(!e.hp||!a||owner[a.id]!==e.model||e.stun||e.stagger||e.gather>0)return;
 const wind=a.stage==='wind',live=a.stage==='live',fall=a.stage==='recover';
 if(!wind&&!live&&!fall)return;
 const load=wind?min(1,a.winded/a.wind):1;
 const t=live?min(1,a.live/(a.duration||lowerMoves[a.id].release)):wind?0:1;
 const back=fall?max(0,1-a.left/a.recovery):0;
 const coil=ease(load/.87)*(1-ease(t/.32));
 const out=ease(t/.31)*(1-ease(back/.81));
 const check=sin(PI*ease(back/.829));
 const drive=sin(PI*t);
 return {id:a.id,coil,out,check,drive,t,back,load,pounce:live};
}

// Rotations on the quadrupeds' wrists are not reset by the walking
// cycle. Leave the other rooms' idle pose intact when a model is reused.
const changed=new WeakSet();
function low(m){
 const p=m.geometry?.attributes.position;
 if(!p)return Infinity;
 const t=m.matrixWorld.elements;
 let h=Infinity;
 for(let i=0;i<p.count;i++)h=min(h,t[1]*p.getX(i)+t[5]*p.getY(i)+t[9]*p.getZ(i)+t[13]);
 return h;
}
function land(e,item,air,w){
 const {root,parts:m}=item,n=e.model;
 root.updateWorldMatrix(true,true);
 let toe=Infinity;
 for(const k of ['LegL','LegR','ArmL','ArmR','Body','Head','Tail','TailL','TailR']){
  if(m[n+k])toe=min(toe,low(m[n+k]));
 }
 if(Number.isFinite(toe))root.position.y+=((e.floor||0)+(e.z||0)+.014+air-toe)*w;
}

function fox(s,e,m,q,quiet){
 const {coil,out,check,drive,t,back}=q;
 const tail=q.id==='foxFeint',side=e.flank<0?-1:1;
 // The red attack gathers both brushes on one side, then pulls the hip
 // through the sweep. The muzzle stays on the committed line of sight.
 const hip=tail?side*(1.049*coil-.911*out+.18*check):0;
 const drop=tail?.084*coil:.268*coil+.143*check;
 const sit=foxReturn(s,e)?sin(PI*ease((back-.228)/.772)):0;
 const body=m.FoxBody;
 body.scale.set(1+.09*drop,1-drop,1+.163*drive-.13*drop);
 body.rotation.set(.155*coil-.182*drive+.309*check-.238*sit,hip,tail?-.147*hip:.029*check,'YXZ');
 m.FoxHead.rotation.set(-.201*coil+.115*drive-.292*check-.114*sit,-.88*hip,.16*hip,'YXZ');
 for(const [k,n] of [[-1,'L'],[1,'R']]){
  const arm=m['FoxArm'+n],leg=m['FoxLeg'+n],flag=m['FoxTail'+n];
  arm.rotation.x=(tail?-.453:-.243)*coil-1.02*drive+.273*check-.57*sit;
  leg.rotation.x=.51*coil+.899*drive-.327*check+.29*sit;
  arm.rotation.z=k*(.209*coil+.127*drive+.246*check);
  // A dive splits the brushes like a fork. The recovery folds them
  // together and points the tips up only if a real return is pending.
  flag.rotation.set(tail?.388*coil+.55*drive+.32*out:
    .234*coil-.46*drive+.174*check+.721*sit,
   tail?.737*hip-k*.089*out:k*(-.716*coil+.024*drive-.273*check+.073*sit),
   k*(.214*coil-.193*drive),'YXZ');
 }
 return tail?.067*drive:(quiet?.119:.394)*drive*(1.12-.28*t);
}

function otter(m,q,quiet){
 const {coil,out,drive,check}=q,slide=q.id==='slideOtter';
 // A belly slide launches with the paws forward and a low straight
 // rudder. A bite stands upright first, leaving the chest and jaw open.
 const flatten=slide?.21*coil+.24*out:.098*check;
 const body=m.OtterBody;
 body.scale.set(1+.12*flatten,1-flatten,1+.189*drive);
 body.rotation.set(slide?.124*coil-.118*drive+.22*check:-.719*coil+.309*out-.113*check,0,0);
 m.OtterHead.rotation.set(slide?-.233*coil-.149*out:.173*coil+.225*drive-.135*check,0,0);
 m.OtterTail.rotation.set(slide?.453*coil+.369*drive+.473*check:.79*coil+.193*out,
  slide?.16*coil-.351*check:.117*drive,0);
 for(const [k,n] of [[-1,'L'],[1,'R']]){
  const arm=m['OtterArm'+n],leg=m['OtterLeg'+n];
  arm.rotation.x=slide?-.478*coil-1.282*out+.573*check:-.83*coil+.217*out;
  leg.rotation.x=slide?.159*coil+1.186*out-.447*check:.839*coil-.268*out;
  arm.rotation.z=k*(slide?.524*coil+.183*drive+.454*check:.31*coil+.267*drive);
 }
 return slide?0:(quiet?.034:.146)*drive;
}

export function poseIcePaws(s,e,item,quiet){
 const m=item.parts,n=e.model;
 if(changed.delete(item)){
  m[n+'ArmL'].rotation.z=m[n+'ArmR'].rotation.z=0;
  if(n==='Otter')m.OtterTail.rotation.set(0,0,0);
 }
 if(!lakeFight(s))return;
 const q=iceStride(e);
 if(!q)return;
 changed.add(item);
 const air=n==='Fox'?fox(s,e,m,q,quiet):otter(m,q,quiet);
 land(e,item,air,ease(q.load/.223)*(1-ease((q.back-.77)/.23)));
}
