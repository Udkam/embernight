import {courts} from './courts.js';
import {rootField} from './spring-scroll-land-roots.js';
import {upliftField} from './spring-scroll-uplands.js';

// The moving window has a fixed engine origin. Only the page address
// changes when an accepted step crosses a seam. Probes never advance it.
export const scrollSize=48;
const {abs,min,max,sin,cos,floor,hypot,imul}=Math;
const half=scrollSize/2,anchorX=319,anchorZ=-137;
const page=x=>floor((x+half)/scrollSize);
export function scrollPage(state,x,z){
 const u=x-anchorX,v=z-anchorZ,i=page(u),j=page(v);
 return {i:state.i+i,j:state.j+j,dx:u-i*scrollSize,dz:v-j*scrollSize};
}
const sat=x=>max(0,min(1,x));
function ease(a,b,x){
 const t=sat((x-a)/(b-a));
 return t*t*(3-2*t);
}

// A spine's footprint is a capsule. Rendered spurs, hard rock and the
// water stain all use the very same two endpoints and radius.
function spine(x,z,u,v,r,h){
 const dx=u-x,dz=v-z;
 return {x,z,dx,dz,r,h,length2:dx*dx+dz*dz};
}
const court=courts.Landscape.props.map(([x,z,r])=>spine(x,z,x,z,r,0));
const ferry=[
 spine(-15.5,-5.9,-10.4,-15.1,3.41,6.8),
 spine(10.4,-16.4,15.4,-13.8,2.17,4.21),
 spine(12.6,8.4,15.1,14.9,3.13,3.26),
 spine(-14.4,13.2,-9.8,10.5,1.86,2.89)
];
const inlet=[spine(-14,7.1,-10.1,14.2,3.4,4.9),spine(7.1,-14.8,14.6,-9.2,2.68,6.07)];
export function scrollSpines(seed,i,j){
 if(i===0&&j===-1)return court;
 if(i===0&&j===0)return ferry;
 if(i===1&&j===0)return inlet;
 // The two shoulders may form a pass, shift into a crescent or taper
 // to an open plain. Keep the centres and shared edges clear for travel.
 let n=imul(i,0x45d9f3b)^imul(j,0x27d4eb2d)^imul(seed,0x343fd);
 function next(){
  n=imul(n^(n>>>16),0x7feb352d);n=imul(n^(n>>>15),0x846ca68b);
  n=(n^(n>>>16))+13|0;
  return (n>>>0)/4294967296;
 }
 const out=[],start=floor(next()*4),count=1+floor(next()*3);
 for(let k=0;k<count;k++){
  const corner=(start+k*3)%4,sx=corner<2?1:-1,sz=corner%2?1:-1;
  const a=6.1+4.1*next(),b=13.1+2.7*next(),c=4.8+6*next();
  const blade=next(),r=1.52+1.96*next();
  out.push(spine(sx*a,sz*b,sx*(b-1.2*blade),sz*c,r,2.14+5.6*blade));
 }
 return out;
}
// Pick by centreline length, retaining the earlier ridge on a tie.
// The ferry, the ford and the painter's screen are never candidates.
export const passHalfWidth=1.6;
export function scrollRidge(seed,i,j,spines){
 if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j)||max(abs(i),abs(j))<2)return null;
 const rocks=spines||scrollSpines(seed,i,j);
 let index=0;
 for(let k=1;k<rocks.length;k++)if(rocks[k].length2>rocks[index].length2)index=k;
 const a=rocks[index],length=Math.sqrt(a.length2),ux=a.dx/length,uz=a.dz/length;
 return {i,j,index,x:i*scrollSize+a.x+.5*a.dx,z:j*scrollSize+a.z+.5*a.dz,
  ux,uz,nx:-uz,nz:ux,r:a.r,h:a.h,length};
}
// Cutting a capsule across its middle leaves two flat faces. Near a lip
// the closest point can be the corner, not the infinite plane of the cut.
// The very shortest spines end in a cap before they reach that plane.
function cutDistance(a,x,z,gap){
 const along=abs(x*a.ux+z*a.uz-a.length*.5),lip=passHalfWidth-along;
 if(lip<=0){
  if(gap<=0)return max(gap,lip);
  const end=a.length*.5;
  if(end>=passHalfWidth||end+(along-end)*a.r/(gap+a.r)>=passHalfWidth)return gap;
 }
 const skirt=max(0,passHalfWidth-a.length*.5);
 const edge=Math.sqrt(a.r*a.r-skirt*skirt);
 return hypot(lip,max(0,abs(x*a.nx+z*a.nz)-edge));
}
function clearance(spines,u,v,cut){
 let nearest=4;
 for(const a of spines){
  const x=u-a.x,z=v-a.z,t=a.length2?sat((x*a.dx+z*a.dz)/a.length2):0;
  const dx=x-t*a.dx,dz=z-t*a.dz;
  const gap=Math.sqrt(dx*dx+dz*dz)-a.r;
  nearest=min(nearest,cut&&spines[cut.index]===a?cutDistance(cut,x,z,gap):gap);
 }
 return nearest;
}

const moorings=[[0,8],[6.2,-12.7],[17.5,-7.2],[33,-14.2],[19,-27.5]];
const uplands=upliftField(scrollSize,scrollRidge);
const feet=rootField(scrollSize,scrollRidge,scrollSpines);
export const scrollRoots=feet.owned;
// One navigable reach at the ferry. North of the invitation the river
// dries into the paper, and its bed turns again beyond the master.
export function scrollChannel(seed,z){
 const b=z+12;
 const ferry=3.05+1.28*sin(.232*b)+.58*sin(.393*b-.35);
 const away=ease(0,23,max(z-2,-21-z));
 if(!away)return ferry;
 const phase=(seed&1023)*.017;
 const far=11.63*sin(.063*z+.41*phase)+4.1*cos(.153*z-.37)+8.3*sin(.0271*z+phase);
 return ferry+away*(far-ferry);
}

// The northward streamline and its normal are common to a whole row.
// Mesh surveys evaluate them once. Footsteps can still sample any point.
export function scrollReach(seed,z){
 const mid=scrollChannel(seed,z),b=z+12;
 const phase=(seed&1023)*.017;
 const away=ease(0,23,max(z-2,-21-z));
 const slope=away?(scrollChannel(seed,z+.01)-mid)*100:
  .29696*cos(.232*b)+.22794*cos(.393*b-.35);
 const width=1.63+.37*sin(.214*b+1.23)+.81*ease(7,1,abs(b+5))+
  away*(1.4+1.73*sin(.117*z-.53*phase)+.56*cos(.362*z));
 return {mid,width:max(.91,width),slope,normal:1/Math.sqrt(1+slope*slope)};
}

// Depth is a signed distance to the wet fringe. The invitation, the
// crossing, footsteps and the relief map sample this same drainage.
function river(x,z,phase,{mid,width,slope,normal}){
 let depth=width-abs(x-mid)*normal,dx=-slope,dz=-1,lake=-Infinity;
 let stain=1-ease(.12,3.2,-depth);
 // The eastern wash swings around the upstream shoulder, narrows at
 // the animal's crossing and fans into a shallow, split estuary.
 if(x> -4&&x<86){
  const a=x-28,delta=ease(4,24,a)*ease(50,25,a);
  const bed=-12+.42*a+1.46*sin(.132*a)+.64*sin(.227*a);
  const grade=.42+.19272*cos(.132*a)+.14528*cos(.227*a);
  const bank=(z-bed)/Math.sqrt(1+grade*grade);
  const reach=ease(-3,3,x-mid)*ease(85,54,x);
  const broad=1.07+4.86*delta+.34*sin(.29*a)+.42*ease(-4,-18,a);
  const shoal=delta*max(0,2.74-abs(bank+.7*cos(.32*x)));
  const wet=broad-abs(bank)-1.81*shoal-6.8*(1-reach);
  stain=max(stain,reach*(1-ease(.11,2.63,-wet)));
  if(wet>depth){depth=wet;dx=-1;dz=-grade;}
 }
 // Tributary on the western floodplain. It goes dry between two
 // gravel bars before joining the main reach below the landing.
 if(x<8&&x> -94){
  const arm=z-18.9+.266*x-7.42*sin(.096*x-.2)-1.68*cos(.237*x);
  const reach=ease(-94,-63,x)*ease(7,0,x);
  const spur=1.65+.71*sin(.171*x)-abs(arm)*.81;
  const wet=spur-4*(1-reach)-3.1*ease(13,2,abs(x+37));
  stain=max(stain,.87*reach*(1-ease(.09,2.78,-spur)));
  if(wet>depth){depth=wet;dx=1;dz=-.266+.71232*cos(.096*x-.2)-.39816*sin(.237*x);}
 }
 // Beyond the named reaches, basin contours pinch to ravines or widen
 // to lakes. A second, slower field controls which old beds still flow.
 // Nothing repeats or restarts at a page coordinate.
 const reach=ease(34,61,hypot(x,z+7));
 if(reach){
  const u=.071*x+.049*z+phase,v=.054*z-.039*x+.37*phase;
  const m=u+.62*cos(v),n=v+.39*sin(u),w=.153*x-.114*z+.84*sin(.111*z);
  const basin=sin(m)+.89*sin(n)+.241*sin(w);
  const fill=.61*cos(.044*z-.032*x-phase)+.39*sin(.028*x+.058*z);
  const dike=abs(basin-.12);
  const ribbon=(.128+.065*sin(.154*x+.093*z)-dike)*9;
  const pool=(-1.02-basin+.56*fill)*6;
  lake=pool-10*(1-reach);
  const wet=max(ribbon-4.4*ease(.27,-.38,fill),pool)-10*(1-reach);
  stain=max(stain,reach*(.39+.47*ease(-.41,.24,fill))*(1-ease(.01,.41,dike)));
  if(wet>depth){
   depth=wet;
   const a=cos(m)+.3471*cos(n)*cos(u),b=.89*cos(n)-.62*cos(m)*sin(v);
   dx=.049*a+.054*b+.241*cos(w)*(-.114+.09324*cos(.111*z));
   dz=-.071*a+.039*b-.036873*cos(w);
  }
 }
 const len=hypot(dx,dz)||1;
 return {depth,stain,lake,flow:{x:dx/len,z:dz/len}};
}
// Coordinates here are continuous metres, never camera or page UVs.
// The wet line meanders across both sides of every page edge. Protect a
// white landing in every leaf and a shoulder beyond the handprint ford.
export function scrollBed(seed,x,z,spines,reach){
 const i=page(x),j=page(z),u=x-i*scrollSize,v=z-j*scrollSize;
 const gap=clearance(spines||scrollSpines(seed,i,j),u,v);
 const bank=feet.gap(seed,i,j,x,z),free=min(gap,bank);
 const wall=1-ease(-.6,4,gap),yard=max(abs(x)-21,abs(z+48)-17);
 const lift=ease(0,6,yard),phase=(seed&1023)*.017;
 const bed=river(x,z,phase,reach||scrollReach(seed,z));
 const brush=.71*sin(.94*z+.48*x)+.29*cos(1.76*x-.31*z)+.28*sin(.63*x-.45*z);
 let dry=u*u+v*v;
 // A visitor on a distant leaf still needs dry land. Draw that refuge
 // out into a tapered bar, without stamping a round hole into each lake.
 if(dry<121&&(i||j)){
  const drift=(imul(i,37)^imul(j,61)^seed)&7;
  const tx=cos(.79*drift),tz=sin(.79*drift);
  const a=u*tx+v*tz,b=v*tx-u*tz;
  const arm=max(-1.63,min(4.12,a+.35*brush))*ease(121,49,dry);
  dry=min(dry,(a-arm)**2+(b-.153*arm*brush)**2+.21*arm*arm);
 }
 if(x>=-4&&x<38&&z>=-32&&z<=13)
  for(const [a,b] of moorings)dry=min(dry,(x-a)**2+(z-b)**2);
 const hill=uplands(seed,x,z,i,j,bed.lake);
 const high=ease(.06,2.9,hill);
 const rock=max(wall*(.38+.36*ease(-.6,.96,brush)+.26*ease(1.2,-.9,gap)),
  high*(.47+.14*brush),(.84+.1*brush)*(1-ease(-.55,2.2,bank)));
 const dryBank=hypot(.814*x+.19*(z+48),z+48)+1.31*brush;
 const entry=ease(12,27,dryBank);
 const depth=min(bed.depth-3.68*(1-entry),Math.sqrt(dry)-2.34,free-.52,
  hill>0?.53/hill-1.24:Infinity);
 const water=ease(-.36,.39,depth);
 const stain=max(bed.stain,1-ease(.1,2.62,-depth));
 const ink=max(water,ease(4,12,dry)*(.668*stain+.31*rock)*(.263+.737*entry));
 const roll=.162*sin(x*.157+cos(.116*z)+phase)+.139*cos(.249*z-.081*x+phase);
 const ridge=.21+.175*sin(.252*x+.164*z+phase)+.084*cos(.169*x-.29*z);
 // Do not add a second steep slope beneath an existing outcrop.
 const plane=lift*ease(2,6,hypot(x,z-8))*(.041+roll+ridge+.036*sin(.417*x+.368*z)
   +max(1.26*wall,hill)-.262*stain-.079*water);
 return {floor:plane===0?0:plane,clearance:free,water,ink,rock,depth,flow:bed.flow,
  kind:free<0?'rock':water>0?'water':rock>.31?'bank':yard<=0?'court':'paper'};
}

// The renderer divides each one-metre square along the NW–SE diagonal.
// Interpolate those same three heights under a foot, including at a seam.
export function scrollAt(state,x,z){
 const a=floor(x),b=floor(z),u=x-a,v=z-b;
 const {seed,pass}=state,i=page(x),j=page(z),spines=scrollSpines(seed,i,j);
 const q=scrollBed(seed,x,z,spines);
 // Only the solid rock parts. The printed floor and all four integer
 // vertices supporting a foot stay exactly where they were before.
 if(pass?.sides===3&&pass.i===i&&pass.j===j&&q.clearance<4){
  const cut=scrollRidge(seed,i,j,spines);
  if(cut){
   q.clearance=min(feet.gap(seed,i,j,x,z),clearance(spines,x-i*scrollSize,z-j*scrollSize,cut));
   if(q.kind==='rock'&&q.clearance>=0)q.kind='bank';
  }
 }
 if((u||v)&&!(abs(x)<=21&&abs(z+48)<=17)){
  const h=(dx,dz)=>scrollBed(seed,a+dx,b+dz,spines).floor;
  q.floor=h(0,0)*(1-max(u,v))+h(1,1)*min(u,v)+abs(u-v)*(u>v?h(1,0):h(0,1));
 }
 return q;
}
export function scrollSample(state,x,z){
 return scrollAt(state,scrollSize*state.i+(x-anchorX),scrollSize*state.j+(z-anchorZ));
}
export function scrollSupport(q,r,foot,state){
 if(!state?.inside||!Number.isSafeInteger(state.i)||!Number.isSafeInteger(state.j)||
   !Number.isFinite(q.x)||!Number.isFinite(q.y)||!Number.isFinite(r)||r<0)return false;
 const a=scrollSample(state,q.x,q.y);
 if(a.clearance<r-.00005||!Number.isFinite(a.floor)||abs((foot.floor??0)-a.floor)>.49)return false;
 q.floor=a.floor;
 return true;
}
