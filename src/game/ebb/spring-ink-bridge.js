import {Vector4} from '../../vendor/three.min.js';
import {areas,inside} from '../land.js';
import {carpentry,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {bindweed} from './petal-trellis.js';
import {crossingSurvey} from './spring-paths-crossing.js';
import {pathSections} from './spring-paths-ridge.js';
import {between} from './spring-paths-joints.js';
import {moonSluice,homeSteps} from './spring-ink-sluice.js';
import {scrollFinish} from './spring-scroll-bridge.js';

const {abs,cos,floor,hypot,min,max,PI,sin}=Math;
const slate=['746558','817461','65594c','86755e','75695c','776a59'];
const inkstone=['51575b','62605c','726f65','777063','4f5559','5e605f'];
const elm=['78523b','8b6040','845b3d','724931','7b5840','654334','906746'];

// The old centre lines end well inside each court. Measure the wet span
// at each rib: the paper road hits the court at a particularly sharp bias.
// Fractions 0 and 1 are the two real banks, even on the outside of the turn.
function wetSpan(link){
 const rows=pathSections(crossingSurvey(link)),at=between(rows);
 function edge(u,from){
  const island=areas[from?link.street:link.end];
  let a=0,b=rows.at(-1).d;
  for(let j=0;j<13;j++){
   const d=(a+b)/2,[x,,y]=at(d,u);
   if(inside(island,{x,y})===from)a=d;else b=d;
  }
  return (a+b)/2;
 }
 const cuts=Array.from({length:25},(_,j)=>{
  const u=(j-12)/8;
  return [edge(u,true),edge(u,false)];
 });
 return (t,u,h)=>{
  const v=max(0,min(24,u*8+12)),i=min(23,floor(v));
  const [a,b]=interp(cuts[i],cuts[i+1],v-i);
  return at(a+(b-a)*t,u,h);
 };
}

// Leave a clear opening below the cambered tie beams. Close the underside
// and both sprung cheeks; the tide is visible in the arch, never at a joint.
function spanBed({face,beam},at,home){
 const rows=home?14:23;
 let last;
 for(let j=0;j<=rows;j++){
  const t=j/rows;
  const row=[-1,1].map(s=>{
   const edge=1.024+.013*cos(1.78*j+s);
   const belly=-.298-(home?.714:.98)*(2*t-1)**2;
   return [at(t,s*edge,-.026),at(t,s*edge,-.158),at(t,s*.951,-.194),
    at(t,s*.952,belly+.087),at(t,s*.971,belly),at(t,s*.927,belly-.069)];
  });
  if(last){
   face([last[0][0],row[0][0],row[1][0],last[1][0]],'3e3933');
   face([last[0][5],row[0][5],row[1][5],last[1][5]],'302c2a');
   for(const [i,end]of row.entries()){
    for(const [k,c]of ['54382b','382925','633f31','8c603f','493329'].entries())
     face([last[i][k],end[k],end[k+1],last[i][k+1]],c,0,.906+.093*cos(1.76*j));
   }
  }
  if(!j||j===rows)for(let k=1;k<6;k++)
   face([row[0][k-1],row[1][k-1],row[1][k],row[0][k]],'354145');
  last=row;
 }
 for(const t of home?[.19,.67]:[.083,.327,.724,.924]){
  beam(at(t,-1.133,-.172),at(t,1.117,-.164),.186,.143,'65442f');
  for(const s of [-1,1])beam(at(t,1.11*s,-.171),at(t,1.145*s,-.174),.138,.106,'a87d4d');
 }
}

// Each short run of slate has its own broken leading edge. The outer
// pieces disappear in the existing clay or paper, with no square end cap.
function threshold(face,at,far){
 const palette=far?inkstone:slate;
 const stops=[-.092,-.011,.084,.201];
 function corner(row,col){
  const u=col===0?-1.04:col===4?1.04:(col-2)*.5+.174*cos(col*1.86+row*.79);
  const bevel=row===3?0:.016*sin(row*3.71+col*4.87)+(row===0?.026*u*u:0);
  return [stops[row]+bevel,u];
 }
 for(let j=0;j<3;j++){
  const split=j===0?[0,1,3,4]:j===1?[0,2,4]:[0,1,2,4];
  for(let k=1;k<split.length;k++){
   const a=split[k-1],b=split[k],key=4*j+k+(far?3:0);
   function pt(x,z,y){
    const [d,u]=interp(interp(corner(j,a),corner(j,b),z),interp(corner(j+1,a),corner(j+1,b),z),x);
    return at(far?1-d:d,u,y-(j===0?.004*(1-x)**2:0));
   }
   const r=.071+.13*sin(key*3.76)**2;
   const outline=[[0,.21],[.027,.86],[r,1],[.78,.995],[.98,.87],[1,.113],[.87,0],[.133,.027]];
   const rim=outline.map(([x,z])=>pt(x,z,-.038));
   const top=outline.map(([x,z],i)=>pt(.029+.942*x,.026+.948*z,.021+.006*cos(i*1.71+key)));
   const centre=pt(.46,.49,.03);
   for(let i=0;i<8;i++){
    const n=(i+1)%8;
    face([rim[i],rim[n],top[n],top[i]],i===1?'81755f':'45443f');
    face([top[i],top[n],centre],palette[key%6],0,.973+.057*sin(1.61*i+key));
   }
  }
 }
}

// Splice seasoned lengths down the grain. The print shop repaired its
// landing with crosswise cleats, leaving the moulds free to slide over it.
function treads({face},at){
 const cuts=[-1.035,-.792,-.41,-.234,.101,.282,.59,.837,1.028];
 function board(a,b,l,r,i){
  const x=.052+.024*cos(i*2.41),h=.023+.006*sin(i*3.864);
  const q=(t,u,y=0)=>at(a+(b-a)*t,l+(r-l)*u,h+y+.007*sin(PI*t));
  const outline=[[.007,.16],[.004,.84],[x,.984],[.614,.985],[.991-x,.98],
   [.997,.744],[.993,.081],[.949,.033],[.37,.01],[x,.023]];
  const hi=outline.map(v=>q(...v)),lo=outline.map(v=>q(...v,-.091));
  const middle=q(.55,.466);
  for(let j=0;j<hi.length;j++){
   const k=(j+1)%hi.length;
   face([hi[j],hi[k],middle],elm[i%7],0,.97+.064*cos(j*.73+i*1.72));
   face([lo[j],lo[k],hi[k],hi[j]],'44332a');
  }
  const tip=(t,u)=>q(t,u,.011);
  face([tip(.045,.163),tip(.52,.291),tip(.22,.291),tip(.13,.344)],'513829');
  if(i%3)face([tip(.941,.78),tip(.62,.57),tip(.807,.774)],'b3885b');
  if(i%2===0)for(const t of [.104,.901]){
   const w=.021/(b-a);
   face([tip(t-w*.31,.38),tip(t,.295),tip(t+w*.31,.378),tip(t,.485)],'392e26');
  }
 }
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],end=.793,start=.204;
  if(i%3!==1){board(start,end,a,b,i);continue;}
  const split=.477+.12*cos(i*1.346);
  board(start,split,a,b,i);board(split+.004,end,a,b,i+3);
 }
}

// Beds of eroded dark stone carry each bridge shoe down past the actual
// estuary plane. Leave the near sill low, even in the return direction.
function shoes(b,at){
 const {face}=carpentry(b),{leaf}=bindweed(b);
 const blocks=[[.04,-1,.28],[.17,-1,.061],[.053,1,.237],[.201,1,.112],[.773,1,.066],[.918,1,.18],[.932,-1,.329]];
 for(const [j,[t,s,h]]of blocks.entries()){
  const u=1.283+.057*cos(j*3.7),width=.148;
  const point=(x,z,y)=>at(t+width*x,s*(u+.364*z),min(y,.013+max(0,u+.364*z-1.16)*1.61));
  const top=point(.086,.195,h),rim=[];
  for(let i=0;i<9;i++){
   const a=2*PI*i/9+j*2.236,r=.89+.16*sin(a*3.03+j),x=r*cos(a),z=r*sin(a);
   const y=h-.091-.176*x-.117*sin(i*2.17)-.116*max(0,-z);
   rim.push([point(x*.74,z*.73,y),point(x,z,y-.21),point(x*.88,z*.86+.24,y-.45),
    point(x*1.148,.57+1.116*z,water+.09+.144*sin(a*3.8)),point(x*1.121,.78+1.39*z,water-.392)]);
  }
  for(let i=0;i<9;i++){
   const p=rim[i],q=rim[(i+1)%9];
   face([p[0],q[0],top],i%3?'655e50':'80745b',0,.92+.19*cos(i*1.573));
   for(const [k,c]of ['575850','424948','38474b','273939'].entries())
    face([p[k],q[k],q[k+1],p[k+1]],c,0,.846+.217*sin(k+i*1.617));
  }
  if(j%2===0)for(let i=0;i<5;i++)leaf(top,.248+.149*sin(i*1.7+j)**2,2.4*i+j,i+j,.217);
 }
}

// One tilted bamboo mould has just been lifted from the upstream vat.
// The first sheet is still dark at its curled, trailing edge. Nothing
// stands over the near bank or between the camera and the east doorway.
function mould({beam,face,cord},at){
 const seat=(x,h,z)=>at(.563+.247*x,-1.231-.193*z,h);
 for(const s of [-1,1]){
  beam(seat(s,-1.49,.29),seat(s,1.51,.86),.167,.147,'5c402f');
  beam(seat(s,-.279,-.12),seat(s,.858,1.089),.123,.112,'815536');
  beam(seat(s,.055,-.42),seat(s,.033,1.25),.14,.162,'715039');
  for(const h of [1.184,1.266])beam(seat(s,h,.46),seat(s,h,1.012),.217,.034,'ab864b');
 }
 beam(seat(-1.119,1.31,.801),seat(1.103,1.289,.8),.164,.142,'875e38');
 const vat=(x,z,h=0)=>seat(x,.193+.917*z+h,z);
 for(const s of [-1,1]){
  beam(vat(-.849,s*.771),vat(.852,s*.771),.094,.129,'a37c45');
  beam(vat(.82*s,-.812),vat(.82*s,.851),.077,.093,'876139');
  cord(seat(s*.961,1.317,.893),vat(s*.732,.649),.059,.042,'c5a367',4);
 }
 for(let i=0;i<14;i++){
  const x=(i-6.5)*.112;
  beam(vat(x,-.724),vat(x,.743),.084,.043,i%3?'846339':'725038');
 }
 const page=(u,v,h=0)=>{
  const curl=(1-v)**4*(.237+.084*cos(6.8*u));
  return vat(.638*u+.041*sin(3.62*v),.701-1.469*(1-v)-curl,
   .144+.032*cos(4.13*u+.54*v)*v+.041*sin(5*v+u)+curl*1.4+h);
 };
 for(let j=0;j<9;j++)for(let i=0;i<12;i++){
  const l=i/6-1,r=(i+1)/6-1,a=j/9,b=(j+1)/9;
  const hue=j<2?['647f75','86a39b'][j]:j===2?'a5b9a8':j<5?'c7c5a4':'d9d1ae';
  face([page(l,a),page(r,a),page(r,b),page(l,b)],hue,0,.961+.074*sin(i*.9+j));
 }
}

export function buildInkBridge(b,link){
 const home=link.slug==='ShadeRegistration',at=wetSpan(link),kit=carpentry(b);
 spanBed(kit,at,home);
 if(home)return moonSluice(kit,at);
 threshold(kit.face,at,false);
 threshold(kit.face,at,true);
 treads(kit,at);
 shoes(b,at);
 mould(kit,at);
}

function stainBridge(m,link){
 const [[x,z],mid,[u,v]]=link.points,r=hypot(u-x,v-z);
 m.uniforms.printGain={value:0};
 m.uniforms.pressAxis={value:new Vector4(mid[0],mid[1],(u-x)/r,(v-z)/r)};
 if(m.fragmentShader)m.fragmentShader='uniform vec4 pressAxis;\n'+m.fragmentShader.replace('// SUN_AFTER_VALE',`
  {
   vec2 cut=world.xz-pressAxis.xy;
   vec2 run=vec2(dot(cut,pressAxis.zw),dot(cut,vec2(-pressAxis.w,pressAxis.z)));
   float wash=grit(run*vec2(.467,1.548)+.36*coarse);
   float grain=grit(run*vec2(.97,21.7)+vec2(1.14*wash,world.y*5.+wash*3.8));
   float sheet=smoothstep(.277,.483,paint.g);
   float wood=smoothstep(.045,.082,paint.r-paint.g)*(1.-sheet);
   float wear=wood*(1.-smoothstep(.047,.16,fwidth(run.y)));
   float rim=smoothstep(.93,2.09,abs(run.y)+.55*wash);
   float foot=1.-smoothstep(-1.12,-.133,world.y+.14*(wash-.45));
   float dark=smoothstep(-3.41,1.83,run.x+1.17*wash);
   float rubbed=(1.-smoothstep(.28,1.32,abs(run.y)+.37*wash))*(.53+wash*.47);
   vec3 silt=mix(vec3(.237,.182,.151),vec3(.187,.218,.237),dark);
   vec3 chalk=mix(silt,paint,.38)*(.92+.36*wash+.24*(coarse-.5));
   vec3 cedar=paint*(vec3(1.02,1.04,.943)+.317*(wash-.48)+.693*wear*(grain-.49));
   cedar+=vec3(.054,.065,.056)*rubbed+.023*wash;
   vec3 pigment=mix(mix(chalk,cedar,wood),paint*vec3(.93,.89,.84),sheet);
   pigment*=.53+.21*max(0.,n.y)+.29*h*k;
   pigment=mix(pigment,pigment*vec3(.731,.82,.876)+vec3(.009,.017,.021),rim*(1.-sheet));
   pigment=mix(pigment,vec3(.029,.046,.052)+.029*wash,foot*.72);
   c=mix(c,pigment,.928-.13*sheet);
  }
  // SUN_AFTER_VALE`);
 return m;
}

// The scroll has no crossing to the posthouse. The western edge of its
// old mooring reaches x=295.2, well inside the posthouse in projection.
// Reveal the branch outwards from its real foot as the player turns east.
// Its closest vertex is x=305.56; it is fully drawn before we get there.
const west=301.25;
export function beyondScroll(s){
 return s.id==='NameEaves'||s.id==='Registry'&&s.p.x<=west;
}

export function inkMargin(m,bridge=false){
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace('// SUN_AFTER_VALE',`
  {
   float bend=smoothstep(4.,14.,distance(focus,vec2(319.,-137.)))*gardenSun;
   if(lantern.x<305.5&&distance(center,vec2(305.,-103.))<1.){
    float lift=smoothstep(${west},305.5,lantern.x);
    if(distance(world.xz,vec2(311.,-115.))+.36*coarse>65.*lift)discard;
   }
   vec2 bank=world.xz-vec2(314.,-119.);
   vec2 bed=vec2(.91*bank.x+.41*bank.y,.41*bank.x-.91*bank.y);
   float seep=grit(bed*vec2(.72,.29)+.34*coarse);
   vec2 seam=bed*vec2(.424,.867)+.019*(fine-.5);
   seam.x+=.379*floor(seam.y);
   vec2 joint=min(fract(seam),1.-fract(seam));
   float chip=1.-smoothstep(.002,.039,min(joint.x*2.,joint.y));
   vec3 rock=mix(vec3(.083,.109,.129),vec3(.227,.216,.17),seep);
   rock*=.51+.217*max(0.,n.y)+.272*k*h+.16*(fine-.5)-.128*chip;
   c=mix(c,rock,.936*bend*(1.-smoothstep(.08,.21,glow)));
   ${bridge?scrollFinish:''}
  }
  // SUN_AFTER_VALE`);
 return m;
}

// The shallow lane starts several metres inside the courtyard. Its round
// end sat one millimetre above the posthouse. Bury only the dry overlap.
export function settleLetterLane(root,way,batch){
 const {geometry,material}=root.children[0];
 const position=geometry.attributes.position;
 const shore=areas.NameEaves;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i);
  if(x<shore.x-shore.halfW||z>shore.y+shore.halfH)continue;
  let overlap=Infinity;
  for(const w of shore.bounds)overlap=min(overlap,(x-w.x)*w.nx+(z-w.y)*w.ny);
  if(overlap>.026)position.setY(i,position.getY(i)-.068*min(1,(overlap-.026)/.69));
 }
 const [[x,z],[u,v]]=way.points,r=hypot(u-x,v-z);
 const axis=new Vector4(x,z,(u-x)/r,(v-z)/r),b=batch();
 homeSteps(carpentry(b),way.nursery,axis);
 const steps=b.bake(material);
 steps.name='LetterFord';root.add(steps);
 material.uniforms.fordAxis={value:axis};
 material.uniforms.printGain={value:0};
 // The inlet's washed timber ends 22 m from the waterwheel. Bring the
 // rain-dark slate down to it, losing the last repairs in the old silt.
 if(material.fragmentShader)material.fragmentShader='uniform vec4 fordAxis;\n'+
  material.fragmentShader.replace('// SUN_AFTER_VALE',`
   {
    vec2 p=world.xz-fordAxis.xy;
    vec2 run=vec2(dot(p,fordAxis.zw),dot(p,vec2(-fordAxis.w,fordAxis.z)));
    float drift=grit(run*vec2(.672,1.147)+.36*coarse);
    float drag=grit(run*vec2(7.169,1.27)+drift*1.16);
    float stepFace=1.-smoothstep(.262,.321,paint.g);
    float gloss=smoothstep(.52,.896,drag)*smoothstep(.57,.982,n.y);
    float pad=1.-smoothstep(.49,1.796,abs(run.y)+.534*drift);
    float walk=smoothstep(2.97,6.66,run.x+.647*drift);
    vec3 clay=mix(vec3(.039,.06,.074),vec3(.14,.122,.092),walk);
    vec3 slate=mix(clay,paint*vec3(.738,.793,.917),stepFace);
    slate+=vec3(.031,.041,.054)*gloss+vec3(.028,.016,.008)*pad;
    slate*=.426+.337*max(0.,n.y)+.213*k*h+.318*(drift-.49)+.146*(drag-.5);
    float tide=1.-smoothstep(-1.12,-.68,world.y+.14*(drift-.47));
    slate=mix(slate,vec3(.032,.052,.061)+.027*drift,tide*.75);
    c=mix(c,slate,.974*(1.-smoothstep(6.96,11.38,run.x+.91*(drift-.5))));
   }
   // SUN_AFTER_VALE`);
}

export function mountInkBridge(link,batch,light){
 const b=batch();
 buildInkBridge(b,link);
 const mesh=b.bake(stainBridge(light.material(),link));
 mesh.name=link.slug==='ShadeRegistration'?link.slug:'InkLanding'+link.slug;
 return mesh;
}
