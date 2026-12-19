// Keep the bank and the shafts in the plan's coordinate system. In
// particular, the missing footing under a well stops a shell, not a hook.
import {areas} from '../land.js';
import {courses,plat} from '../terrain.js';
import {carpentry,interp} from '../ebb/festival-joinery.js';

const {PI,cos,sin}=Math;
export const trees=areas.Grove.walls.filter(q=>q.type==='tree');
export const wells=areas.Grove.walls.filter(q=>q.type==='pit');
const outline=areas.Grove.edge.map(p=>[p.x,p.y]),sectors=40;
const ring=(w,f)=>Array.from({length:sectors},(_,i)=>{
 const a=2*PI*i/sectors;
 const [delta,h]=f(a,i);
 return [w.x+(w.r+delta)*cos(a),h,w.y+(w.r+delta)*sin(a)];
});
const sill=w=>ring(w,()=>[0,-.01]);
const stone=['41463e','46473c','534f40','3a403a','545647','53503e'];

function shaft(face,w,water,phase){
 const moss=a=>.5+.22*cos(a*3+phase)+.16*sin(8*a)+.12*cos(13*a);
 const course=[
  sill(w),
  ring(w,a=>[-.08-.15*moss(a),.027+.047*moss(a)]),
  ring(w,a=>[-.18-.18*moss(a),-.091-.16*moss(a)]),
  ring(w,a=>[-.15-.14*moss(a),water+.083-.08*moss(a)]),
  ring(w,a=>[-.12-.17*moss(a),water-.061]),
  ring(w,()=>[-.06,-2.38])
 ];
 const pool=ring(w,()=>[0,water]);
 for(let i=0;i<sectors;i++){
  const j=(i+1)%sectors,k=Math.floor((i+phase)/3);
  for(let c=1;c<course.length;c++){
   const a=course[c-1],z=course[c];
   const hue=c===1?stone[(k*5+phase)%6]:c===2?'3e4037':c===3?'222e2b':c===4?'617666':'151e20';
   face([a[i],a[j],z[j],z[i]],hue,0,.82+.16*cos(k*2.376+c));
  }
  face([[w.x,water,w.y],pool[i],pool[j]],'19363b');
 }
 // One side of each lip has slumped inward. Broad worn stones follow
 // the break, leaving an uninterrupted view of the water from the south.
 for(const [first,last,h] of phase?[[19,23,.14],[23,30,.24],[30,34,.11],[2,6,.094]]:
  [[15,21,.133],[21,25,.22],[25,32,.152],[32,37,.097],[4,8,.084]]){
  const out=ring(w,a=>[-.016,-.014]);
  const peak=ring(w,a=>[-.105-.063*moss(a),h*(.78+.29*moss(a))]);
  const back=ring(w,a=>[-.206-.168*moss(a),-.036]);
  for(let i=first;i<last;i++){
   const j=i+1;
   face([out[i],out[j],peak[j],peak[i]],'756c4f',0,.84);
   face([peak[i],peak[j],back[j],back[i]],'45483b');
  }
  for(const i of [first,last])face([out[i],peak[i],back[i]],'3d443c');
 }
}

export function buildGroveBed(b){
 const {face}=carpentry(b);
 const holes=wells.map(w=>sill(w).map(([x,h,y])=>[x,y]));
 for(const slab of courses(plat({outline,holes})))face(slab.map(([x,y])=>[x,-.01,y]),'564d38');
 for(let i=0;i<outline.length;i++){
  const [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length];
  face([[x,-.01,y],[u,-.01,v],[u,-4.33,v],[x,-4.33,y]],'253536');
 }
 shaft(face,wells[0],-.693,0);
 shaft(face,wells[1],-.448,1);
}

// The two trunks stand in the same receding flood. Their thin exposed
// roots taper down into the silt before reaching a walkable foot.
function root(face,path,light){
 if(path[1][3]>.1){
  const neck=path[1];
  path.splice(1,1,interp(path[0],neck,.68),[neck[0],neck[1],neck[2],.099]);
 }
 // Smooth the lateral turn only after the root has left the buttress.
 // Its first collar stays inside the physical trunk; every outer strand
 // then sinks into the bank before it can snag a walking foot.
 const arc=[];
 for(let i=0;i<path.length;i++){
  const a=path[i];
  if(i<2||i===path.length-1){arc.push(a);continue;}
  const lo=interp(a,path[i-1],.293),hi=interp(a,path[i+1],.348);
  if(a[3]<.1)lo[3]=Math.min(.097,lo[3]);
  arc.push(lo,interp(interp(lo,a,.5),interp(a,hi,.5),.5),hi);
 }
 const pairs=arc.map(([x,y,r,h],i)=>{
  const a=arc[Math.max(i-1,0)],z=arc[Math.min(i+1,arc.length-1)];
  const d=Math.hypot(z[0]-a[0],z[1]-a[1]),u=(z[1]-a[1])/d,v=(a[0]-z[0])/d;
  const span=r*(1+.128*sin(x*3.42+y*2.733)),m=.122*cos(x*.732-y*1.727);
  const bury=i===arc.length-1?.058:0;
  const at=(s,n)=>[x+span*s*u,n-bury,y+span*s*v];
  return [at(-1,-.027),at(-.66+m,h*.474),at(-.421+m,h*.841),
   at(-.109+m,h*.616),at(.236+m,h),at(.554+m,h*.577),at(.94,-.021)];
 });
 const colour=['292d25','5a4c35',light,'433622','725434','392f26'];
 for(let i=1;i<pairs.length;i++){
  const a=pairs[i-1],z=pairs[i];
  for(let n=0;n<6;n++)face([a[n],z[n],z[n+1],a[n+1]],colour[n],0,.842+.167*sin(i*.84+n));
  if(i>=pairs.length-1||cos(.735*i+arc[0][1])<-.39)continue;
  const g=f=>interp(f[4],f[5],.296).map((q,k)=>k===1?q+.004:q);
  face([a[4],g(a),g(z),z[4]],'96835a',0,.826);
 }
}

// Salvaged house tablets. The old rectangular paint field remains, with
// two chisel cuts all that is left where the family name once was.
export function washedTablet({face,beam},at,r){
 const p=(x,h,z)=>at(r*x,r*h,r*z);
 const cut=[[-.184,0],[.14,0],[.205,-.14],[.191,-.661],[-.174,-.626]];
 const rail=cut.map(([x,h])=>p(x,h,.033)),back=cut.map(([x,h])=>p(x,h,-.042));
 face(rail,'90633b');face(back,'473021');
 for(let i=0;i<5;i++){
  const j=(i+1)%5;
  face([rail[i],rail[j],back[j],back[i]],'593d28');
 }
 face([p(-.13,-.126,.041),p(.121,-.122,.041),p(.124,-.543,.041),p(-.092,-.565,.041)],'3b3327');
 for(const t of [-.273,-.372])beam(p(-.09,t-.04,.055),p(.124,t+.07,.055),.033*r,.045*r,'ab8251');
}

export function buildGroveRoots(b){
 const {face}=carpentry(b);
 const draw=(path,light='635039')=>root(face,path,light);
 // West tree bends downstream, with its longest roots losing height
 // along the northern slope and carrying on beneath the old bell.
 draw([[-42.35,16.05,.756,.92],[-43.33,16.66,.638,.235],[-43.69,17.24,.481,.089],
  [-44.37,18.26,.394,.065],[-44.49,19.35,.21,.049],[-45.46,20.74,.123,.031],[-45.28,22.58,.025,.012]]);
 draw([[-44.44,19.03,.132,.062],[-44.21,19.478,.108,.046],[-44.328,20.042,.117,.044],
  [-44.1,20.81,.081,.028],[-43.87,21.414,.012,.007]]);
 draw([[-44.4,18.567,.167,.081],[-44.981,18.907,.126,.062],[-45.196,19.382,.098,.048],
  [-45.883,19.679,.042,.026],[-46.39,19.601,.031,.022]]);
 draw([[-42.54,16.24,.719,.83],[-42.89,15.03,.592,.18],[-43.71,14.63,.414,.081],
  [-44.67,13.628,.296,.067],[-46.19,13.17,.196,.049],[-47.62,12.29,.031,.016]],'504731');
 // A low buttress leaves the trunk on its submerged side and turns
 // along the old stream bed. The split tips pass back under the soil.
 draw([[-42.412,16.12,.763,.754],[-43.512,16.009,.701,.312],[-44.154,15.747,.611,.096],
  [-44.887,15.877,.488,.082],[-45.438,16.269,.473,.073],[-46.521,16.317,.341,.067],
  [-47.219,16.758,.221,.053],[-47.758,16.604,.148,.047],[-48.681,16.936,.091,.037],
  [-49.747,17.157,.017,.011]],'89653c');
 draw([[-44.921,15.956,.184,.079],[-45.464,15.667,.153,.061],[-46.029,14.911,.141,.046],
  [-46.831,14.697,.106,.033],[-47.278,14.267,.041,.024]],'765332');
 draw([[-46.378,16.251,.237,.082],[-46.868,16.681,.178,.072],[-47.187,17.342,.157,.058],
  [-47.571,17.564,.122,.042],[-48.302,18.278,.086,.034],[-48.177,18.843,.035,.026]]);
 draw([[-47.581,17.536,.141,.051],[-48.432,17.735,.117,.037],[-49.193,17.593,.019,.018]]);
 draw([[-42.37,16.19,.667,.84],[-41.41,15.64,.411,.19],[-40.74,14.96,.294,.064],
  [-39.24,14.48,.19,.037],[-38.18,13.33,.068,.027],[-37.09,13.03,.018,.012]],'785e3d');
 draw([[-42.43,16.11,.55,.63],[-41.88,16.83,.42,.338],[-41.57,17.64,.322,.081],
  [-40.37,18.61,.292,.052],[-39.73,19.83,.194,.036],[-39.99,21.67,.064,.013],[-39.78,22.72,.02,.006]]);
 // The split eastern tree leans toward the outside of the south bank.
 draw([[-30.29,23.71,.81,.785],[-31.27,23.83,.56,.31],[-31.92,24.5,.449,.069],
  [-33.08,24.82,.363,.054],[-34.36,24.41,.22,.039],[-35.72,24.79,.11,.026],[-37.38,24.35,.03,.013]]);
 draw([[-34.19,24.48,.126,.043],[-35.39,23.47,.131,.034],[-36.28,23.26,.028,.01]],'534234');
 draw([[-30.18,23.73,.64,.76],[-30.41,22.73,.43,.227],[-30.18,22.02,.368,.081],
  [-30.59,20.64,.247,.047],[-30.4,19.47,.159,.035],[-31.51,17.15,.059,.021],[-31.32,15.44,.014,.005]]);
 draw([[-30.28,23.83,.76,.787],[-29.13,23.13,.47,.243],[-28.37,22.71,.29,.069],
  [-27.91,21.97,.26,.047],[-27.67,20.36,.094,.033],[-27.04,19.79,.044,.038]],'73563a');
 draw([[-30.07,23.9,.77,.789],[-29.31,24.71,.44,.28],[-28.23,25.32,.36,.08],
  [-27.61,26.18,.32,.046],[-26.28,26.33,.116,.023],[-25.74,26.51,.028,.014]]);
}
