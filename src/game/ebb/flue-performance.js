import * as T from '../../vendor/three.min.js';
import {mix,PI,areas,clamp} from '../land.js';
import {flueBowlRest,flueBowlReleased} from './flue-floor.js';

// One piece of real baked porcelain pivots with the horn until release,
// then follows the same continuous curve to the actual northern inlet.
const end=new T.Quaternion(),parent=new T.Quaternion(),floorAngles=new T.Euler(),bowlScale=new T.Vector3(),horn=new T.Vector3(),target=new T.Vector3(),rest=Object.freeze([.022,.552,.764]);
export function halfBowlPose(e,item){
 const {parts,root}=item,q=parts.KilnOxHalfBowl63;
 if(!q)return;
 const b=e.flueAct;
 q.visible=!!b&&!flueBowlReleased(b);
 if(!q.visible)return;
 q.position.set(...rest);q.scale.setScalar(1);
 q.rotation.set(.12+.31*b.bow,0,.211*b.shake,'YXZ');
 if(b.fall<=0)return;
 const head=parts.KilnOxHead;
 root.updateMatrixWorld(true);
 horn.set(...rest).applyMatrix4(head.matrixWorld);
 const f=b.fall;
 const w=flueBowlRest,o=areas.Flue;
 target.set(mix(horn.x,o.x+w.x,f),mix(horn.y,w.height,f)+.42*Math.sin(PI*f),mix(horn.z,o.y+w.y,f));
 head.worldToLocal(target);q.position.copy(target);
 q.rotation.set(-.196+.82*f,.31*f,.211*b.shake+.51*f,'YXZ');
 floorAngles.set(w.pitch,w.yaw,w.roll,'YXZ');
 q.parent.getWorldQuaternion(parent);
 end.setFromEuler(floorAngles).premultiply(parent.invert());
 const finish=clamp((f-.64)/.36);
 const match=finish*finish*(3-2*finish);
 q.quaternion.slerp(end,match);
 q.parent.getWorldScale(bowlScale);
 q.scale.set(mix(1,1/bowlScale.x,match),mix(1,1/bowlScale.y,match),mix(1,1/bowlScale.z,match));
}
