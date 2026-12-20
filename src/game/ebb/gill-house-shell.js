import {carpentry,interp,stain} from './festival-joinery.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {pumpReturn} from './gill-house-pump.js';

// Absolute survey. The two breaks at the far end follow the old drum
// drain AND the foot of the race. Their join is narrower than either road.
const suction=[
 [226.86,96.69,-.81,.01,.153],
 [225.41,97.21,-1.66,-.18,.691],
 [224.23,97.53,-2.61,-.51,1.386],
 [222.98,99.22,-3.72,-1.84,2.919],
 [221.64,101.06,-4.71,-2.41,4.24],
 [220.73,102.29,-5.16,-2.74,5.16],
 [219.97,103.55,-5.36,-1.67,5.696],
 [219.84,104.82,-5.51,-.67,5.187],
 [219.88,106.31,-5.45,.06,4.93],
 [219.89,108.12,-4.86,.43,3.63],
 [219.89,109.59,-4.17,.98,2.14],
 [219.94,110.49,-3.42,1.27,1.03],
 [220.61,111.48,-3.13,1.31,.386]
];
const returnLip=[
 [235.37,96.79,.53,-1.21,.047],
 [236.82,97.23,.73,-2.64,.792],
 [237.73,97.51,1.46,-3.44,1.84],
 [238.57,98.71,2.42,-3.78,2.37],
 [239.48,99.92,3.64,-3.41,2.25],
 [240.74,101.63,4.34,-2.56,1.65],
 [241.54,102.74,3.97,-1.59,.878],
 [242.06,103.39,2.49,-.76,.24]
];

function run(b,curve,colors,omit){
 const {face}=carpentry(b);
 for(const [i,row] of curve.entries()){
  if(!i||i===curve.length-1)face(row,'4a3929');
  if(!i)continue;
  const prev=curve[i-1];
  for(const [k,c] of colors.entries()){
   if(omit?.(i,k))continue;
   face([row[k],prev[k],prev[k+1],row[k+1]],c,0,.943+.085*Math.cos(i*3.24+k));
  }
 }
}

// A caulked return under the main deck. The inner fore edge is the
// actual survey, while the pressed shell pulls clear of the walkway.
function gasket(b,curve){
 const {face}=carpentry(b);
 let prev;
 for(const [x,z,u,v] of curve){
  const k=.49/Math.hypot(u,v);
  const a=[x-u*k,-.038,z-v*k],c=[x+u*.024,-.009,z+v*.024];
  if(prev)face([prev[0],a,c,prev[1]],'524231');
  prev=[a,c];
 }
}

// A broken helical cheek exposes the gill's intake. Its broad reeds fan
// from one heel. The dark slot is hollow behind their different profiles.
function hood(b){
 const {beam,face}=carpentry(b);
 const sections=suction.map(([x,z,u,v,h])=>(t,y)=>[x+t*u,y*h,z+t*v]);
 const skin=sections.map(p=>[p(0,-12),p(0,.013),p(.047,.052),p(.126,.073),
  p(.31,.159),p(.413,.223),p(.42,.27),p(.503,.778),p(.479,.826),p(.36,.892),
  p(.354,.938),p(.394,1),p(.463,1.012),p(.821,.784),p(1,.328),p(.998,-12)]);
 for(const row of skin)row[0][1]=row.at(-1)[1]=sea-1.12;
 run(b,skin,['243837','5f452d','955f32','382e24','322721','624831',
  '2e312b','81512c','402c1c','58341e','a46b37','c59658','5f422f','463628','2e3e34'],
  (i,k)=>k===6&&i>2&&i<11);
 const heel=sections[9](.447,.264);
 for(let j=3;j<=10;j++){
  const p=sections[j-1],q=sections[j];
  face([p(.411,.251),q(.411,.251),q(.81,.266),p(.81,.266)],'36281e');
  face([p(.81,.266),q(.81,.266),q(.783,.827),p(.783,.827)],'201f1a');
  face([p(.783,.827),q(.783,.827),q(.503,.771),p(.503,.771)],'402f20');
  if(j===3||j===10){
   const tip=j===3?p:q;
   face([tip(.414,.256),tip(.81,.266),tip(.783,.827),tip(.499,.771)],'352a21');
  }
 }
 // The rolled edge cuts across the grain of the larger shell. Each blade
 // exposes a little more of its green underside as it nears the valve.
 for(const [i,[a,rise,reach,lo]] of [[2,.041,.31,4],[4,.142,.51,6],[7,.196,.552,8],[9,.064,.29,10]].entries()){
  const p=sections[lo],q=sections[a],next=sections[a+1];
  const foot=interp(p(.435,.235),heel,i===0?.018:.086);
  const blade=amount=>[
   [foot,interp(foot,p(.37,.231),.728)],
   [interp(foot,q(.362,.787),.364),interp(foot,next(.44,.806),.234)],
   [q(.398-reach*.289,.61+rise),next(.56-reach*.263,.537+rise)],
   [q(.413,.819),next(.5,.791)]
  ].map(row=>row.map(([x,y,z])=>[x-amount,y,z]));
  const top=blade(0),back=blade(.136);
  for(let k=1;k<top.length;k++){
   const [l,r]=top[k-1],[u,v]=top[k],[c,d]=back[k-1],[e,f]=back[k];
   face([l,r,v,u],i===1?'785235':'5c4b35');
   face([c,d,f,e],'384e46');
   face([r,d,f,v],'403c2c');
   beam(l,u,.104,.086,'af8546');
  }
 }
 for(const j of [2,6,10]){
  const p=sections[j],q=sections[j+1];
  const band=[[.343,.952],[.398,1.024],[.47,1.037],[.839,.798],[1.014,.342]];
  for(let k=1;k<band.length;k++){
   const s=band[k-1],t=band[k],a=p(...s),z=p(...t);
   face([a,z,interp(z,q(...t),.246),interp(a,q(...s),.246)],k===2?'cba569':'674124');
   beam(a,z,.083,.086,'835d34');
  }
 }
}

// A cutaway on the dry half. The sloping mouth directs the eye to the
// watercourse east. No arch, valve or lit target at the north entrance.
function collector(b){
 const {beam,face}=carpentry(b);
 const curve=returnLip.map(([x,z,u,v,h])=>{
  const p=(t,k)=>[x+u*t,k,z+v*t];
  return [p(0,sea-1),p(0,-.038),p(.064,.087),p(.19,.27*h),
   p(.27,.349*h),p(.527,.213*h-.22),p(.65,.33*h),p(.834,.92*h),
   p(.836,h),p(.94,h+.009),p(1,.685*h),p(.86,sea-1)];
 });
 run(b,curve,['263738','77532b','54422f','9a6940','382e21','292b25',
  '51432e','754923','a36d3e','625035','2f433f']);
 for(const [j,w] of [[2,.38],[5,.27]]){
  const p=curve[j],q=curve[j+1];
  for(let k=3;k<9;k++){
   face([p[k],p[k+1],interp(p[k+1],q[k+1],w),interp(p[k],q[k],w)],'7d5e3d');
   beam(p[k],p[k+1],.126,.136,'99663a');
  }
 }
}

export const wellLevel=sea+.478;

// Open well with a true stepped retaining face. It stays lower than
// the deck even at the intake and is entirely outside the flat combat mat.
function well(b,water){
 const {face,beam}=carpentry(b);
 const bank=[
  [217.27,111.01,-1.19,.34,.86],[217.76,113.58,-1.35,.45,.681],
  [218.87,115.88,-1.54,.88,.47],[220.34,118.71,-1.76,1.05,.394],
  [221.79,120.79,-1.67,1.21,.36],[223.08,122.06,-1.54,1.86,.48],
  [224.86,122.86,-.69,1.31,.58],[227.12,122.87,.06,.48,.31],
  [228.57,122.06,.77,.24,.09],[229.43,120.11,.78,.03,-.13],
  [229.21,118.12,.62,-.18,-.17]
 ];
 const curve=bank.map(([x,z,u,v,h])=>{
  const p=(t,k)=>[x+u*t,k,z+v*t];
  return [p(.04,sea-.36),p(.0,wellLevel-.116),p(.16,.32*h-.31),p(.33,.42*h-.28),
   p(.46,h-.075),p(.69,h),p(.82,h-.064),p(1,sea-.97)];
 });
 run(b,curve,['252f2b','38504a','65482d','463d2e','a0754b','623c26','353634']);
 for(let i=1;i<curve.length;i++){
  const row=curve[i],p=curve[i-1];
  if(i<=4||i>=8)beam(p[4],row[4],.111,.076,'826339');
  // Fan from inside the buried bed, well below the surveyed surface.
  const wet=j=>[j[0][0],wellLevel,j[0][2]];
  water.facet([[224.34,wellLevel,114.6],wet(p),wet(row)],stain('275054'),true);
 }
 water.facet([[224.34,wellLevel,114.6],[217.27,wellLevel,111.01],[221.6,wellLevel,109.6]],stain('275054'),true);
 water.facet([[224.34,wellLevel,114.6],[229.21,wellLevel,118.12],[230.27,wellLevel,117.2]],stain('275054'),true);
 // Rebated working lip on the player side. The retaining strip ends
 // short of the carrier and never extends onto the graded walk.
 const toe=[[220.02,110.32],[221.56,112.54],[224.35,116.39],[226.47,117.13],[229.21,118.12]];
 const lip=toe.map(([x,z])=>[[x+.21,-.041,z-.16],[x-.02,.023,z+.016],
  [x-.19,.044,z+.183],[x-.36,-.31,z+.36],[x-.284,sea-.26,z+.43]]);
 run(b,lip,['604829','916441','4b3425','283b32']);
 // The actual plunger discharges BELOW the outside cheek. Follow that
 // cheek under the water to its return lip, where the shoal takes air.
 const feed=[pumpReturn,[219.37,-.32,118.19],[218.54,.108,116.41],
  [218.01,.36,115.31],[218.162,.431,114.68],[218.41,.387,114.51],
  [218.889,.12,114.28],[219.073,-.24,114.174],[219.12,-.67,114.15]];
 for(let k=1;k<feed.length;k++){
  const a=feed[k-1],q=feed[k];
  beam(a,q,.271,.264,k===4?'8f7040':'654a32');
  if(k===3||k===6)beam(interp(a,q,.132),interp(a,q,.512),.339,.337,'b4864c');
 }
 beam(feed[7],interp(feed[7],feed[8],.31),.423,.246,'9d723f');
}

export function gillShell(o,b,pool,deck){
 const edge=o.edge.map(([x,z])=>[x+o.x,z+o.y]);
 deck.cap(edge,.002,stain('6b5340'));
 for(const [i,a] of edge.entries())b.side(a,edge[(i+1)%edge.length],sea-1.13,-.001,stain('3a352e'));
 gasket(b,suction);gasket(b,returnLip);
 hood(b);collector(b);well(b,pool);
}
