import {carpentry,frame} from './festival-joinery.js';
import {ferrules,runs,drumFoot} from './pendula-pull.js';

const {cos,sin,PI,hypot}=Math;
const timber='563426',hemp='c39458',brass='cf9748',iron='31292a',edge='846043';


// Three specific load-bearing forms within the authored .811m footprints.
// The sea stone turns the hawser out towards the ferry, the tall reed fork
// casts north, and a driven timber wedge holds the last line taut.
function anchor(b,k){
 const {stone:[x,z,r]}=ferrules[k];
 const at=frame(x,0,z,[.297,-.224,1.055][k]);
 const {face,beam,cord,lathe}=carpentry(b);
 if(k===1){
  const ring=(v,h)=>Array.from({length:10},(_,j)=>{
   const a=PI*j*.2,w=v*r*(.944+.048*cos(3*a));
   return at(w*cos(a),h+.05*sin(3*a),w*sin(a)*.898);
  });
  let row=ring(1,-.07);
  for(const [w,h,c] of [[.99,.29,'514838'],[.78,.71,'74654f'],[.71,1.037,'776550'],[.56,1.19,'ab8251']]){
   const top=ring(w,h);
   for(let i=0;i<10;i++)face([row[i],row[(i+1)%10],top[(i+1)%10],top[i]],c,0,.96+.11*cos(i));
   row=top;
  }
  face(row,'ac8b5c');
  for(const t of [.491,.632]){
   const point=i=>at(.697*cos(i*PI/7),t+.062*sin(i*PI/7),.608*sin(i*PI/7));
   for(let i=0;i<14;i++)beam(point(i),point(i+1),.14,.118,hemp);
  }
 }else if(k===0){
  // Split oak catch. The bronze sleeve rests between both sloping cheeks.
  for(const j of [-1,1]){
   beam(at(-.446,.15,.38*j),at(.449,.15,.38*j),.361,.276,'4f473b');
   beam(at(.422,.151,.39*j),at(-.284,1.47,.35*j),.297,.384,timber);
   beam(at(-.409,.191,.39*j),at(-.284,1.24,.35*j),.263,.298,edge);
  }
  beam(at(-.24,1.241,-.694),at(-.24,1.241,.694),.248,.23,iron);
  const wheel=(a,h,w)=>at(-.24+a,1.241+w,h);
  lathe(wheel,[[-.25,.279],[-.181,.281,brass],[.18,.194,iron],[.251,.281,brass]],13);
  cord(at(-.52,.201,-.038),at(-.524,1.299,-.032),.022,.127,hemp,3);
  beam(at(-.481,1.431,.01),at(-.068,1.44,.021),.149,.073,hemp);
  beam(at(-.039,1.42,0),at(.499,.17,0),.175,.105,hemp);
 }else{
  for(const j of [-1,1])beam(at(-.503,.11,.282*j),at(.506,.11,.282*j),.483,.256,iron);
  for(let i=0;i<4;i++){
   const u=.143*i-.398;
   beam(at(u,.215,-.506),at(u,.214,.506),.115,.133,'806242');
  }
  beam(at(-.337,.237,0),at(.179,.864,0),.573,.571,timber);
  beam(at(-.383,.864,0),at(.568,.921,0),.518,.316,'805436');
  for(const j of [-1,1])beam(at(.113,.489,.342*j),at(-.251,1.122,.282*j),.135,.169,brass);
  cord(at(-.439,.179,-.071),at(-.457,.671,-.13),.037,.11,hemp);
  beam(at(-.455,.67,-.13),at(.512,.653,-.16),.102,.125,hemp);
 }
}

function channel(b,a,z,y){
 const {face}=carpentry(b);
 const x=z[0]-a[0],v=z[1]-a[1],l=hypot(x,v);
 const at=(t,d,h)=>[a[0]+t*x-d*v/l,y+h,a[1]+t*v+d*x/l];
 const band=[[-.284,0],[-.227,.012,'69452c'],[-.149,.012,'83583a'],[-.114,.006,'422c22'],[-.073,.006,'251e1e'],
  [-.049,.037,'765036'],[.028,.041,'bf8150'],[.063,.031,'af7742'],[.089,.008,'564133'],
  [.139,.008,'302423'],[.172,.011,'65422f'],[.266,0,'805335']];
 for(let j=1;j<band.length;j++){
  const [i,q]=band[j-1],[k,w,c]=band[j];
  face([at(0,i,q),at(1,i,q),at(1,k,w),at(0,k,w)],c);
 }
 for(let u=.071;u<l-.089;u+=.214){
  const p=u/l;
  face([at(p,-.054,.043),at(p+.04/l,-.054,.043),at(p+.111/l,.034,.044),at(p+.067/l,.034,.044)],'73532f');
 }
}

export function hitchingRail(b){
 const {beam,cord,lathe}=carpentry(b);
 for(const [k,path] of runs.entries()){
  for(let j=1;j<path.length;j++)channel(b,path[j-1],path[j],.053+k*.003);
  anchor(b,k);
 }
 const crotch=[-12.879,.088,2.146];
 channel(b,[crotch[0],crotch[2]],ferrules[1].stone,.062);
 cord([-6.183,.591,4.386],[-6.53,.119,4.084],.05,.143,hemp,5);
 // No second beacon in the middle of the battlefield. The little bell
 // is turned over when the last defender leaves, exposing its beans.
 lathe(frame(0,0,0),[[-.046,.917],[.053,.871,'382e29'],[.105,.791,'805339'],[.147,.721,'413228']],17);
 beam([-.93,.094,-.272],[.958,.094,-.272],.083,.096,brass);
}

// The inverted fishing bell is shallow enough to stand over. The beans
// are nested inside the casting, not scattered across the interaction.
export function ferryBell(b){
 const {lathe,face}=carpentry(b),at=frame(0,.098,0,.237);
 const band=[[-.07,.28],[.109,.371,'63432b'],[.294,.619,'8f643e'],[.337,.717,brass],[.381,.729,'825130'],[.405,.681,'b19361']];
 let row;
 for(const [h,r,c] of band){
  const next=Array.from({length:22},(_,i)=>at(r*cos(i*PI/11),h,r*sin(i*PI/11)));
  if(row)for(let i=0;i<22;i++)face([row[i],row[(i+1)%22],next[(i+1)%22],next[i]],c);
  row=next;
 }
 lathe(at,[[.29,.627],[.376,.657,'412d25']],18);
 for(const [n,r] of [[2,.076],[9,.268],[15,.485]])for(let i=0;i<n;i++){
  const a=2*PI*i/n;
  const p=(u,h,v)=>at(r*cos(a)+u,h,r*sin(a)+v*.741);
  lathe(p,[[.356,.049],[.419,.083,'664632'],[.496,.052,i%4?'a4784a':'704532']],5,i*.148);
 }
}

// The three impressions are cut into a single fixed brass cheek below
// the wheel. Read from left to right in play order as each pawl strikes.
export function notch(k){
 const a=(ferrules[k].position-1)*.694;
 return [drumFoot[0]+1.413*sin(a),drumFoot[1]+1.413*cos(a),a];
}
export function wheelBed(b){
 const {lathe,face}=carpentry(b);
 const [x,z]=drumFoot,at=frame(x,0,z);
 lathe(at,[[-.045,1.231],[.113,1.196,'4b3528'],[.172,1.159,'7a5838'],[.18,1.05,iron]],21);
 const rim=[[1.109,.11],[1.161,.241,'805032'],[1.281,.258,'af8048'],[1.616,.141,'422c25'],
   [1.671,.146,'b68450'],[1.731,.041,timber]];
 for(let i=0;i<30;i++){
  const a=(j,r,h)=>at(r*sin((i+j-15)*.073),h,r*cos((i+j-15)*.073));
  for(let n=1;n<rim.length;n++){
   const [r,h]=rim[n-1],[d,y,c]=rim[n];
   face([a(0,r,h),a(1,r,h),a(1,d,y),a(0,d,y)],n===3&&i%10===0?'836147':c);
  }
 }
}
export function flywheel(b){
 const {lathe,beam,face}=carpentry(b),at=frame(0,0,0);
 lathe(at,[[.022,.698],[.127,.714,timber],[.242,.708,'986436'],[.263,.669,iron]],19);
 for(let i=0;i<24;i++){
  const p=(j,r,h)=>at(r*cos((i+j)*PI/12),h,r*sin((i+j)*PI/12));
  face([p(0,1.068,.001),p(.982,1.068,.001),p(.982,1.067,.304),p(0,1.067,.304)],i%3?'684029':'94623a');
  face([p(0,.678,.28),p(.982,.678,.28),p(.982,1.067,.304),p(0,1.067,.304)],i%8?'a6653c':brass);
  if(i%8===0)beam(p(0,.329,.299),p(0,.91,.311),.147,.103,'b8783c');
  if(i===16){
   beam(p(0,.844,.301),p(0,1.166,.625),.158,.12,iron);
   beam(p(0,1.148,.607),p(0,1.148,.916),.183,.192,brass);
  }
 }
 // Hollow socket left behind once the core goes into the inventory.
 lathe(at,[[.258,.387],[.327,.39,'9d683e'],[.331,.326,'352722']],9);
}
export function spindle(b){
 const {lathe,face}=carpentry(b);
 const at=frame(0,0,0);
 lathe(at,[[.275,.314],[.384,.282,brass],[.503,.274,'b67737'],[.609,.197,'f5bf72',.53]],9);
 for(let i=0;i<6;i++){
  const p=(j,r)=>at(r*cos((i+j)*PI/3),.388,r*sin((i+j)*PI/3));
  face([p(0,.26),p(.14,.506),p(.438,.506),p(.57,.26)],'e5a84b',.231);
 }
}

// Shallow, pointed oil troughs. The lit throats lean towards the viewer
// and rise behind the striking lip, leaving room on the near side for
// the traveller's feet. Each number has its own opening width.
const cupWidth=k=>.611+.154*k;
export function lampSill(b,k){
 const {beam,face}=carpentry(b),{key:[x,z],spout:[u,v]}=ferrules[k];
 const side=frame(x+u,0,z+v),w=cupWidth(k);
 beam([x-u*.427,.086,z],[x+u*.704,.092,z+v],.576,.081,'553d2a');
 beam([x,.123,z-.25],[x,.115,z+.253],.321,.066,'b08354');
 const ends=[[-1,.066],[-.755,-.617],[-.111,-.876],[.756,-.659],[1,.068],[.624,.372],[0,.491],[-.687,.344]];
 let lip;
 for(const [r,h,c] of [[1.07,-.043],[1.04,.124,'5e4436'],[.943,.17,'ac7944'],[.862,.136,'57352a']]){
  const row=ends.map(([u,v])=>side(u*r*w,h+(.082-h*.22)*(-v),v*r));
  if(lip)for(let i=0;i<8;i++)face([lip[i],lip[(i+1)%8],row[(i+1)%8],row[i]],c);
  lip=row;
 }
 face(lip,'382f2b');
 for(const j of [-1,1]){
  const a=side(j*w,.176,.039),m=side(.8*w*j,.337,-.573);
  beam(a,m,.117,.152,edge);
  beam(m,side(.317*w*j,.372,-.814),.098,.127,brass);
 }
 beam(side(-w*.78,.112,.312),side(w*.78,.112,.312),.113,.112,edge);
}

// The outline of each aperture is visible even when all colours match.
export function teeth(b,k,size,glass,lit){
 const {face}=carpentry(b);
 const reach=k?.347:.448;
 for(let j=0;j<=k;j++){
  const x=(j-k*.5)*.427*size;
  const r=size*[.314,.194,.164][k];
  const point=(u,v,h)=>[x+u*r,.04*size+.071*h*size-.116*v*size,v*reach*size];
  const line=[[0,-1.18],[-.84,-.473],[-1,.241],[-.737,.802],[0,.998],[.737,.802],[1,.241],[.84,-.473]];
  for(let i=0;i<line.length;i++)
   face([point(...line[i],0),point(...line[(i+1)%line.length],0),point(0,0,1)],glass,lit,.816+.17*cos(i*.78));
 }
}
export function striker(b,k,lit){
 const {beam,face}=carpentry(b),f=ferrules[k];
 const w=cupWidth(k);
 const glass=lit?f.fire:f.glass;
 const front=[0,-.081,.418],tip=[0,.174,-.537];
 for(const j of [-1,1]){
  const a=[w*.831*j,-.043,.183],m=[w*.751*j,.121,-.399];
  face([a,m,tip,front],iron);
  beam(m,tip,.107,.068,'a0754e');
  beam(a,front,.064,.077,lit?glass:'9e683d',lit?.58:0);
  if(lit)beam([j*w*.826,.069,-.298],[j*w*.923,-.038,.097],.108,.112,glass,.46);
 }
 teeth(b,k,1,glass,lit?.887:.184);
}

export function arcTooth(b,k,lit){
 const {fire,glass}=ferrules[k];
 teeth(b,k,.616,lit?fire:glass,lit?.764:.058);
}
