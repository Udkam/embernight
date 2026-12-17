import * as T from '../../vendor/three.min.js';
import {mix,PI} from '../land.js';

// One piece of real baked porcelain pivots with the horn until release,
// then follows the same continuous curve to the actual northern inlet.
const horn=new T.Vector3(),target=new T.Vector3(),rest=Object.freeze([.022,.552,.764]);
export function halfBowlPose(e,item){
 const {parts,root}=item,q=parts.KilnOxHalfBowl63;
 if(!q)return;
 const b=e.flueAct;
 q.visible=!!b;
 if(!b)return;
 q.position.set(...rest);
 q.rotation.set(.12+.31*b.bow,0,.211*b.shake,'YXZ');
 if(b.fall<=0)return;
 const head=parts.KilnOxHead;
 root.updateMatrixWorld(true);
 horn.set(...rest).applyMatrix4(head.matrixWorld);
 const f=b.fall;
 target.set(mix(horn.x,b.mouth.x+.464,f),mix(horn.y,.186,f)+.42*Math.sin(PI*f),mix(horn.z,b.mouth.y-.217,f));
 head.worldToLocal(target);q.position.copy(target);
 q.rotation.set(-.196+.82*f,.31*f,.211*b.shake+.51*f,'YXZ');
}
