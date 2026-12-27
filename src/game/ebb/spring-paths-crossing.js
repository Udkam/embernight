import {carpentry,interp} from './festival-joinery.js';
import {bindweed} from './petal-trellis.js';
import {limb} from './aurora-bough.js';
import {ebbEstuarySurface as water} from './depth.js';
import {surveyWay} from './graded-path.js';
import {pathSections} from './spring-paths-ridge.js';
import {between,crossingJoint} from './spring-paths-joints.js';

const {abs,min,max,cos,sin,PI}=Math;
const clip=t=>max(0,min(1,t));
const plank=['855538','744833','815039','643d2f','9c6642','644434','624234','926143'];
const slab=['58635e','526160','787761','687263','57676a','74745f','4a5b57','62726b'];
const bark=['63402e','53382f','845236','4d3b32','414737','43332d'];

// The transverse road is still level. Only borrow the measured shoulder
// of the road for the skin, never write a grade back to the shared link.
export function crossingSurvey(link){
 const nursery=surveyWay({kind:'spring crossing',rise:[[0,0,0],[1,0,0]]},link.points,link.width);
 return {...link,nursery};
}

// Leave two open cuts below the beams. The rock shoes widen into the
// current upstream and pinch on the inside of the bend, under the root.
function apron(rows,face){
 let previous;
 for(const {d,at}of rows){
  const shoal=max(clip((7.73-d)/2.76),clip((5.67-abs(d-20.41))/2.04),clip((d-33.95)/2.97));
  const row=[-1,1].map(s=>{
   const crest=.51+.31*sin(.89*d+s*2.53)+.18*cos(2.76*d-s);
   const drift=shoal*(.13+.093*sin(.66*d+s)+.062*cos(1.17*d));
   const width=1.008+.051*crest+drift;
   const lip=at(s*width,-.046),soffit=at(s*(width-.013),-.164-.072*crest);
   if(!shoal)return [lip,soffit];
   const foot=at(s*(width+.13+.461*crest+.214*shoal),water-.27);
   const ledge=at(s*(width+.037+.134*crest),-.311-.113*sin(d*1.79+s));
   const base=at(s*(width+.108+.31*crest),-.751+.17*cos(1.42*d+s));
   return [lip,soffit,ledge,base,foot];
  });
  if(previous){
   face([previous[0][0],previous[1][0],row[1][0],row[0][0]],shoal?'39413a':'362b28');
   // Close the underside of the timber independently of the piers.
   face([previous[0][1],row[0][1],row[1][1],previous[1][1]],'2e2726');
   for(const [k,side]of row.entries()){
    const last=previous[k],stone=side.length>2;
    const ink=stone?['495747','3c463f','354349','23363e']:['432c27'];
    for(let j=1;j<min(side.length,last.length);j++)
     face([last[j-1],last[j],side[j],side[j-1]],ink[j-1],0,.921+.118*sin(1.742*d+j));
   }
   if(row[0].length!==previous[0].length){
    const [a,b]=row[0].length===5?row:previous;
    for(let i=2;i<5;i++)face([a[i-1],a[i],b[i],b[i-1]],i===2?'4b4741':'2b3b40');
   }
  }
  previous=row;
 }
}

// A fan of uneven, tilted flagstones. Match successive courses across
// their skew cuts; low beds of moss are visible between chipped corners.
function paving(at,face,stops,phase){
 const seam=(j,u)=>stops[j]+(.37*sin(1.147*j+phase)+.14*cos(2.47*j))*u;
 const joint=(j,m)=>m===0?-1.01-.136*cos(j+phase)**2:m===3?1.01+.116*sin(j*.77)**2:
   (m===1?-.367:.32)+.211*sin(.78*j+phase)+.104*cos(1.19*j+m);
 for(let j=0;j<stops.length-1;j++){
  const splits=j%3===0?[0,1,3]:j%3===1?[0,2,3]:[0,1,2,3];
  for(let k=1;k<splits.length;k++){
   const key=j*3+k+phase,left=splits[k-1],right=splits[k];
   const corner=(i,u)=>{
    const side=joint(i,left)*(1-u)+joint(i,right)*u;
    return [seam(i,side),side];
   };
   const p=(t,u,h)=>{
    const [d,v]=interp(corner(j,u),corner(j+1,u),t);
    return at(d,v,h);
   };
   const cut=.119+.175*cos(key*1.43)**2;
   const pts=[[.02,.17],[.016,.74],[.084,.973],[.69,.99],
    [.94,.821],[.981,.18],[.78,.012],[cut,.027]];
   const rim=pts.map(([t,u])=>p(t,u,-.055));
   const top=pts.map(([t,u],i)=>p(.038+.906*t,.026+.94*u,.009+.01*sin(i*1.59+key)));
   const centre=p(.418,.556,.022);
   for(let i=0;i<8;i++){
    const m=(i+1)%8;
    face([rim[i],rim[m],top[m],top[i]],i<2?'7b7358':'3b483e');
    face([top[i],top[m],centre],slab[key%8],0,.93+.117*cos(i*.64+key));
   }
   if(key%3!==0)continue;
   const q=p(.43,.58,.024),r=p(.64,.41,.025);
   face([top[1],q,p(.441,.63,.024)],'313d37');
   face([p(.441,.63,.024),q,r],'394340');
  }
 }
}

// The old weir was mended from both ends. Some of the long boards are
// still there; bundles of short, tapering cleats bridge the scars.
function timber(at,{face,beam},start,end,flip){
 function board(p,key){
  const h=.007+.013*cos(key*1.793);
  const q=(t,u,z=0)=>p(t,u,h+z-.008*t);
  const notch=.026+.069*sin(key*2.47)**2;
  const corners=[[.004,.07],[.009,.84],[notch,.973],[.966,.982],[.998,.68],
   [.987,.1],[.91,.023],[.44,.032],[.09,.01]];
  const lo=corners.map(([t,u])=>q(t,u,-.094)),hi=corners.map(([t,u])=>q(t,u));
  face(hi,plank[key%8],0,.913+.114*cos(key*.91));
  for(let i=0;i<hi.length;i++){
   const j=(i+1)%hi.length;
   face([lo[i],lo[j],hi[j],hi[i]],i===0?'76432f':'432b22');
  }
  const a=.63+.24*cos(2.431*key);
  face([q(.01,a,.002),q(.31,a-.131,.003),q(.026,a-.089,.003)],'44271e');
  if(key%3===0)face([q(.958,.22,.003),q(.65,.277,.004),q(.88,.296,.003)],'ba8051');
  if(key%4===0){
   const pin=(x,y)=>q(x,y,.007);
   face([pin(.837,.32),pin(.853,.46),pin(.883,.42),pin(.869,.27)],'372929');
  }
 }
 const d=t=>flip?end-t:start+t;
 const run=end-start,repair=run*.455;
 const cut=(i,u)=>d(i*repair/9+u*(.292-.11*cos(i*.63))+.086*sin(i*1.54));
 for(let i=0;i<9;i++){
  const l=-1-.137*sin(i*1.342)**2,r=1+.13*cos(i*1.741)**2;
  const split=.23*sin(i*1.81);
  const cleat=(x,y,key)=>board((t,u,h)=>{
   const v=x+u*(y-x);
   return at(cut(i,v)*(1-t)+cut(i+1,v)*t,v,h);
  },key);
  if(i===2||i===5||i===6){cleat(l,split,i);cleat(split+.012,r,i+2);}
  else cleat(l,r,i);
 }
 const strips=[-1.047,-.701,-.475,-.224,.067,.278,.631,.81,1.08];
 for(let i=1;i<strips.length;i++){
  const a=strips[i-1],b=strips[i],seam=.34+.281*sin(1.83*i)**2;
  const strip=(l,r,key)=>board((t,u,h)=>{
   const f=l+t*(r-l),v=a+u*(b-a)+.031*f;
   return at(cut(9,v)*(1-f)+d(run+.217*v+.165*sin(i*3.22))*f,v,h);
  },key);
  if(i===1||i===4||i===7){strip(0,seam,i+2);strip(seam,1,i+3);}
  else strip(0,1,i+2);
 }
 for(const s of [-1,1]){
  beam(at(start-.24,.88*s,-.247),at(end+.31,.88*s,-.232),.253,.328,'483027');
  const supports=[start+.88,start+run*.413,end-1.73];
  for(const [k,t]of supports.entries()){
   const post=(v,h)=>at(t+v,s*(1.133-.047*h),h);
   const h=(k===1&&s>0?.693:.16)+.137*cos(t*2.46);
   beam(post(.102,water-.21),post(-.038,h),.224,.251,'634433');
   beam(post(.083,-.867),at(t+1.27,s*.963,-.17),.169,.195,'794c34');
   beam(at(t,.76*s,-.238),at(t,1.297*s,-.212),.211,.236,'855337');
   for(const level of [h-.102,h-.169])beam(post(-.17,level),post(.084,level),.279,.04,'b38651');
  }
  // Two splintered ends of a rail survive only on the water side.
  if(s<0)continue;
  const x=supports[1],y=.693+.137*cos(x*2.46);
  beam(at(x-.04,1.109,y-.206),at(x+1.96,1.133,.093),.127,.154,'79462f');
  beam(at(x-.14,1.098,y-.154),at(x-1.286,1.16,y-.268),.167,.187,'6d4532');
  const p=at(x-1.212,1.146,y-.238);
  for(let i=0;i<3;i++)face([p,at(x-1.31,1.12+.027*i,y-.294),
    at(x-1.37-i*.126,1.115+.057*i,y-.21-.051*i)],i===1?'bc8859':'a26939');
 }
}

function outcrops(batch,at){
 const {face}=carpentry(batch),{leaf}=bindweed(batch);
 // A handful of long, dipping beds break the horizontal waterline;
 // their smaller, sunken toes point down-current. Keep the south
 // approach to the middle pier free of raised stone and growth.
 const crags=[[5.6,-1,.98,.13],[6.4,1,1.28,.31],[7.46,1,.76,-.35],
  [15.86,-1,1.36,.163],[16.7,-1,.88,-.41],[17.8,1,1.46,.24],[18.94,1,.85,-.11],
  [22.19,1,1.14,.42],[23.65,1,1.51,.13],[24.23,-1,1.23,.12],[25.24,-1,.71,-.23],
  [34.31,-1,.85,-.34],[35.61,-1,1.39,.32],[36.57,1,1.08,.26],[37.42,1,.77,-.53]];
 for(const [k,[d,s,w,h]]of crags.entries()){
  const ledge=(x,u,y)=>at(d+x*w,s*(1.26+u*w*.46),y);
  const centre=ledge(0,.29,h),rim=[];
  for(let j=0;j<7;j++){
   const a=j*PI*2/7+.56*k,r=.86+.14*sin(1.71*j+k),x=r*cos(a),u=r*sin(a);
   const y=h-.16*x-.57*max(0,-u)-.094*cos(a*3.72)-.147;
   rim.push([ledge(x*.88,.36+.49*u,y),ledge(x,.395+.674*u,y-.164),
    ledge(x*.87,.6+.729*u,y-.35),ledge(x*.57,.73+.84*u,water-.27)]);
  }
  for(const [j,p]of rim.entries()){
   const q=rim[(j+1)%7];
   face([p[0],q[0],centre],j%3?'576758':'87804f',0,.92+.12*sin(j*2.62));
   for(const [i,col]of ['4d6256','334849','28404a'].entries())
    face([p[i],q[i],q[i+1],p[i+1]],col,0,.85+.166*cos(2.71*j+k+i));
  }
  if(w<.93)continue;
  for(let i=0;i<5;i++)leaf(centre,.271+.21*cos(i*3.764)**2,
    (s>0?-1.01:2.132)+sin(i*2.4+k)*1.29,i+k,.18);
 }
 for(const [d,s]of [[6.4,1],[15.86,-1],[22.19,1],[35.61,-1]]){
  const bend=(x,u,h,r)=>[...at(d+x,s*u,h),r];
  const knot=bend(.05,1.28,-.017,.198);
  limb(batch,[bend(-2.43,.94,-.39,.126),bend(-1.5,1.21,-.287,.181),knot,
    bend(.53,1.63,.047,.167),bend(.85,1.64,-.438,.141),bend(1.49,1.8,water-.14,.047)],6,bark);
  limb(batch,[knot,bend(.24,1.34,.163,.094),bend(.82,1.26,.187,.068),bend(1.47,1.12,-.35,.016)],5,bark);
 }
}

export function buildSpringCrossing(batch,link){
 const rows=pathSections(crossingSurvey(link)),at=between(rows),kit=carpentry(batch);
 apron(rows,kit.face);
 paving(at,kit.face,[2.72,3.94,5.67,6.83],2);
 timber(at,kit,6.74,16.18,false);
 paving(at,kit.face,[16.12,17.36,18.82,20.25,21.34,22.87,24.39],3);
 timber(at,kit,24.32,35.04,true);
 paving(at,kit.face,[34.97,35.94,37.08,38.81],5);
 crossingJoint(kit.face,at);
 outcrops(batch,at);
}

function finish(material){
 material.uniforms.printGain={value:0};
 if(material.fragmentShader)material.fragmentShader=material.fragmentShader.replace('if(wick.w>.001)',`
  {
   // Let the grain turn with the bridge and again on the repairs.
   vec2 deltaPier=world.xz-vec2(248.201,-114.487);
   vec2 axisPier=normalize(mix(vec2(.909,.417),vec2(.792,.610),smoothstep(-1.48,1.49,deltaPier.x)));
   vec2 truss=vec2(dot(axisPier,deltaPier),dot(vec2(-axisPier.y,axisPier.x),deltaPier));
   float sapwood=smoothstep(.039,.098,paint.r-paint.b);
   vec2 boardRun=abs(truss.x)>9.75?truss.yx:truss;
   vec2 stroke=boardRun*vec2(1.74,18.7)+vec2(.31,2.37)*coarse;
   float dryFibre=grit(stroke);
   float silkFibre=1.-smoothstep(.98,2.1,fwidth(stroke.y));
   float runOff=grit(truss*vec2(.51,1.341)+.32*fine);
   float shadePier=1.-smoothstep(-.93,-.078,world.y+.066*coarse);
   float margin=smoothstep(.41,2.014,abs(truss.y)+runOff-.49);
   float lichen=smoothstep(.48,.79,.65*runOff+.35*fine)*margin;
   c*=.841+.217*runOff+.365*(dryFibre-.53)*silkFibre*sapwood;
   c+=vec3(.072,.029,.008)*sapwood*(.41+.59*h);
   c=mix(c,c*vec3(.36,.775,.62)+vec3(.037,.074,.063),lichen);
   c=mix(c,c*vec3(.293,.51,.684)+vec3(.021,.041,.053),shadePier);
  }
  if(wick.w>.001)`);
 return material;
}

export function mountSpringCrossing(link,batch,light){
 const b=batch();
 buildSpringCrossing(b,link);
 const mesh=b.bake(finish(light.material()));
 mesh.name='InkLanding'+link.slug;
 return mesh;
}
