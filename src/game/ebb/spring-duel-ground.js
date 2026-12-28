import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,
  NormalBlending,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {clamp,cos,sin,TAU} from '../land.js';
import {orchardBloom,orchardSap,petalProfile} from './aurora-bloom.js';
import {penAngle,strokePadding} from './strokes.js';
import {farMoves} from './rimcast.js';
import {springRush} from './spring-duel-ink.js';

// Keep the same sampled profile as contact and the HUD. Interpolate the
// dye on the pool itself. Only the warning outline needs to survive depth.
// Fourteen strips leave room for an overlapping cast plus the rush.
const samples=37,capacity=14*samples*2+4;
const vertex=`
 attribute vec4 brush,beat;
 varying vec4 leaf,timing;
 void main(){
   leaf=brush;
   timing=beat;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragment=`
 varying vec4 leaf,timing;
 float band(float v,float width,float aa){
  return 1.-smoothstep(width,width+aa,abs(v));
 }
 void main(){
   float v=clamp(leaf.x,0.,1.);
   float u=leaf.y;
   float front=timing.x,heat=timing.y,release=timing.z;
   // A lobe alternates left and right. Its signed curvature is not a
   // move identifier. The lance alone carries the sentinel -1.
   if(timing.w<-.5){
     float lane=abs(u),pixel=max(.001,fwidth(u));
     float edge=band(1.-lane,.012,1.8*pixel);
     float pulse=band(v-front,.0,.18);
     float streak=pow(.5+.5*sin(147.*u+3.*sin(7.*u+v*6.)-front*7.),4.);
     float tip=fract(v*3.6+.15*lane-front);
     float point=band(tip-.73+.43*lane,.028,.049)*(1.-smoothstep(.17,.58,lane));
     vec3 trail=mix(vec3(.43,.008,.058),vec3(1.,.276,.038),.17+.28*lane+.25*pulse+.19*streak);
     gl_FragColor=vec4(mix(trail,vec3(1.,.821,.513),max(edge,point)),
      min(1.,.33+.14*heat+.13*streak+.15*lane+.54*edge+.46*point));
     return;
   }
   float offset=timing.w*sin(3.141593*v);
   float shaft=u-offset;
   float pixel=max(.001,fwidth(shaft));
   float vein=band(shaft,.002,pixel+.008);
   float first=clamp((v-(shaft>0.?.44:.27))/.38,0.,1.);
   float branch=abs(shaft)-.084*sin(first*1.93);
   float fork=band(branch,.001,pixel+.005)*sin(first*3.141593);
   float a=atan(shaft,v+.065);
   float capillary=abs(sin(12.*a+sin(9.*v+3.*a)*.71+2.*v));
   float thread=pow(.5+.5*sin(216.*shaft+7.*capillary+.64*sin(24.*v+51.*u)),6.);
   float rachis=leaf.z;
   float halfPx=clamp(fwidth(rachis),.0001,.15);
   float outer=band(1.-rachis,.003,halfPx*2.2);
   float inner=band(rachis,.004,halfPx*1.85);
   float hem=1.-smoothstep(.0,.19,1.-rachis);
   float curl=v+.064*capillary+.043*thread;
   float lit=1.-smoothstep(front,front+.079,curl);
   float frontLine=band(curl-front,.006,.12);
   float pores=pow(.5+.5*cos(92.*rachis+6.*capillary+front*15.),5.);
   float ribs=max(vein,fork*.68)*lit;
   vec3 lake=mix(vec3(.36,.009,.088),vec3(.97,.112,.069),.17+.23*heat+.34*hem+.21*lit);
   vec3 dye=mix(lake,vec3(1.,.449,.125),min(1.,.72*frontLine+.16*thread+.19*pores+.22*release));
   vec3 gold=mix(vec3(1.,.43,.22),vec3(1.,.907,.59),.69*heat+.31*release);
   float glow=max(ribs,max(.83*inner,outer));
   vec3 color=mix(dye,gold,glow);
   float alpha=.34+.08*heat+.11*release+.24*hem+.12*pores+.07*thread+.13*frontLine;
   gl_FragColor=vec4(color,min(.98,max(alpha,glow)));
 }`;

export function springDuelGround(root,light){
 const geo=new BufferGeometry(),inked=new Set();
 function make(name,size){
  const a=new BufferAttribute(new Float32Array(capacity*size),size).setUsage(DynamicDrawUsage);
  geo.setAttribute(name,a);return a;
 }
 const xyz=make('position',3),brush=make('brush',4),beat=make('beat',4);
 const indices=new BufferAttribute(new Uint16Array(capacity*3),1).setUsage(DynamicDrawUsage);
 geo.setIndex(indices);geo.setDrawRange(0,0);
 const mat=light?.material()??new ShaderMaterial();
 Object.assign(mat,{side:DoubleSide,transparent:true,forceSinglePass:true,
  depthTest:true,depthWrite:false,blending:NormalBlending,vertexColors:false,
  uniforms:{},vertexShader:vertex,fragmentShader:fragment});
 const mesh=new Mesh(geo,mat);
 mesh.name='SpringPetalWash';mesh.layers.set(paintOnlyLayer);mesh.renderOrder=1;
 mesh.visible=false;mesh.frustumCulled=false;root.add(mesh);
 let n=0,count=0;
 function join(i){
  indices.array.set([i-2,i-1,i,i,i-1,i+1],count);
  count+=6;
 }
 function hide(){
  inked.clear();n=count=0;
  mesh.visible=false;geo.setDrawRange(0,0);
 }
 function draw(s){
  hide();
  const pad=strokePadding(s.p);
  for(const z of s.fight.strokes||[]){
   if(!orchardBloom(z)||z.hit||z.veiled>z.t||n+2*samples*z.lobes>capacity-4)continue;
   const base=Math.max(0,z.hole-pad),span=z.r+pad-base;
   if(span<=0)continue;
   const u=clamp(z.t/z.wind),front=(orchardSap(z,u)-base)/span;
   const heat=clamp(1-(z.wind-z.t)/.361),release=Number(z.t>=z.wind);
   const angle=penAngle(z);
   for(let k=0;k<z.lobes;k++){
    const edge=petalProfile(z,k,pad),axis=k*TAU/z.lobes;
    for(let j=0;j<edge.length;j++){
     const {a,r}=edge[j],c=cos(angle+a),b=sin(angle+a);
     if(j)join(n);
     for(let side=0;side<2;side++){
      const d=side?r:base;
      xyz.setXYZ(n,z.x+c*d,.067,z.y+b*d);
      brush.setXYZW(n,(d-base)/span,d*sin(a-axis)/span,side,0);
      beat.setXYZW(n++,front,heat,release,(k%2?-.034:.034)+.009*sin(k*2.8));
     }
    }
   }
   inked.add(z);
  }
  const lance=springRush(s);
  if(lance){
   const a=lance.a,half=farMoves.gild.width+s.p.r*.891,hot=Number(lance.left<=.175);
   const front=clamp(1-lance.left/lance.lock);
   for(let j=0;j<2;j++){
    if(j)join(n);
    for(const side of [-1,1]){
     const d=j*lance.reach,w=side*half;
     xyz.setXYZ(n,lance.origin.x+cos(a)*d-sin(a)*w,.078,lance.origin.y+sin(a)*d+cos(a)*w);
     brush.setXYZW(n,j,side,0,0);
     beat.setXYZW(n++,front,hot,0,-1);
    }
   }
   inked.add(lance);
  }
  if(!count)return null;
  for(const a of [xyz,brush,beat,indices]){
   a.clearUpdateRanges();a.addUpdateRange(0,a===indices?count:n*a.itemSize);a.needsUpdate=true;
  }
  geo.setDrawRange(0,count);mesh.visible=true;
  return inked;
 }
 return {hide,draw};
}
