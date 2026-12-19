import {carpentry,frame,interp} from '../ebb/festival-joinery.js';
import {limb} from './grove-arbor.js';
import {chime} from './script.js';

const {sin,cos,PI,hypot}=Math;
const bronze=['83643c','73553b','966f3c','847043','76663d','655537'];
// The bell hangs from a short fork of the living root. The old cover
// lies over one arm: bleached folds above, a blue-black wet hem below.
function rack(b){
 const {face,cord}=carpentry(b);
 limb(face,[[-.48,-.13,-.41,.237],[-.67,.437,-.348,.187],[-.658,1.244,-.288,.132],
  [-.419,1.936,-.142,.126],[.038,2.082,-.071,.105],[.327,2.174,-.126,.059]]);
 limb(face,[[.566,-.23,-.387,.163],[.679,.578,-.243,.126],[.611,1.245,-.202,.106],
  [.564,1.719,-.131,.093],[.217,2.116,-.12,.132],[-.007,2.077,-.064,.081]]);
 const folds=[
  [[-.61,1.416,-.464],[-.771,1.438,-.142],[-.621,1.331,.072]],
  [[-.64,.954,-.434],[-.814,.936,-.276],[-.694,.922,.066]],
  [[-.623,.456,-.386],[-.77,.412,-.183],[-.728,.381,.137]],
  [[-.733,.066,-.303],[-.781,.126,.025],[-.714,.108,.283]],
  [[-.965,.014,-.157],[-.907,.047,.081],[-.768,.023,.307]],
 ];
 for(let j=1;j<folds.length;j++){
  const a=folds[j-1],z=folds[j];
  for(let k=0;k<2;k++){
   const u=interp(a[k],a[k+1],.49),v=interp(z[k],z[k+1],.49);
   u[0]-=.071;v[0]-=.071;
   face([a[k],z[k],v,u],j===1?'c1ac7d':j===2?'847956':'334541');
   face([u,v,z[k+1],a[k+1]],j===1?'947849':j===2?'60563d':'243337');
  }
 }
 for(const x of [-.093,-.043,.016,.077])cord([x-.1,2.136,-.197],[x+.046,1.821,.014],.036,.051,'ad8247',4);
 cord([-.62,1.362,-.346],[-.731,1.319,.093],.046,.05,'6c4523');
}
function bell(b){
 const at=frame(0,-1.837,0,.22),{lathe,beam,face}=carpentry(b);
 lathe(at,[[.197,.492],[.246,.562,'5d5739'],[.309,.564,'c4934f'],[.351,.508,'9c753a'],
  [.424,.462,'3c4c3e'],[.747,.384,bronze],[1.071,.35,bronze],[1.141,.356,'c5944d'],
  [1.218,.346,'40574a'],[1.413,.315,bronze],[1.517,.226,'ab864c'],[1.579,.137,'574d33']],16);
 const ear=[[-.121,1.547],[-.18,1.706],[-.109,1.858],[.119,1.858],[.177,1.703],[.121,1.553]];
 for(let n=1;n<ear.length;n++)beam(at(...ear[n-1],0),at(...ear[n],0),.107,.084,'a38348');
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  const p=(h,r,v=0)=>at(r*cos(a+v),h,r*sin(a+v));
  face([p(.557,.447),p(.73,.404,.16),p(.953,.378),p(.734,.409,-.146)],'405246');
  beam(p(.614,.441),p(.878,.404),.039,.022,'c09851');
 }
}

// All four vessels share the same hittable footprint. The one volatile
// vessel is sealed with red cord; the open vats hold the bell cover dye.
function dyeJar(b,hot){
 const kit=carpentry(b),{lathe,face,beam}=kit,at=frame(0,0,0);
 const glaze=hot?['853021','a73d21','7d3723']:['3c5048','475750','314440','445941'];
 lathe(at,[[.004,.239],[.098,.273,'3a3531'],[.256,.36,glaze],[.511,.384,glaze],
  [.63,.348,glaze],[.689,.306,hot?'c84a21':'907452'],[.744,.334,'a48758'],[.778,.281,'cab276'],
  [.682,.251,hot?'662b1b':'1d292b']],12);
 if(hot){
  lathe(at,[[.717,.267],[.836,.227,'be4129'],[.87,.167,'8e361c']],8);
  beam([0,.826,0],[.151,1.003,.012],.043,.059,'37271d');
  face([[.056,.974,.047],[.221,1.279,.054],[.226,.969,.03]],'ff8529',.815);
 }else{
  const a=[[-.194,.721,.192],[.174,.706,.211],[.143,.774,.328],[-.158,.806,.312]];
  face(a,'c3ad79');
  face([a[2],a[3],[-.19,.558,.378],[.074,.528,.406]],'978763');
  face([[-.19,.558,.378],[.074,.528,.406],[.137,.392,.389],[-.14,.346,.394]],'46585a');
 }
}
// The room's original turquoise bounce suits fired white porcelain but
// buries the yellow edge on cast metal. Sample our actual linear bronze,
// retaining the contact shadow, rubbed shoulder and exposed old tin rim.
const rinsed=`
 {
  float scrape=grit(vec2(world.y*14.17+world.x*.726,world.x*3.37-world.z*4.71));
  float oxide=smoothstep(.029,.233,base.g-base.r);
  float spec=pow(max(0.,dot(n,normalize(light+v))),18.);
  float damp=(1.-smoothstep(.17,.673,world.y+.152*scrape));
  vec3 brown=base*vec3(1.241,1.017,.821)*(.688+.292*scuff+.107*scrape);
  brown=mix(brown,base*vec3(.911,.992,.854),oxide*.733);
  brown*=.392+.376*k+.197*h+.121*edge;
  brown=mix(brown,brown*vec3(.516,.752,.724),damp*.58);
  brown+=vec3(.392,.252,.092)*spec*h*(1.-oxide);
  brown+=vec3(.281,.134,.047)*warm+.036*cold;
  c=mix(brown,c,.092+.72*glow);
  c+=vec3(.552,.316,.106)*flash;
 }
`;
export function mountRinse(scene,parts,batch,light){
 const old=parts.FallenMoon,original=old?.visible;
 const make=(f,name)=>{
  const b=batch(),m=light.material();f(b);
  Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0}});
  const key='if(wick.w>.001)';
  if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,rinsed+key);
  const o=b.bake(m);o.visible=false;o.name=name;scene.add(o);return o;
 };
 let fork,bowl,jars;
 return (s,f,near)=>{
  if(old)old.visible=near?false:original;
  if(near&&!fork){
   fork=make(rack,'RinsingFork');bowl=make(bell,'GroveMuteBell');
   fork.position.set(chime.x,0,chime.y);
   bowl.position.set(chime.x,1.837,chime.y);
   jars=new Map();
  }
  if(!fork)return;
  fork.visible=bowl.visible=near;
  for(const o of jars.values())o.visible=false;
  if(!near)return;
  const ring=s.fx?.find(q=>q.kind==='ring'&&q.t<q.time&&hypot(q.x-chime.x,q.y-chime.y)<.04);
  const decay=ring?1-ring.t/ring.time:0;
  bowl.rotation.z=ring&&!f.reduced?.089*sin(15.74*ring.t)*decay:0;
  bowl.material.uniforms.flash.value=.288*decay;
  if(f.subject)return;
  for(const j of s.jars){
   if(j.site!=='Grove'||j.cracked)continue;
   const key=j.key||[j.x,j.y].join(',');
   if(!jars.has(key))jars.set(key,make(b=>dyeJar(b,j.hot),'RinseJar'+key));
   const o=jars.get(key);
   o.position.set(j.x,.005,j.y);o.visible=true;
   o.rotation.y=sin(1.38*j.x+.726*j.y);
   if(j.hot)o.material.uniforms.flash.value=f.reduced?.102:.166+.088*sin(s.played*6.055);
  }
 };
}
