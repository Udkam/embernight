import {BufferAttribute,Vector4} from '../../vendor/three.min.js';
import {creeks} from './delta.js';
import {gradePlan,gradeProfile} from './graded-path.js';
import {watercourse} from './ink-run.js';
import {stain} from './festival-joinery.js';

const {hypot,min,max,ceil,cos,sin}=Math;
const fade=t=>{const a=max(0,min(1,t));return a*a*(3-2*a);};

// The running edge follows the very same short segments as the feet.
// Leave dry shoulders at a bend. A boat must be able to follow the seam
// without jumping in height, including over the silver measuring scale.
export function thalweg(to){
 const path=creeks.Arcade.find(q=>q.to===to&&!q.path.gate).path;
 const grade=gradePlan(path);
 const points=watercourse(to),spans=[];
 const floor=(x,y)=>grade?gradeProfile(grade,x,y).floor*fade((x-247.52)/.556):0;
 let length=0,landing=0;
 for(let k=1;k<points.length;k++){
  const [x,y]=points[k-1],u=points[k][0]-x,v=points[k][1]-y,n=hypot(u,v);
  spans.push({x,y,n,dx:u/n,dy:v/n,start:length});
  length+=n;if(k===path.points.length-1)landing=length;
 }
 const find=(p)=>{
  let best=Infinity,along=0;
  for(const q of spans){
   const u=p.x-q.x,v=p.y-q.y,t=min(q.n,max(0,u*q.dx+v*q.dy));
   const d=(u-q.dx*t)**2+(v-q.dy*t)**2;
   if(d<best){best=d;along=q.start+t;}
  }
  return along;
 };
 const pose=(s,cross=0)=>{
  const q=spans.find(a=>a.start+a.n>=s)||spans.at(-1);
  const i=spans.indexOf(q),t=min(q.n,max(0,s-q.start));
  const mate=t<.5*q.n?spans[i-1]:spans[i+1];
  const w=mate?.5*fade(1-min(t,q.n-t)/.792):0;
  const dx=(1-w)*q.dx+w*(mate?.dx||0),dy=(1-w)*q.dy+w*(mate?.dy||0);
  const scale=hypot(dx,dy),d=cross/scale;
  const x=q.x+t*q.dx-dy*d,y=q.y+t*q.dy+dx*d;
  return {x,y,h:floor(x,y)+.061,dx:dx/scale,dy:dy/scale};
 };
 return {pose,length,landing,spans,find};
}

export function banksOfInk(course,b){
 const uv=[],ink=stain('598578');
 let prev;
 const cuts=[-1,-.57,0,.57,1];
 function cross(a){
  const {pose,length,landing}=course;
  const beyond=fade((a-landing+1)*.53);
  const dry=1-.193*fade((a-3.012)/3.151);
  const width=(.688+.097*sin(a*1.44)+.086*cos(a*.914))*dry+.541*beyond;
  const nose=.173+.827*fade((length-a)/1.04);
  const row=cuts.map(k=>{
   const side=k*width*nose,q=pose(a,side);
   return {at:[q.x,q.h+.006*(1-k*k),q.y],map:[a,k]};
  });
  if(prev)for(let i=1;i<row.length;i++){
   const v=[prev[i-1],prev[i],row[i],row[i-1]];
   b.facet(v.map(q=>q.at),ink,false);
   for(const index of [0,1,2,0,2,3])uv.push(...v[index].map);
  }
  prev=row;
 }
 for(const q of course.spans){
  const count=ceil(q.n/.247);
  for(let j=0;j<count;j++)cross(q.start+j*q.n/count);
 }
 cross(course.length);
 return new BufferAttribute(new Float32Array(uv),2);
}

// The narrow rim follows the grade. Furrows are long strokes pulled in
// the direction of travel. The leading edge and the lit turn are different
// from attack circles in both their shape and their luminance.
const flow=`
 {
   float along=slip.x;
   float w=slip.y;
   float tick=flood.x,inside=smoothstep(bow.y-1.,bow.y+1.21,along);
   float push=flood.z;
   float wave=grit(vec2(.73*along,4.437*w));
   float drip=.54*wave+.46*grit(vec2(along*2.61,6.38*w));
   float d=abs(w+.31*(drip-.5));
   float cut=.95-.177*wave;
   float breakwater=along+.73*d*d+.368*wave+.282*drip;
   if(d>cut||along>bow.x-.083||breakwater>flood.y)discard;
   streamVeil=smoothstep(.023,2.974,along)*smoothstep(0.,.394,flood.y-breakwater);
   streamVeil*=smoothstep(.074,2.116,bow.x-along)*(1.-smoothstep(cut-.273,cut,d));
   streamVeil*=mix(.714,.531+.334*push,inside);
   float lip=smoothstep(cut-.172,cut,d);
   float leftbank=smoothstep(.52,.86,w);
   float move=along-tick*3.56;
   float shear=.51*wave+grit(vec2(.426*along,2.9*w))-.71;
   float blade=w+.118*shear;
   float longWet=grit(vec2(move*.434,12.3*blade));
   float thin=grit(vec2(.766*move+6.93,21.932*blade));
   float glide=smoothstep(.51,.87,.48*thin+.52*longWet);
   float arch=sin(move*3.47+abs(w)*1.59+3.02*wave);
   float spit=smoothstep(.482,.911,.63*longWet+.11*arch+.213*thin);
   vec3 water=mix(vec3(.039,.055,.088),vec3(.129,.176,.197),.348*wave+.435*longWet);
   water+=vec3(.221,.258,.227)*(glide*.598+spit*.226);
   vec3 shadow=mix(vec3(.067,.072,.093),vec3(.137,.229,.211),wave);
   water=mix(water,shadow,.771*lip);
   float nick=1.-smoothstep(.008,.031,abs(d-cut+.073));
   water+=vec3(.36,.393,.387)*nick*smoothstep(.417,.799,drip)*(.583+.32*leftbank);
   float lead=1.-smoothstep(.031,.481,abs(breakwater-flood.y));
   float carry=exp(-.974*pow(abs(along-bow.z-.288*shear),2.)-4.589*w*w);
   float fold=1.-smoothstep(.013,.124,abs(fract(along*.491-tick*1.113+.153*abs(w))-.646));
   vec3 foam=vec3(.576,.735,.78)*(fold*(.313+.621*glide)+.543*spit+.146);
   water+=vec3(.343,.406,.438)*lead*(.623+.76*longWet);
   water+=vec3(.656,.385,.141)*carry*bow.w;
   water+=foam*push*(.627+.317*drip)*inside;
   water+=vec3(.457,.526,.532)*(.26+.44*thin)*fold*(1.-.52*inside)*(.26+glide);
   water*=mix(1.,.758+.139*push,flood.w*inside);
   c=water*(.746+.254*h);
 }
`;

export function flowingInk(to,batch,light){
 const course=thalweg(to);
 const b=batch(),attr=banksOfInk(course,b);
 const mat=light.material();
 const flood=new Vector4(0,course.length+1,0,0);
 const bow=new Vector4(course.length,course.landing,3.024,0);
 mat.uniforms.printGain={value:0};
 const mark='if(wick.w>.001)';
 if(mat.vertexShader&&mat.fragmentShader?.includes(mark)){
  mat.vertexShader='attribute vec2 currentSpan; varying vec2 slip;\n'+
    mat.vertexShader.replace('void main() {','void main() { slip=currentSpan;');
  mat.transparent=true;
  mat.depthWrite=false;
  mat.forceSinglePass=true;
  mat.fragmentShader='uniform vec4 flood,bow; varying vec2 slip; float streamVeil;\n'+
    mat.fragmentShader.replace(mark,flow+mark).replace('cutaway*fade*','streamVeil*cutaway*fade*');
  Object.assign(mat.uniforms,{flood:{value:flood},bow:{value:bow}});
 }
 const wet=b.bake(mat);
 if(attr.count!==wet.geometry.attributes.position.count)throw new Error('Ink channel has a torn seam');
 wet.geometry.setAttribute('currentSpan',attr);
 wet.name='RunningInk'+to;
 return {wet,flood,bow,course};
}
