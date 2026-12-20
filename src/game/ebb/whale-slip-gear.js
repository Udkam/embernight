import {Group} from '../../vendor/three.min.js';
import {stitchFoot} from './lung-letter.js';
import {carpentry,frame,interp} from './festival-joinery.js';

const {PI,sin,cos}=Math;
const pitch='282122',bronze='956039',gold='d39756',oxide='4f6e61',waist='684331';
function mesh(batch,mat,host,name,build){
 const raw=batch();build(carpentry(raw));
 const m=raw.bake(mat);m.name=name;host.add(m);
 return m;
}

// Each sill is cut to the actual obstacle. Their top edges have different
// slopes; none of the surrounding deck rises to imply extra collision.
function sill(tool,r,kind){
 const {face}=tool;
 const at=(i,k,y)=>{
  const a=i*PI/6+kind*.47;
  return [cos(a)*k*r,y,sin(a)*k*r];
 };
 const h=i=>kind===0?.116:kind===1?.159+.051*sin(i*PI/6+.31):.141+.037*cos(i*PI/3);
 for(let i=0;i<12;i++){
  const lo=at(i,.997,.004),hi=at(i,.968,h(i)),z=at(i+1,.968,h(i+1));
  face([lo,hi,z,at(i+1,.997,.004)],kind===1?'664130':'69533d');
  face([hi,z,[0,.114,0]],kind===2?'534632':kind===1?'674632':'66503a');
 }
 if(kind===0)for(const v of [-.45,.46])tool.beam([-1.115,.134,v],[1.093,.134,v],.286,.152,waist);
}

// The shipwright's machine folds under a shaped oilskin cover during
// the encounter. Clearing the berth exposes the actual GLB treadle
// and its needle, paper feed and workshop-dependent spare joint.
function oilskin({face,beam,lathe}){
 const p=frame(0,0,0,.048);
 const cuts=[
  [-1.068,.472,.535],[-.825,.669,.856],[-.449,.733,1.112],
  [.182,.705,1.138],[.566,.748,1.372],[.791,.668,1.225],[1.057,.473,.535]
 ];
 let last;
 for(const [i,[x,d,h]] of cuts.entries()){
  const rib=[p(x,.168,-d),p(x,h*.757,-d*.934),p(x,h,-d*.539),p(x,h,.25*d),
   p(x,h*.94,d*.493),p(x,h*.523,d*.941),p(x,.237,d),p(x,.134,d*.84)];
  if(last){
   for(const [k,c] of ['342720','865039','985b37','a96940','67402b','432826','332229'].entries()){
    if(i>=2&&i<=4&&k>=2&&k<=4)continue;
    face([last[k],rib[k],rib[k+1],last[k+1]],c,0,.89+.103*cos(i*1.96));
   }
   beam(last[6],rib[6],.12,.098,bronze);
  }
  if(!i||i===cuts.length-1)face(rib,pitch);
  if(i===1||i===4)for(let j=0;j<rib.length-1;j++)beam(rib[j],rib[j+1],.137,.063,
   j===3||j===5?gold:oxide);
  last=rib;
 }
 const roll=(x,h,z)=>p(h,.419+z,.828+x);
 lathe(roll,[[-.738,.086],[-.647,.172,bronze],[-.528,.164,gold],
  [.211,.133,'a07445'],[.234,.154,'593320'],[.461,.12,bronze]],13);
 beam(p(-.565,.214,.84),p(-.54,.442,.882),.104,.122,bronze);
 beam(p(.362,.212,.863),p(.316,.425,.818),.113,.123,bronze);
 face([p(-.81,.434,-.58),p(.583,.44,-.65),p(.58,.506,.628),p(-.827,.438,.653)],pitch);
 const spindle=(u,h,v)=>p(h,1.041+v,-.346+u);
 lathe(spindle,[[-.877,.089],[-.745,.122,gold],[-.701,.076,bronze],[.446,.081,waist],[.598,.094,gold]],13);
}

// A light skin check-valve is pinned above the closed machine. Its
// free edge lifts with the same intake as the large repair in the west
// wall. It cannot stay up through a cut, a victory or a reduced frame.
function diaphragm({face,beam}){
 const fold=[[0,0,.632],[-.016,.183,.674],[-.103,.573,.61],[-.308,.956,.438]];
 let prev;
 for(const [i,[h,z,w]] of fold.entries()){
  const row=[[-w,h-.153,z],[.07,h+.052,z],[w,h+.175,z]];
  if(prev){
   for(const [k,c] of ['74462b','936842'].entries()){
    face([prev[k],row[k],row[k+1],prev[k+1]],i===3?'446454':c);
    beam(prev[k],row[k],.068,.064,k?'905f38':'b68246');
   }
   beam(prev[2],row[2],.073,.067,'bd8a51');
  }
  if(i===3)beam(row[0],row[2],.102,.118,'b58143');
  prev=row;
 }
}

// The south take-up carries the door's weight in a tilted iron cradle.
// The pair is tied behind a broad wooden stop. It stays clear of the
// charge lane and never sweeps sideways over a travelling foot.
function ballast({face,beam,lathe,cord}){
 const p=frame(0,0,.036,-.24);
 for(const k of [-1,1]){
  const at=(u,y,v)=>p(k*.389+u,y-.24*v,v);
  const rings=[[.322,.311,.792],[.44,.344,.821],[.766,.332,.746],[.876,.248,.548]];
  let prev;
  for(const [i,[h,w,d]] of rings.entries()){
   const course=[at(-w,h,d),at(w,h,d),at(w,h,-d),at(-w,h,-d)];
   if(prev)for(let j=0;j<4;j++){
    const n=(j+1)%4;
    face([prev[j],prev[n],course[n],course[j]],i===2?'43322c':i===1?oxide:'724932');
   }
   prev=course;
  }
  face(prev,k<0?'573b2f':'6f5036');
  beam(at(0,.878,.611),at(0,.878,-.611),.136,.108,k<0?bronze:'886d4f');
  beam(p(k*.91,.167,.52),p(k*.91,.859,-.438),.157,.192,waist);
  beam(p(k*.91,.167,-.6),p(k*.91,.816,-.48),.172,.237,bronze);
  cord(p(.43*k,.722,.486),p(.22*k,.374,1.077),.057,.067,'bd9056',5);
 }
 const axle=(u,v,w)=>p(v,.848+w,-.47+u);
 lathe(axle,[[-1.06,.107],[-.856,.119,bronze],[-.798,.166,gold],
  [.781,.145,pitch],[.85,.189,bronze],[1.059,.121,'bd874e']],12);
 beam(p(-.938,.337,.742),p(.94,.337,.742),.211,.258,waist);
 beam(p(-.359,.228,1.077),p(.359,.228,1.077),.176,.342,bronze);
}

function bearings({beam,lathe}){
 const at=(x,h,z)=>[x,h,z];
 for(const k of [-1,1]){
  const pivot=at(0,.853,k*.478);
  beam(at(-.672,.164,k*.456),pivot,.198,.19,waist);
  beam(at(.672,.164,k*.456),pivot,.198,.19,oxide);
  beam(at(-.748,.185,k*.446),at(.75,.185,k*.446),.158,.135,bronze);
  lathe((u,y,v)=>at(u,.854+v,y*k),[[.292,.119],[.429,.114,pitch],[.583,.17,bronze],[.65,.137,gold]],13);
 }
 beam([-.569,.167,.734],[.569,.167,.734],.215,.142,'774d33');
 lathe((u,h,v)=>at(u,h,v+.722),[[.093,.175],[.268,.157,'453327'],[.292,.154,bronze]],9);
}
function rotor({beam,face,lathe}){
 const hinge=(x,h,z)=>[x,z,h];
 lathe(hinge,[[-.379,.135],[-.312,.18,bronze],[.313,.159,oxide],[.38,.144,gold]],15);
 // Pitched scoops, not a horizontal gear. One vane has been cut short
 // for the cam that catches the eccentric pin on its forward face.
 for(let i=0;i<7;i++){
  const a=i*2*PI/7;
  const p=(u,v,w)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),w];
  const r=i===2?.487:.677;
  beam(p(.092,0,0),p(r,.041,0),.084,.098,i===2?bronze:waist);
  const blade=[p(r-.093,-.166,-.319),p(r+.032,.147,-.288),p(r+.032,.147,.288),p(r-.093,-.166,.319)];
  face(blade,i%3===0?oxide:'996036');
  beam(blade[1],blade[2],.078,.057,gold);
 }
 const angle=i=>i*PI/13;
 for(const side of [-1,1])for(let n=0;n<26;n++){
  const p=(k,r)=>[r*cos(angle(k)),r*sin(angle(k)),.248*side];
  face([p(n,.512),p(n,.601),p(n+1,.601),p(n+1,.512)],side<0?waist:bronze);
 }
 const pin=(x,h,z)=>hinge(.326+x,h,.069+z);
 lathe(pin,[[.164,.078],[.651,.081,bronze],[.799,.109,gold]],11);
}

// The crank pin is eccentric to the wheel. The rod has a constant
// length. The crosshead can slide only vertically inside its bronze shoe.
function piston(batch,mat,root){
 const arm=.396;
 const rod=mesh(batch,mat,root,'PumpRod',({beam})=>{
  beam([0,0,0],[0,arm,0],.122,.099,'c28c4b');
 });
 const head=mesh(batch,mat,root,'PumpHead',({lathe})=>{
  lathe((x,h,z)=>[x,h,z],[[-.78,.078],[-.073,.076,'9d7748'],[-.03,.119,waist],[.065,.101,gold]],10);
 });
 return a=>{
  const x=.326*cos(a)-.069*sin(a);
  const y=.854+.326*sin(a)+.069*cos(a)-Math.sqrt(arm*arm-x*x);
  rod.rotation.z=-Math.asin(x/arm);
  rod.position.set(0,y,.72);
  head.position.set(0,y,.72);
 };
}

// Inlaid hardware stays below the feet and the live baffles. Each
// fastener has a physical destination in the sloping sides of the hull.
function beds({face,beam}){
 const run=(stations,bed,lip,colour)=>{
  let prev;
  for(const [x,z,u,v] of stations){
   const p=(t,h=.017)=>[x+t*u,h,z+t*v];
   const row=[p(-1),p(-.73,.026),p(-.53),p(.41),p(.631,.038),p(1)];
   if(prev)for(const [k,c] of [bed,lip,colour,lip,bed].entries()){
    face([prev[k],prev[k+1],row[k+1],row[k]],c);
   }
   prev=row;
  }
 };
 // The caulked leather hose enters the casing west of the eccentric.
 const path=[[-13.44,.025,-7.16],[-12.761,.023,-6.85],[-11.832,.024,-6.68],
  [-11.088,.024,-6.19],[-10.132,.027,-4.917],[-9.44,.026,-4.487],[-8.47,.025,-4.22]];
 let last;
 for(const [i,p] of path.entries()){
  if(last){
   beam(last,p,.463,.036,'503928');
   const raised=([x,h,z])=>[x,h+.021,z];
   beam(raised(last),raised(p),.246,.024,i%3?'4e5040':'615241');
   if(i===2||i===5)beam(interp(last,p,.38),interp(last,p,.58),.538,.068,'99663d');
  }
  last=p;
 }
 // A short skewed oak bench shares its northern end with the service
 // sill. Narrow the shoulder as it meets the repaired sewing foot.
 run([[1.132,-12.313,.34,-.012],[1.647,-11.63,.37,-.174],
  [2.711,-9.644,.419,-.295],[3.013,-7.782,.626,-.117],[3.47,-6.27,1.21,.083]],
  '5a4331','71543a','5e5149');
 beam([2.566,.031,-8.754],[3.256,.031,-8.894],.24,.027,'765137');
 // Recessed take-up. The right-hand cable stops short at the last
 // staple where the hinge is missing. Nothing steps across the gap.
 run([[3.84,6.421,.191,.034],[3.306,7.205,.247,.131],
  [1.077,11.038,.196,.095],[.834,12.355,.133,.045]],'363b36','584735','2f342e');
 beam([1.25,.034,9.97],[1.96,.034,10.41],.217,.033,'695343');
 beam([1.709,.039,9.477],[.982,.039,10.98],.054,.029,'70563e');
}

export function slipGear(o,group,batch,mat){
 let valve,leaf,cam,drive;
 mesh(batch,mat,group,'RecessedHaul',beds);
 for(const [x,z,r] of o.props){
  const stitch=x===stitchFoot[0]&&z===stitchFoot[1];
  const root=new Group();root.position.set(x,0,z);group.add(root);
  root.name=stitch?'RepairBed':x<0?'EccentricPump':'GateBallast';
  mesh(batch,mat,root,'Sill'+root.name,tool=>{
   sill(tool,r,stitch?0:x<0?2:1);
   if(!stitch)(x<0?bearings:ballast)(tool);
  });
  if(stitch){
   valve=mesh(batch,mat,root,'RepairCover',oilskin);
   leaf=mesh(batch,mat,valve,'Breather',diaphragm);
   leaf.position.set(-.118,1.041,-.351);
   leaf.rotation.order='YXZ';leaf.rotation.y=-.048;
  }
  if(x<0){
   root.rotation.y=.461;
   cam=mesh(batch,mat,root,'PumpCam',rotor);
   cam.position.y=.854;
   drive=piston(batch,mat,root);
  }
 }
 return {valve,draw(wheel,action){
  cam.rotation.z=wheel.angle;
  drive(wheel.angle);
  leaf.rotation.x=-.426*action.draw+.148*action.spit;
 }};
}
