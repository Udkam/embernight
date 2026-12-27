import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,
 NormalBlending,ShaderMaterial,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

// One folded brush stroke per slot. The two halves share the raised rib.
// Each slot costs 27 vertices, 32 triangles. No indices change at runtime.
const slots=[20,36,48],steps=8,stride=(steps+1)*3,indices=steps*12;
const profile=Array.from({length:steps+1},(_,j)=>{
 const u=j/steps,bow=4*u*(1-u);
 return {u,bow,span:bow**.72*(.68+.62*u)};
});

export function gardenBatch(root,light,stanceOnly=false){
 const count=(stanceOnly?3:slots[2])*stride,geo=new BufferGeometry(),index=[];
 const xyz=new BufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage);
 const ink=new BufferAttribute(new Float32Array(count*4),4).setUsage(DynamicDrawUsage);
 for(let start=0;start<count;start+=stride){
  for(let j=0;j<steps;j++){
   const k=start+j*3;
   index.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4);
  }
 }
 geo.setIndex(index);geo.setAttribute('position',xyz);geo.setAttribute('pigment',ink);
 const {mesh,body}=inkSurface(root,light,geo,stanceOnly?'SpringStance':'GardenVfx');
 let n=0,limit=0;
 function begin(p,q,reduced,front){
  n=0;limit=stanceOnly?3:reduced?12:slots[q];
  body.set(p.x,(p.floor||0)+(p.z||0)+1.15,p.y,front?0:1);
 }
 // Coordinates follow the game (x, y, elevation). Bend is the sideways
 // deflection at mid-stroke. Arch bows the stroke vertically, so a
 // splash can leave the surface and fall back in the same strip.
 function leaf(x,y,h,a,length,rise,width,bend,dye,alpha,arch=0,relief=1){
  if(n>=limit||alpha<.006)return;
  const c=Math.cos(a),s=Math.sin(a);
  let k=n++*stride;
  for(let j=0;j<=steps;j++){
   const {u,bow,span}=profile[j],l=length*u,w=width*span;
   const dx=x+c*l-s*bend*bow,dy=y+s*l+c*bend*bow,z=h+rise*u+arch*bow;
   xyz.setXYZ(k,dx+s*w,z,dy-c*w);
   xyz.setXYZ(k+1,dx+s*w*.21,z+w*.64*relief,dy-c*w*.21);
   xyz.setXYZ(k+2,dx-s*w,z+w*.13*relief,dy+c*w);
   for(let r=0;r<3;r++){
    const rgb=dye[r],opacity=alpha*(.26+.74*bow)*(r===1?1:.83);
    ink.setXYZW(k++,(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255,opacity);
   }
  }
 }
 function flush(){
  mesh.visible=n>0;
  geo.setDrawRange(0,n*indices);
  for(const attr of [xyz,ink]){
   attr.clearUpdateRanges();
   if(n)attr.addUpdateRange(0,n*stride*attr.itemSize);
   attr.needsUpdate=!!n;
  }
 }
 return {begin,leaf,flush,hide(){mesh.visible=false;geo.setDrawRange(0,0);}};
}

// The stage owns disposal. Only the main colour pass sees the ink. A
// view-space mask protects the hero from nearer fragments in both batches.
function inkSurface(root,light,geo,name){
 const body=new Vector4();
 const mat=light?.material()??new ShaderMaterial();
 Object.assign(mat,{
  side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,
  depthWrite:false,blending:NormalBlending,vertexColors:false,
  uniforms:{hero:{value:body}},
  vertexShader:`
   attribute vec4 pigment;
   uniform vec4 hero;
   varying vec4 tint;
   varying vec3 offset;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec2 d=p.xy-(viewMatrix*vec4(hero.xyz,1.)).xy;
    offset=vec3(d,.77*abs(viewMatrix[1].y));
    tint=pigment;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform vec4 hero;
   varying vec4 tint;
   varying vec3 offset;
   void main(){
    float r=length(vec2(offset.x,max(0.,abs(offset.y)-offset.z)));
    float cover=mix(1.,smoothstep(.54,.81,r),hero.w);
    gl_FragColor=vec4(tint.rgb,tint.a*cover);
   }`
 });
 const mesh=new Mesh(geo,mat);
 mesh.name=name;mesh.layers.set(paintOnlyLayer);mesh.renderOrder=3;
 mesh.visible=false;mesh.frustumCulled=false;root.add(mesh);
 return {mesh,body};
}

// Long curved strokes need a turning normal and a narrow vein to stay
// legible in the high shot. Each strip has 12 spans and 5 folds across.
// Reserve all seven veins even on the frame where a rush breaks the water.
const brushLimits=[14,23,30],spans=12,folds=5;
const sweep=Array.from({length:spans+1},(_,i)=>{
 const u=i/spans,bow=4*u*(1-u);
 return {u,bow,k:u*2-1,pressure:bow**.72*(.54+.89*u)};
});
const edge=[-1,-.23,-.07,.12,1],lift=[.04,.32,.47,.27,0],opacity=[.34,.96,1,.89,.31];
export function gardenBrush(root,light){
 const stride=(spans+1)*folds,count=brushLimits[2]*stride,indices=spans*(folds-1)*6;
 const geo=new BufferGeometry(),index=[];
 const xyz=new BufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage);
 const ink=new BufferAttribute(new Float32Array(count*4),4).setUsage(DynamicDrawUsage);
 for(let i=0;i<count;i+=stride)for(let j=0;j<spans;j++)for(let r=0;r<folds-1;r++){
  const k=i+j*folds+r;
  index.push(k,k+1,k+folds,k+1,k+folds+1,k+folds);
 }
 geo.setIndex(index);geo.setAttribute('position',xyz);geo.setAttribute('pigment',ink);
 const {mesh,body}=inkSurface(root,light,geo,'SpringPrunerInk');
 let n=0,limit=0,feetX,feetY,feetH,eyeX,eyeY,eyeH,yawCos,yawSin,up,pitch;
 function begin(p,q,still,e,head,f){
  n=0;limit=still?12:brushLimits[q];
  body.set(p.x,(p.floor||0)+(p.z||0)+1.15,p.y,1);
  feetX=e.x;feetY=e.y;feetH=(e.floor||0)+(e.z||0)+.17;
  eyeX=head?.x??e.x;eyeY=head?.y??e.y;eyeH=head?.h??feetH+2.69;
  yawCos=Math.cos(f.theta||0);yawSin=Math.sin(f.theta||0);
  up=Math.cos(f.phi??.541);pitch=Math.sin(f.phi??.541);
 }
 function fade(dx,dy,dh){
  const across=dx*yawCos-dy*yawSin,along=(dx*yawSin+dy*yawCos)*pitch-dh*up;
  return Math.min(1,Math.max(0,(across*across+along*along-.16)/.33));
 }
 // Bend is lateral. Skew moves pressure to one end or makes an S-curve.
 // Relief scales the ridge as well as the rise for water-bound marks.
 function stroke(x,y,h,a,length,rise,width,bend,arch,dye,alpha,skew=0,relief=1){
  if(n>=limit||alpha<.008||length<.001)return;
  const c=Math.cos(a),s=Math.sin(a);
  let v=n++*stride;
  for(let j=0;j<=spans;j++){
   const {u,bow,k,pressure}=sweep[j],l=length*u;
   const side=bend*bow*(1+k*skew),slope=bend*(2*skew*bow-4*k*(1+k*skew));
   const dx=x+c*l-s*side,dy=y+s*l+c*side,z=h+relief*(rise*u+arch*bow);
   const w=width*pressure,norm=w/Math.sqrt(length*length+slope*slope);
   const nx=-(s*length+c*slope)*norm,ny=(c*length-s*slope)*norm;
   for(let r=0;r<folds;r++){
    const px=dx+nx*edge[r],py=dy+ny*edge[r],ph=z+w*lift[r]*relief;
    const clear=fade(px-feetX,py-feetY,ph-feetH)*fade(px-eyeX,py-eyeY,ph-eyeH);
    xyz.setXYZ(v,px,ph,py);
    const rgb=dye[r];
    ink.setXYZW(v++,(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255,
     alpha*opacity[r]*(.19+.81*bow)*clear);
   }
  }
 }
 function flush(){
  mesh.visible=n>0;
  geo.setDrawRange(0,n*indices);
  if(!n)return;
  xyz.clearUpdateRanges();xyz.addUpdateRange(0,n*stride*3);xyz.needsUpdate=true;
  ink.clearUpdateRanges();ink.addUpdateRange(0,n*stride*4);ink.needsUpdate=true;
 }
 return {begin,stroke,flush,hide(){mesh.visible=false;geo.setDrawRange(0,0);}};
}
