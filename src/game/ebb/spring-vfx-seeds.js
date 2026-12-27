import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,
 NormalBlending,ShaderMaterial} from '../../vendor/three.min.js';
import {clamp,cos,sin,TAU} from '../land.js';
import {paintOnlyLayer} from '../lacquer.js';
import {orchardRoom} from './aurora-bloom.js';
import {strokePadding} from './strokes.js';

// Two beds per sow. Keep room for four overlapping pairs, independently
// of the cosmetic particle pool. Only the scene colour pass sees the ink.
const capacity=8,urgent=.361;
const perimeter=Array.from({length:72},(_,i)=>[cos(TAU*i/72),sin(TAU*i/72)]);
const progress=z=>clamp(z.t/z.wind);
const warmth=z=>clamp(1-(z.wind-z.t)/urgent);
const active=z=>z.kind==='bud'&&!z.hit&&!z.cut&&!(z.veiled>z.t)&&z.t<z.life;

export function springSeedScene(s){
 return s.spring===true&&s.id===orchardRoom&&s.run!==false&&!s.death&&!s.cut&&!s.ending&&
  !!s.fight&&!s.fight.waiting;
}

// Leave one continuous contact edge in the HUD, outside all face clips.
// Its colour and weight carry the real clock even behind a raised arm.
export function paintSpringBud({shape},z,path,pad){
 if(!active(z))return;
 const r=z.r+pad,edge=perimeter.map(([x,y])=>path(x*r,y*r));
 const u=progress(z),heat=warmth(z),live=z.t>=z.wind;
 const width=live?2.25:1.43+.35*u+.31*heat;
 const colour=live?'#fff1ae':`rgb(255,${Math.round(118+54*u+36*heat)},${Math.round(75+31*u+22*heat)})`;
 shape(edge,null,'#451323eb',width+1.51);
 shape(edge,null,colour,width);
}

// Inner wash and shrinking clock share a ground plane with the projected
// HUD path. Ordinary scene depth occludes them at the actual posed meshes.
// The feather between the authored disk and player-centre contact limit
// never marks the inner radius as a second dangerous edge.
const vertex=`
 attribute vec4 seedDisc,seedClock;
 varying vec4 disc,clock;
 void main(){
  disc=seedDisc;clock=seedClock;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragment=`
 varying vec4 disc,clock;
 void main(){
  float r=length(disc.xy);
  float pixel=max(.001,fwidth(r));
  if(r>disc.w)discard;
  float silk=smoothstep(.46*disc.z,disc.z,r);
  float feather=1.-smoothstep(disc.z,max(disc.z+.001,disc.w),r);
  vec3 dye=mix(vec3(.74,.081,.128),vec3(1.,.274,.086),
    .21*clock.x+.23*clock.y+.35*silk+.21*clock.w);
  float alpha=(.32+.061*clock.x+.074*clock.y+.089*clock.z+.071*clock.w)*(.86+.14*silk);
  float radius=max(.14,disc.z*(1.-clock.x));
  float timer=(1.-clock.z)*(1.-smoothstep(.006,.016+pixel,abs(r-radius)));
  vec3 gold=mix(vec3(1.,.73,.367),vec3(1.,.914,.663),clock.x);
  gl_FragColor=vec4(mix(dye,gold,timer),feather*mix(alpha,.91,timer));
 }`;

export function springSeedGround(root,light){
 const geo=new BufferGeometry(),index=[];
 const attr=(key,size)=>{
  const a=new BufferAttribute(new Float32Array(capacity*4*size),size).setUsage(DynamicDrawUsage);
  geo.setAttribute(key,a);return a;
 };
 const xyz=attr('position',3),disc=attr('seedDisc',4),clock=attr('seedClock',4);
 const buffers=[xyz,disc,clock];
 for(let i=0;i<capacity*4;i+=4)index.push(i,i+2,i+1,i+1,i+2,i+3);
 geo.setIndex(index);geo.setDrawRange(0,0);
 const mat=light?.material()??new ShaderMaterial();
 Object.assign(mat,{side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,
  depthWrite:false,blending:NormalBlending,vertexColors:false,
  uniforms:{},vertexShader:vertex,fragmentShader:fragment});
 const mesh=new Mesh(geo,mat);
 mesh.name='SpringSeedGround';mesh.layers.set(paintOnlyLayer);mesh.renderOrder=2;
 mesh.frustumCulled=false;mesh.visible=false;root.add(mesh);
 function hide(){
  mesh.visible=false;geo.setDrawRange(0,0);
 }
 function draw(s,reduced){
  const pad=strokePadding(s.p);
  let n=0;
  for(const z of s.fight.strokes||[]){
   if(!active(z))continue;
   const r=z.r+pad,u=progress(z),heat=warmth(z),live=z.t>=z.wind;
   const burst=live&&!reduced?1-clamp((z.t-z.wind)/.21):0;
   for(let j=0;j<4;j++){
    const x=j&1?r:-r,y=j&2?r:-r,i=n*4+j;
    xyz.setXYZ(i,z.x+x,.067,z.y+y);
    disc.setXYZW(i,x,y,z.r,r);
    clock.setXYZW(i,u,heat,+live,burst);
   }
   if(++n===capacity)break;
  }
  if(!n){hide();return;}
  for(const a of buffers){
   a.clearUpdateRanges();a.addUpdateRange(0,n*4*a.itemSize);a.needsUpdate=true;
  }
  geo.setDrawRange(0,n*6);mesh.visible=true;
 }
 return {draw,hide};
}
