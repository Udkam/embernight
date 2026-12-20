import {areas} from '../land.js';
import {courses,plat} from '../terrain.js';
import {carpentry,frame,interp} from '../ebb/festival-joinery.js';
import {limb,fan,young} from './grove-arbor.js';
import {escarpment,sedge} from './ink-marsh.js';
import {windowWater,windowPine} from './ink-window.js';
import {inkShores,margin} from './ink-shore.js';

const {sin,cos}=Math,basin=areas.Ink;
const outline=basin.edge.map(p=>[p.x,p.y]);
export const inkSlabs=basin.walls.filter(o=>o.type==='inkstone');
const shale=['24353a','344343','314241','445149','31393a','2c393c'];

// A fractured ledge. Each outside face terminates at a different point
// under the surface. Insets on the torn edge reveal the pale seam.
function shelf(face,loop,base,colour='556354'){
 const middle=loop.reduce((o,p)=>o.map((n,i)=>n+p[i]/loop.length),[0,0,0]);
 const rim=loop.map((p,i)=>{
  const a=interp(p,middle,.073+.052*cos(i*2.1));
  a[1]+=.022;return a;
 });
 const low=loop.map(([x,,z])=>[x,base,z]);
 for(const [i,p] of loop.entries()){
  const j=(i+1)%loop.length;
  face([low[i],low[j],loop[j],p],shale[(i+2)%shale.length]);
  face([p,loop[j],rim[j],rim[i]],i%3?'778069':'535e53');
  face([rim[i],rim[j],middle],colour,0,.86+.134*cos(.637*i));
 }
}

// Two halves of an inkstone, inside the old blocking circle even at
// their broadest shoulder. Its submerged apron is in the basin wash.
function splitStone(face,block,east){
 const {x,y,r}=block,at=frame(x,0,y,east?.54:-.317);
 const point=([u,z,h])=>at(u*r,h,z*r);
 const half=east?
  [[-.91,-.17,.57],[-.63,-.67,.936],[-.23,-.934,1.182],[.36,-.86,1.29],
   [.789,-.53,.87],[.835,.01,.421],[.153,-.114,.717],[-.294,.093,.653]]:
  [[-.896,-.272,.74],[-.617,-.738,1.337],[.044,-.912,1.764],[.384,-.837,1.539],
   [.838,-.346,.83],[.6,-.178,.792],[.034,.014,.857],[-.213,-.139,.941]];
 const lip=east?
  [[-.891,.172,.412],[-.298,.215,.44],[.167,.016,.549],[.952,.216,.377],
   [.613,.682,.246],[.069,.897,.19],[-.497,.74,.277]]:
  [[-.917,.09,.46],[-.301,.051,.715],[.027,.151,.686],[.887,-.051,.485],
   [.811,.419,.397],[.286,.866,.591],[-.542,.76,.359]];
 shelf(face,half.map(point),-.129,east?'536351':'4b615c');
 shelf(face,lip.map(point),-.125,'3b504c');
 // Ink is still standing in the deepest cut, even after the last fight.
 const pit=[[-.62,-.293,.19],[.682,-.296,.19],[.88,.201,.19],[.1,.359,.19],[-.71,.282,.19]];
 shelf(face,pit.map(point),-.082,'172c32');
}

export function buildWashBed(b){
 const {face}=carpentry(b);
 windowWater(face);
 for(const poly of courses(plat({outline})))face(poly.map(([x,z])=>[x,-.018,z]),'284141');
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
  face([[x,-.018,z],[u,-.018,v],[u,-4.89,v],[x,-4.89,z]],'1d3032');
 }
}

export function buildWashRock(b){
 const {face}=carpentry(b);
 inkSlabs.forEach((o,i)=>splitStone(face,o,!!i));
}

// The hollow stone survives both invitations and goes dry after the
// hart. Nothing stands here when its original combat collider is gone.
export function buildEmptyInkstone(b){
 const {face}=carpentry(b),{x,y,foot}=basin;
 const loop=(r,h)=>Array.from({length:11},(_,i)=>{
  const t=i*2*Math.PI/11,q=r*foot*(.958+.041*cos(3*t));
  return [x+q*cos(t),h+.043*sin(t*2.17),y+q*sin(t)];
 });
 const lip=loop(1,.416),inside=loop(.742,.427),base=loop(.966,-.069),pool=loop(.67,.214);
 for(let i=0;i<lip.length;i++){
  const j=(i+1)%lip.length;
  face([base[i],base[j],lip[j],lip[i]],shale[i%6]);
  face([lip[i],lip[j],inside[j],inside[i]],'778065');
  face([inside[i],inside[j],pool[j],pool[i]],'253236');
 }
 face(pool,'233d3d');
}

// An old visitor folded invitations from his rubbing slips. The paper
// bat sits in the washed-out inkstone until the first win; unfolding
// the second reveals the hart's marked antler, the combat identifier.
export function foldedInvitation(b,hart){
 const {face,beam}=carpentry(b),cream='ead798',fibre='b49658',shadow='7b623d',edge='f3cd73';
 const origin=[0,.462,0];
 face([[-.382,.36,-.216],[.399,.379,-.192],[.28,.401,.226],[-.141,.392,.294]],'7b745a');
 if(!hart){
  for(const s of [-1,1]){
   const a=[s*.248,.975,-.126],ear=[s*.224,1.201,-.169],chin=[0,.801,.163];
   const wrist=[s*.622,1.187,-.151],tip=[s*1.117,1.334,-.023],hook=[s*.828,.813,.179];
   const fold=[s*.411,.716,.059],tail=[s*.376,.432,.121];
   face([origin,a,chin],cream,.13);
   face([a,[0,1.021,-.18],ear],fibre);
   face([origin,tail,fold,a],shadow);
   face([a,fold,wrist],cream,.092);
   face([wrist,fold,hook],fibre);
   face([wrist,hook,tip],cream,.154);
   face([fold,hook,[s*.593,.523,.127]],'433c32');
   beam([s*.63,.963,.086],[s*.951,1.183,.085],.045,.037,'473727');
  }
  face([[-.131,.963,.021],[.131,.963,.021],[0,.801,.17]],edge,.271);
  return;
 }
 const peak=[0,1.278,-.117],muzzle=[0,.811,.384];
 for(const s of [-1,1]){
  const shoulder=[s*.426,.734,-.266],brow=[s*.291,1.186,.043],nose=[s*.129,.884,.292];
  face([origin,shoulder,brow,nose],fibre);
  face([origin,nose,muzzle],shadow);
  face([brow,nose,muzzle,peak],cream,.117);
  face([brow,[s*.681,1.31,-.15],[s*.396,1.073,-.129]],edge);
  const branch=[[s*.184,1.16,-.011],[s*.414,1.493,-.066],[s*.73,1.617,-.007],[s*.861,1.836,.093]];
  for(let n=1;n<branch.length;n++)beam(branch[n-1],branch[n],.106-.018*n,.084,edge,.167);
  beam(branch[1],[s*.363,1.838,-.123],.057,.06,cream,.114);
  beam(branch[2],[s*.684,1.873,.036],.039,.041,cream);
 }
 face([[.46,1.561,.059],[.633,1.596,.071],[.796,1.143,.146],[.639,1.081,.145]],'cc4126',.177);
}

// A section of the original bank split lengthwise by floodwater. The
// sloping walls retreat into the main channel; none supports a new path.
function outcrop(face,rim,offset){
 const ledges=rim.map(([x,h,z],i)=>{
  const w=.46+.19*sin(i*2.74),u=.13+.102*cos(i*1.271);
  const at=(t,y)=>[x+offset[0]*t,y,z+offset[1]*t];
  return [at(-.047,-4.876),at(.129,-.93+.61*w),at(.015,.107+.22*u),
   at(u,h*.77),at(.285,h),at(.49,h-.222),at(1,h-.531*w),at(1.117,-4.918)];
 });
 for(let i=1;i<ledges.length;i++){
  const a=ledges[i-1],b=ledges[i];
  for(let j=0;j<a.length-1;j++){
   const c=j===4?'636b54':j===5?'556151':shale[(i+j)%6];
   face([a[j],b[j],b[j+1],a[j+1]],c,0,.864+.119*cos(i*1.7));
  }
 }
 face(ledges[0],'2b373a');face(ledges.at(-1),'303938');
}

// The two outlets cut into one bank. Trace its crown on the physical
// perimeter, interrupting the layered face at the actual swept mouths.
// The lower bed runs out at different angles, right down into the river.
function shoreline(face){
 const section=[
  [5.11,.063,.31],[5.71,.61,2.13],[5.996,.72,2.94],[6.21,1.18,3.91],
  [6.57,.689,2.71],[6.83,.21,1.67],[7.16,.31,1.49],[7.38,.583,2.151],
  [7.681,1.201,3.72],[7.814,1.079,3.37],[8.043,.694,2.06],
  [8.297,1.217,3.54],[8.353,1.279,3.22],[8.464,.942,3.61],
  [8.747,.168,1.91],[9.476,.182,1.58],[9.693,.698,3.51],
  [9.817,1.034,3.91],[10.11,.549,2.76],[10.739,.478,2.73],
  [10.973,1.294,4.102],[11.254,.924,3.273],[11.692,.197,.683],
 ];
 const vertex=i=>outline[i%outline.length];
 const tangent=i=>{
  const [ax,az]=vertex(i-1),[bx,bz]=vertex(i+1),d=Math.hypot(bx-ax,bz-az);
  return [(bz-az)/d,(ax-bx)/d];
 };
 const steps=new Set([6,7,8,9,10,11]);
 for(let i=1;i<section.length;i++){
  const a=section[i-1][0],b=section[i][0],n=Math.ceil((b-a)*21);
  for(let j=0;j<n;j++)steps.add(a+(b-a)*j/n);
 }
 steps.add(section.at(-1)[0]);
 let previous,k=1;
 for(const station of [...steps].sort((a,b)=>a-b)){
  while(section[k][0]<station)k++;
  const from=section[k-1],to=section[k],blend=(station-from[0])/(to[0]-from[0]);
  const [,ledge,reach]=interp(from,to,blend),index=Math.floor(station),f=station-index;
  const [x,z]=interp(vertex(index),vertex(index+1),f);
  const [nx,nz]=interp(tangent(index),tangent(index+1),f);
  const fold=.14*sin(.62*x-2.137*z)+.178*sin(1.112*x+.728*z);
  const shelf=.61+.27*sin(.681*z+.63*x)-.331*fold;
  const point=(offset,h)=>{
   const u=x+nx*offset,v=z+nz*offset;
   const free=Math.min(...inkShores.map(r=>margin(r.way,u,v)));
   // Bury the shoulders under the slate at the actual elbow. Nobody
   // catches a hoof on the broken ledge or steps up onto the soft toe.
   return [u,Math.min(h,-.126+.41*Math.min(1,free)),v];
  };
  const row=[
   point(-.19,-.081),point(.076,.026+fold*.286),point(.323*ledge,-.09+.286*fold),
   point(.53*ledge,-.109-.344*shelf),point(.807*ledge,-.263-.263*shelf-.071*fold),
   point(.937*ledge,-.698-.861*shelf),point(1.124*ledge,-.667-.854*shelf),
   point(.31*ledge+.41*reach,-1.129-.945*shelf+.63*fold),
   point(.74*reach,-2.791+.661*fold-.461*shelf),point(reach,-4.945),
  ];
  if(previous)for(let j=1;j<row.length;j++){
   const stone=['444b42','665d44','585642','485345','354945','525649','424c42','263836','253736'][j-1];
   face([previous[j-1],previous[j],row[j],row[j-1]],stone,0,.821+.278*shelf);
  }
  previous=row;
 }
}

export function buildWashRim(b){
 const {face}=carpentry(b);
 shoreline(face);
 windowPine(face);
 escarpment(face,[[-86.563,-.119,18.347],[-79.712,-.123,13.294],[-78.63,-.121,12.827],
  [-77.962,-.093,14.372],[-78.197,-.137,14.847],[-84.217,-.113,18.42]],'33453c');
 escarpment(face,[[-79.535,.213,13.315],[-78.532,.361,12.717],[-78.171,.27,13.078],
  [-77.843,.071,14.161],[-78.331,.183,14.074],[-78.917,.127,14.117]],'435742');
 escarpment(face,[[-79.864,.031,15.143],[-79.839,.497,13.973],[-78.266,.584,13.246],
  [-78.325,.209,14.159],[-78.626,.163,14.414]],'536147');
 escarpment(face,[[-73.762,-.062,13.331],[-70.431,-.117,12.781],[-67.197,-.103,13.236],
  [-62.51,-.09,16.413],[-62.234,-.125,17.774],[-67.43,-.092,15.348],[-73.899,-.136,14.388]],'28413e');
 escarpment(face,[[-73.912,.098,13.115],[-71.44,.678,12.85],[-70.233,.764,13.288],
  [-69.546,.543,13.881],[-69.214,.249,14.023],[-71.981,.148,14.067]],'576648');
 escarpment(face,[[-70.326,.223,13.813],[-67.864,.487,13.394],[-65.989,.672,14.347],
  [-65.63,.193,15.022],[-67.417,.097,14.101]],'465841');
 escarpment(face,[[-86.839,.223,18.374],[-85.894,.752,17.226],[-84.719,1.879,16.312],
  [-82.244,1.278,15.297],[-83.079,.39,16.897],[-85.964,.067,19.01]],'455641');
 sedge(face,[-84.07,.721,16.76],1.479,.816,.216,.738);
 sedge(face,[-82.973,.64,16.104],1.074,.821,1.214,.331);
 sedge(face,[-79.287,.35,13.989],1.267,.671,2.07,.363);
 sedge(face,[-78.844,.371,13.754],.787,.591,1.097,.916);
 sedge(face,[-70.942,.327,13.304],1.913,.776,.87,.879);
 sedge(face,[-70.427,.356,13.397],1.286,.746,.62,.553);
 sedge(face,[-66.02,.258,14.347],1.251,.66,1.64,.897);
 // Leave the low, flat stretch beneath the moon as negative space.
 outcrop(face,[[-90.2,2.71,22.781],[-88.321,3.422,19.636],[-86.91,2.888,18.316],
  [-85.41,1.955,17.318],[-84.27,2.268,16.77],[-82.27,.977,15.569],[-80.191,.423,14.053],
  [-79.291,.287,13.593]],[-1.81,-2.432]);
 outcrop(face,[[-71.5,.32,11.442],[-70.72,1.441,12.742],[-69.291,1.877,13.047],
  [-67.985,1.337,13.431],[-66.716,1.706,13.963],[-66.259,.648,14.472],[-65.88,.471,14.618]],[-.46,-2.39]);
 outcrop(face,[[-90.76,3.288,20.127],[-89.384,5.851,17.97],[-87.19,7.375,15.954],
  [-85.127,4.746,15.145],[-84.674,5.122,13.71],[-82.569,3.219,12.537],[-80.741,1.785,12.036],
  [-78.821,.846,11.917]],[-2.52,-4.739]);
 outcrop(face,[[-73.441,.456,10.814],[-71.431,2.141,11.35],[-69.974,3.265,11.106],
  [-68.924,5.838,10.271],[-67.224,4.93,10.781],[-66.28,2.372,11.734],[-63.83,1.367,11.83]],[1.17,-3.78]);
 // A single old pine held sideways in the upstream fracture. Its foot
 // penetrates the cliff and the shorter branch crosses the rising moon.
 limb(face,[[-86.12,1.476,16.884,.871],[-85.87,2.913,16.776,.682],[-86.19,4.346,16.84,.502],
  [-85.313,5.692,16.944,.428],[-84.178,6.065,16.973,.349],[-82.59,6.053,16.654,.232],
  [-81.664,6.726,16.387,.148],[-80.438,7.101,16.411,.056]]);
 limb(face,[[-85.347,5.664,16.988,.343],[-85.267,6.874,16.318,.262],
  [-86.019,7.65,16.222,.197],[-85.569,8.492,16.821,.118],[-84.272,8.842,16.972,.047]],young);
 limb(face,[[-85.96,4.32,16.941,.327],[-84.61,4.571,17.126,.221],[-83.95,4.178,17.559,.128],
  [-82.857,4.461,17.339,.048]],young);
 fan(face,[-84.872,8.776,16.938],2.714,1.583,.218,.887);
 fan(face,[-86.297,7.822,16.383],1.687,1.273,-.14,1.637);
 fan(face,[-80.837,7.036,16.421],2.171,1.316,-.093,.383);
 fan(face,[-82.541,6.298,16.707],1.683,1.141,.119,2.697);
 fan(face,[-83.263,4.434,17.469],1.664,1.147,-.237,.898);
}
