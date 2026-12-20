import {carpentry,frame} from './festival-joinery.js';
import {serviceOpen} from './machine-cut.js';
import {gearPit} from './mill-yard.js';

const {cos,sin,PI,sqrt}=Math;
const iron='37322a',brass='9d713f',pine='584033',wet='29403d';

// Looking into the open side of the escapement from the long edge of the
// winding room. All elevated parts live beyond x=285.82, on the water side
// of the surveyed bay, north of the Float road. The old service drums
// used to sit directly on that road.
const loft=frame(287.29,0,41.86,.394);
function lodges(b){
 const {beam,face}=carpentry(b);
 const panel=(a,d,h,k,w,c,lit=0)=>face([loft(a,h,w),loft(d,h,w),loft(d,k,w),loft(a,k,w)],c,lit);
 panel(-.77,12.72,-1.84,6.6,-2.15,'1b211f');
 const pan=(u,h,v)=>loft(u,h,v);
 for(const [j,h] of [0,2.22,4.38].entries()){
  const a=-.53-.39*j,d=12.72-j*1.19;
  // Two notches in the same battered transom on every storey.
  const ledge=j===0?.41:.62;
  panel(a,d,h-.163,h+.14,ledge,'52382b');
  panel(a,d,h+.141,h+.19,ledge+.031,'a17443');
  for(const u of [a+.58,d-.64]){
   beam(pan(u,h-.14,ledge),pan(u,h+1.95,ledge),.246,.316,'45362a');
  }
  for(const u of [a+.73,a+.99])beam(pan(u,h+.021,.66),pan(u-.084,h+.226,.66),.082,.054,'d6b166');
  beam(pan(a+.47,h+.37,.43),pan(a+2.8,h+1.86,.43),.181,.264,'6b4831');
  face([pan(a,h+.19,ledge),pan(d,h+.19,ledge),pan(d,h+.19,-2.33),pan(a,h+.19,-2.33)],j?pine:wet);
  if(!j)continue;
  const p=a+2.72,e=d-.68;
  // Two continuous bands of translucent oil-paper. A tear in the
  // upper layer lets the coil behind the loft show through.
  panel(p,e,h+.31,h+1.784,.061,j===2?'654732':'302f29');
  const panes=j===2?4:5;
  for(let i=0;i<panes;i++){
   const x=p+(e-p)*i/panes,t=p+(e-p)*(i+1)/panes;
   if(i===1&&j===2)continue;
   panel(x,t-.077,h+.374,h+1.716,.137,i===0||j===2?'cf893e':'996130',i===0?.273:.176);
   beam(pan(x,h+.318,.183),pan(x,h+1.78,.183),.083,.09,iron);
  }
  beam(pan(p,h+1.13,.208),pan(e,h+1.13,.208),.074,.109,'48332a');
  beam(pan(p,h+1.84,.37),pan(d+.08,h+1.84,.37),.39,.302,pine);
 }
 // A single flared roof, opening away from the court, and the rolled
 // drumhead take the place of a row of freestanding lanterns.
 const top=(x,w)=>loft(x,6.51-.32*w+.0255*(x-4.1)**2,w);
 for(let j=0;j<13;j++){
  const a=-1.88+j*.976,d=a+.976;
  face([top(a,-3.76),top(d,-3.76),top(d,.83),top(a,.83)],j%3?'2f3936':'2a3432');
  beam(top(a,.83),top(d,.83),.142,.281,pine);
  beam(top(a,-3.76),top(a,.835),.081,.09,'4d5142');
 }
 beam(loft(.63,-.37,-.2),loft(4.14,5.92,-.2),.44,.416,'6b4633');
 beam(loft(2.39,6.26,.09),loft(7.99,2.011,.09),.321,.371,'533e2d');
 beam(loft(7.82,1.24,.09),loft(11.557,4.34,.09),.301,.421,'745136');
 panel(-.43,12.84,-2.46,.19,.33,wet);
 for(const x of [.97,7.11,11.86]){
  beam(loft(x,-1.41,.23),loft(x,.48,.007),.77,.69,'35312a');
  beam(loft(x-.68,-.53,.487),loft(x+.48,-.53,.487),.074,.062,x>10?'665538':'706048');
 }
}

function coilCase(b){
 const {face,beam}=carpentry(b);
 // The spring's outer tail goes into the lower storey. The rising end
 // crosses its earlier turns in depth, never in the playable footpath.
 const q=(t,w)=>{
  const a=t*PI*4.56-.41,r=.532+2.146*t+w;
  return loft(2.039+r*cos(a),3.16+r*sin(a),.524-.22*t);
 };
 for(let i=0;i<66;i++){
  const a=i/66,d=(i+1)/66;
  face([q(a,0),q(d,0),q(d,.261),q(a,.261)],i<26?'997044':'835a36');
  face([q(a,.261),q(d,.261),q(d,.303),q(a,.303)],'d7aa68');
  const r=q(a,0),s=q(d,0);
  face([r,s,[s[0]+.363,s[1],s[2]],[r[0]+.363,r[1],r[2]]],iron);
 }
 beam(q(1,0),loft(6.43,5.87,.21),.22,.23,brass);
 beam(loft(2.13,3.1,.38),loft(2.13,3.1,-2.24),.616,.566,'886135');
}

function weights(b,i){
 const {beam,lathe}=carpentry(b);
 const x=6.39+i*3.36;
 const at=(u,h,w)=>loft(x+u,h,.113+w);
 beam(at(0,1.5,0),at(0,3.14,0),.089,.099,'9b8055');
 lathe(at,[[.47,.428],[.517,.57,brass],[.73,.653,'60452e'],[1.31,.528,iron],[1.38,.561,brass],
  [1.53,.332,pine],[1.66,.106,'706048']],8);
}

// This strip unwinds into the existing spring pit, east of the return
// trench. Keep a soft, interrupted rim and no fence across either walk.
export function drawBand(z,u=0){
 const d=67.19-z;
 return [258.91+d*.649-.039*d*sin(.268*d)+u,.008,z];
}
function windingFloor(b){
 const {face,beam}=carpentry(b);
 for(let k=0;k<39;k++){
  const a=67.19-k*.93,d=a-.93;
  const w=.492+.073*sin(k*.31);
  for(const [u,v,c] of [[-.68,-w,'413327'],[-w,-.273,'624931'],[-.273,.314,'302e2a'],[.314,.447,'775b38'],[.447,.67,'453525']]){
   const end=i=>i===-w?-.492-.073*sin((k+1)*.31):i;
   face([drawBand(a,u),drawBand(a,v),drawBand(d,end(v)),drawBand(d,end(u))],c,0,.824+.136*cos(k*.61));
  }
  if(k===1||k===8||k===24||k===36){
   beam(drawBand(a,-.612),drawBand(a-.678,.489),.178,.035,'70563a');
   beam(drawBand(a-.14,-.699),drawBand(a-.818,.402),.053,.041,'786345');
  }
 }
 const at=(i,h,t)=>{
  const [x,z]=gearPit[i],dx=x-258.14,dz=z-70.97,l=sqrt(dx*dx+dz*dz);
  return [x+t*dx/l,h,z+t*dz/l];
 };
 for(let i=0;i<gearPit.length;i++){
  const j=(i+1)%gearPit.length;
  face([at(i,.016,.14),at(j,.016,.14),at(j,.016,.91),at(i,.016,.91)],i===5?iron:'514433');
  if(i===0)continue;
  const inner=at(i,.018,.53),outer=at(j,.018,.53);
  beam(inner,outer,.106,.037,'87613c');
 }
}
export function mountSpringLoft(make){
 make('SecondWatchLodging',lodges);
 make('WinderHighSpring',coilCase);
 make('WinderDrawBand',windingFloor);
 const drums=[0,1].map(i=>make('WinderLoad'+i,b=>weights(b,i)));
 return s=>{
  const open=serviceOpen(s);
  for(const [i,m] of drums.entries())m.position.y=open?-.29-i*.11:0;
 };
}
