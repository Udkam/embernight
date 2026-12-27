import {carpentry,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {riverWall} from './dew-sill.js';
import {springFields} from './spring-fields.js';

const {sin,cos,min,max}=Math;
const flat=springFields.find(f=>f.id==='DyeFlat');

// Z, X, water level, half span of the rill and the two worn crests.
// The runoff leaves the old southern lip, turns around the high stone
// on the west and opens out below the real estuary plane.
const cuts=[
 [-86.91,270.47,-.22,.06,-.16,-.23],
 [-86.51,270.66,-.231,.135,.03,-.08],
 [-86.04,270.52,-.242,.182,.42,.05],
 [-85.68,270.22,-.26,.161,.63,.23],
 [-85.29,269.78,-.296,.23,.54,.197],
 [-84.98,269.59,-.347,.197,.29,.36],
 [-84.79,269.55,-.379,.148,.34,.44],
 [-84.32,269.69,-.414,.202,.237,.515],
 [-83.96,269.56,-.52,.262,.31,.39],
 [-83.69,269.24,-.569,.295,.13,.29],
 [-83.36,268.93,-.611,.234,.051,.36],
 [-83.11,268.79,-.761,.239,-.151,.21],
 [-82.84,268.73,-.827,.333,-.195,.08],
 [-82.49,268.51,-1.02,.38,-.438,-.102],
 [-82.13,268.49,-1.172,.414,-.797,-.383],
 [-81.83,268.62,-1.426,.546,-1.43,-1.36]
];

// Each cross-section starts at the shared waterline. The undercut
// below the mossy ledge is recessed towards the flow on either side.
function bank(o,face,side){
 const colours=['628380','416361','556958','85795c','6b7953','8f9961',
  '637650','575e44','595846','394f52','46636a','38454a'];
 const rows=cuts.map(([z,x,h,w,west,east],i)=>{
  const crest=side<0?west:east;
  const end=side<0?267.18+.087*cos(2.1*i):272.29+.085*sin(1.14*i);
  const lip=x+side*w,d=end-lip,base=crest-h;
  const seam=.054*sin(2.74*i+side)+.029*cos(i*4.31);
  const bend=.103*sin(1.31*i+side);
  const at=(t,y,s=0)=>{
   const a=lip+d*t,b=z+s;
   const q=flat.sample(a,b);
   // South edge of the old polygon from its western to eastern corner.
   const shore=b-(-86.425+(a-273.299)*.652/7.944);
   const top=min(y,max(-.22,(shore-.17)*.79),q.floor+max(-.22,(-q.edge-.26)*.79));
   return [a-o.x,top,b-o.y];
  };
  return [at(0,h),at(.046,h+.056+seam*.39),at(.148,h+base*.234,bend*.38),
   at(.131,h+base*.467+seam,bend*.42),at(.213,h+base*.596,bend*.49),
   at(.29,crest-.079+seam,bend*.55),at(.434+seam,crest+.014,bend*.71),
   at(.603+seam,crest-.041+seam,bend),at(.682,crest-.107,bend*.91),
   at(.667,crest-.272+seam,bend*.93),at(.81,crest-.341,bend),
   at(.94,crest-.648+seam,bend*.87),at(1,water-.31,bend*.82)];
 });
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let k=0;k<colours.length;k++){
   const grain=.92+.09*sin(3.732*i+side)+.104*cos(k*1.13+3.87*i);
   const pale=k>=4&&k<=7&&(i+side*2)%7<2;
   face([a[k],b[k],b[k+1],a[k+1]],pale?'a2956c':colours[k],0,grain);
  }
 }
 for(const end of [rows[0],rows.at(-1)]){
  for(let k=1;k<end.length;k++){
   const [a,b]=[end[k-1],end[k]],foot=([x,,z])=>[x,water-.55,z];
   face([a,b,foot(b),foot(a)],'354649');
  }
 }
 return rows;
}

// Two split remnants of the sill have settled into the outer shoulder.
// Let the broken ends follow different fibres instead of sawing them flat.
function driftwood(face,rows,start,end,k,width){
 const colours=['55453a','7b573b','a2794e','8e6442','623f30'];
 let last;
 for(let i=start;i<=end;i++){
  const [x,h,z]=rows[i][k];
  const at=(u,v,chop)=>[x+width*u,h+width*v,z+(i===end?chop:i===start?-.038:0)];
  const row=[at(-.91,-1.63,0),at(-1,.24,.089),at(-.57,.74,.026),
   at(.24,.87,.191),at(.87,.39,.048),at(.91,-1.63,-.018)];
  if(last)for(let j=0;j<5;j++)face([last[j],row[j],row[j+1],last[j+1]],colours[j]);
  if(i===start||i===end)face(row,'b08c57');
  last=row;
 }
}

// Lichen lies on individual facets, so even the sloping fragments have
// a buried root. Reserve the light flecks for a few sheltered creases.
function moss(face,rows,i,k,seed){
 const a=rows[i][k],b=rows[i+1][k],c=rows[i+1][k+1];
 const spot=(t,u,h)=>{
  const p=interp(interp(a,b,t),c,u);
  p[1]+=h;
  return p;
 };
 for(let j=0;j<5;j++){
  const t=.48+.31*cos(seed*1.93+j*2.713),u=.29+.22*sin(j*7+seed);
  const mid=spot(t,u,.052+.031*cos(j*2.54));
  const rim=Array.from({length:6},(_,n)=>{
   const angle=1.0472*n+seed,span=.79+.23*sin(j+n*2.912);
   return spot(t+.241*span*cos(angle),u+.19*span*sin(angle),-.024);
  });
  for(let n=0;n<6;n++)face([rim[n],rim[(n+1)%6],mid],['637b43','819548','a4aa61','759158'][j%4],
   0,.946+.219*cos(n*1.33+seed));
 }
}

export function buildDewSill(o,sill){
 riverWall(o,sill,true);
 const {face}=carpentry(sill),west=bank(o,face,-1),east=bank(o,face,1);
 for(let i=1;i<cuts.length;i++){
  const a=west[i-1][0],b=east[i-1][0],c=west[i][0],d=east[i][0];
  const wet=(u,v)=>{
   const p=interp(interp(a,b,u),interp(c,d,u),v);
   p[1]+=.008;
   return p;
  };
  face([a,b,d,c],i===6||i===11?'679795':'40727a',0,.991+.084*cos(3.19*i));
  if(i===4||i===5||i===9||i===12||i===13){
   const u=.48+.24*sin(i*1.52);
   face([wet(u,.09),wet(u+.083,.39),wet(u-.158,.89),wet(u-.031,.327)],'a1bdb1');
  }
 }
 driftwood(face,west,3,6,7,.118);
 driftwood(face,east,8,10,5,.092);
 for(const [i,k] of [[2,5],[4,5],[6,6],[8,6],[9,5]])moss(face,west,i,k,i*.98);
 for(const [i,k] of [[4,7],[6,6],[7,6],[10,6],[11,5]])moss(face,east,i,k,i*1.18);
}
