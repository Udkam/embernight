import {frame,carpentry,interp} from './festival-joinery.js';
import {pigments} from '../shore-pigment.js';
import {Group} from '../../vendor/three.min.js';

const {cos,sin}=Math;
// UV0.y stores per-face material data in the stage batch. This finish
// identifies a woven drop without allocating a second mesh per pleat.
export const silkFinish=.013;
export function companyTimber(light){
 const m=light.material();
 m.uniforms.printGain={value:0};
 const mark='if(wick.w>.001)';
 if(!m.fragmentShader?.includes(mark))return m;
 pigments(m);
 m.fragmentShader=m.fragmentShader.replace(mark,`
 {
  vec2 rimUV=abs(n.y)>.68?world.xz:vec2(world.x+.811*world.z,world.y);
  float drip=grit(rimUV*vec2(4.82,.763)+.33*coarse);
  float tide=smoothstep(-.916,-.11,world.y+.233*drip);
  vec3 timber=rubbed(base,rimUV*.716,true,.68);
  vec3 oil=timber*(.58+.19*coarse+.145*drip+.11*h+.17*max(k,u));
  c=mix(oil*vec3(.433,.694,.71)+vec3(.011,.028,.033),oil,tide);
  c+=.12*glint+vec3(.034,.017,.004)*warm+vec3(.01,.026,.04)*cold;
  c+=glow*(base+.19);
  if(abs(glow-.013)<.001){
   vec2 loom=vec2(world.x-.142*world.z,world.y);
   float weft=grit(loom*vec2(2.11,33.1)+.153*drip);
   float warp=grit(loom*vec2(16.2,1.41)+.17*weft);
   float fleck=grit(loom*vec2(5.13,1.66)+.513*warp);
   vec3 ribbon=base*(.649+.143*weft+.159*warp+.122*fleck);
   float dye=smoothstep(-.527,1.17,world.y+.22*fleck);
   ribbon=mix(ribbon*vec3(.467,.633,.705)+vec3(.004,.011,.016),ribbon,dye);
   // An unbleached, five-lobed flower survives where the upper fold
   // protected it from the wash. Dye on the lower edge has frayed away.
   if(world.x>385.6&&world.x<393.5&&world.z< -29.3&&world.z> -36.){
    vec2 pos=vec2(loom.x-393.644,world.y-2.472);
    pos.y-=pos.x*.189;
    float tip=atan(pos.y,pos.x+.0001);
    float petal=length(pos)-.271*cos(5.*tip+.383)+.075*fleck;
    float ray=smoothstep(.43,.89,abs(cos(tip*5.+.383)))+.21;
    float bare=(1.-smoothstep(.934,1.032,petal))*
               smoothstep(.038,.723,pos.y+.482+.175*warp);
    ribbon=mix(ribbon,vec3(.769,.47,.244)*(.836+.252*fleck),.627*bare*ray);
   }
   c=ribbon*(.545+.244*h+.199*max(k,u))+.052*glint+.026*warm;
  }
 }
 `+mark);
 return m;
}

// A long rafter supported at its ends rises to a broken eave. The curled
// outer wing protects the stagehand, the short wing opens on to the loft.
function eaves(b,at){
 const {face,beam}=carpentry(b);
 const courses=[[-4.39,4.42],[-3.57,5.02],[-2.67,5.93],[-1.97,6.74],[-1.42,6.18],[-.61,5.54],[.18,5.21],[.84,5.17]];
 function rib(t,i,offset=0){
  const [z,h]=courses[i],end=Math.pow(Math.abs(t),4);
  return at(t*8.633-.71,h+offset+.885*end-.382*t,z+.181*t+.39*end);
 }
 for(let j=-13;j<13;j++){
  const a=j/13,d=(j+1)/13;
  for(let i=0;i<courses.length-1;i++){
   const c=1+i;
   face([rib(a,i),rib(d,i),rib(d,c),rib(a,c)],j%3===0?'38504d':'354644',0,.843+.121*cos(j*1.248)+.074*i);
   if(i>=3)beam(rib(a,i,.033),rib(a,c,.033),.054,.061,'51615a');
  }
  for(const [i,w,h,col] of [[3,.29,.21,'39403b'],[7,.16,.25,'5f301f'],[7,.187,.039,'bc8852']]){
   const offset=h<.05?.006:i===3?.031:-.126;
   beam(rib(a,i,offset),rib(d,i,offset),w,h,col);
  }
 }
 for(const t of [-1,1]){
  for(let i=0;i<7;i++)beam(rib(t,i),rib(t,i+1),.149,.216,'27352f');
  beam(rib(t,3),at(t*8.913-.71,8.13-.37*t,-2+.181*t+.39),.166,.196,'7f6846');
 }
}

export function velvet(b,p,q,base,swag,hem,palette){
 const {face,beam}=carpentry(b);
 const span=Math.hypot(p[0]-q[0],p[2]-q[2]),n=Math.ceil(span/.193);
 function fabric(t,k){
  const [x,h,z]=interp(p,q,t);
  const arc=4*t*(1-t),dy=base+.16*sin(9.1*t)+.13*cos(18*t);
  const fold=(.046+.358*k)*(sin(t*span*4.67+.571*k)+.346*cos(t*span*8.69-.83*k));
  const lift=h-swag*arc;
  return [x+fold*(p[2]-q[2])/span,k*dy+lift*(1-k),z+fold*(q[0]-p[0])/span];
 }
 const rows=[0,.16,.66,.89,.93,.974,1];
 for(let i=1;i<6;i++){
  const t=i/6;
  beam(interp(p,q,t),fabric(t,.034),.067,.053,palette[1]);
 }
 for(let j=0;j<n;j++){
  const a=j/n,c=(j+1)/n;
  for(let i=1;i<rows.length;i++){
   const l=rows[i-1],r=rows[i];
   const col=i===4?hem:i===6?palette[1]:palette[0];
   face([fabric(a,l),fabric(c,l),fabric(c,r),fabric(a,r)],col,silkFinish,.861+.176*cos(a*span*4.67)+.184*r);
  }
 }
}

// A cut-paper water bird faces the loading aisle. The wing and beak are
// separate shadow leaves, pinned behind a single, translucent play cloth.
function waterBird(b,at){
 const {face,beam}=carpentry(b);
 const ink='472f2b';
 const pl=(v,h=.035,col=ink)=>face(v.map(([x,y])=>at(x,y,h)),col,.039);
 const line=(x,y,u,v,w=.05)=>beam(at(x,y,.038),at(u,v,.038),w,w,ink,.039);
 pl([[-1.94,2.73],[-.89,2.9],[.25,2.72],[.47,2.47],[-.36,2.16],[-1.12,2.27]]);
 pl([[-1.55,2.68],[-3.13,2.96],[-1.42,2.35]]);
 pl([[.19,2.42],[.61,2.52],[1.19,3.36],[.918,3.473],[-.01,2.69]],.047);
 pl([[.89,3.28],[1.29,3.56],[1.798,3.46],[1.835,3.261],[1.528,3.13]],.059);
 pl([[1.657,3.41],[2.914,3.083],[1.655,3.228]],.062);
 pl([[1.546,3.304],[1.597,3.381],[1.661,3.312],[1.597,3.273]],.083,'d7af75');
 line(-.36,2.312,-.19,1.72,.074);line(-.19,1.72,-.92,1.041,.043);
 line(-.74,2.29,-1.161,1.824,.067);line(-1.161,1.824,-1.971,1.71,.044);
 for(const [x,y] of [[-1.964,1.702],[-.914,1.046]]){
  line(x,y,x+.35,y-.08,.037);line(x,y,x+.296,y+.06,.032);
 }
 for(const [x,y] of [[1.21,3.39],[-.73,2.717]])line(x,y,x-.164,4.85,.022);
}

// An articulated cut-paper wing. Its working thread follows the punched
// eye on the wing and terminates at a fixed hook in the header.
function pinWing(group,at,batch,mat){
 const pin=new Group(),leaf=batch(),thread=batch();
 pin.position.set(...at(-.787,2.597,.091));pin.rotation.y=-.142;
 const {face}=carpentry(leaf);
 const pen=(v,z=0)=>face(v.map(([x,y])=>[x,y,z]),'472f2b',.039);
 pen([[-.363,.051],[-2.041,1.162],[-.722,1.187],[.418,.113],[.289,-.06]]);
 for(let i=0;i<5;i++){
  const a=-.72-.233*i,g=1.074-.063*i;
  pen([[a,g],[a-.761,g+.513-.083*i],[a-.321,g-.25]],.014);
 }
 carpentry(thread).beam([0,0,0],[0,1,0],.027,.022,'472f2b',.039);
 const wing=leaf.bake(mat),wire=thread.bake(mat);
 wing.name='Wick · 纸翅';wire.name='Wick · 翅线';
 pin.add(wing,wire);group.add(pin);
 return angle=>{
  wing.rotation.z=angle;
  const x=-1.03*cos(angle)-.852*sin(angle),h=.852*cos(angle)-1.03*sin(angle);
  const dx=-1.217-x,dy=2.264-h;
  wire.position.set(x,h,.024);
  wire.rotation.z=-Math.atan2(dx,dy);
  wire.scale.y=Math.hypot(dx,dy);
 };
}

function screenSilk(light){
 const m=light.material();
 m.uniforms.printGain={value:0};
 const key='if(wick.w>.001)';
 if(!m.fragmentShader?.includes(key))return m;
 m.fragmentShader=m.fragmentShader.replace(key,`
 {
  vec2 curtain=vec2(world.x-349.44,world.y-2.67);
  float press=grit(curtain*vec2(6.48,.73)+.47*coarse);
  float wickWash=1.-smoothstep(.06,1.17,length(curtain/vec2(5.75,2.76))+.121*press);
  float thread=grit(curtain*vec2(22.3,1.12)+press*.43);
  float knot=1.-smoothstep(.064,.198,abs(abs(curtain.y)-1.688));
  float petal=sin(4.17*curtain.x+.31*sin(3.1*curtain.x));
  vec3 peach=mix(vec3(.283,.084,.037),vec3(.935,.575,.235),wickWash);
  c=peach*(.758+.221*press+.177*thread+.069*petal-.24*knot);
 }`+key);
 return m;
}

export function wickScreen(o,b,group,batch,light,mat){
 const at=frame(349.44-o.x,0,-30.635-o.y,.142);
 const {face,beam}=carpentry(b);
 eaves(b,at);
 const stages=[[-8.77,-5.46],[-4.53,-4.68],[-1.33,-4.58],[4.3,-4.94],[7.14,-4.32]];
 // The rear wall returns into the upper edge. Its lower brace enters
 // the water under the screen and never cuts through the travel lane.
 for(let i=1;i<stages.length;i++){
  const [a,z]=stages[i-1],[u,v]=stages[i];
  face([at(a,-1.74,z),at(u,-1.74,v),at(u,4.62,v),at(a,4.62,z)],'382f27');
  face([at(a,-.185,z),at(u,-.185,v),at(u,-.185,.84),at(a,-.185,.84)],'493027');
 }
 beam(at(-8.7,-.422,.77),at(7.16,-.422,.77),.434,.737,'3a3028');
 beam(at(-8.95,.284,.478),at(7.186,.284,.478),.947,.476,'4b301f');
 beam(at(-8.87,.545,.736),at(7.18,.545,.736),.345,.093,'b7844a');
 beam(at(-8.81,4.83,.32),at(7.11,4.83,.32),.771,.47,'643322');
 for(const [x,q] of [[-8.18,-6.54],[-4.59,-3.23],[4.78,3.32],[6.86,5.51]]){
  beam(at(x,-1.62,-.094),at(x,5.224,-.094),.417,.481,'4a2b22');
  beam(at(q,-1.48,.18),at(x,-.054,.31),.245,.322,'42352c');
  beam(at(x,3.624,.137),at(q,4.94,.117),.25,.246,'885033');
 }
 for(const [x,z] of [[-8.61,-4.22],[4.33,7.18]]){
  velvet(b,at(x,4.891,.473),at(z,4.891,.473),.522,.157,'b08b57',['81382d','54271f']);
 }
 const skin=batch(),cut=batch();
 carpentry(skin).face([at(-4.58,.42,0),at(4.58,.42,0),at(4.58,4.863,0),at(-4.58,4.863,0)],'bb6b3a',.21);
 waterBird(cut,at);
 const gauze=skin.bake(screenSilk(light)),bird=cut.bake(mat);
 gauze.name='Wick · 退水戏幕';bird.name='Wick · 剪影';
 group.add(gauze,bird);
 const lift=pinWing(group,at,batch,mat);
 // Returning from the last seat leaves the wing raised. Gameplay is
 // untouched. Combat or reduced motion always sees a fixed silhouette.
 return (s,t,f)=>{
  const moving=s.id==='Wick'&&!s.fight&&!s.cut&&!s.panel&&!f.reduced;
  const raised=s.tide?.arc?.wickRoster;
  lift((raised?-.084:.249)+(moving?.091*sin(t*1.414):0));
 };
}
