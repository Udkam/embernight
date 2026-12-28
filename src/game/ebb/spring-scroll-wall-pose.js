import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {passHalfWidth} from './spring-scroll-terrain.js';

const {abs,min,max}=Math;
const ease=(a,b,x)=>{const w=min(1,max(0,(x-a)/(b-a)));return w*w*(3-2*w);};
const at=new Vector3(),qInv=new Quaternion(),axis=new Vector3();

// A ray down and out across the bank stays well-conditioned at both
// the sloped toe and the steep side. In this frame y + u is constant
// along the ray. A negative gap is inside the solid rock.
const projected=new WeakMap();
function bank(tile,p,side){
 const g=tile.rock.mesh.geometry,ids=g.index.array,pos=g.attributes.position;
 const prev=projected.get(g),end=min(ids.length,g.drawRange.count);
 if(prev&&prev.ver===pos.version&&prev.ids===g.index.version&&end===prev.end&&
    side===prev.side&&prev.x===p.x&&prev.z===p.z)return prev.faces;
 const x0=tile.root.position.x-p.x,z0=tile.root.position.z-p.z;
 const xyz=prev?.xyz?.length===pos.count*3?prev.xyz:new Float32Array(pos.count*3);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)+x0,z=pos.getZ(i)+z0,u=side*(p.ux*x+p.uz*z);
  xyz[3*i]=u;xyz[3*i+1]=p.nx*x+p.nz*z;xyz[3*i+2]=pos.getY(i)+u;
 }
 const faces=[];
 for(let i=0;i<end;i+=3){
  const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3;
  const u=xyz[a],v=xyz[a+1],y=xyz[a+2];
  if(min(u,xyz[b],xyz[c])>passHalfWidth+1.72||max(u,xyz[b],xyz[c])<passHalfWidth-.01)continue;
  const dv=xyz[b+1]-v,dh=xyz[b+2]-y,ev=xyz[c+1]-v,eh=xyz[c+2]-y;
  const area=dv*eh-ev*dh;
  if(abs(area)<1e-7)continue;
  faces.push({u,v,y,lo:min(v,xyz[b+1],xyz[c+1]),hi:max(v,xyz[b+1],xyz[c+1]),
   a:eh/area,b:-ev/area,c:-dh/area,d:dv/area,f:xyz[b]-u,h:xyz[c]-u});
 }
 projected.set(g,{ver:pos.version,ids:g.index.version,x:p.x,z:p.z,side,end,xyz,faces});
 return faces;
}

function gap(faces,u,v,y){
 let near=1.1;
 if(u<passHalfWidth-.55)return near;
 for(const t of faces){
  if(v<t.lo||v>t.hi)continue;
  const x=v-t.v,z=y+u-t.y,l=x*t.a+z*t.b,r=x*t.c+z*t.d;
  if(l>=0&&r>=0&&l+r<=1)near=min(near,t.u+t.f*l+t.h*r-u);
 }
 return near;
}

// Pivots stay on the original chain. The hook and the pads turn together.
const local=new Vector3(),rotation=new Quaternion();
function pivot(bone,axis,angle){
 const frame=bone.parent.getWorldQuaternion(qInv).invert();
 local.copy(axis).applyQuaternion(frame);
 if(bone.parent.matrixWorld.determinant()<0){local.y*=-1;local.z*=-1;}
 bone.quaternion.premultiply(rotation.setFromAxisAngle(local,angle));
}

// Follow the moving Stream/Flare pivot used by bendTail in spring-rig.
const track=new Vector3(),hinge=new Vector3();
function bend(joint,tip,offset,angle){
 pivot(joint,axis,angle);
 const path=tip.userData.tailCentres,w=tip.morphTargetInfluences,keys=tip.morphTargetDictionary;
 const d=at.fromArray(path,offset+3).multiplyScalar(w[keys.Stream])
  .addScaledVector(local.fromArray(path,offset+6),w[keys.Flare]);
 joint.position.fromArray(joint.userData.rest).add(d).sub(d.applyQuaternion(joint.quaternion));
}

const edge=[[0,.498,1.801],[.021,.33,1.708],[0,.21,1.609],[0,.109,1.474],[0,.075,1.328]];
function bladeGap(blade,clearance){
 let hook=1.1;
 for(const point of edge){
  at.fromArray(point).applyMatrix4(blade.matrixWorld);
  hook=min(hook,clearance());
 }
 return hook;
}
function foldArm(m,angle){
 pivot(m.ArmR,axis,.29*angle);
 pivot(m.ForearmR,axis,.37*angle);
 pivot(m.WristR,axis,.34*angle);
}

export function poseScrollWall({root,parts:m},q,body,tiles){
 const p=q?.pass;
 if(!tiles||p?.sides!==3||q.combat||q.signing||!body||body.stun||body.hurt)return;
 const x=q.x-p.x,z=q.z-p.z,u=x*p.ux+z*p.uz,v=x*p.nx+z*p.nz,side=Math.sign(u);
 if(abs(u)<.24||abs(u)>1.81||abs(v)>p.r+1)return;
 const tile=tiles(q).find(t=>t.i===p.i&&t.j===p.j);
 if(!tile?.rock?.mesh?.visible)return;
 // The cut and actor can lie on different 48 m pages. Work in logical
 // metres relative to the same ridge, including immediately after loading.
 const faces=bank(tile,p,side);
 const X=x-root.position.x,Z=z-root.position.z;
 function clearance(du=0,dy=0){
  const dx=at.x+X,dz=at.z+Z;
  return gap(faces,side*(p.ux*dx+p.uz*dz)+du,p.nx*dx+p.nz*dz,at.y+dy);
 }
 const fade=ease(.24,.68,abs(u))*(1-ease(1.42,1.81,abs(u)))*(1-ease(p.r-.3,p.r+1,abs(v)));
 const right=axis.set(1,0,0).applyQuaternion(root.quaternion);
 const sign=Math.sign(root.scale.x);
 const facing=sign*side*(p.ux*right.x+p.uz*right.z);
 const inward=side*(p.uz*right.x-p.ux*right.z);
 root.updateMatrixWorld(true);
 // A flat returning blade reaches about one metre from the grip. Check
 // that arc as well as the posed edge, so the forearm leads the snap
 // out of the dash. Limit the lift when the point is beside the mask.
 const hook=bladeGap(m.Moonblade,clearance);
 at.setFromMatrixPosition(m.WristR.matrixWorld);
 const lead=clearance(1,-.06);

 const motion=at.fromArray(edge[0]).applyMatrix4(m.Moonblade.matrixWorld)
  .sub(axis.setFromMatrixPosition(m.WristR.matrixWorld));
 const height=motion.y,forward=motion.applyQuaternion(qInv.copy(root.quaternion).invert()).z;
 const reach=ease(p.r+.27,p.r-1.19,abs(v));
 // The wrist's return arc stays close to the rock as the blade turns
 // past vertical. Hold the elbow through that brief gap at the tip.
 const alert=min(hook,lead*.94+hook*.06);
 const guard=max(ease(.46,-.34,alert),.82*ease(.54,.18,lead));
 const bendIn=ease(.16,.37,inward)*ease(.85,.4,height);
 // As the right wrist comes back past the hip the inside of the hook
 // sweeps the sloping bank. Tuck a little further on this return only.
 const tuck=.19*ease(-.09,-.36,forward);
 const close=1+(.118+.115*bendIn+tuck)*ease(-.15,-.44,lead)*ease(.98,1.21,abs(u));
 const limit=.942-.66*height+.54*ease(.12,-.19,forward)+.2*bendIn+tuck;
 // poseMarten extends the hook from .544 to 1 for cuts and to .861
 // for a guard. Hand the wrist back in proportion to that actual pose.
 const free=max(0,min(1,1-(m.Moonblade.scale.x-.544)/(body.swing ? .456 : .317)));
 const weight=fade*ease(0,1,free)*reach*ease(-.51,.78,facing)*min(guard*close,limit);

 // On a steering reversal the tip may be on either side of the hip.
 // Use the skinned surface facing the bank to find the curl axis. A
 // weighted patch avoids swapping directions at a triangle seam.
 let white=1.1;
 const tail=m.WhiteTip;
 tail.skeleton.update();
 const tip=track.set(0,0,0),base=hinge.setFromMatrixPosition(m.Brush.matrixWorld);
 for(let k=0;k<tail.geometry.attributes.position.count;k+=4){
  tail.getVertexPosition(k,at).applyMatrix4(tail.matrixWorld);
  const d=clearance();
  if(d<.46)tip.addScaledVector(at.sub(base),(.46-d)**2);
  white=min(white,d);
 }
 // The hips settle before the long idle tail sweep has finished. A deeply
 // pressed tip needs another small fold, even on a fresh checkpoint pose.
 const tuckTip=.061*ease(-.32,-.45,white)+.12*ease(-.4,-.54,white);
 const curl=fade*ease(.408,-.35,white)*(.62+.126*ease(.71,.95,facing)+tuckTip);
 if(curl>0){
  // Fold around the hip. A vertical flick alone would sweep through
  // the porcelain mask once the shoulders settle at a stop.
  axis.crossVectors(tip,at.set(-side*p.ux,.96,-side*p.uz));
  axis.y*=16;
  axis.normalize();
  pivot(m.Brush,axis,.44*curl);
  bend(m.Tail01,tail,0,.32*curl);
  bend(m.Tail02,tail,9,.24*curl);
  // The wall fold can bring the tuft around the ear while the hip
  // settles. Lift only the last bend, using the moving flower socket
  // to find the direction away from the shell on either bank.
  if(curl>.12){
   m.Blossom.updateWorldMatrix(true,false);
   at.setFromMatrixPosition(m.Blossom.matrixWorld);
   tip.copy(at).sub(base.setFromMatrixPosition(m.Tail03.matrixWorld));
   at.sub(base.setFromMatrixPosition(m.RiceGlaze.matrixWorld));
   const avoid=ease(.80,.66,at.length())*ease(.12,.66,curl);
   if(avoid>0&&axis.crossVectors(tip,at).lengthSq()>1e-9){
    axis.normalize();
    bend(m.Tail03,tail,18,.19*avoid);
   }
  }
 }
 if(weight>0){
  axis.set(-.42-.18*ease(.1,.43,height),-1.35*sign,.43*sign).applyQuaternion(root.quaternion);
  const a=weight*axis.length();axis.normalize();
  foldArm(m,a);
  // On the backswing the tip can start clear, then the folded wrist
  // steers the inside edge into the bank. Measure that actual second
  // position. Leave room for the bevel and yield to the attack as above.
  if(forward<-.2&&weight>.25){
   m.Moonblade.updateWorldMatrix(true,false);
   const remaining=.063-bladeGap(m.Moonblade,clearance);
   if(remaining>0)foldArm(m,min(.62,2.11*remaining)*ease(.25,.82,weight)*ease(-.2,-.56,forward));
  }
 }
}
