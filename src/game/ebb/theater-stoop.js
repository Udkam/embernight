import {crossings} from './delta.js';
import {gradeProfile} from './graded-path.js';
import {belowCarrier,shadowFloor} from './theater-yard.js';
import {bootSoleY} from '../tide/first-motion.js';
import * as T from '../../vendor/three.min.js';

const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
const grip=new T.Quaternion(),sweep=new T.Quaternion(),orientation=new T.Euler();
export function stoopDepth(p){
 if(!p||!(p.floor<-.44)||!belowCarrier(p.x,p.y,3.54)||
   Math.abs(p.floor-shadowFloor(p.y,p.x))>.059)return 0;
 const span=gradeProfile(crossings.PropsToApron.silk,p.x,p.y);
 // Lower the crown before the front foot reaches the timber. A stride
 // on top of this very same beam must never drive the lower pose.
 // The path first bends along the ramp. Do not bob once beside the
 // upper stage and then again at the actual mouth.
 const turn=ease((p.x-430.17)/1.52)*ease((446.29-p.x)/1.81);
 return turn*ease((-p.floor-.44)/.303)*ease((span.edge+3.04)/1.713);
}

// Applied to the freshly posed joints. The next ordinary pose restores
// every angle, even on a fast turn, interrupted swing, dash or reload.
export function stoopAtCarrier(p,actor){
 const t=stoopDepth(p);
 if(!t)return;
 const {root,parts:m}=actor;
 const lean=m.Mantle.rotation.x;
 const bend=(1.008+.08*lean-lean)*t;
 m.Mantle.rotation.x+=bend;
 m.Visor.rotation.x+=(-.24-m.Visor.rotation.x)*t;
 m.ArmR.rotation.x+=(-1.23-.87*m.ArmR.rotation.x)*t;
 m.ArmL.rotation.x-=bend*.54;
 // Turn the overhand arc into a low, flat draw. The hand is still
 // attached to the hilt and turns to the same side as the actual slash.
 const sword=m.Moonblade,cut=sword.rotation.y;
 grip.copy(m.Mantle.quaternion).multiply(m.ArmR.quaternion).invert();
 sweep.setFromEuler(orientation.set(-.045+.066*sword.rotation.x,
  cut+.72*m.Mantle.rotation.y+.49*m.ArmR.rotation.y,
  -.43+.72*sword.rotation.z,'YXZ'));
 sword.quaternion.slerp(grip.multiply(sweep),t);
 for(const leg of ['L','R']){
  const thigh=m['Thigh'+leg],shin=m['Shin'+leg];
  m['Silk'+leg].rotation.x+=t*(-.967-m['Silk'+leg].rotation.x);
  thigh.rotation.x+=t*(-.757-thigh.rotation.x*.63);
  shin.rotation.x+=t*(1.21-shin.rotation.x*.78);
  shin.updateWorldMatrix(true,false);
 }
 const stance=Math.min(bootSoleY(m.ShinL.matrixWorld.elements),bootSoleY(m.ShinR.matrixWorld.elements));
 root.position.y+=(p.floor+.017-stance)*t;
}
