// One small deforming cable in the playable dock. End points are the
// actual skiff rail and drug box, never camera-space or a new path rule.
import * as T from '../../vendor/three.min.js';
import {activeChronicle} from './chronicle.js';
import {hullWidth} from './well-boat.js';
import {clamp,sin,cos,PI} from '../land.js';
const fade=t=>{const q=clamp(t);return q*q*(3-2*q);};
export function mooringPose(s){
  const q=s.tide;
  if(!s.run||!activeChronicle(s)||q.relaying)return null;
  const shot=s.cut?.name==='kindle'?s.cut:null;
  if(s.cut&&!shot||shot&&shot.index>1)return null;
  if(q.route==='turn'){
    if(q.turns!==1||q.turn<=0||q.turn>228)return null;
    // The cord gives way on the same beat the loaded skiff pulls the crate
    // over the curb. The loose boat end recoils; it is not an obstacle.
    const elapsed=q.turn/432;
    const release=fade((elapsed-.302)/.17);
    return {strain:.3+.7*fade(elapsed*4.72),release};
  }
  const c=shot?shot.index===0?fade((shot.t-2.37)/.63)*.28:.28+.72*fade((shot.t-.27)/.5):0;
  return {strain:c,release:0};
}
export function cablePoint(a,b,u,strain,release=0){
  const slack=(.229-.167*strain)*4*u*(1-u);
  return {
    x:a.x+(b.x-a.x)*u+.067*sin(u*PI),
    y:a.y+(b.y-a.y)*u-slack-release*.476*u*u,
    z:a.z+(b.z-a.z)*u,
  };
}
export function mountMooring(scene,skiff,crate,mat){
  const dims=[16,7], [nr,ns]=dims,n=(nr+1)*ns,
    xyz=new Float32Array(n*3),normal=xyz.slice(),uv=new Float32Array(n*2),color=new Float32Array(n*4),
    ids=[];
  for(let row=0;row<=nr;row++)for(let side=0;side<ns;side++){
    const i=row*ns+side;uv.set([.81,.977],i*2);
    const twist=.91+.092*cos(side*2*PI/ns+row*1.15);
    color.set([.63*twist,.215*twist,.115*twist,1],i*4);
    if(row<nr){
      const next=row*ns+(side+1)%ns;
      ids.push(i,i+ns,next,next,i+ns,next+ns);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [k,data,w] of [['position',xyz,3],['normal',normal,3],['uv',uv,2],['color',color,4]])
    geo.setAttribute(k,new T.BufferAttribute(data,w));
  geo.setIndex(ids);
  const rope=new T.Mesh(geo,mat);
  rope.name='Opening cradle stay';rope.frustumCulled=false;rope.visible=false;scene.add(rope);
  const a=new T.Vector3(),b=new T.Vector3(),upperBinding=new T.Vector3(-.082,1.141,.128);
  return (s)=>{
    const f=mooringPose(s),seen=f&&skiff.visible&&crate.visible;
    rope.visible=!!seen;
    if(!seen)return false;
    // The scale baked into Ointment is not the scale of the socket on this
    // shot. Measure the red binding on the laid-out crate in world metres.
    const well=!s.cut&&s.tide?.voyage&&s.tide?.chronicle?.modern;
    if(well){
      // Gunwale bollard and the crossed band rotate independently as
      // the loaded case goes over the rim. Keep the film framing intact.
      skiff.localToWorld(a.set(.921*hullWidth,.723,.891));
      crate.localToWorld(b.set(-.082,.803,.13));
    }else{
      skiff.localToWorld(a.set(.794,2.16,2.184));
      b.copy(crate.position).add(upperBinding);
    }
    const theta=Math.atan2(b.z-a.z,b.x-a.x)+PI*.5, radius=well?.042:.031;
    const roller={x:-3.181,y:.338,z:35.013};
    if(well){
      const carried=cablePoint(a,b,.75,f.strain);
      const off=fade((35.811-b.z)/.751);
      for(const k of ['x','y','z'])roller[k]+=off*(carried[k]-roller[k]);
    }
    for(let row=0;row<=nr;row++){
      const x=row/nr,u=x*(1-.702*f.release);
      let p;
      if(well){
        // Lead over the real cheek roller on the wet side. The hook
        // leaves the roller only when the case has cleared the quay.
        p=u<.75?cablePoint(a,roller,u/.75,f.strain):
         cablePoint(roller,b,(u-.75)/.25,f.strain);
        p.y-=f.release*.476*u*u;
      }else p=cablePoint(a,b,u,f.strain,f.release);
      for(let side=0;side<ns;side++){
        const k=(row*ns+side)*3,t=side*2*PI/ns;
        const xx=cos(theta)*cos(t),zz=sin(theta)*cos(t),yy=sin(t);
        xyz[k]=p.x+radius*xx;xyz[k+1]=p.y+radius*yy;xyz[k+2]=p.z+radius*zz;
        normal[k]=xx;normal[k+1]=yy;normal[k+2]=zz;
      }
    }
    geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true;
    return true;
  };
}
