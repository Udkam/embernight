import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

const {sin,cos,PI,hypot,min,max,abs}=Math;
const blend=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t){
 const u=min(1,max(0,(t-a)/(b-a)));
 return u*u*(3-2*u);
}

// One primary. Each half has its own taper, raised fold and partings. A
// parting ends inside the vane instead of cutting right across the shaft.
// Coordinates run from the hollow quill to the inked end of the feather.
function primary(){
 const points=[],faces=[];
 function row(cols,join){
  if(!join)return;
  const k=points.length-cols*2;
  for(let v=k;v<k+cols-1;v++)faces.push(v,v+1,v+cols,v+cols,v+1,v+cols+1);
 }
 for(const side of [-1,1]){
  const n=32,wide=side===1;
  const cuts=wide?[5,12,20,23,26]:[3,8,16,22,24];
  for(let i=0;i<=n;i++){
   const part=cuts.includes(i),u=i/n;
   const w=(wide?.236:.171)*sin(PI*u)**.71*(1.26-.59*u);
   for(let k=0;k<=(part?1:0);k++){
    const notch=part?(k?1:-1)*(.012+.009*sin(i*2.34)):0;
    for(const r of [0,.32,.76,.935,1]){
     const v=r*w*side;
     const along=.126+.874*u+(wide?.205:.162)*r*sin(PI*u)+notch*ease(.32,1,r);
     const band=along+.045*r*r-.058*r*side;
     const ink=band>.821,gold=band>.784;
     const rim=r===1;
     const color=rim?0x435467:ink?(r>.76?0x273550:0x415472):
       gold?0xf2c679:wide?(r<.32?0xe9dec0:r>.76?0xf3ebdd:0xfffbef):
       (r<.32?0x928f90:r>.76?0xd4dce7:0xe9ebea);
     points.push({along,v,h:-.049*r*r+.013*sin(PI*r),color,
      shade:part&&!k&&r>.32?.74:1-.073*(i%3===1)*r});
    }
    row(5,i>0&&k===0);
   }
  }
 }
 // A slightly round reed, thick at the cut end, tapering to gold.
 for(let i=0;i<=24;i++){
  const along=i/24,w=.022*(1-.83*along);
  for(const r of [-1,0,1]){
   const color=along<.135?0xe1c189:along>.72?0xf3c277:0xc18e43;
   points.push({along,v:r*w,h:.009+w*(1-abs(r)),color,shade:r===1?.56:1});
  }
  row(3,i>0);
 }
 return {points,faces};
}

// Airborne light, vanes and shaft share one buffer. Work in metres about
// the ridge, before adding the possibly very large page offset.
export function makePlume(group,light){
 const leaf=primary(),g=new BufferGeometry(),capacity=leaf.points.length+256;
 const xyz=new BufferAttribute(new Float32Array(3*capacity),3).setUsage(DynamicDrawUsage);
 const ink=new BufferAttribute(new Float32Array(4*capacity),4).setUsage(DynamicDrawUsage);
 const pull=new BufferAttribute(new Float32Array(capacity),1).setUsage(DynamicDrawUsage);
 const index=new BufferAttribute(new Uint16Array(leaf.faces.length+1280),1).setUsage(DynamicDrawUsage);
 g.setAttribute('position',xyz);g.setAttribute('pigment',ink);
 g.setAttribute('followWick',pull);g.setIndex(index);g.setDrawRange(0,0);
 const mat=light?.material()??new ShaderMaterial();
 const delta=new Vector3(),anchor=new Vector3();
 Object.assign(mat,{side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,
  depthWrite:false,vertexColors:false,toneMapped:false,uniforms:{wickDelta:{value:delta}},
  vertexShader:`
   attribute vec4 pigment;
   attribute float followWick;
   uniform vec3 wickDelta;
   varying vec4 tint;
   void main(){
    tint=pigment;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position+followWick*wickDelta,1.);
   }`,
  fragmentShader:`
   varying vec4 tint;
   void main(){ gl_FragColor=tint; }`});
 const mesh=new Mesh(g,mat);
 mesh.name='ScrollFlightFeather';mesh.renderOrder=3;mesh.layers.set(paintOnlyLayer);
 mesh.frustumCulled=false;mesh.visible=false;
 group.add(mesh);
 let n,m,wick,carrier,needed;
 // The stage draws before hangLantern finishes the left paw. Sample the
 // actual bowl after all poses, once the scene has its world matrices.
 mesh.onBeforeRender=(_,scene)=>{
  delta.setScalar(0);
  if(!needed)return;
  wick??=scene.getObjectByName(carrier)?.getObjectByName('LampCalyx');
  if(!wick?.parent?.visible||!wick.parent.parent?.visible)return;
  delta.set(0,-.271,0).applyMatrix4(wick.matrixWorld).sub(anchor);
 };
 function begin(s,q,lamp){
  const rig=s.tide?.route==='turn'?'ServiceLamp':'TideWick';
  if(carrier!==rig){carrier=rig;wick=null;}
  n=m=0;needed=false;
  const p=q.pass;
  mesh.position.set(p.x,0,p.z);
  anchor.set(q.ox+p.x+lamp.x,lamp.y,q.oz+p.z+lamp.z);
 }
 function vertex(x,y,z,c,a,light=1,follow=0){
  xyz.setXYZ(n,x,y,z);pull.setX(n,follow);
  if(follow)needed=true;
  ink.setXYZW(n++,(c>>16)*light/255,((c>>8)&255)*light/255,(c&255)*light/255,a);
 }
 function feather(x,y,z,yaw,pitch,roll,flex,scale,alpha,follow,bed){
  const tx=cos(yaw),tz=sin(yaw),up=sin(pitch),flat=cos(pitch),turn=cos(roll),face=sin(roll);
  const shade=.902+.093*turn;
  const first=n;
  let clear=0;
  for(const id of leaf.faces)index.array[m++]=id+n;
  for(const point of leaf.points){
   const {along,v,h,color}=point;
   const u=along-.51,rim=sin(PI*along),bend=flex*u*u;
   const shaft=1.39*u,across=v+.071*rim+.031*u;
   const crown=h+.033*rim+bend;
   const side=across*turn-crown*face,high=across*face+crown*turn;
   const ahead=shaft*flat-high*up;
   const px=x+scale*(ahead*tx-side*tz),py=y+scale*(shaft*up+high*flat);
   const pz=z+scale*(ahead*tz+side*tx);
   if(bed)clear=max(clear,bed(px+mesh.position.x,pz+mesh.position.z)+.026-py);
   vertex(px,py,pz,color,alpha,shade*point.shade,follow);
  }
  // Even a gently sloping sheet can swallow the narrow end of the quill.
  // Raise the whole vane together rather than flattening it on the crease.
  if(clear)for(let k=first;k<n;k++)xyz.setY(k,xyz.getY(k)+clear);
 }
 // The edge is translucent ochre. The thin, off-centre ridge carries
 // the light, following the tangent of the stroke as the lens moves.
 const across=[-1,-.28,-.085,.075,.31,1],weight=[0,.36,.997,.997,.46,0];
 const tint=[0xaa6939,0xefaa50,0xffdd83,0xfff5cf,0xffd782,0xd99549];
 const a={x:0,y:0,z:0},b={x:0,y:0,z:0};
 function stroke(f,curve,lo,hi,width,alpha){
  if(alpha<.004||hi-lo<.003)return;
  const yaw=f.theta||0,phi=f.phi??.58;
  const cx=sin(yaw)*cos(phi),cy=sin(phi),cz=cos(yaw)*cos(phi);
  const steps=f.quality===0?21:36;
  for(let i=0;i<=steps;i++){
   const u=i/steps,t=blend(lo,hi,u);
   curve(a,t);curve(b,t+.003);
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
   const sx=cy*dz-cz*dy,sy=cz*dx-cx*dz,sz=cx*dy-cy*dx;
   const r=sin(PI*u)**.63,k=width*r*(.44+u*1.07)/max(.00001,hypot(sx,sy,sz));
   const start=n;
   for(let j=0;j<6;j++){
    const off=k*across[j];
    vertex(a.x+sx*off,a.y+sy*off,a.z+sz*off,tint[j],weight[j]*alpha*(.24+.76*r),1,a.follow);
   }
   if(i)for(let j=start;j<start+5;j++){
    index.array[m++]=j-6;index.array[m++]=j-5;index.array[m++]=j;
    index.array[m++]=j;index.array[m++]=j-5;index.array[m++]=j+1;
   }
  }
 }
 function hide(){mesh.visible=false;g.setDrawRange(0,0);}
 function flush(){
  g.setDrawRange(0,m);mesh.visible=!!m;
  if(!m)return;
  for(const v of [xyz,ink,pull,index]){
   v.clearUpdateRanges();v.addUpdateRange(0,v===index?m:n*v.itemSize);v.needsUpdate=true;
  }
 }
 return {begin,feather,stroke,hide,flush};
}
