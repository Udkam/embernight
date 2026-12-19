import {carpentry,frame,stain} from './festival-joinery.js';
import {gougedApron,lockEquipment,saltBeds} from './lock-apron.js';
import {lockFinish} from './lock-finish.js';
import {lockCourt,lockBeats} from './lock-layout.js';
import {pipes,sluiceFlow} from './lock-seep.js';
import {watchState} from './lock-watch.js';
import {lockSurfaceState} from './lock-water.js';

const {sin,cos,hypot,max,min,PI}=Math;
const clamp=t=>max(0,min(1,t));
const ease=t=>{const f=clamp(t);return f*f*(3-2*f);};
const timbers=['533523','805435','664430','74482f','533c27'];
const stones=['514a3c','574c39','766149','715d49','62513e'];
const pivot=6.22,lip=-12.438;
const shut=.351,swing=.323;

// The two leaves are hinged to the stone cutwaters. Their meeting posts
// recede towards high water, never across the walking surface.
function leaf(b,side){
 const {beam,face}=carpentry(b);
 const a=(x,h,z)=>[-side*x,h,z];
 const L=pivot/cos(shut),top=3.37;
 for(let i=0;i<13;i++){
  const x=i*L/13,z=(i+1)*L/13;
  const y=top-.086*cos(.997*i);
  face([a(x,-1.49,.072),a(z,-1.49,.072),a(z,y,.072),a(x,y,.072)],timbers[i%5]);
  face([a(x,y,-.316),a(z,y,-.316),a(z,y,.072),a(x,y,.072)],'916644');
  face([a(x,-1.49,-.316),a(x,y,-.316),a(z,y,-.316),a(z,-1.49,-.316)],'392d24');
 }
 for(const h of [-.84,.224,2.946,3.293]){
  beam(a(-.16,h,.12),a(L+.038,h,.12),.314,.277,h<0?'3e3728':'523623');
  beam(a(.01,h+.075,.307),a(L-.04,h+.075,.307),.084,.076,'aa804d');
 }
 beam(a(0,.389,.207),a(L-.187,2.822,.207),.217,.373,'9d6a3a');
 for(const x of [0,L-.167]){
  beam(a(x,-1.704,-.004),a(x,3.664,-.004),.442,.426,'483324');
  for(const y of [.128,2.947,3.53])beam(a(x,y,-.008),a(x,y+.174,-.008),.482,.513,'7e6947');
 }
 for(const [s,t,r] of pipes)if(s===side){
  const w=r+.172;
  face([a(t-w,.282,.322),a(t+w,.282,.322),a(t+w,1.131,.322),a(t-w,1.131,.322)],'1c2421');
  for(const k of [-1,1])beam(a(t+w*k,.232,.323),a(t+w*k,1.286,.323),.187,.248,'4c3928');
  beam(a(t-w-.142,1.16,.353),a(t+w+.142,1.16,.353),.217,.204,'835d34');
  for(let i=-1;i<=1;i++)beam(a(t+i*.247,.433,.376),a(t+i*.247,1.174,.376),.088,.086,'66624a');
 }
 // Wet face and pressure seal immediately below the two closing braces.
 face([a(.24,-1.432,.087),a(L-.43,-1.432,.087),a(L-.43,-.08,.087),a(.24,-.08,.087)],'423923');
 for(const x of [1.67,L-2.08])beam(a(x,-.791,.113),a(x,2.936,.113),.143,.179,'372a23');
}

// Keep the inside rim on the old survey. The outer half of each course
// widens over the water, giving a heavy, battered section below the cap.
export function lockWings(b,o){
 const {beam,face}=carpentry(b);
 const wythe=[
  [-13.026,-6.744,-14.079,-7.496,.73],
  [-9.168,-10.779,-11.898,-14.927,2.37],
  [-7.911,-11.257,-9.913,-15.581,2.736],
  [-6.132,-11.584,-8.469,-15.217,3.82],
  [-6.222,-13.338,-8.887,-16.139,3.68],
  [-6.845,-16.72,-9.16,-18.43,2.63],
  [-7.996,-20.167,-9.726,-20.35,.447],
  [7.777,-20.663,9.213,-20.801,.19],
  [6.455,-16.884,8.579,-17.889,2.21],
  [6.24,-13.168,8.633,-13.799,3.86],
  [6.146,-11.72,8.786,-12.997,3.81],
  [7.688,-11.428,9.261,-12.41,2.915],
  [10.695,-9.615,11.509,-9.941,2.137],
  [12.286,-8.043,12.621,-8.128,1.163],
  [13.939,-3.241,15.429,-3.583,.832],
  [14.076,-1.708,15.451,-1.826,.46],
  [13.54,2.614,14.692,2.819,.309],
  [13.026,6.744,14.127,7.289,.717],
  [9.168,10.779,9.595,11.19,.069],
  [8.837,10.904,9.048,11.206,-.229],
  [8.326,11.107,8.461,11.369,-.736],
 ];
 for(let i=1;i<wythe.length;i++){
  if(i===7)continue;
  const a=wythe[i-1],z=wythe[i],L=hypot(a[0]-z[0],a[1]-z[1]);
  const courses=Math.ceil((1.86+max(a[4],z[4]))/.733);
  const at=(t,n,k)=>{
   const plumb=(l,r)=>a[l]*(1-t)*(1-n)+z[l]*t*(1-n)+a[r]*(1-t)*n+z[r]*t*n;
   return [plumb(0,2),-1.972+(1.972+plumb(4,4))*k,plumb(1,3)];
  };
  const cap=.196/(1.972+(a[4]+z[4])*.5);
  for(let k=0;k<courses;k++){
   const u=k*(1-cap)/courses,v=(k+1)*(1-cap)/courses;
   const bricks=Math.ceil(L/(1.61+.196*sin(i+k*4.313)));
   const seam=j=>j===0?0:j===bricks?1:(j+.317*cos(i+k*3.07+j*.4))/bricks;
   for(let j=0;j<bricks;j++){
    const c=stones[(k+2*i+j)%5],tone=.878+.13*sin(k*41.29+i+j*3.611);
    const lo=seam(j),hi=seam(j+1);
    const rect=(n,ny,h,v,c,s)=>face([at(lo,n,h),at(hi,n,h),at(hi,ny,v),at(lo,ny,v)],c,0,s);
    for(const n of [0,1]){
     const back=n===0?.021:.967;
     rect(n,n,u,v-.012,c,tone);
     rect(n,back,v-.012,v,'796344',.878);
     rect(back,n,v-.003,v,'3d352d',.742);
     if(j>0){
      const m=lo+.008;
      const key=n?1.004:-.004;
      face([at(lo,key,u),at(m,key,u),at(m,key,v),at(lo,key,v)],'453828',0,.813);
     }
    }
    if(k===courses-1){
     rect(-.012,-.012,1-cap,1,'7a6448',.872);
     rect(1.014,1.014,1-cap,1,'604d39',.926);
     face([at(lo,-.012,1),at(hi,-.012,1),at(hi,1.014,1),at(lo,1.014,1)],stones[(i+j)%5],0,tone);
    }
   }
  }
  if([1,8,6,wythe.length-1].includes(i)){
   const e=i===1||i===8?0:1;
   face([at(e,0,0),at(e,0,1),at(e,1,1),at(e,1,0)],'5e503f');
  }
 }
 for(const s of [-1,1]){
  const x=pivot*s;
  beam([x,-1.74,lip],[x,3.946,lip],.651,.721,'44392b');
  for(const h of [.258,2.841,3.433]){
   beam([x-.179*s,h,lip],[x+.773*s,h,lip+.286],.823,.288,'6e5e41');
   beam([x-.286*s,h+.112,lip+.291],[x+.724*s,h+.112,lip+.583],.124,.129,'b0884d');
  }
 }
 // Rounded noses turn the head water off the end grain. Sink their
 // broadest course below tide so neither tip projects like a spike.
 for(const j of [6,7]){
  const [x,z,u,v,h]=wythe[j];
  const end=(a,k,lift)=>{
   const w=.5-.5*cos(a)*k;
   return [x+(u-x)*w,h+lift,z+(v-z)*w-sin(a)*k*(j===6?.884:1.483)];
  };
  const centre=end(0,0,.016);
  for(let n=0;n<9;n++){
   const a=n*PI/9,d=(n+1)*PI/9;
   const slice=(k,r,y,f,c)=>face([end(a,k,y),end(d,k,y),end(d,r,f),end(a,r,f)],c);
   face([centre,end(a,1,0),end(d,1,0)],stones[(n+j)%5]);
   slice(1,1.03,0,-.189,'746242');
   slice(1.03,1.18,-.189,-.762,stones[(n+j+1)%5]);
   slice(1.18,1.219,-.762,-2.096,'454738');
  }
 }
 // Continuous battered apron under the V of both doors.
 const foot=[[-6.44,lip+.87],[-6.53,-16.893],[6.53,-16.893],[6.44,lip+.87]];
 b.cap(foot,-.012,stain('363c32'));
 for(let i=0;i<4;i++)b.side(foot[i],foot[(i+1)%4],-2.07,-.012,stain('323831'));
 for(const i of [12,13,14]){
  const a=o.edge[i],z=o.edge[i+1];
  beam([a[0],-.093,a[1]],[z[0],-.093,z[1]],.188,.221,'564633');
 }
}

function counterBalance(b){
 const {lathe,beam}=carpentry(b);
 const at=(u,h,v)=>[h,u,v];
 // A single low segment wheel, sunk into the cheek of the chamber.
 lathe(at,[[-.359,1.942],[-.251,2.067,'413d2e'],[.177,2.046,'4b3c2a'],
  [.224,1.818,'a47941'],[.247,1.711,'583a20'],[.272,.526,'332d25'],
  [.407,.498,'896434'],[.448,.375,'a88246']],28);
 for(let j=0;j<16;j++){
  const a=j*PI/8,p=(x,d)=>[x,d*cos(a),d*sin(a)];
  beam(p(.311,.514),p(.311,1.815),.113,.163,'8c633a');
  beam(p(.15,1.941),p(.15,2.182),.24,.216,'6d5032');
 }
}

const axle=[15.921,.689,.41];
const tilt=.846;
function wallDrive(b){
 const {beam,face,lathe}=carpentry(b);
 // The breast wheel presents its face across both approaches. Its shaft
 // goes back into the low wall, never through the working face of a gate.
 const east=frame(...axle,tilt);
 const spindle=(u,h,v)=>east(h,u,v);
 lathe(spindle,[[-2.378,.436],[-.73,.436,'543b27'],[-.456,.532,'725033'],[.655,.28,'453a2d'],[.691,.211,'b58f4f']],12);
 for(const s of [-1,1]){
  beam(east(-1.049,-3.027,1.41*s),east(-1.049,0,0),.396,.425,'644d31');
  beam(east(-.927,-.346,0),east(-.927,.351,0),.868,.912,'624c2f');
 }
 // Inset walkway inside a dry stone breast. The pay window sits well
 // above the sill, visible through the common edge of roof and apron.
 const q=frame(-10.941,2.164,-11.467,-.691);
 const wall=(a,z,y,h,d,c,l)=>face([q(a,y,d),q(z,y,d),q(z,h,d),q(a,h,d)],c,l);
 for(let i=0;i<4;i++){
  const y=i*1.083-4.062;
  wall(-2.803,2.674,y,y+1.081,.354,stones[i]);
  for(const x of [-2.803,2.674])face([q(x,y,-1.923),q(x,y,.354),q(x,y+1.082,.354),q(x,y+1.082,-1.923)],stones[3-i]);
 }
 wall(-2.73,2.74,.091,3.127,.161,'443328');
 wall(-2.685,1.726,.653,2.294,.231,'d99b4f',.467);
 for(const x of [-2.742,2.677])face([q(x,.163,-1.891),q(x,.163,.213),q(x,3.127,.213),q(x,3.741,-1.891)],'433527');
 for(const x of [-2.643,-1.061,.319,1.718,2.541])beam(q(x,.189,.373),q(x,3.189,.373),.285,.266,'433526');
 for(const y of [.564,2.312])beam(q(-2.786,y,.451),q(2.889,y,.451),.324,.179,'815f35');
 for(let j=0;j<11;j++)beam(q(-2.387+j*.351,.713,.293),q(-2.387+j*.351,2.304,.293),.059,.071,'77502a');
 beam(q(-2.741,1.875,.291),q(1.726,1.875,.291),.084,.081,'56371f');
 for(const d of [-.61,.649])beam(q(-2.81,2.708,d),q(2.839,2.708,d),.381,.39,'594729');
 for(const [x,z] of [[-3.173,0],[0,3.071]]){
  for(const [a,d,h] of [[-2.494,-.642,3.804],[-.642,1.54,3.804]]){
   const lo=a< -1?3.243:h,hi=d<0?h:2.869;
   const r=(x,d,h)=>q(x,h+.048*x*x*.139,d);
   face([r(x,a,lo),r(z,a,lo),r(z,d,hi),r(x,d,hi)],'313b38');
   for(let i=0;i<=9;i++){
    const u=x+(z-x)*i/9;
    beam(r(u,a,lo),r(u,d,hi),.125,.136,i%3?'4c5042':'665d48');
   }
  }
 }
 beam(q(-3.171,3.891,-.632),q(3.099,3.891,-.632),.286,.21,'7a6748');
 beam(q(-3.147,2.71,1.521),q(3.091,2.71,1.521),.253,.322,'483520');
 beam(q(-3.147,2.795,1.627),q(3.091,2.795,1.627),.109,.091,'926438');
 // A short access race runs from west geared shelf to the housing.
 beam([-13.274,-.164,-5.213],q(-2.418,-1.34,.385),.357,.237,'684f32');
 beam([-13.513,-.274,-5.213],q(-2.673,-1.341,.385),.116,.184,'b28650');
}

export function waterWorks(s,f={}){
 const m=watchState(s)?.scene,live=lockSurfaceState(s,f.reduced),cut=f.lockShift;
 if(!m)return {gate:cut?.gauge?.32*cut.gauge*(1-cut.part):0,turn:cut?.lever||0};
 const age=s.fight.timer-m.since;
 const strong=m.counter==='brake'?.276:1;
 const fall=ease((age-lockBeats.drop+.227)/.431);
 const flow=ease((age-lockBeats.flow+.218)/.493);
 const settle=1-ease((age-3.645)/.389);
 const open=strong*(.43*fall+.57*flow)*settle;
 return {gate:open*(m.row===1?.414:1),turn:m.row*open,
   side:live?.side||0,force:live?.force||0};
}
export function mountLockYard(o,group,batch,light){
 if(o.id!==lockCourt)return ()=>{};
 const iron=lockFinish(light.material());
 const salt=lockFinish(light.material(),'pad');
 const gear=lockFinish(light.material(),'gear');
 group.traverse(mesh=>{
  if(['NightLockFixedWinchBrackets','NightSluiceFoot','NightSluiceSpool'].includes(mesh.name))mesh.material=gear;
 });
 const make=(name,build,mat=iron)=>{
  const b=batch();build(b);
  const item=b.bake(mat);item.name=name;group.add(item);return item;
 };
 make('LockSpillApron',b=>b.cap(o.edge,-.006,stain('635647')),lockFinish(light.material(),'floor'));
 make('SaltCutStones',saltBeds,salt);
 make('CatchBasin',b=>{gougedApron(b,o);lockWings(b,o);wallDrive(b);lockEquipment(b,o);});
 const leaves=[-1,1].map(side=>{
  const p=make('PressureGate'+side,b=>leaf(b,side));
  p.position.set(side*pivot,0,lip);p.rotation.y=-side*shut;
  return p;
 });
 const spill=sluiceFlow(group,pivot,lip,axle,tilt);
 const wheel=make('EastDrumTrain',counterBalance);wheel.position.set(...axle);
 wheel.rotation.order='YXZ';wheel.rotation.y=-tilt;
 return (s,f)=>{
  const q=waterWorks(s,f);
  spill(q,f.reduced?0:s.now||0,shut+swing*q.gate);
  for(const [i,side] of [-1,1].entries())leaves[i].rotation.y=-side*(shut+swing*q.gate);
  wheel.rotation.x=.398+q.turn*1.403;
  if(salt.uniforms.lockSalt)salt.uniforms.lockSalt.value=[0,q.side||0,q.force||0];
 };
}
