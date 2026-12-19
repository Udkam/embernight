// A rack catches the bamboo dispatches at low tide. The sender gets one
// coloured tie. Posting again moves this same cylinder to the other basket.
import {frame,carpentry,interp} from './festival-joinery.js';
import {islands,ribbons} from './delta.js';
const {PI,cos,sin,min,max}=Math;
const race=frame(173.03,0,-10.52);
const gable=frame(171.366,0,-13.915);
const row=ribbons[islands.HourDrum.book].rows[2][0];

function tube(b,at,length,radius,paper,personal=false){
 const {lathe,beam,face}=carpentry(b);
 const u=length*.5,r=radius;
 const axis=(x,y,z)=>at(y,x,z);
 lathe(axis,[[-u,r*.77],[-u+.06,r*.83,'573729'],[-u+.14,r*1.11,'ae7741'],
    [-u+.206,r*.94,'54301c'],[u-.195,r,paper],[u-.126,r*1.08,'8f562c'],
    [u-.06,r,'c48242'],[u,r*.69,'663c27']],9,.23);
 const tie=personal?'b5411d':'58402a';
 for(const k of [-.29,.22]){
  const t=length*k;
  lathe(axis,[[t-.036,r*1.027],[t+.036,r*1.069,tie,personal?.115:0]],9,.23);
 }
 // A folded address tag trapped under one hemp tie.
 const tag=(x,z)=>at(x,r*1.093-z*.24,z);
 face([tag(-.087,-.067),tag(-.032,.08),tag(.346,.128),tag(.314,-.051)],personal?'f6cf77':'c0a171',personal?.091:0);
 beam(tag(.175,-.014),tag(.17,.09),.049,.04,tie);
}
function sluice(b){
 const {face,beam,cord,lathe}=carpentry(b);
 const at=race;
 // Leaned strainer anchored inside the opening, with silt at the feet.
 beam(at(-2.918,-.864,.921),at(2.916,-.851,.921),.332,.288,'16232a');
 beam(at(-2.987,.313,-.493),at(3.013,.313,-.493),.262,.317,'432e24');
 beam(at(-2.997,.481,-.496),at(3.019,.481,-.496),.231,.059,'956a3a');
 for(let i=-10;i<=10;i++){
  const x=i*.275;
  const a=at(x,-1.11,1.058),d=at(x,.389,-.61);
  const seam=interp(a,d,.55);
  beam(a,seam,.119,.173,'243434');
  beam(seam,d,.119,.173,i%3?'534031':'49332a');
 }
 for(const s of [-1,1]){
  // Pin plates take the load directly into the sluice shoulders.
  const cheek=(x,h,z)=>at((2.714+x)*s,h,z);
  beam(cheek(0,-1.47,.96),cheek(0,.823,-.93),.368,.391,'24322f');
  beam(cheek(0,.115,-.952),cheek(0,1.388,-.693),.338,.393,'5e3e29');
  lathe((x,y,z)=>cheek(y,1.14+x,-.739+z),
    [[-.324,.24],[-.218,.354,'906038'],[.223,.354,'483628'],[.277,.321,'b37837'],[.359,.174,'63432a']],12);
  // Two suspended baskets, one service line. The winch crosses a
  // walkable strip at headroom, not a low beam over the dry sill.
  const p=at(2.743*s,1.161,-.731),high=at(2.744*s,3.761,-.93);
  beam(at(2.743*s,-1.446,-.93),high,.219,.314,'493524');
  beam(at(2.743*s,2.83,-.93),at(2.21*s,3.54,-.93),.178,.203,'775432');
  const eye=gable(.33+s*2.12,4.273,.095);
  cord(eye,high,.173,.081,'4c3427');
  cord(high,p,0,.04,'aa7748',1);
 }
 beam(at(-2.945,3.591,-.932),at(2.934,3.591,-.932),.381,.267,'533727');
 beam(at(-2.964,3.748,-.941),at(2.953,3.748,-.941),.412,.093,'926130');
 // The fifth lamp is hung outside the tackle. Its arm projects over
 // the foam, away from all three possible positions of the paper cradle.
 beam(at(2.739,3.603,-1.081),at(2.758,3.603,.407),.19,.161,'6e4227');
 beam(at(2.744,2.96,-.931),at(2.75,3.562,.14),.144,.137,'845133');
 // Catch tubes are laid on the sloping slats, with one long wet label
 // snagged below. Each tube axis stays parallel to the grate plane.
 for(const [x,z,tilt,length,r,c] of [[-1.732,.176,.282,1.414,.161,'b88542'],
    [-1.181,.524,-.321,1.516,.194,'946231'],[1.431,.422,.228,1.862,.178,'a76934'],
    [1.817,-.149,.156,1.079,.153,'96753c'],[-.103,.132,-.332,1.044,.139,'785131']]){
   const centre=at(x,-.16-.898*z+r+.053,z),u=cos(tilt),v=sin(tilt);
   const onScreen=(a,h,d)=>{
    const along=v*a+u*d;
    return [centre[0]+u*a-v*d,centre[1]+.744*h-.668*along,centre[2]+.668*h+.744*along];
   };
   tube(b,onScreen,length,r,c);
 }
 const tag=t=>at(-1.287+.156*sin(t*3.86),-.191-.91*t,.522+.393*t);
 for(let j=0;j<5;j++){
  const a=tag(j/5),d=tag((j+1)/5),wide=([x,y,z])=>[x+.216,y-.026,z+.044];
  face([a,wide(a),wide(d),d],j<3?'bb8842':'806c4f');
 }
 // Shelves and tally slips face the street through the open ground floor.
 face([gable(-2.47,.367,.113),gable(-2.47,3.996,.113),gable(2.47,3.996,.113),gable(2.47,.367,.113)],'211e21');
 for(const level of [.775,1.51,2.216,2.751,3.629]){
  beam(gable(-2.462,level,.323),gable(2.457,level,.323),.603,.142,'724934');
 }
 for(const x of [-2.446,-1.079,.621,2.383])beam(gable(x,.478,.38),gable(x,3.854,.38),.465,.112,'583727');
 for(const [x,y,w,n] of [[-1.886,.916,.737,2],[-.37,.92,1.02,3],[1.249,1.626,.894,2],[-1.779,2.33,.811,1],[1.516,2.902,1.182,3],[.117,1.628,.746,2]]){
  for(let i=0;i<n;i++){
   const p=gable(x+.058*sin(2.2*i+y),y+i*.139,.363+.023*i);
   beam([p[0]-w*.5,p[1],p[2]],[p[0]+w*.5,p[1],p[2]],.484,.128,i%2?'96754c':'bfa06b');
  }
 }
}
function tablet(b){
 const {beam,face}=carpentry(b);
 for(const k of [-2,-1,0,1,2]){
  const x=k*.277;
  beam([x-.107,-.163,.076],[x+.107,-.163,.076],.981,.093,'845737');
  beam([x,-.183,.494],[x,.083,.644],.226,.076,'63452f');
 }
 for(const z of [-.31,.375])beam([-.731,-.257,z],[.731,-.257,z],.212,.126,'432921');
 for(const sign of [-1,1]){
  const a=sign*.612;
  for(const z of [-.23,.48])beam([a,-.22,z],[a,1.064,-.126],.054,.071,'a47546');
  beam([a,1.031,-.126],[a,1.428,-.126],.074,.074,'393026');
 }
 const m=(x,h,z)=>[x,h,z];
 tube(b,m,1.18,.203,'dca65b',true);
 face([[-.181,.125,.165],[.202,.125,.17],[.276,-.09,.344],[-.135,-.09,.423]],'c75424',.142);
}
function travelLamp(b){
 const {lathe,beam}=carpentry(b);
 lathe(frame(0,0,0),[[-1.737,.127],[-1.524,.29,'704129'],[-1.47,.358,'bf8038'],
  [-1.294,.43,'a24724'],[-.486,.43,['ffc263','e99732','db8232'],.58],
  [-.298,.354,'a8491e'],[-.241,.363,'cd8f3f'],[-.186,.284,'523622']],12);
 beam([0,0,0],[0,-.19,0],.105,.106,'442823');
 for(let i=0;i<6;i++){
  const a=2*PI*i/6+.246,x=.446*cos(a),z=.446*sin(a);
  beam([x,-1.297,z],[x,-.476,z],.035,.036,'86431e');
 }
}
export function postPose(s,press,t,reduced){
 const got=s.tide?.arc?.readings?.includes(row);
 const side=press.sender<0?0:press.sender?1:-1;
 const drift=reduced?0:sin(2.28*t);
 const lift=side?1.537:press.done?.644:.369;
 return {visible:!!got,side,basket:race(1.491*side,lift+.026*drift,-.761),
   lit:press.done,tilt:drift*.034,water:drift*.053};
}
export function fitPost(bake){
 bake('截筒水栅',sluice);
 const cradle=bake('寄笺 · 一筒一系',tablet);
 const lamp=bake('第五响',travelLamp);
 const skiff=bake('水封',b=>{
   const {face}=carpentry(b);
   for(let j=0;j<23;j++){
    const x=-2.696+j*.242,z=.341*sin(j*8.7),h=.009*cos(j*5.2);
    const q=(u,v)=>[x+u,h,z+v];
    face([q(-.095,0),q(.02,-.02),q(.097,.011),q(-.014,.034)],j%3?'5f9380':'81ae9c',.092);
   }
 });
 const fall=bake('吊索',b=>{
  const {beam}=carpentry(b);
  for(const x of [-.61,.61])beam([x,0,0],[x,1,0],.038,.038,'64472c');
 });
 return (press,reduced,lamps,s,t)=>{
  const pose=postPose(s,press,t,reduced);
  cradle.visible=fall.visible=pose.visible;
  if(pose.visible){
   const [x,y,z]=pose.basket;
   cradle.position.set(x,y,z);cradle.rotation.z=pose.tilt;
   fall.position.set(x,y+1.288,z-.126);
   fall.scale.y=max(.01,3.512-fall.position.y);
  }
  skiff.position.set(173.041+pose.water,-.933+pose.water*.5,-9.771);
  skiff.rotation.z=-pose.tilt;
  lamp.position.set(...race(2.75,3.567,.219));
  lamp.visible=pose.lit;
  if(pose.lit){
   lamp.rotation.z=pose.tilt;
   lamps.push({x:175.78,y:-10.301,z:2.55,w:1.763});
  }
 };
}
