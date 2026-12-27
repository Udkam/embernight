import {frame,carpentry} from './festival-joinery.js';
import {shutter} from './reel-warehouse-shutter.js';

const {sin,cos,hypot,abs,PI,atan2}=Math;
const tau=PI*2;
const start=(a,z)=>frame(a[0],0,a[1],atan2(z[1]-a[1],z[0]-a[0]));
const length=(a,z)=>hypot(z[0]-a[0],z[1]-a[1]);

// The winding room shares a single masonry back with the developing
// loft. Bow the eaves between trusses; leave a broad opening below,
// without a foreground roof that must be cut down to shoe level.
function shed(b,a,z,bays,rise,fall,depth){
 const {face,beam}=carpentry(b),f=start(a,z),l=length(a,z);
 const crown=x=>rise+(fall-rise)*x/l+.142*cos(tau*x/l);
 const p=(x,t,d)=>f(x,t*crown(x),d);
 const width=d=>depth*d;
 const post=(x,t,d)=>p(x,t,width(d));
 const band=(x,n,t,u,d,c,e=0)=>face([post(x,t,d),post(n,t,d),post(n,u,d),post(x,u,d)],c,e);
 const full=l/bays;
 for(let j=0;j<bays;j++){
  const x=j*full,n=x+full,o=(x+n)/2;
  band(x,n,-.468,.17,.027,'4c4740');
  band(x,n,.13,.878,-.16,'281e1a');
  band(x,n,.135,.786,.008,'33251c');
  band(x+.129,n-.129,.231,.58,.021,'1d1917');
  // Closed and cracked shutters alternate behind the real openings.
  const shine=j%3===1;
  const light=shine?'e3a75f':'975c34';
  band(x+.17,n-.17,.589,.826,.02,light,shine?.341:.164);
  for(let k=1;k<9;k++){
   const u=x+full*k/9;
   band(u-.032,u+.032,.588,.827,.029,'3b2118');
  }
  for(const h of [.58,.705,.848])beam(p(x,h,.101),p(n,h,.101),.148,.097,'4a2a1f');
  for(const [h,d,w] of [[.154,.153,.282],[.542,.09,.187],[.854,.04,.287]]){
   beam(p(x,h,d),p(n,h,d),w*1.27,w,h>.54?'482c24':'593622');
   beam(p(x,h+.027,d+.136),p(n,h+.027,d+.136),.057,.036,'ac7345');
  }
  if(j%2){
   const hinge=x+.167;
   for(let k=0;k<5;k++){
    const a=hinge+k*.253;
    band(a,a+.249,.184,.527,.042,k%3?'3c2b22':'4e3224');
   }
   beam(post(x,.566,.097),post(o,.809,.11),.115,.112,'492e20');
  }
  // High diagonal braces land on the cantilevered end of each floor.
  for(const side of [-1,1]){
   const foot=side>0?x:n;
   beam(p(foot,.171,.081),p(foot,.87,.081),.328,.265,'462d22');
   beam(p(foot,.419,.171),p(foot+side*full*.217,.559,.414),.143,.193,'97603d');
   beam(p(foot,.483,.249),p(foot,.867,depth*.468),.144,.194,'795033');
  }
 }
 // Deep rafters, bent outer gutter, irregular strip of reflected sky.
 const point=(x,t)=>{
  const edge=(abs(x-l*.5)/(l*.5))**5;
  const u=t*t;
  return p(x,1.24-.654*t+.379*u+.038*edge*u,width(-.79+1.38*t));
 };
 const count=bays*6;
 for(let k=0;k<count;k++){
  const x=k*l/count,n=(k+1)*l/count;
  for(let i=0;i<4;i++){
   const low=i/4,high=(i+1)/4;
   face([point(x,low),point(n,low),point(n,high),point(x,high)],
    ['333c39','343934','292e2d','363c38'][(k*3)%4],0,.781+.144*sin(1.773*k));
  }
  const rim=(u,h)=>{const v=point(u,1);v[1]-=h;return v;};
  face([rim(x,0),rim(n,0),rim(n,.255),rim(x,.255)],'69422b');
  face([rim(x,.25),rim(n,.25),p(n,.854,.015),p(x,.854,.015)],'301e18');
  beam(rim(x,.092),rim(n,.092),.063,.039,'ad7544');
  if(k%3===1)beam(point(x,0),point(x,.51),.091,.066,'4e5248');
 }
 beam(point(0,0),point(l,0),.223,.206,'373d34');
 for(const x of [0,l]){
  for(let k=0;k<4;k++)face([point(x,k/4),point(x,(k+1)/4),p(x,.719,-.017)],'3a261c');
  face([point(x,0),post(x,-.273,-.79),p(x,-.273,-.013),p(x,.723,-.014)],'39281e');
  beam(post(x,-.233,.02),post(x,.904,.02),.387,.328,'492d1f');
 }
}

// The roll is horizontal over the bath. A loose strip changes direction
// at its lower roller. The long tail, its square sprockets and the lost
// exposure can be read obliquely from the lower walk and from the ridge.
function negative(b,at,start,end,high,low,hang){
 const {face,beam}=carpentry(b),radius=.614;
 const spindle=(h,d,r)=>{
  const p=(x,i)=>at(x,h+r*cos(i*PI/9),d+r*sin(i*PI/9));
  for(let j=0;j<18;j++){
   face([p(start,j),p(end,j),p(end,j+1),p(start,j+1)],j%3?'6f482e':'855231');
   for(const x of [start,end])face([p(x,j),p(x,j+1),at(x,h,d)],'aa794b');
  }
  beam(at(start-.412,h,d),at(end+.412,h,d),.216,.213,'352318');
 };
 spindle(high,.918,radius);
 spindle(low,.255,.362);
 const sheet=(k,t,d=0)=>at(start+.17+(end-start-.34)*k,
   high+(low-high)*t-.048*sin(PI*k)*sin(PI*t),
   1.535-.92*t+hang*sin(PI*t)+d);
 const panel=(a,z,u,v,d,c,e=0)=>face([sheet(a,u,d),sheet(z,u,d),sheet(z,v,d),sheet(a,v,d)],c,e);
 for(let i=0;i<18;i++){
  const u=i/18,v=(i+1)/18;
  panel(0,1,u,v,0,'bb884f',.124);
  if(i!==9&&i!==10)panel(.097,.903,u,v,.011,i%6===0?'814820':'443936',.029);
  else panel(.097,.903,u,v,.013,'d3a164',.227);
  for(const a of [.021,.93])panel(a,a+.054,u+.014,v-.005,.018,'352519');
 }
 for(const [u,v] of [[.105,.292],[.416,.482],[.737,.924]]){
  const at=(x,h)=>sheet(x,u+h*(v-u),.039);
  const pigment='b9925b';
  face([at(.174,.55),at(.365,.839),at(.742,.839),at(.871,.558)],pigment,.127);
  face([at(.439,.046),at(.441,.507),at(.708,.514)],pigment,.109);
  face([at(.388,.26),at(.253,.516),at(.396,.516)],'88653d');
 }
}
function loft(b){
 const a=[449.137,-80.961],z=[462.483,-90.221],f=start(a,z);
 const {beam,face}=carpentry(b);
 shed(b,a,z,3,6.373,5.674,4.881);
 for(const [x,n,h,k] of [[1.641,4.411,4.618,.633],[6.146,10.214,4.753,.249],
  [11.857,14.571,4.537,.469]]){
  negative(b,f,x,n,h,k,x>6&&x<11?.875:.287);
  for(const u of [x-.285,n+.285]){
   beam(f(u,-1.36,.64),f(u,h+.342,.64),.267,.149,'39261e');
   beam(f(u,h+.149,-.463),f(u,h+.149,1.467),.217,.174,'855631');
   beam(f(u,k-.049,-.046),f(u,k-.049,1.069),.126,.192,'6f4728');
  }
 }
 // Fallen film slips along the sloping northern bank. The bottom half
 // is still in the water, out of reach behind the walking stones.
 const tail=(t,u)=>f(3.13+u+.52*t,-1.361+2.43*t,1.153+.339*sin(t*PI));
 for(let i=0;i<7;i++){
  const u=i/7,v=(i+1)/7;
  face([tail(u,-.341),tail(u,.314),tail(v,.314),tail(v,-.341)],'896339');
  face([tail(u+.011,-.211),tail(u+.011,.214),tail(v,.214),tail(v,-.211)],'514b36');
 }
}

function projectionBooth(b){
 const {beam,face}=carpentry(b);
 shed(b,[461.91,-90.09],[470.48,-95.12],2,5.7,3.428,3.174);
 // The working lens already has its own body and shutter. Give its
 // original support a dry, load-bearing root without moving the lens.
 const f=frame(469.224,0,-91.912,.369);
 const corner=[[-1.573,-1.365],[.657,-1.365],[.688,.457],[-1.41,.711]];
 const at=(i,h)=>f(corner[i][0],h,corner[i][1]);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  face([at(i,-1.517),at(j,-1.517),at(j,-.061),at(i,-.061)],'4b4035');
  beam(at(i,-.166),at(j,-.166),.111,.088,'866045');
 }
 face(corner.map(([x,z])=>f(x,-.079,z)),'554032');
 // A clerestory behind the drive. The banking weight clears the windows.
 shed(b,[478.984,-97.913],[487.026,-97.313],2,5.619,6.526,3.027);
 const g=frame(481.01,0,-95.9);
 for(const k of [-1,1]){
  beam(g(k*.29,-1.361,-.836),g(k*.29,4.001,-.836),.257,.19,'32271e');
  beam(g(k*.192,.041,-.163),g(k*.192,3.746,-.163),.031,.042,'b18250');
  beam(g(k*.192,3.746,-.163),g(k*.242,4.09,.124),.038,.044,'b18250');
  beam(g(k*.192,.036,.433),g(k*.192,.041,-.163),.031,.039,'a97847');
 }
}

function eastRoom(b){
 const a=[486.626,-97.24],z=[493.53,-88.715],f=start(a,z);
 const {beam,face}=carpentry(b);
 shed(b,a,z,2,6.78,6.36,5.424);
 shed(b,[493.51,-89.104],[495.723,-78.524],2,6.64,3.163,4.46);
 negative(b,f,1.158,4.188,5.393,1.077,.691);
 // Deep piled film rolls over a drying rack, progressively narrower
 // than the warm working light above them.
 for(let j=0;j<3;j++){
  const n=2+(j===0?1:0),r=.342+j*.056;
  for(let i=0;i<n;i++){
   const center=6.663+i*1.02+.392*j,h=1.032+j*.953;
   const p=(a,d,k=1)=>f(center+r*cos(a)*k,h+r*sin(a)*k,d);
   for(let k=0;k<12;k++){
    const a=tau*k/12,z=tau*(k+1)/12;
    face([p(a,.084),p(z,.084),p(z,1.247),p(a,1.247)],'805838');
    face([p(a,1.247),p(z,1.247),p(z,1.247,.354),p(a,1.247,.354)],i%2?'9b7449':'bd9051',.062);
    face([p(a,1.243,.371),p(z,1.243,.371),p(z,1.243,.244),p(a,1.243,.244)],'644628');
   }
  }
  beam(f(5.728,.666+j*.932,.766),f(9.874,.666+j*.932,.766),1.582,.154,'633c27');
 }
 for(const x of [5.814,9.77])beam(f(x,-1.59,1.398),f(x,3.372,1.398),.283,.271,'352822');
}

// The split carrier is built into both halves of the wall. No glowing
// doorframe, HUD proxy or extra interaction is placed at its mouth.
function jambs(b){
 const {face,beam}=carpentry(b);
 for(const k of [-1,1]){
  const x=shutter.x+k*(shutter.half+.167);
  const a=[x,0,-95.477],f=frame(...a);
  beam(f(0,-1.57,0),f(0,4.723,0),.48,.647,'422e21');
  beam(f(k*.262,-.694,-.954),f(k*.262,4.393,-.954),.483,.61,'4d311d');
  for(const y of [.18,3.427,4.404])beam(f(-.393,y,-.26),f(.393,y,-.26),y<1?1.278:1.794,.155,'98613a');
  const tail=k<0?[470.281,2.218,-95.163]:[479.512,2.137,-97.746];
  beam(f(k*.213,3.238,-.349),tail,.158,.158,'714629');
  const left=f(k*.22,-1.48,-.328);
  face([left,[tail[0],-1.48,tail[2]],tail,f(k*.22,3.238,-.328)],'412e1c');
 }
}
export function warehouseShell(b){
 loft(b);projectionBooth(b);eastRoom(b);jambs(b);
}
