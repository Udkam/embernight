import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {scrollBed,scrollSize} from './spring-scroll-terrain.js';

const {abs,min,max,cos,sin,floor,hypot}=Math;
const count=20,steps=10,stride=(steps+1)*4,indices=steps*18;
const knots=Array.from({length:steps+1},(_,i)=>{
 const u=i/steps,bow=4*u*(1-u);
 return {u,bow,span:bow**.67*(1.23-.56*u)};
});
const edge=[-1,-.27,.19,1],coverage=[.04,.94,1,.015];

// Sample the same NW–SE triangles as the paper and the feet. Many bristles
// share the same three knots. Retain only a small window, even on long walks.
function paperLevel(){
 const xs=new Float64Array(1024),zs=new Float64Array(1024),ys=new Float64Array(1024);
 let seed;
 function vertex(x,z){
  const k=(x&31)+((z&31)<<5);
  if(xs[k]!==x||zs[k]!==z){
   xs[k]=x;zs[k]=z;ys[k]=scrollBed(seed,x,z).floor;
  }
  return ys[k];
 }
 function level(x,z){
  const a=floor(x),b=floor(z),u=x-a,v=z-b;
  return vertex(a,b)*(1-max(u,v))+vertex(a+1,b+1)*min(u,v)+
   abs(u-v)*(u>v?vertex(a+1,b):vertex(a,b+1));
 }
 return {level,reset(next){if(next!==seed){xs.fill(NaN);seed=next;}}};
}

// One colour pass. The scene owns the geometry and the lighting bank owns
// the material. No copy of a wake is drawn in the mirror or the shadow map.
export function scrollBrush(group,light){
 const g=new BufferGeometry(),index=new Uint16Array(count*indices);
 const xyz=new BufferAttribute(new Float32Array(count*stride*3),3).setUsage(DynamicDrawUsage);
 const ink=new BufferAttribute(new Float32Array(count*stride*4),4).setUsage(DynamicDrawUsage);
 for(let i=0,k=0;i<count;i++)for(let j=0;j<steps;j++)for(let r=0;r<3;r++){
  const v=i*stride+j*4+r;
  index.set([v,v+1,v+4,v+1,v+5,v+4],k);k+=6;
 }
 g.setIndex(new BufferAttribute(index,1));g.setDrawRange(0,0);
 g.setAttribute('position',xyz);g.setAttribute('pigment',ink);
 const mat=light?.material()??new ShaderMaterial();
 Object.assign(mat,{
  side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,depthWrite:false,
  vertexColors:false,toneMapped:false,uniforms:{},
  vertexShader:`
   attribute vec4 pigment;
   varying vec4 tint;
   void main(){
    tint=pigment;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec4 tint;
   void main(){gl_FragColor=tint;}`
 });
 const mesh=new Mesh(g,mat),paper=paperLevel();
 mesh.name='ScrollWake';mesh.layers.set(paintOnlyLayer);mesh.renderOrder=2;
 mesh.frustumCulled=false;mesh.visible=false;group.add(mesh);
 let n=0,ox,oz,x,z,c,s,h;
 function begin(q){
  n=0;paper.reset(q.seed);
  // Cancel the floating origin in the world matrix, before conversion to
  // float attributes. Even very distant leaves keep sub-centimetre detail.
  ox=q.i*scrollSize;oz=q.j*scrollSize;mesh.position.set(ox,0,oz);
 }
 function pen(px,pz,a,height=.047){
  x=px;z=pz;c=cos(a);s=sin(a);h=height;
 }
 // Coordinates are forward and across relative to the nib. The dark and
 // silver halves meet on a narrow raised edge with a dry taper at each end.
 function pull(u,v,to,side,width,bend,dye,alpha,lift=0){
  if(n>=count||alpha<.006)return;
  const dx=(to-u)*c-(side-v)*s,dz=(to-u)*s+(side-v)*c;
  const startX=x+c*u-s*v,startZ=z+s*u+c*v,d=hypot(dx,dz);
  if(d<.001)return;
  const bx=-dz*bend/d,bz=dx*bend/d;
  let i=n++*stride;
  for(const knot of knots){
   const t=knot.u,b=knot.bow,k=4-8*t,ax=dx+bx*k,az=dz+bz*k;
   const span=width*knot.span/hypot(ax,az);
   const mx=startX+dx*t+bx*b,mz=startZ+dz*t+bz*b;
   for(let j=0;j<4;j++){
    const off=edge[j]*span,px=mx-az*off,pz=mz+ax*off;
    const py=paper.level(px,pz)+h+b*lift*(1-abs(edge[j]));
    const rgb=dye[j];
    xyz.setXYZ(i,px-ox,py,pz-oz);
    ink.setXYZW(i++,(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255,
     alpha*coverage[j]*(.42+.58*b));
   }
  }
 }
 function hide(){mesh.visible=false;g.setDrawRange(0,0);}
 function flush(){
  if(!n){hide();return;}
  mesh.visible=true;g.setDrawRange(0,n*indices);
  xyz.clearUpdateRanges();xyz.addUpdateRange(0,n*stride*3);xyz.needsUpdate=true;
  ink.clearUpdateRanges();ink.addUpdateRange(0,n*stride*4);ink.needsUpdate=true;
 }
 return {begin,level:paper.level,pen,pull,flush,hide};
}
