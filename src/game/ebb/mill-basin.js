import {carpentry} from './festival-joinery.js';
import {pumpDrain,pumpDepth,pumpWest,pumpEast} from './mill-yard.js';
import {casing} from './mill-hull.js';
import {ebbEstuarySurface} from './depth.js';

const {abs,sin,cos,max,min,PI}=Math;
const tide=ebbEstuarySurface;
const north=pumpDrain[0][1],south=pumpDrain[10][1];
const clamp=t=>max(0,min(1,t));

// The two banks are y-monotone. Never interpolate across a turn in
// either wall, a lip of the ramp or a corner of the old navigation floor.
const east=pumpDrain.slice(1,11);
const west=[pumpDrain[0],...pumpDrain.slice(11).toReversed()];
function bank(line,y){
 const i=max(1,line.findIndex(q=>q[1]>=y));
 const a=line[i-1],z=line[i];
 return a[0]+(z[0]-a[0])*clamp((y-a[1])/(z[1]-a[1]));
}
const rows=()=>{
 const all=[...pumpDrain.map(q=>q[1]),36.12,36.12+1.93/.365,50.4-1.93/.365,50.4];
 for(let y=north;y<south;y+=.352)all.push(y);
 return [...new Set(all)].sort((a,b)=>a-b);
};

const sand=['302f2a','4d4536','60533e','7e6641','978055','8e714b','785d3f','544433','382e25'];
const silt=['1d302e','2c4943','405d53','5c7560','827f62','6d745d','547264','38584c','1b3532'];
const grades=sand.map((dry,j)=>{
 const a=parseInt(dry,16),z=parseInt(silt[j],16);
 return Array.from({length:13},(_,i)=>[16,8,0].map(k=>
  Math.round(((a>>k)&255)*(1-i/12)+((z>>k)&255)*i/12).toString(16).padStart(2,'0')).join(''));
});

// Long slopes meet a scoured, paler channel in the rock. A broad
// crescent of wet silt is revealed below the previous high water mark.
export function scouredBed(b){
 const {face}=carpentry(b);
 const lines=rows().map(y=>{
  const x=bank(west,y)+.019,z=bank(east,y)-.019,level=pumpDepth(y)+.007;
  const wave=sin(y*.87)*.056+.023*sin(y*2.55);
  const at=(k,up=0)=>[x+(z-x)*k,level+up,y];
  return {y,level,at,path:[0,.053,wave*.46+.19,wave*.73+.283,wave+.374,wave+.65,
   wave*.73+.73,wave*.52+.814,.962,1]};
 });
 for(let i=1;i<lines.length;i++){
  const a=lines[i-1],z=lines[i];
  for(let j=0;j<grades.length;j++){
   const l=(a.level+z.level)*.5,bank=abs(.5-(a.path[j]+a.path[j+1])*.5);
   const grain=.086*cos(a.y*2.57-j*2.3)+.09*sin(j+a.y*.96);
   const damp=clamp((tide+.39-l+.86*bank+grain)/1.24);
   const c=grades[j][Math.round(12*damp*damp*(3-2*damp))];
   face([a.at(a.path[j]),z.at(z.path[j]),z.at(z.path[j+1]),a.at(a.path[j+1])],c,0,
    .92+.057*sin(a.y*1.72+j*.45)+.031*cos(j*6.87));
  }
  if(a.level<tide){
   for(const [origin,spread,head,tail] of [[.856,.064,40.31,42.87],[.792,.12,43.66,46.92],[.18,-.036,41.19,45.44]]){
    const stroke=(q,k)=>{
     const t=clamp((q.y-head)/(tail-head)),v=sin(t*PI);
     return q.at(origin-spread*v+.011*cos(t*9.3)+.012*v*k,.006);
    };
    if(a.y>head&&z.y<tail)face([stroke(a,0),stroke(a,1),stroke(z,1),stroke(z,0)],'9d9e76');
   }
  }
 }
}

// A weathered wet/dry transition follows the previous water level, not
// a painted line that slopes with the new route. The wall itself recedes
// under the lip, leaving grazing light at the cut edge.
function bankFace(b,line,side){
 const {face}=carpentry(b);
 const section=y=>{
  const ledge=bank(line,y),stain=.065*sin(y*1.6)+.033*sin(y*4.14);
  const at=(w,h)=>[ledge+side*w,h,y];
  return [at(.048,-2.12),at(.108,-1.76+stain),at(.093,tide-.18+stain),
   at(.085,tide-.043+stain),at(.096,tide+.044+stain),at(.118,-.571+stain*1.3),
   at(.136,-.307+stain),at(.179,-.164),at(.18,.017),at(-.26,.039)];
 };
 const colours=['243a3b','35574f','587662','949568','584f3b','67573e','463929','997547','65513a'];
 const stops=rows();
 for(let i=1;i<stops.length;i++){
  const y=stops[i],a=section(stops[i-1]),z=section(y);
  for(let k=0;k<colours.length;k++){
   face([a[k],a[k+1],z[k+1],z[k]],colours[k],0,.89+.07*sin(y*1.47+k*.71)+.042*cos(y*4.383));
  }
 }
}

// One asymmetric earthen spill, much higher at the head than at the
// foot, cuts across the old north-south grid. Its profile survives a
// camera change without a row of posts at the edge of the path.
export function retainingBank(b){
 const {face}=carpentry(b);
 casing(b,pumpWest,[[-2.11],[-.84,'334248'],[-.2,'714d38'],[.04,'48372f']]);
 casing(b,pumpEast,[[-2.11],[-.79,'345651'],[-.31,'6e4936'],[.04,'473332']]);
 bankFace(b,west,1);bankFace(b,east,-1);
 const f=(x,y,h)=>[x,h,y];
 const ridge=[
  [235.04,38.26,.13,238.81,37.12,.26],
  [234.93,39.42,.51,236.42,39.08,1.37],
  [234.57,42.01,1.07,235.61,41.96,2.64],
  [234.49,43.99,.789,235.17,43.77,2.19],
  [234.46,45.20,.183,235.15,45.22,1.38],
  [235.03,46.95,.102,235.77,46.91,.83],
  [235.52,48.46,.087,236.68,48.21,.33],
  [236.88,49.79,.051,237.69,49.29,.064]
 ].map(([x,y,h,u,z,l])=>[f(x,y,.03),f(x,y,h),f(u-.15,z,l),f(u,z,l*.95),
   f(u,z,l*.73),f(u,z,.03)]);
 for(let i=1;i<ridge.length;i++){
  const p=ridge[i-1],z=ridge[i];
  for(const [j,c] of ['3b3531','5f503b','b4894e','765637','393129'].entries())
   face([p[j],p[j+1],z[j+1],z[j]],c);
 }
 // The east lining curves in toward a broad, scalloped spill mouth.
 const shell=[[244.22,39.89,.15],[244.62,40.91,1.13],[246.51,43.42,2.14],
  [246.53,45.37,1.79],[245.93,46.65,1.10],[245.92,47.48,.74],[244.85,49.03,.09]];
 for(let i=1;i<shell.length;i++){
  const section=([x,y,h])=>[f(x,y,.04),f(x,y,h*.79),f(x+.24,y,h),f(x+.69,y,h*.87),f(x+.61,y,.04)];
  const a=section(shell[i-1]),z=section(shell[i]);
  for(const [j,c] of ['403930','9f7545','765738','45352b'].entries())
   face([a[j],a[j+1],z[j+1],z[j]],c);
 }
 // The spout is socketed into the sloping wall. A scalloped bronze
 // collar stays visible after drawdown and encloses a dark, wet slot.
 const collar=(k,r,x)=>[246.491-x,1.036+.398*sin(k)*r,44.35+.963*cos(k)*r];
 for(let k=0;k<32;k++){
  const u=PI*k/16,v=PI*(k+1)/16;
  for(const [a,w,z,d,c] of [[1.073,-.204,1,.086,'4c4433'],[1,.086,.91,.136,'bd9858'],
   [.91,.136,.773,.147,'6a5c3a'],[.773,.147,.706,.031,'41544a'],[.706,.031,0,.031,'1c2725']])
   face([collar(u,a,w),collar(v,a,w),collar(v,z,d),collar(u,z,d)],c);
 }
}

// There is only one source, in the raised bank to the east. Removing
// the head of water stops the fall. The damp throat remains exposed.
function cascade(b){
 const {face}=carpentry(b);
 const wall=(a,k)=>{
  const w=1-k*k,stream=sin(8*k+6*a)*.046*a;
  return [246.462-(2.028+.198*w)*a,1.036+.088*w+stream-2.324*a*a,44.35+k*(.64+.47*a)+.141*a*a];
 };
 const rope=[-1,-.917,-.79,-.621,-.33,-.17,.31,.52,.71,.932,1];
 const ink=['b4c3a3','7ca18e','558776','386359','699682','487d71','517969','336359','617c69','96ae98'];
 for(let k=0;k<ink.length;k++){
  const u=rope[k],v=rope[k+1];
  for(let i=0;i<14;i++){
   const a=i/14,z=(i+1)/14;
   face([wall(a,u),wall(z,u),wall(z,v),wall(a,v)],ink[k],.069,.81+.126*cos(12*a+k*.85));
  }
 }
}

function breakWater(b){
 const {face}=carpentry(b);
 for(let i=0;i<32;i++){
  const mark=(k,r,h=.018)=>{
   const u=k*PI/16;
   return [cos(u)*r*(.82+.09*sin(5*u+.45)),h+.008*cos(u*3+.38)*r,sin(u)*r*1.51];
  };
  const inner=.394+.07*sin(1.166*i),outer=.778+.138*cos(2.6*i);
  face([mark(i,.12),mark(i+1,.12),mark(i+1,inner),mark(i,inner)],'43655c',.041);
  face([mark(i,inner),mark(i+1,inner),mark(i+1,outer),mark(i,outer)],'719783',.062);
  if(i>22||i<4||i%8===0)continue;
  face([mark(i,1.041),mark(i+1,1.041),mark(i+1,1.091),mark(i,1.091)],'b4c9ae',.118);
 }
}

export function mountBasin(make){
 make('MillCutBanks',retainingBank);
 const bed=make('RevealedPumpBed',scouredBed,false);
 const fall=make('LiveSpill',cascade),eddy=make('SpillEddy',breakWater);
 eddy.position.set(244.38,tide,44.35);
 return (p,t,open,still)=>{
  bed.visible=open;
  fall.visible=eddy.visible=!open;
  const wave=still?0:sin(t*3.9);
  eddy.scale.set(1+.14*wave,1,1+.059*wave);
  fall.scale.y=1+.024*wave;fall.position.y=1-fall.scale.y;
  return [];
 };
}
