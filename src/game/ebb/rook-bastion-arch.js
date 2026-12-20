import {carpentry,frame} from './festival-joinery.js';

const {cos,sin,PI}=Math;
const x=214.61,north=62.61,south=76.86,run=south-north,height=3.618;
const wood='764b30',iron='303632',bronze='896336',cap='b58d53',shadow='3e2d20';

// Both piers stand in the original machinery recesses. The lower belt
// turns on the real drum axis, and the curved ribs leave the old causeway
// open to the west. Nothing below headroom projects onto that crossing.
function frameOverRoad(b){
 const {beam,lathe}=carpentry(b);
 for(const [z,side] of [[north,1],[south,-1]]){
  const at=frame(x,0,z),foot=side>0?-1.64:.226;
  beam(at(-1.13,foot,0),at(-1.13,.451,0),.408,.784,iron);
  beam(at(1.13,foot,0),at(1.13,.451,0),.408,.784,iron);
  for(const k of [-1,1]){
   const base=k*1.051,top=k*.762;
   beam(at(base,.17,0),at(top,3.962,0),.481,.614,wood);
   beam(at(base,.372,0),at(base,.674,0),.608,.734,bronze);
   beam(at(top,3.158,0),at(top,3.42,0),.568,.727,iron);
   beam(at(base,.662,0),at(k*.38,2.19,0),.247,.316,shadow);
   beam(at(k*.861,2.92,.201*side),at(k*.768,4.28,2.083*side),.221,.239,bronze);
  }
  beam(at(-1.176,3.315,0),at(1.176,3.315,0),.822,.274,shadow);
  beam(at(-1.36,4.119,0),at(1.36,4.119,0),.952,.298,wood);
  beam(at(-1.273,4.301,0),at(1.273,4.301,0),.482,.108,cap);
  const axis=(u,h,v)=>at(u,1.586+v,h);
  // A leather strap loops round each pair of sheaves, just inside
  // the solid cheeks. Its rim is visible from the dry side as well.
  for(const a of [0,height-1.586]){
   lathe((u,h,v)=>axis(u,h,v+a),[[-.262,.44],[-.198,.47,bronze],[.16,.445,shadow],
    [.202,.482,cap],[.284,.393,wood],[.326,.137,bronze]],12);
  }
  for(const s of [-1,1])beam(at(s*.432,1.581,0),at(s*.432,height,0),.089,.314,iron);
 }
 // Right-angle gearbox, outside the paddle's swept volume.
 beam([216.83,1.964,59.081],[216.83,1.964,north],.287,.281,bronze);
 beam([216.84,1.964,north],[x,1.586,north],.324,.33,wood);
 beam([216.829,-1.63,north],[216.829,2.243,north],.525,.637,iron);
 beam([216.827,1.639,north],[216.827,2.053,north],.597,.711,bronze);
 beam([x,1.586,south],[x,1.586,77.268],.42,.42,bronze);
 const arch=(k,i,h=0)=>[x+k*.765,3.792+1.562*sin(i*PI/12)+h,north+run*i/12];
 for(const k of [-1,1]){
  for(let i=0;i<12;i++){
   beam(arch(k,i),arch(k,i+1),.272,.318,i%3?wood:'69422a');
   beam(arch(k,i,.182),arch(k,i+1,.182),.201,.079,bronze);
  }
 }
 for(const i of [2,6,10]){
  beam(arch(-1.323,i),arch(1.323,i),.293,.205,shadow);
  beam(arch(-1.046,i,.152),arch(1.046,i,.152),.13,.129,cap);
  const z=north+run*i/12;
  // The bronze bearing hangs from an actual truss, clear of the
  // turning sleeve and with a large opening between the two ribs.
  const at=frame(x,height,z);
  for(const k of [-1,1])beam(arch(k,i),at(k*.224,-.029,0),.138,.13,iron);
  lathe((u,h,v)=>at(u,v,h),[[-.151,.294],[.149,.294,bronze],[.184,.214,cap]],8);
 }
}

function spindle(b){
 const {lathe,beam}=carpentry(b);
 const at=(u,h,v)=>[u,v,h];
 lathe(at,[[0,.165],[run,.165,['84582f','4b3624','694425']]],8);
 for(const k of [.075,.296,.721,.925]){
  const z=k*run;
  lathe(at,[[z-.225,.201],[z-.137,.244,cap],[z+.177,.238,iron],[z+.212,.183,bronze]],8);
  for(let i=0;i<3;i++){
   const a=2*i*PI/3;
   beam(at(.18*cos(a),z,.18*sin(a)),at(.316*cos(a),z,.316*sin(a)),.083,.091,cap);
  }
 }
}

export function mountRookArch(make){
 make('RookTransmission',frameOverRoad);
 const shaft=make('RookLineShaft',spindle);
 shaft.position.set(x,height,north);
 return angle=>{shaft.rotation.z=angle;};
}
