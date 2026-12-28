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

// If no surface was submitted, keep a precise fallback on the ink canvas.
export function paintSpringBud({shape},z,path,pad){
 if(!active(z))return;
 const r=z.r+pad,edge=perimeter.map(([x,y])=>path(x*r,y*r));
 const u=progress(z),heat=warmth(z),live=z.t>=z.wind;
 const width=live?2.25:1.43+.35*u+.31*heat;
 const colour=live?'#fff1ae':`rgb(255,${Math.round(118+54*u+36*heat)},${Math.round(75+31*u+22*heat)})`;
 shape(edge,null,'#451323eb',width+1.51);
 shape(edge,null,colour,width);
}

// The wick, veins and contact edge are part of one depth-tested water surface.
// The boundary uses the padded contact radius even as the bud opens inside it.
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
  vec2 p=disc.xy/disc.w;
  float r=length(p);
  if(r>1.)discard;
  float pixel=max(.001,fwidth(r));
  float theta=atan(p.y,p.x+.00001);
  float age=clock.x,heat=clock.y,live=clock.z,pulse=clock.w;
  // Floating filaments follow a curled wet edge, then draw in to the seed.
  float eddy=theta+1.26*r-age*2.65;
  float vein=sin(5.*eddy+.68*sin(3.*theta+age*3.)+.23*sin(9.*eddy));
  float grain=.5+.5*sin(54.*eddy+5.*vein+8.*r);
  float fibres=pow(.5+.5*vein,8.)*(.31+.69*grain);
  float ripple=r+.036*vein+.012*sin(13.*eddy+7.*age);
  float clockR=.87-.71*age;
  float wave=1.-smoothstep(.0,.12+pixel,abs(ripple-clockR));
  float wet=pow(max(0.,sin(30.*ripple+4.6*vein+age*14.)),5.);
  float shell=1.-smoothstep(.014,.24,1.-r);
  float core=smoothstep(.02,.11,r)*(1.-smoothstep(.12,.5+heat*.16,r));
  float seam=1.-smoothstep(.009,.014+pixel*1.35,1.-r);
  float curl=1.-smoothstep(.001,.027+pixel,abs(ripple-clockR));
  vec3 rose=mix(vec3(.29,.016,.097),vec3(.95,.106,.086),.24+.21*age+.37*shell+.14*heat);
  vec3 hot=mix(vec3(.97,.21,.073),vec3(1.,.59,.19),heat*.78+live*.22);
  vec3 rim=mix(vec3(1.,.421,.25),vec3(1.,.947,.71),min(1.,.23*age+.38*heat+.39*live));
  vec3 dye=mix(rose,hot,min(1.,wave*.63+fibres*.5+core*.4+wet*.16+pulse*.52));
  dye=mix(dye,rim,max(seam,min(1.,(.14+.68*fibres+.24*heat)*curl+.52*shell*wet)));
  float alpha=.38+.29*shell+.18*heat+.14*wave+.11*wet+.08*fibres+.16*live;
  gl_FragColor=vec4(dye,min(.98,max(alpha,.98*seam)));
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
 function draw(s,reduced,covered){
  const pad=strokePadding(s.p);
  let n=0;
  for(const z of s.fight.strokes||[]){
   if(!active(z))continue;
   covered?.add(z);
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
