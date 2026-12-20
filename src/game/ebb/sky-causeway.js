import {BufferAttribute} from '../../vendor/three.min.js';
import {warmRock,mica,veined} from './shale-glaze.js';
import {turnQuay,umbraCut,eclipseSill} from './observatory-way.js';

const {max,min,sqrt,hypot}=Math;
const styles={[turnQuay]:1,[umbraCut]:2,[eclipseSill]:3,ClappersToLongWatch:4};

// Give the paint a metric coordinate system that goes over the same
// shoulders as the walk. A bend can get wider without stretching the
// boards and an approach can sink without the grout running uphill.
export function measureSteps(path){
 let run=0;
 const courses=path.points.slice(1).map(([x,z,,radius],i)=>{
  const [u,v,,w]=path.points[i],d=hypot(x-u,z-v);
  const link={u,v,w,along:run,len:d,c:(x-u)/d,s:(z-v)/d,grow:(radius-w)/d};
  run+=d;
  return link;
 });
 return (x,z,coords,at)=>{
  let best=Infinity,seam=0,across=0,pavement=-Infinity;
  for(const q of courses){
   const dx=x-q.u,dz=z-q.v,ray=q.c*dx+q.s*dz;
   const t=max(0,min(ray,q.len)),off=q.c*dz-q.s*dx;
   const d=(ray-t)**2+off*off;
   pavement=max(pavement,q.w+q.grow*t-sqrt(d));
   if(d<best){best=d;seam=q.along+t;across=off;}
  }
  coords[at]=seam;coords[at+1]=across;coords[at+2]=pavement;
 };
}

const finish=`
 {
  float stepDist=tread.x;
  float edgeDistance=tread.z;
  float across=tread.y;
  vec2 p=vec2(stepDist,across);
  float stain=grit(p*vec2(.42,1.348));
  float grain=grit(p*vec2(1.737,4.615)+stain*.493);
  float split=grit(p*vec2(.638,17.453)+grain*.252);
  vec2 strip=fract(world.xz/vec2(35.,22.7));
  vec3 plate=mix(vec3(.109,.146,.143),texture2D(shales,strip).rgb,inlaid)*vec3(1.,1.09,1.328);
  float mass=.687+.313*h;
  float treadFace=smoothstep(.466,.83,abs(n.y));
  float side=1.-smoothstep(.228,.316,edgeDistance);
  float centre=1.-smoothstep(.16,2.72,abs(across)+.34*(stain-.5));
  float rainline=exp(-12.*abs(world.y+1.062+.037*(stain-.3)));
  vec3 flank=vec3(.045,.08,.104)+plate*vec3(.511,.538,.642)*(.73+.55*stain);
  flank+=vec3(.131,.117,.068)*smoothstep(-.452,-.026,world.y)*(.26+.74*grain);
  flank+=vec3(.087,.174,.196)*rainline*(.49+.64*split);
  vec3 deckTint=vec3(.123,.151,.183);
  float score=0.;
  float seam=0.;
  if(trade<1.5){
   // The ascent is a folded bronze measuring rule. One long cut every
   // fourth reading, along the outside only. Scuff the path through it.
   float read=stepDist*.956+.004*grain;
   float division=abs(fract(read+.5)-.5);
   float notch=abs(fract(read*4.+.5)-.5);
   float guard=1.-smoothstep(.224,.253,edgeDistance);
   float wear=(.42+.58*grain)*(1.-smoothstep(.18,.427,abs(edgeDistance-.65)));
   float mark=(1.-smoothstep(.041,.092,notch))*(1.-smoothstep(.41,.44,edgeDistance));
   mark+=.93*(1.-smoothstep(.009,.027,division))*(1.-smoothstep(.641,.68,edgeDistance));
   float line=1.-smoothstep(.008,.037,abs(edgeDistance-.746));
   vec3 brass=vec3(.476,.308,.171)*(.653+.428*grain+.117*split)+vec3(.063,.113,.112)*wear;
   vec3 under=vec3(.128,.17,.191)+plate*.63+vec3(.109,.081,.063)*centre*(.147+.853*stain);
   deckTint=mix(under,brass,max(.791*wear,guard));
   score=line*.33+max(0.,mark)*smoothstep(.06,.19,edgeDistance);
   seam=(1.-smoothstep(.004,.025,division))*.422;
   seam+=.34*(1.-smoothstep(.008,.024,abs(edgeDistance-.239)));
  }else if(trade<2.5){
   // The gallery floor descends into wet slate. Lamps from the dry
   // cliff are extinguished by the water below a metre.
   float lower=smoothstep(.261,1.033,-world.y);
   float wedge=stepDist*(1.43+.004*grain);
   float edgeCourse=abs(fract(wedge+.5)-.5);
   float sideCourse=abs(fract((across+.429*floor(wedge))*.453+.5)-.5);
   float mortar=min(edgeCourse,.54*sideCourse);
   vec3 dry=vec3(.166,.19,.207)+plate*.607;
   vec3 wet=vec3(.086,.151,.159)+plate*vec3(.28,.41,.47);
   deckTint=mix(dry,wet,lower)+centre*(.033+.047*stain);
   deckTint+=vec3(.119,.224,.207)*rainline*(.23+.77*split);
   deckTint+=.067*smoothstep(.012,.043,mortar)*(1.-smoothstep(.043,.084,mortar));
   seam=.426*(1.-smoothstep(.004,.033,mortar));
   score=.23*side+.34*exp(-45.*abs(edgeDistance-.349));
   if(edgeDistance<-.035)deckTint=mix(flank,plate,.48);
  }else if(trade<3.5){
   // A stone bench polished under the swivelling copper sight. Leave a
   // partial arc of verdigris, with the foot-rest dry and scuffed.
   vec2 q=p-vec2(4.71,3.18);
   float turn=length(q)+.031*stain;
   float groove=min(abs(turn-3.321),abs(turn-3.6));
   float tread=abs(fract(p.x*.565+.039*q.y+.037*stain)-.5);
   deckTint=plate*.667+vec3(.134,.169,.18);
   deckTint+=vec3(.173,.117,.068)*centre*stain;
   deckTint=mix(deckTint,vec3(.104,.251,.241),side*grain);
   score=(1.-smoothstep(.006,.038,groove))*(.36+.6*grain);
   seam=.388*(1.-smoothstep(.005,.02,tread))+.273*side;
   if(world.y>.003)deckTint=mix(deckTint,vec3(.531,.369,.218),.6);
  }else{
   // A much heavier cart has gouged the older road to the watch fair.
   float curb=abs(abs(across)-1.077+.031*(stain-.5));
   float splitJoint=abs(fract(stepDist*.958+.036*grain+.5)-.5);
   float shingle=abs(fract(across*.377+.386*floor(stepDist*.958))-.5);
   float gap=min(splitJoint,shingle*1.86);
   vec3 base=plate*vec3(.719,.44,.378)+vec3(.196,.146,.12);
   deckTint=base*(.786+.263*stain+.186*grain);
   deckTint+=vec3(.151,.107,.058)*exp(-9.*curb)*(.38+.67*split);
   seam=.424*(1.-smoothstep(.006,.024,gap))+.234*side;
   score=.163*side;
  }
  deckTint=deckTint*(1.-seam)*(.768+.282*grain+.112*split)+vec3(.421,.319,.163)*score;
  vec3 enamel=mix(flank,deckTint,treadFace)*mass;
  c=enamel+vec3(.296,.155,.058)*warm+vec3(.045,.147,.203)*cold+.052*glint*vec3(1.,.88,.781);
 }
`;

export function causewayMesh(b,m,way){
 const mode=styles[way.slug];
 const mesh=b.bake(m);
 if(!mode)return mesh;
 const pos=mesh.geometry.attributes.position,coords=new Float32Array(3*pos.count);
 const step=measureSteps(way.observatory??way.lantern);
 for(let i=0;i<pos.count;i++)step(pos.getX(i),pos.getZ(i),coords,i*3);
 mesh.geometry.setAttribute('course',new BufferAttribute(coords,3));
 Object.assign(m.uniforms,{printGain:{value:0},trade:{value:mode},shales:mica,inlaid:veined});
 const mark='if(wick.w>.001)';
 if(m.fragmentShader?.includes(mark)){
  warmRock();
  m.vertexShader='attribute vec3 course; varying vec3 tread;\n'+m.vertexShader.replace('world = q.xyz;','world=q.xyz; tread=course;');
  m.fragmentShader='varying vec3 tread; uniform float trade,inlaid;uniform sampler2D shales;\n'+m.fragmentShader.replace(mark,finish+mark);
 }
 return mesh;
}
