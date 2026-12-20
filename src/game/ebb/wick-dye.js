import {frame,carpentry,interp} from './festival-joinery.js';
import {crossings,roadAllowed} from './delta.js';
import {ebbEstuarySurface as water} from './depth.js';
import {silkFinish,velvet} from './wick-screen.js';

const {PI,cos,sin}=Math;

// Three different stages of the same process. The lip of the earthen
// tub, the feet of the clamp and the drying roll share the measured
// stops, with no interaction or aim marker of their own.
function tools(b,x,z,r){
 const at=frame(x,0,z,x<0?-.46:z<0?.379:-.178);
 const {lathe,face,beam}=carpentry(b);
 if(x<0){
  lathe(at,[[0,r*.79],[.163,r*.926,'442c25'],[.653,r,'74503e'],[.756,.694,'ab754b'],
   [.766,.622,'906443'],[.624,.65,'513126'],[.583,.647,'8a493b']],18);
  beam(at(-.251,.379,-.29),at(.407,1.23,.304),.082,.069,'a87549');
  const sleeve=(i,t)=>{
   const a=(i/11-.5)*1.71,f=sin(t*1.693),k=.46+.359*f+.033*cos(i*1.637);
   return at(k*sin(a),.818-.787*Math.abs(t-.413)+.071*sin(i*1.78),k*cos(a));
  };
  for(let i=0;i<11;i++)for(const [k,m] of [[0,.41],[.41,.62],[.62,1]]){
   face([sleeve(i,k),sleeve(i+1,k),sleeve(i+1,m),sleeve(i,m)],i===2?'b97754':'895147');
  }
  return;
 }
 if(z>0){
  for(const k of [-1,1]){
   beam(at(.511*k,.142,-.45),at(.511*k,.142,.45),.21,.28,'5b3829');
   beam(at(.511*k,.219,-.39),at(.446*k,.877,.273),.157,.173,'8f5c35');
  }
  const roller=(u,h,v)=>at(h,.851+u,v+.246);
  lathe(roller,[[-.747,.106],[-.497,.108,'925633'],[-.421,.327,'473327'],[.378,.318,'866b4a'],
   [.48,.164,'83542f'],[.711,.126,'5b3a28']],14);
  const drop=(i,t)=>at((i/9-.5)*.827,1.13-.783*t+.064*sin(2.63*i),.197-.772*t);
  for(let i=0;i<9;i++)face([drop(i,0),drop(i+1,0),drop(i+1,1),drop(i,1)],i===6?'ac7c57':'4d6760');
  return;
 }
 beam(at(-.58,.175,0),at(.58,.175,0),1.012,.35,'503125');
 for(const u of [-.468,.468]){
  beam(at(u,.221,-.184),at(u,1.232,.137),.223,.227,'71442a');
  beam(at(u,.371,.473),at(u,.875,.032),.113,.143,'92603b');
 }
 beam(at(-.59,1.188,.118),at(.684,1.188,.118),.271,.179,'965e3b');
 for(let i=0;i<4;i++){
  beam(at(-.419,.383+i*.096,-.016),at(.36,.384+i*.093,-.017),.771,.103,i%2?'864639':'ae734b');
 }
 beam(at(0,.77,.034),at(0,1.27,.124),.225,.335,'69432b');
 beam(at(-.53,1.29,-.44),at(.43,1.331,.324),.091,.102,'ad7c46');
}

// A single wide length of damp silk runs over the tilted squeezing beam
// and back under the water. Its weight bends the threads down at centre.
function strainer(b,o){
 const at=frame(389.19-o.x,0,-32.392-o.y,-.176);
 const {beam,face,lathe}=carpentry(b);
 const sides=[[-3.21,-.33,3.77],[3.83,-.594,5.124]];
 for(const [x,z,h] of sides){
  beam(at(x,-1.59,-3.88),at(x,-.229,1.727),.956,1.298,'483b32');
  beam(at(x,-1.493,1.49),at(x,h,z),.512,.553,'663b23');
  beam(at(x,-1.532,-3.7),at(x,h,z),.48,.511,'51352a');
  beam(at(x,1.593,-2.27),at(x,1.413,.574),.297,.343,'805a36');
  beam(at(.62*x,-1.477,1.747),at(x,1.491,.704),.348,.39,'68513a');
 }
 const axis=(t,f=0,e=0)=>at(-3.21+7.04*t,3.677+1.354*t+f,-.33-.264*t+e);
 const roll=(u,h,v)=>axis(h,u,v);
 lathe(roll,[[-.125,.237],[.038,.26,'8d5731'],[.092,.448,'845337'],[.863,.476,'704c35'],
  [.926,.424,'c48c4f'],[.943,.216,'654326'],[1.116,.201,'875d37']],20);
 const curve=(s,h,v)=>at(-3.09+6.96*s,h+.42*s+.31*cos(3.45*s),v-.228*s);
 // A lower, damp open trough is visible through the sloping rear frame.
 const lip=(t,h)=>curve(t,h,-4.364);
 for(let j=0;j<11;j++){
  const a=j/11,c=(j+1)/11;
  face([lip(a,-1.799),lip(a,1.78),lip(c,1.78),lip(c,-1.79)],'484532');
  beam(lip(a,1.782),lip(c,1.782),.547,.32,'825938');
  face([lip(a,1.891),lip(c,1.891),curve(c,1.767,-5.82),curve(a,1.767,-5.82)],'414c41');
 }
 function cloth(u,k){
  const t=.076+.844*u+.052*sin(3.47*k)+.032*k;
  const wave=sin(18.77*u-1.21*k)+.411*sin(37*u+.73*k);
  const splay=4*u*(1-u);
  const y=4.181+t*1.363;
  // The selvage rests under the surface; neither end floats in space.
  return axis(t,.539-(y-water+.347)*k+.111*k*wave-.372*sin(PI*k)*splay,
    .112+.697*sin(k*2.121)+.298*wave*k+.469*splay*k+.287*sin(PI*k));
 }
 const stops=[0,.036,.128,.263,.534,.671,.723,.764,.838,.884,.951,1];
 for(let i=0;i<41;i++){
  const a=i/41,c=(i+1)/41;
  for(let j=1;j<stops.length;j++){
   const r=stops[j-1],t=stops[j];
   const bank=i===2||i===36||j===6;
   const shade=bank?'b88055':j<4?'c59c74':j<6?'b97d59':j<8?'9b5746':j<10?'844439':'52362e';
   face([cloth(a,r),cloth(c,r),cloth(c,t),cloth(a,t)],shade,silkFinish,
    .787+.202*cos(18.77*a-1.21*t)+.127*sin(37*a+1.6*t)+.094*(1-t));
  }
 }
 // Under the beam, an open timber sill meets the pitch of the stone edge.
 const sill=frame(388.91-o.x,0,-29.93-o.y,.044);
 beam(sill(-3.797,-.511,-.183),sill(4.764,-.511,-.183),.814,1.093,'3e3428');
 beam(sill(-3.89,.027,-.213),sill(4.394,.027,-.213),.616,.166,'795137');
}

// The folded cloth plugs only the mouth which lacks a floor. Once the
// existing reel latch has taken the load, a short roll is stowed EAST of
// the measured wash run. The two states never overlay the new tread.
function takeUp(o,b,batch,group,m){
 const at=(x,h,z)=>[x-o.x,h,z-o.y];
 const {beam}=carpentry(b);
 const closed=batch(),open=batch();
 const first=at(376.764,1.362,-29.163),last=at(385.273,2.24,-30.984);
 for(const end of [first,last]){
  const foot=[end[0],-1.49,end[2]-.31];
  // The western end is a hinged spar. It comes up with the curtain.
  const brace=end===first?carpentry(closed).beam:beam;
  brace(foot,end,.313,.33,'593b2b');
  brace([end[0]+.321,-1.37,end[2]-1.007],interp(foot,end,.81),.191,.224,'5e4932');
 }
 const a=carpentry(closed),q=carpentry(open);
 a.beam(first,last,.176,.154,'825333');
 velvet(closed,first,last,water-.094,.307,'886045',['805742','553027']);
 const wrap=(r,t,k)=>at(385.215+r+.212*t,.242+2.19*t,-31.218+k);
 q.lathe(wrap,[[-.244,.114],[-.077,.146,'795536'],[0,.357,'6b4731'],[.096,.361,'a67342'],
  [.686,.364,'805742'],[.873,.33,'b0714f'],[.899,.215,'734325'],[1.128,.155,'775033']],15);
 const shutter=closed.bake(m),stowed=open.bake(m);
 shutter.name='Tint · 封巷洗幕';stowed.name='Tint · 提起的卷布';
 group.add(shutter,stowed);
 return state=>{shutter.visible=!state;stowed.visible=state;};
}

function flowerScraps(b,o){
 const {face}=carpentry(b);
 // Only the folds and ragged edges catch light. Keep every scrap clear
 // of the complete route, including the widened corner after opening.
 const flotsam=[[384.49,-32.49,.47],[384.816,-33.807,.274],[385.796,-35.19,.393],
  [386.17,-34.689,.196],[382.438,-36.292,.226],[383.62,-35.65,.331]];
 for(const [i,[x,z,r]] of flotsam.entries()){
  const a=frame(x-o.x,water+.019,z-o.y,i*.716+.101);
  for(let k=0;k<4;k++){
   const u=k*PI*.5+i*.47;
   const point=(angle,d,h)=>a(d*r*cos(angle),h,d*r*sin(angle));
   face([a(0,.019,0),point(u-.37,.78,.036),point(u,.861,.018),point(u+.524,.672,0)],
     k%2?'b97858':'9f5a4b');
  }
 }
}

export function hangDyers(o,b,group,batch,m){
 for(const [x,z,r] of o.props)tools(b,x,z,r);
 strainer(b,o);
 const shutter=takeUp(o,b,batch,group,m);
 const paper=batch();flowerScraps(paper,o);
 const scraps=paper.bake(m);
 scraps.name='Tint · 褪色桃花纸';group.add(scraps);
 return (s,t,f)=>{
  shutter(roadAllowed(s,crossings.WingWashLane));
  const free=!s.fight&&!s.panel&&!s.cut&&!f.reduced;
  scraps.position.set(free?.057*cos(t*.83):0,free?.007*sin(t*1.37):0,free?.121*sin(t*.71):0);
 };
}
