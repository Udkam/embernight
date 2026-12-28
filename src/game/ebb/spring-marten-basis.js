// The source puppet names the arm on +X "R". In the game it faces +Z
// with +Y up, so the animal's right (forward cross up) is actually -X.
// Reflect in the travelling plane *before* posing any contacts. Use the
// same parent for the skin, the live handle, ghosts and resampled cuts.
export function travellingFrame(root,size,face){
  root.scale.set(-size,size,size);
  if(face&&face.scale.x>0)fitVisor(face);
}

// Keep the nick on the original ear. The mask and both eye sockets are
// rigid children of Visor. The smaller silhouette exposes the collar,
// elbows and weight shift without changing the feet or gameplay radius.
function fitVisor(face){
  const size=.865;
  face.scale.set(-size,size,size);
  face.position.y-=.047;
}

// Three decomposes a reflected frame as Q S, where S negates X. Convert
// rotations measured against that frame by S R S, axial vectors by -S.
export function localTurn(q,sign){
  q.y*=sign;q.z*=sign;
  return q;
}
export function localPoint(v,sign){
  v.x*=sign;
  return v;
}

// Positions and the world bearing stay in game space. Lateral *dynamics*
// alone are projected into the puppet's axes. Never alter recorded history.
export function bodyAxes(q){
  for(const key of ['turn','lateral','bank','focus','torque','drag','stepLead','weightLead','weightBank'])
    if(q[key])q[key]=-q[key];
  if(q.launch)q.launch={...q.launch,side:-q.launch.side};
  if(q.impact)q.impact={...q.impact,across:-q.impact.across,catchSide:-q.impact.catchSide};
  if(q.skid)q.skid={...q.skid,across:-q.skid.across,catchSide:-q.skid.catchSide};
  return q;
}
