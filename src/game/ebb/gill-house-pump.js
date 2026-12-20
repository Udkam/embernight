import {Group} from '../../vendor/three.min.js';
import {gillWheel} from './gillwheel-set.js';
import {carpentry,frame} from './festival-joinery.js';
import {iron} from './whale-slip-metal.js';

const {sin,cos,sqrt,atan2}=Math;
const guide=-.264,pin=.426,arm=2.686,base=-4.577,depth=-4.162;
const tail=frame(base,guide,depth)(.175,-1.812,-3.48);
export const pumpReturn=frame(gillWheel.x,gillWheel.h,gillWheel.y,-gillWheel.yaw)(...tail);

// A slider-crank attached to the rear end of the old axle. The crank
// turns in the plane of the paddles. Only the air bag changes its length.
function carriage(b){
 const {beam,face}=carpentry(b);
 const p=frame(base,guide,depth);
 const toe=[[.17,-2.89,.93],[-.083,-1.04,.726],[-.289,-.47,.76],[-.346,.21,.61],
  [-.262,.5,.366],[.045,.5,.362],[.146,.31,.51],[.114,-.44,.691],[.174,-1.47,.742]];
 const cols=['32382d','543b28','6d5737','906336','bd884d','754227','60452b','392e24','3d2c21'];
 for(let j=1;j<toe.length;j++){
  const [x,h,v]=toe[j],[u,y,w]=toe[j-1];
  face([p(x,h,v),p(x,h,-v),p(u,y,-w),p(u,y,w)],cols[j]);
  for(const side of [-1,1])face([p(-.076,-.29,.56*side),p(u,y,w*side),p(x,h,v*side)],'4b3527');
 }
 for(const side of [-1,1]){
  const rail=p(2.683,-.55,.364*side);
  beam(p(-.14,-.55,.364*side),rail,.203,.192,'684930');
  beam(p(-.16,-1.68,.519*side),rail,.217,.239,'493827');
  beam(p(.676,-.596,.371*side),p(2.652,-.596,.371*side),.216,.064,'97754b');
 }
 // The lower return turns down into the actual west retainer of the sump.
 const spout=[p(-.074,-.063,-.32),p(-.084,.042,-1.33),p(-.027,-.287,-2.37),
  p(.098,-.76,-3.21),tail];
 for(let i=1;i<spout.length;i++)beam(spout[i-1],spout[i],.362,.41,i===3?'9c6735':'695236');
 beam(p(-.19,-1.39,-1.71),p(.091,-.14,-1.86),.272,.276,'473c2b');
 beam([0,0,-.943],[0,0,depth+.121],.284,.284,'926435');
 beam([0,0,-1.44],[0,0,-1.09],.416,.411,'89603a');
 beam([0,0,-3.36],[0,0,-3.68],.381,.386,'a17541');
 beam([0,0,depth+.36],[0,0,depth+.11],.424,.486,'a27035');
}

function diaphragm(b){
 const {face}=carpentry(b);
 const strap=[[0,.345],[.094,.396],[.121,.431],[.35,.287],[.612,.439],[.656,.435],[.916,.307],[1,.338]];
 const grain=['976436','9b7244','47332a','624528','996039','422e20','785535'];
 let last;
 for(const [i,[u,r]] of strap.entries()){
  const row=Array.from({length:10},(_,j)=>{
   const a=Math.PI*j*.2;
   return [u,r*.926*sin(a),r*cos(a)];
  });
  if(last)for(const [j,p] of row.entries()){
   const k=(j+1)%row.length;
   face([p,row[k],last[k],last[j]],grain[i-1]);
  }
  last=row;
 }
}

export function piston(root,batch,mat){
 const body=new Group(),moving=new Group();
 body.name='GillBlower';moving.name='GillCrank';
 body.position.set(gillWheel.x,gillWheel.h,gillWheel.y);
 body.rotation.y=gillWheel.yaw;
 const fixed=batch(),off=batch(),rod=batch(),bag=batch(),shoe=batch();
 const put=(b,n,g=moving)=>{
  const m=iron(b.bake(mat));m.name=n;g.add(m);return m;
 };
 carriage(fixed);put(fixed,'GillRunner',body);
 diaphragm(bag);
 const hide=put(bag,'GillHide');
 hide.position.set(base+.064,guide,depth);
 const lever=carpentry(off),trail=carpentry(rod),end=carpentry(shoe);
 lever.beam([-.096,0,.18],[pin+.069,0,.18],.226,.176,'a46d39');
 lever.beam([pin,0,-.168],[pin,0,.248],.208,.21,'c79858');
 lever.beam([-.128,0,.176],[.125,0,.176],.291,.231,'8e602d');
 trail.beam([0,0,0],[arm,0,0],.13,.143,'926034');
 trail.beam([.214,0,0],[arm-.156,0,0],.154,.083,'b88c52');
 end.beam([-.141,0,0],[.011,0,0],.772,.719,'825329');
 end.beam([-.031,-.081,0],[.04,-.081,0],.681,.651,'bb8552');
 end.beam([0,0,-.194],[0,0,.178],.196,.173,'b48c5b');
 const crank=put(off,'GillCam'),link=put(rod,'GillLink'),slider=put(shoe,'GillSlider');
 crank.position.z=depth;
 body.add(moving);
 root.add(body);
 return rotor=>{
  body.visible=!!rotor;
  if(!rotor)return;
  const a=rotor.angle,x=pin*cos(a),h=pin*sin(a),dy=h-guide;
  const dx=sqrt(arm*arm-dy*dy),u=x-dx;
  crank.rotation.z=a;
  slider.position.set(u,guide,depth);
  link.position.copy(slider.position);
  link.rotation.z=atan2(dy,dx);
  hide.scale.x=u-hide.position.x;
 };
}
