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
 void main(){
   float v=clamp(leaf.x,0.,1.);
   float u=leaf.y;
   float front=timing.x,heat=timing.y,release=timing.z;
   if(timing.w<0.){
     float hem=smoothstep(.48,1.,abs(u));
     float pulse=1.-smoothstep(0.,.18,abs(v-front));
     gl_FragColor=vec4(mix(vec3(.62,.03,.105),vec3(1.,.32,.081),hem*.29+pulse*.22),
       .27+.12*heat+.13*hem+.054*pulse);
     return;
   }
   // The stem, vein fork and luminous leading edge follow one real wind-up.
   float offset=timing.w*sin(3.141593*v);
   float shaft=u-offset;
   float pixel=max(.001,fwidth(shaft));
   float vein=1.-smoothstep(.004,.009+pixel,abs(shaft));
   float first=clamp((v-(shaft>0.?.44:.27))/.38,0.,1.);
   float branch=abs(shaft)-.084*sin(first*1.93);
   float fork=(1.-smoothstep(.002,.007+pixel,abs(branch)))*sin(first*3.141593);
   float light=max(vein*.75,fork*.49)*(1.-smoothstep(front,front+.027,v));
   float lip=1.-smoothstep(.0,.085,abs(v-front));
   float silk=.5+.5*sin(86.*u+5.4*v+sin(v*31.+u*18.)*.43);
   float edge=smoothstep(.47,1.,leaf.z);
   vec3 lake=mix(vec3(.64,.035,.157),vec3(.98,.172,.079),v*.48+heat*.31+edge*.17);
   vec3 dye=mix(lake,vec3(1.,.49,.174),.31*lip+.11*silk+.12*release);
   vec3 rib=mix(vec3(1.,.64,.33),vec3(1.,.934,.687),heat*.72+release*.25);
   float opacity=.32+.068*heat+.085*release+.066*edge+.055*silk;
   gl_FragColor=vec4(mix(dye,rib,light),mix(opacity,.92,light));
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
