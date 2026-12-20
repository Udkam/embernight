import {carpentry,frame,interp} from './festival-joinery.js';
import {clockBanks} from './clock-backchannel.js';
import {crossings} from './delta.js';
import {bowTie,bowLamp,towSeats} from './pendula-pull.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,PI,hypot}=Math;
const larch='71432c',bronze='b6874a',moss='3b5450',black='251f20';
const bamboo=['92663c','986736','ad814d','aa7447'];

// A half-mended rain cover hangs on the southern gable of the existing
// store at (203.93,29.4). Its two ribs have the same bow as the one on
// the ferry. The rolled corner below the patch still exposes bare cane.
export function repairBay(o,b){
 const {face,beam,cord}=carpentry(b);
 // The paid lantern road reopens under the eastern half of the same
 // loft. Stack the two ribs vertically in its solid western pocket.
 const pin=(u,h,z)=>[202.263-o.x+.351*u,h,32.193-o.y+z];
 beam(pin(-2.36,2.624,.051),pin(2.36,2.624,.047),.111,.172,'74472d');
 const hook=[[-1.538,2.64],[.825,2.64]];
 for(const [u,v] of hook)beam(pin(u,v,-.042),pin(u,v,.249),.153,.154,larch);
 const arch=(t,i)=>pin(-.418+1.286*cos(t*PI)+i*.328,1.136-.464*i+1.296*sin(t*PI),.119+.136*i+.055*sin(t*PI));
 for(let i=0;i<18;i++){
  const a=i/18,r=(i+1)/18;
  if(i<14){
   const lo=i<5?.81:i<8?.716:1;
   face([arch(a,0),arch(r,0),arch(r,lo),arch(a,lo)],bamboo[i%4],.041);
  }
  for(const k of [0,1])beam(arch(a,k),arch(r,k),.082,.084,k?'a97843':'663d26');
 }
 for(const t of [.11,.241,.35,.707,.884,.956])beam(arch(t,0),arch(t,1),.06,.074,'42291e');
 for(let i=0;i<2;i++)cord(pin(hook[i][0],2.697,.197),arch(i?.273:.752,.22),.092,.055,'ca9255',4);
 // A replacement stave and the fastening rope hang immediately beside it.
 beam(pin(1.571,.019,.224),pin(2.117,2.311,.069),.117,.135,'bc8749');
 beam(pin(1.376,.019,.248),pin(1.83,2.82,.096),.126,.128,'a66a39');
 for(let j=0;j<3;j++){
  const ring=t=>pin(1.607+(.306+.034*j)*cos(t),1.69+(.683+.039*j)*sin(t),.222+.047*j);
  for(let n=0;n<12;n++)beam(ring(n*PI/6),ring((n+1)*PI/6),.069,.074,j===2?'b78854':'8f603c');
 }
}

// The boat sits in the last pocket of open water between two footways.
// Use the same outer stations in the berth survey and in the garboards.
// An oilcloth awning hangs over the after seats. Leave the bow uncovered
// so that the end of the working painter can be seen from the step.
export function lateFerry(b){
 const {face,beam,cord,lathe}=carpentry(b);
 const rib=({x,beam:w,sheer:h},k)=>[[x,-.24,k*w*.58],[x,.06,k*w*.78],
  [x,h*.87,k*w*.994],[x,h*.94,k*w],[x,h,k*w],[x,h,k*w*.887],
  [x,h*.71,k*w*.854],[x,.147,k*w*.65],[x,.141,0]];
 const paint=['272a28','433028','ad653c','422625','b4814d','725039','482d27','735041'];
 for(const k of [-1,1])for(let j=1;j<towSeats.length;j++){
  const a=rib(towSeats[j-1],k),z=rib(towSeats[j],k);
  for(let i=0;i<paint.length;i++)face([a[i],z[i],z[i+1],a[i+1]],paint[i],0,.86+.1*cos(j*.81));
  if(j%3===0)beam(z[5],z[7],.117,.096,larch);
 }
 for(const i of [0,17]){
  const l=rib(towSeats[i],-1),r=rib(towSeats[i],1);
  face([l[0],r[0],r[4],l[4]],larch);
 }
 for(const i of [3,7,10,13,16]){
  const {x,sheer,beam:w}=towSeats[i];
  beam([x,sheer*.69,-w*.88],[x,sheer*.69,w*.88],.368,.092,i===16?'af7340':'946238');
 }
 beam([2.48,.614,0],bowTie,.23,.16,black);
 const cover=(u,t)=>[-2.313+u*2.372,.627+(1.247-.117*sin(PI*u))*sin(PI*t),-(.85+.224*u)*cos(PI*t)];
 for(let k=0;k<14;k++){
  const a=k/14,z=(k+1)/14;
  for(let i=0;i<5;i++){
   const l=i*.20,r=l+.20;
   face([cover(l,a),cover(l,z),cover(r,z),cover(r,a)],bamboo[(3*k+(i===0?1:0))%4]);
  }
  for(const u of [.01,.46,.97])beam(cover(u,a),cover(u,z),.095,.077,'463124');
 }
 beam(cover(1,.5),[.594,1.93,0],.114,.12,'634032');
 const [x,h,z]=bowLamp;
 cord([x,1.93,z],[x,h+.4,z],.006,.047,'bf9557',1);
 lathe(frame(x,h+.4,z),[[-.756,.144],[-.678,.186,larch],[-.517,.269,'fa9c3d',.517],
  [-.22,.264,'ffd785',.73],[-.103,.19,'ef8a31',.556],[-.062,.247,larch],[0,.116,black]],9);
 beam([.79,.58,.84],[2.21,.725,-.23],.10,.112,'b69a63');
 beam([2.16,.723,-.19],[2.88,.86,-.69],.27,.12,larch);
 // A torn corner has been oversewn with a piece of sail. Its seam and
 // two ties follow the curvature of the split-bamboo awning.
 const patch=(u,v)=>{
  const [x,h,z]=cover(u,v);
  return [x,h+.034*sin(v*PI),z-.039*cos(v*PI)];
 };
 for(let i=0;i<4;i++){
  const a=.53+i*.063,b=a+.063;
  face([patch(.112,a),patch(.486,a+.022),patch(.486,b+.022),patch(.112,b)],'7f5742');
  beam(patch(.117,a),patch(.117,b),.033,.032,'cd9454');
 }
 for(const i of [3,7]){
  const {x,sheer,beam:w}=towSeats[i];
  cord([x,sheer*.73,-w*.79],[x,sheer*.73,w*.79],.056,.061,'c99a60',5);
 }
 // Pale water is compressed at the bow, thinning towards the stern.
 // Its contact edge tracks the actual hull when a tooth takes up line.
 for(const side of [-1,1])for(let i=1;i<towSeats.length;i++){
  const foam=(n,t)=>{
   const {x,beam:w}=towSeats[n];
   return [x,.023+t*.007,side*(w*.805+t*(.041+.119*n/17+.027*sin(n*3.71)))];
  };
  if(i===4||i===10)continue;
  face([foam(i-1,0),foam(i,0),foam(i,1),foam(i-1,1)],i<11?'3a5550':'537372',.026);
 }
}

// Revetments are below the tread except at the two existing shutter
// castings. No new step across the aperture, even when the lower path
// opens: the channel owns the whole walking surface between these walls.
function weir(o,b,q,side){
 const {face,beam}=carpentry(b);
 const at=frame(q.x-o.x,0,q.y-o.y,-q.heading);
 const a=(u,h,z)=>at(side*u,h,z+q.off);
 const sill=([d,h,v])=>a(d,h,v);
 const post=2.78;
 const inboard=q===clockBanks.Clappers;
 for(const j of [-1,1]){
  beam(a(post-.331,.031,j*.443),a(post+.336,.031,j*.443),.195,.211,'563628');
  if(!inboard)beam(a(post-.321,.887,j*.403),a(post+.315,.887,j*.403),.113,.135,bronze);
 }
 const flank=(r,w,h)=>[sill([2.43-r,h,-w]),sill([3.08+r,h,-w-.164]),
   sill([3.27+r,h,.831*w]),sill([2.47-r,h,w])];
 const rows=[[.148,.687,water-.56],[.119,.661,water+.233,moss],[.106,.651,-.281,'624c39'],[0,.536,.003,'615042']];
 for(let i=1;i<rows.length;i++){
  const p=flank(...rows[i-1]),u=flank(...rows[i]);
  for(let k=0;k<4;k++)face([p[k],u[k],u[(k+1)%4],p[(k+1)%4]],rows[i][3]);
  if(i===3)face(u,'695946');
 }
}
export function ferryShutters(o,b){
 const {beam}=carpentry(b);
 for(const q of Object.values(clockBanks)){
  const at=frame(q.x-o.x,0,q.y-o.y,-q.heading);
  for(const [h,w,d,col] of [[water+.27,.69,.231,moss],[-.39,.451,.897,'4e352b'],[.115,.338,.202,larch],[.238,.237,.116,bronze]])
   beam(at(-2.789,h,0),at(2.789,h,0),w,d,col);
  for(const k of [-1,1])beam(at(k*2.62,.624,q.off),at(k*2.175,.616,0),.167,.56,'5f4631');
 }
}

// A single uneven shelf, not a row of free-standing markers. The face
// recedes below the waterline. The high edge follows surveyed land.
function bank(b,profile){
 const {face}=carpentry(b);
 const row=([x,z,dx,dz,v])=>[
  [x+dx*1.22,water-.47,z+dz*1.22],[x+dx*1.11,water+.12+v*.022,z+dz*1.11],
  [x+dx*.87,water+.24+v*.036,z+dz*.87],[x+dx*.58,-.53+v*.116,z+dz*.58],
  [x+dx*.312,-.26+v*.125,z+dz*.312],[x,.019+v*.038,z],[x-dx*.21,.004,z-dz*.21],
 ];
 const colours=['222d31','40413d','434344','5a534b','60574e','756655'];
 for(let j=1;j<profile.length;j++){
  const p=profile[j-1],q=profile[j];
  let u=row(p);
  const count=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/.826);
  for(let i=1;i<=count;i++){
   const t=interp(p,q,i/count),rough=sin(1.564*j+3.634*i);
   if(i<count){
    t[2]*=1+.412*rough;t[3]*=1+.412*rough;t[4]+=.563*rough;
    t[0]+=t[2]*rough*.083;t[1]+=t[3]*rough*.083;
   }
   const v=row(t);
   for(let k=0;k<colours.length;k++)face([u[k],v[k],v[k+1],u[k+1]],colours[k],0,.91+.168*rough+.119*sin(k+j));
   u=v;
  }
 }
}

function reedFlat(b,at,groups){
 const {face}=carpentry(b);
 for(const [x,z,r,h] of groups)for(let i=0;i<13;i++){
  const a=i*2.396,t=r*(.21+.786*i/13);
  const u=x+t*cos(a),v=z+t*sin(a),y=water-.11;
  const rise=h*(.649+.331*cos(a*3.12)),w=.112+.074*sin(i*1.274);
  const middle=at(u+.217,y+rise*.69,v+.072),tip=at(u+rise*.53+.13*sin(a),y+rise,v+.23*cos(a));
  face([at(u-w,y,v),at(u+w,y,v),middle,tip],['74633e','94764b','62643d','7a6b4c'][i%4]);
 }
}

// The flood has scoured out a pocket under the road. A flared, solid
// foot carries both spans across the kink. The rubbing strips stop just
// above the tide. They are too steep to read as a way onto the boat.
function berthWall(b,at){
 const {face,beam,cord}=carpentry(b);
 const points=[[196.93,42.29],[197.92,42.29],[199.37,40.83],[201.57,38.62],
  [201.57,37.31],[203.07,38.084],[204.34,38.245],[206.07,38.452]];
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i];
  const span=hypot(q[0]-p[0],q[1]-p[1]);
  const outward=[(p[1]-q[1])/span,(q[0]-p[0])/span];
  const wall=(t,h,d)=>at(p[0]+(q[0]-p[0])*t+d*outward[0],h,
   p[1]+(q[1]-p[1])*t+d*outward[1]);
  const foot=[[-1.59,.117],[-.894,.107,'24353a'],[-.719,.071,'47443c'],[-.24,.042,'49352d'],[-.09,.052,'835734'],[.012,.03,'573a2b']];
  for(let j=1;j<foot.length;j++){
   const [h,k]=foot[j-1],[z,d,c]=foot[j];
   face([wall(0,h,k),wall(1,h,k),wall(1,z,d),wall(0,z,d)],c);
  }
  beam(wall(-.05,-.087,.052),wall(1.035,-.09,.052),.163,.182,'734b2e');
  if(i===5||i===7)beam(wall(.067,-.99,.134),wall(.794,-.13,.063),.213,.198,'644432');
 }
 const rub=(d,h,z)=>at(206.083-d,h,41.424+z);
 // One long hollow at the contact point. Three rails turn down with
 // the stone lip. A soaked bumper catches the bow between the cheeks.
 for(const j of [-1,1]){
  beam(rub(.089,.067,j*1.16),rub(.474,-1.247,j*1.27),.213,.222,'67402b');
  beam(rub(.094,.043,j*.27),rub(.342,-.713,j*.46),.248,.142,'885332');
  beam(rub(.43,-.338,j*.314),rub(.43,-.344,j*.959),.116,.148,'b38249');
 }
 for(let i=0;i<6;i++){
  const z=-.384+.152*i;
  beam(rub(.394,-.306,z),rub(.48,-.711,z-.03),.156,.153,i%3?'715035':'9b7646');
 }
 cord(rub(-.08,.133,-.474),rub(.37,-.45,-.358),.097,.072,'be8d51',4);
 cord(rub(-.08,.133,.474),rub(.37,-.45,.358),.091,.072,'be8d51',4);
}

// Retain the two existing grades: old west path is just below zero and
// the start of PendulaToBells is level to within a few centimetres.
export function westApron(o,b){
 const {face,beam}=carpentry(b);
 const at=frame(-o.x,0,-o.y);
 berthWall(b,at);
 for(const q of Object.values(clockBanks))for(const k of [-1,1])weir(o,b,q,k);
 const rim=profile=>bank(b,profile.map(([x,z,...rest])=>[x-o.x,z-o.y,...rest]));
 rim([[211.28,27.09,.68,-.24,.77],[211.28,24.23,1.13,.17,.56],[211.28,21.64,.84,.07,.88],
  [211.27,20.27,.58,.73,.2],[214.1,21.22,-.07,.82,.6],[216.26,21.89,-.16,1.081,.84],
  [217.08,21.846,.037,.89,.2],[218.36,21.79,.081,.477,.69],[219.81,21.68,-.313,.364,.5]]);
 rim([[225.18,21.388,-.093,.493,.2],[226.72,21.29,.12,.723,.2],[229.45,19.96,.039,.915,.78],
  [231.33,19.13,.441,1.055,.37],[232.98,18.17,.506,.78,.64]]);
 rim([[208.25,28.095,.07,-.585,.34],[212.59,27.326,0,-.437,.29],
  [213.17,27.326,-.063,-.981,.17],[214.64,27.326,.048,-.892,.88],[216.69,27.326,-.25,-.581,.42]]);
 rim([[221.78,27.326,.027,-.57,.14],[224.357,27.326,.061,-.897,.3],[225.34,27.326,.16,-.89,.6],
  [227.37,27.569,-.35,-1.037,.78],[229.63,25.795,-.36,-.71,.46],[230.84,24.87,-.34,-.87,.26],
  [232.13,24.87,.146,-.63,.19],[234.81,24.87,-.48,-.57,.62],[234.81,22.84,-.86,-.13,.9],[234.81,19.61,-.39,-.24,.74]]);
 rim([[206.07,38.153,-.406,.113,.09],[206.07,39.822,-.499,-.24,.68],
  [206.07,40.869,-.337,.18,.17],[206.07,41.722,-.223,.04,.48],[206.07,43.38,-.361,-.114,.69]]);
 reedFlat(b,at,[[212.239,24.55,.79,1.74],[213.01,25.747,.566,1.284],[215.173,22.93,.53,1.05],
  [216.42,22.86,.696,1.74],[226.74,22.18,.711,1.21],[228.49,25.529,.473,1.782],
  [230.744,24.35,.644,1.36],[232.692,23.94,.42,1.93],[227.815,26.251,.588,1.05],[205.087,39.45,.292,.861]]);
 // Cover the wedge where the two west road spans meet, ending the tow
 // planks under the existing old gatehouse, not across the channel.
 const {points,width}=crossings.PendulaToFiretrail;
 const [a,m,z]=points;
 for(const k of [-1,1]){
  const [l,r]=k<0?[z,m]:[m,a];
  const d=hypot(r[0]-l[0],r[1]-l[1]),u=(r[0]-l[0])/d,v=(r[1]-l[1])/d;
  const p=(t,w,y)=>at(m[0]+u*t-w*v,y,m[1]+v*t+w*u);
  // Recess the heel one board into the older promenade. Its stock
  // lies above the old floor too, or only the exposed outer lip shows.
  const end=k<0?-2.873:3.864;
  for(let i=0;i<7;i++){
   const l=end*i/7,r=end*(i+1)/7-.017*k,w=width*.5;
   const y=k<0?.046:.051;
   const shade=k<0?.84-.044*i:.92-.069*cos(2.41*i);
   face([p(l,-w,y),p(r,-w,y),p(r,w,y),p(l,w,y)],i%2?'603e2b':'5e3f32',0,shade);
   if(!i&&k===1){
    face([p(l,-w,y),p(l,w,y),p(-.884,w,y)],larch);
   }
  }
  for(const j of [-1,1]){
   const w=width*.5*j;
   beam(p(-.057*k,w,-.449),p(end,w,-.427),.197,.893,'4c3328');
   beam(p(-.051*k,w,-.87),p(end,w,-.819),.245,.237,moss);
   beam(p(.084*k,w,.018),p(end,w,.016),.196,.119,'42312b');
   beam(p(.082*k,w-.12*j,.033),p(end,w-.12*j,.036),.081,.078,'795034');
  }
 }
 const [dx,,dz]=at(206.02,0,41.425);
 beam([dx,.033,dz-1.37],[dx,.028,dz+1.46],.173,.113,'5b3a2b');
 for(const k of [-1,1]){
  const z=dz+.144*k;
  beam([dx-.156,.093,z],[dx+.436,.091,z],.126,.138,'aa7746');
  beam([dx+.164,.053,z],[dx+.163,.053,z+1.096*k],.223,.112,'74472d');
 }
}
