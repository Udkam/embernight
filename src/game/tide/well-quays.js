import {beam} from './upper-craft.js';
import {hubY,wheel} from './ground.js';

const {ceil,sin,cos}=Math;
const wet='2b3838',iron='413e35',lime='79705b',stone='625f51',sand='a38663';
const ash='725342',oak='4f382d',copper='ab7746',oldGold='cb9856',green='3f655b';
const move=(a,x,h,z)=>[a[0]+x,a[1]+h,a[2]+z];
const upright=(b,p,k,r,c)=>beam(b,p,move(p,0,k,0),r,c,r,8);
const plan=(a,h=0)=>[a[0],h,a[1]];
const p=(x,z,k=1)=>[x*k,hubY+k*z];
const pt=(x,h,z,k=1)=>plan(p(x,z,k),h);
const yard=(x,z)=>[x,hubY+z];
const rough=['646158','625f51','72685a','686759','686357'];
const bath=['454e47','3b5049','43514c','425250','3a4846'];

// These are the contiguous faces of ground.bank. Leave both underground
// mouths, the two ramps and the gap for the moving span completely open.
const landings=[
 [-6.46,5.08,6.06,11.65],[-12.45,-6.46,7.79,11.01],
 [-12.46,-9.55,2.6,7.79],[-14.24,-6.04,-2.35,1.64],
 [-14.24,-9.55,1.64,2.6],[-6.45,-6.04,1.64,2.6],[-12.46,-12.45,7.79,8],
];
export const wellLandings=landings;
function course(b,x,u,z,v,k,low=0){
 const at=(a,d)=>p(a,d,k);
 const rect=(x,u,z,v)=>[at(x,z),at(u,z),at(u,v),at(x,v)];
 if(u-x<.1){b.cap(rect(x,u,z,v),low,wet);return;}
 b.cap(rect(x,u,z,v),low-.031,wet);
 const rows=ceil((v-z)/1.594),d=(v-z)/rows;
 for(let j=0;j<rows;j++){
  let a=x;
  const count=Math.max(1,Math.round((u-x)/2.537));
  for(let i=1;i<=count;i++){
   const r=i===count?u:x+(u-x)*i/count+.389*sin(i*4.23+j*2.02+x);
   const h=z+j*d;
   const tint=(low<0?bath:rough)[(i*3+j*13+2)%rough.length];
   const outer=rect(a+.009,r-.009,h+.009,h+d-.009);
   const inner=rect(a+.048,r-.048,h+.061,h+d-.061);
   const grain=.934+.067*cos(i+3.482*j+.781*v);
   b.cap(inner,low+.003,tint,0,grain);
   for(let s=0;s<4;s++){
    const q=(s+1)%4;
    b.facet([plan(outer[s],low-.024),plan(outer[q],low-.024),
     plan(inner[q],low+.003),plan(inner[s],low+.003)],s===2&&!low?lime:tint,true,0,s===2?1.117:.829);
   }
   a=r;
  }
 }
}

// A stone-lined flood chamber has a readable soffit at the top of the
// service gallery. The ribs stop at its doors, never through the towpath.
function vault(b,a,d,h,depth){
 const dx=d[0]-a[0],dz=d[1]-a[1],n=Math.hypot(dx,dz);
 const point=(t,w)=>[a[0]+t*dx-w*dz/n,a[1]+t*dz+w*dx/n];
 const count=ceil(n/1.894);
 for(let i=0;i<count;i++){
  const u=i/count,v=(i+.992)/count;
  const left=point(u,0),right=point(v,0);
  b.side(left,right,h-depth,h-.43,wet,i%2?.942:.846);
  b.side(left,right,h-.43,h,stone,i%3?.851:.887);
  b.cap([point(u,-.052),point(v,-.052),point(v,.261),point(u,.261)],h+.026,
   i%3?stone:lime);
 }
 b.side(point(0,-.051),point(1,-.051),h-.127,h+.026,iron);
}

function spindleFoundation(b,k){
 // Real .32 m landing stops, now recessed mooring cleats or an axle
 // bearing. No new obstacle protrudes into the path of either child.
 for(const x of [-2.65,2.65]){
  const shoe=pt(x,-.138,6.64,k);
  upright(b,shoe,.527,.315,iron);
  upright(b,move(shoe,0,.434,0),.119,.354,copper);
  beam(b,move(shoe,-.285,.512,0),move(shoe,.285,.512,0),.094,oldGold,.086,6);
  b.line(p(x,6.13,k),p(x,6.342,k),.342,.039,oak);
 }
 const pin=pt(-6.48,-.32,-2.18,k);
 upright(b,pin,.991,.314,oak);
 beam(b,move(pin,0,.827,-.38),move(pin,0,.827,.38),.087,copper);
 const gate=pt(-12.35,-.22,7.61,k);
 upright(b,gate,.851,.322,iron);
 upright(b,move(gate,0,.718,0),.186,.327,copper);
 for(const [x,z] of [[4.93,11.22],[-5.67,11.48]]){
  const end=pt(x,-.81,z,k);
  beam(b,end,move(end,0,1.417,0),.337,iron,.261,7);
  beam(b,move(end,0,1.31,0),move(end,0,1.554,0),.227,ash,.214,7);
 }
}

function pier(b,k){
 for(const q of landings)course(b,...q,k);
 for(const [a,d,depth] of [
  [[-6.46,6.06],[5.08,6.06],4.78],[[5.08,6.06],[5.08,11.65],5.16],
  [[-12.45,7.79],[-6.46,7.79],.448],[[-9.55,2.6],[-9.55,7.79],4.39],
  [[-12.46,7.79],[-12.46,2.6],4.38],[[-14.24,-2.35],[-6.04,-2.35],4.36],
  [[-6.04,-2.35],[-6.04,2.59],.526],[[-6.04,1.64],[-9.55,1.64],.517],
  [[-14.24,2.6],[-12.46,2.6],3.83],
 ])vault(b,p(...a,k),p(...d,k),0,depth);
 // Under the east/west sockets keep a dark air gap above the freight
 // channel. A solid wall here would be a false dead end from below.
 for(const z of [-1.94,1.959]){
  beam(b,pt(-13.681,-.56,z,k),pt(-6.073,-.56,z,k),.196,oak,.192,4);
  beam(b,pt(-11.907,-1.461,z,k),pt(-8.687,-.451,z,k),.143,oak,.146,5);
 }
 spindleFoundation(b,k);
}

export function wellBanks(b){
 pier(b,1);pier(b,-1);
 // The winding shaft is embedded in a split iron shoe, with its low
 // chain path directed at the real crate and its cleat on the quay.
 const x=wheel.x,z=wheel.y;
 b.ring([x,z],1.101,.249,.023,oak,12);
 b.ring([x,z],.916,.078,.03,copper,12);
 beam(b,[x,-.068,z],[x,.665,z],.692,oak,.583,8);
 upright(b,[x,.539,z],.207,.665,copper);
 upright(b,[x,.728,z],.42,.467,iron);
 for(let i=0;i<4;i++)upright(b,[x,.773+i*.091,z],.071,.485,i%2?'ac8d63':'8d6b45');
 beam(b,[x+.364,.879,z-.334],[-2.883,.28,36.203],.074,sand);
 const hold=(s,t)=>[-2.913+s+.108*t,36.016+t-.108*s];
 for(const k of [-1,1]){
  b.line(hold(k*.508,.573),hold(k*.508,-.991),.237,.043,oak);
  b.line(hold(k*.508,.516),hold(k*.508,-.968),.043,.047,copper);
 }
}

// Water stair treads have a .6 run-to-rise slope. The strips on the
// nosing are not emissive. A single copper speaking pipe follows the
// descent and joins the real fittings at the lower landing.
function stair(b,k){
 const floor=t=>-3.6*(1-t);
 const q=(x,t,h=0)=>pt(x,floor(t)+h,1.8+6*t,k);
 // Centre each shallow tread on the same continuous movement grade.
 // The largest rise relative to a planted foot is under one decimetre.
 const count=20;
 for(let j=0;j<count;j++){
  const a=j/count,v=(j+1)/count,dh=1.8/count;
  const h=floor((a+v)*.5);
  const at=(x,t,r=0)=>pt(x,h+r,1.8+6*t,k);
  b.facet([at(-9.54,a),at(-6.46,a),at(-6.46,v),at(-9.54,v)],j%3?'74705d':'676756',true);
  b.facet([at(-9.54,a),at(-6.46,a),at(-6.46,a,-2*dh),at(-9.54,a,-2*dh)],'293a34',false);
  b.facet([at(-9.54,a,.004),at(-6.46,a,.004),at(-6.46,a+.009,.004),at(-9.54,a+.009,.004)],'a38e70',true);
  for(const side of [-1,1]){
   const x=-8+side*1.54;
   b.facet([at(x,a),at(x,a,-.436),at(x,v,-.436),at(x,v)],'38403f',false);
  }
 }
 for(const x of [-9.546,-6.456])
  beam(b,q(x,0,-.183),q(x,1,-.183),.193,wet,.191,5);
 const x=-6.442;
 for(const n of [0,.526,1]){
  upright(b,q(x,n,-.289),.873,.068,iron);
  upright(b,q(x,n,.357),.146,.118,green);
 }
 beam(b,q(x,0,.541),q(x,1,.541),.089,green,.086,7);
 beam(b,q(-9.583,0,.018),q(-9.583,1,.018),.107,oak,.094,5);
 for(let i=0;i<6;i++){
  const n=.081+i*.167;
  beam(b,q(x,n,.541),q(x,n+.014,.541),.132,copper,.132,7);
 }
 const outlet=q(x,.984,.561);
 beam(b,outlet,move(outlet,0,.321,0),.118,green,.193,8);
 upright(b,move(outlet,0,.293,0),.065,.228,copper);
 upright(b,move(outlet,0,.358,0),.032,.184,wet);
 beam(b,move(outlet,0,.364,0),move(outlet,0,.713,0),.19,'66c4b6',.173,8,.756);
 upright(b,move(outlet,0,.712,0),.069,.217,iron);
 beam(b,move(outlet,0,.772,0),move(outlet,0,.887,0),.187,copper,.079,8);
 beam(b,q(x,0,.534),q(x,0,-.011),.096,green,.088,8);
}

// Deep barrel vaults behind the return pipe make this a service road,
// not a second strip of planks. All shoulders stay beyond the floor rim.
function gallery(b){
 const z=27.132;
 b.side([-9.636,z-.24],[6.437,z-.24],-3.801,-1.167,'273a38');
 for(const [a,d] of [[-9.636,-5.841],[-5.841,-1.847],[-1.847,1.74],[1.74,5.372]]){
  const mid=(a+d)*.5,r=(d-a)*.5;
  const stone=(n,w=0)=>[mid+cos(n)*r*(1-w*.149),-2.581+sin(n)*(1.419-w*.237),z+w*.016];
  for(let j=0;j<9;j++){
   const k=Math.PI/9,u=j*k,v=(j+.981)*k;
   b.facet([stone(u),stone(v),stone(v,1),stone(u,1)],j===4?'776445':'485545',false);
  }
  upright(b,[a,-3.749,z],1.208,.221,'364942');
  upright(b,[a,-2.671,z],.119,.256,'725537');
 }
 const z1=30.63;
 b.line([-6.44,z1],[9.63,z1],.157,-3.562,green);
 for(const x of [-4.9,4.9]){
  b.line([x-.553,z1-.229],[x+.553,z1-.229],.055,-3.551,copper);
 }
}

export function serviceLevel(b){
 for(const k of [-1,1])stair(b,k);
 course(b,-9.64,9.64,-1.8,1.8,1,-3.6);
 gallery(b);
 for(const k of [-1,1]){
  vault(b,yard(-6.46*k,1.8*k),yard(9.64*k,1.8*k),-3.6,1.484);
  const lamp=pt(-4.9*k,-3.674,1.52);
  upright(b,lamp,.672,.314,wet);
  upright(b,move(lamp,0,.651,0),.113,.333,copper);
  const band=move(lamp,0,.776,0);
  beam(b,band,move(band,0,.214,0),.196,'53b9b7',.143,8,.455);
  upright(b,move(band,0,.181,0),.064,.23,iron);
 }
 // The bound manifold on the north wall returns the sound. Mount the
 // low line behind it, leaving the interaction point clear on both sides.
 for(let i=0;i<9;i++){
  const x=-6.036+i*1.604;
  const a=[x,-3.231,27.327],d=move(a,1.604,0,0);
  beam(b,a,d,.109,green,.112,8);
  beam(b,a,move(a,.148,0,0),.159,i===4?oldGold:copper,.156,8);
 }
 for(let i=0;i<3;i++){
  const x=(i-1)*.371;
  b.ring([x,27.592],.235,.096,-3.574,oldGold,8);
 }
}
