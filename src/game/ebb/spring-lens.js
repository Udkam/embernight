import {Vector3} from '../../vendor/three.min.js';

const halfField=Math.tan(21*Math.PI/180);
const unit=x=>Math.max(0,Math.min(1,x));
const forward=new Vector3(),nearPoint=new Vector3(),farPoint=new Vector3();

// Keep the framing at the point of interest. Very short frames stop the
// dolly before it can run into the foreground.
export function springDistance(frame,weight=frame.vista||0){
  if(frame.shoulder&&frame.boom>0)return frame.boom;
  const end=Math.max(10,frame.h/(2*halfField));
  return 32+(end-32)*unit(weight);
}

// The director sets the pitch and bearing before each call. Leave the
// camera's normal orthographic settings intact for the next gameplay frame.
export function springLens(camera,frame,weight=frame.vista||0){
  const u=unit(weight);
  if(!u)return 32;
  const d=springDistance(frame,u);
  camera.getWorldDirection(forward);
  camera.position.set(frame.x,frame.y,frame.z).addScaledVector(forward,-d);
  camera.updateMatrixWorld();

  // At view depth s = -z, clip W = 1 + u*(s-d)/d. At the focus it is
  // always one, so a whole plane stays put as the distance scale changes.
  // Ease the far clip ahead of the reveal. Keep the near clip below the
  // bottom ray's intersection with flat ground even for a low pitch.
  const {w,h}=frame;
  const slope=u/d,base=1-u;
  const pitch=Math.max(0,-forward.y),rise=h*.5*Math.hypot(forward.x,forward.z);
  // A high aim point during the upward pan leaves the ground below it.
  const floorDepth=(d*pitch+Math.max(0,frame.clearance||0)-base*rise)/(pitch+slope*rise);
  const guard=Math.max(camera.near,Math.min((frame.shoulder?.076:.24)*d,.8*floorDepth));
  const near=camera.near+u*(guard-camera.near);
  const far=camera.far+(1-base**5)*(d+240-camera.far);
  // Map the two clipping planes to WebGL NDC depths -1 and +1.
  const wn=base+slope*near,wf=base+slope*far;
  const scale=(wn+wf)/(far-near);
  camera.projectionMatrix.set(
    2/w,0,0,0,
    0,2/h,0,0,
    0,0,-scale,-wn-scale*near,
    0,0,-slope,base
  );
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return d;
}

// The same ray works for the waterline, the deck and the player's aim
// height. Game y is scene z. Sky picks stop at the visible far plane.
export function springGround(camera,ndcX,ndcY,elevation=0){
  const a=nearPoint.set(ndcX,ndcY,-1).unproject(camera);
  const b=farPoint.set(ndcX,ndcY,1).unproject(camera);
  const dy=b.y-a.y;
  let t=Math.abs(dy)>1e-9?(elevation-a.y)/dy:1;
  if(camera.projectionMatrix.elements[11]!==0){
    // A low orthographic edge can start below the aim plane during a
    // tilt. Extend downward picks back to that plane, never across the map.
    if(t<0&&dy>0)t=1;
    t=Math.max(-1,Math.min(1,t));
  }
  return {x:a.x+t*(b.x-a.x),y:a.z+t*(b.z-a.z)};
}

// Canvas paths have no homogeneous clipping. An endpoint behind the eye
// must continue off the near edge, not mirror the line across the player.
// In front of the near plane use the exact same division as WebGL.
export function springProject(point,camera){
  const m=camera.projectionMatrix.elements;
  point.applyMatrix4(camera.matrixWorldInverse);
  point.w=m[11]*point.z+m[15];
  const w=Math.max(.042,point.w);
  point.x=point.x*m[0]/w;
  point.y=point.y*m[5]/w;
  return point;
}
