import {carpentry} from './festival-joinery.js';
import {mark} from './morning-vale-relief.js';
import {ebbEstuarySurface} from './depth.js';

const {cos,sin,PI,hypot}=Math;
const foot=ebbEstuarySurface-.27;
const slate=['385d6d','446674','385b65','51727a','537784','728d8e','94a89a'];
const ledges=[[0,1,.06],[.27,.81,.2],[.38,.64,.03],[.43,.78,.12],
 [.76,.61,.18],[.81,.68,.36],[.97,.41,.78]];
const shoal=[[0,1,.09],[.57,.77,.31],[.94,.51,.68]];

// Tilt the bedding above a broad wet toe. Two bands project over the
// eroded faces below them. The cap leans independently of the footprint.
function crag(b,x,z,rx,rz,top,lean,seed){
 const {face}=carpentry(b),low=top<2.3,n=low?7:9,layers=low?shoal:ledges;
 const offset=.17*rz*cos(seed*2.31);
 const cap=mark(b,[x+lean,top,z+offset],1,.09*sin(seed),1,.12);
 const rows=Array.from({length:n},(_,i)=>{
   const a=2*PI*i/n+seed*.63,fold=.88+.101*sin(3*a+seed)+.083*cos(5*a+seed);
   const nx=cos(a),nz=sin(a),split=.89+.097*sin(a-seed*.42);
   return layers.map(([t,r,up],j)=>{
     const lip=fold*r+.034*sin(a*3+j*1.39+seed);
     const k=t*(1+.23*(1-t)*sin(2*a+seed));
     const h=foot+(top-foot)*k*split;
     const p=[x+lean*k+rx*lip*nx,h,z+offset*k+rz*lip*nz];
     return mark(b,p,1,nx*(1-.61*up),up,nz*(1-.61*up));
   });
 });
 for(let i=0;i<n;i++){
   const a=rows[i],c=rows[(i+1)%n];
   for(let j=1;j<layers.length;j++){
     face([a[j-1],c[j-1],c[j],a[j]],slate[j-1],0,.92+.076*sin(seed+i*3));
   }
   face([a.at(-1),c.at(-1),cap],slate[5+i%2]);
 }
}

// West cliff, looking from the ferry. The outside profile and the lip of
// the sea cave have separate fracture lines, in X / height at Z = -130.
// Both feet run underwater. Nothing spans the mouth below the stone lintel.
const windowRim=[
 [195.8,foot,199.95,foot],[196.5,1.34,200.38,.83],[196.03,2.62,200.11,2.24],
 [196.56,4.98,200.53,3.08],[196.42,6.17,200.29,3.92],[197.86,7.46,200.98,5.07],
 [199.6,8.34,201.13,5.64],[200.26,8.13,202.41,6.33],[201.84,8.56,203.33,6.21],
 [203.15,7.74,204.36,5.86],[205.83,7.32,205.28,5.19],[207.18,6.16,205.61,4.45],
 [207.49,4.91,205.42,3.72],[208.67,3.89,206.15,2.29],[209.03,2.17,205.97,.93],
 [210.17,foot,206.6,foot]
];
// Radius toward the opening, depth, slope along the rim and front normal.
// Follow the oblique sightline through both mouths, including the rear lip.
const courses=[[0,0,.64,.35],[.22,1.39,.23,.83],[.29,.93,.09,.75],
 [.48,1.74,.12,1],[.78,1.31,-.21,.85],[1,.61,-.62,.43],
 [1.035,-.46,-1,.09],[.957,-2.15,-1,-.14],[1,-3.6,-.64,-.5],
 [.73,-4.47,-.23,-.8],[.33,-4.84,.16,-1],[0,-3.71,.7,-.52],
 [-.041,-1.92,.97,-.06]];
const tones=[5,2,4,3,2,1,0,1,2,3,4,5,6];
function windowCliff(b){
 const {face}=carpentry(b);
 const ribs=windowRim.map(([x,y,u,h],i)=>{
   const d=hypot(x-u,y-h),nx=(x-u)/d,ny=(y-h)/d;
   return courses.map(([r,z,tilt,nz],j)=>{
     const depth=z+.26*cos(2.381*i)+.17*sin(i*1.34+j*.73);
     const p=[x+(u-x)*r+.43*depth,y+(h-y)*r,-130+depth];
     return mark(b,p,1,nx*tilt,ny*tilt,nz);
   });
 });
 for(let i=1;i<ribs.length;i++){
   const a=ribs[i-1],c=ribs[i];
   for(let j=0;j<courses.length;j++){
     const k=(j+1)%courses.length;
     face([a[j],c[j],c[k],a[k]],slate[tones[j]],0,.91+.073*sin(i+j));
   }
 }
}

// A single broken bed runs away from the cave behind the drying house.
// Each section is transverse to the crest, with a ledge on its sunward
// face and a longer eroded slope towards the back.
const profile=[[1,0,.11],[.73,.32,.23],[.51,.46,.06],[.62,.52,.14],
 [.49,.69,.22],[.22,.77,.49],[.26,.91,.23],[0,1,.94],
 [-.29,.89,.67],[-.42,.7,.13],[-.78,.38,.56],[-.91,0,.12]];
export function incline(b,spine){
 const {face}=carpentry(b);
 const rows=spine.map(([x,z,h,w],i)=>{
   const a=spine[Math.max(i-1,0)],c=spine[Math.min(i+1,spine.length-1)];
   const dx=c[0]-a[0],dz=c[1]-a[1],d=hypot(dx,dz),nx=-dz/d,nz=dx/d;
   return profile.map(([r,t,up],j)=>{
     const breadth=w*r*(1+.103*sin(i*2.46+j*.59));
     const y=foot+(h-foot)*t*(1+.18*(1-t)*sin(1.35*i+j*.25));
     const side=(r<0?-1:1)*(1-.87*up);
     return mark(b,[x+nx*breadth,y,z+nz*breadth],1,nx*side,up,nz*side);
   });
 });
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],c=rows[i];
   for(let j=1;j<profile.length;j++){
     face([a[j-1],c[j-1],c[j],a[j]],slate[Math.min(j,profile.length-j)-1]);
   }
 }
 for(const i of [0,rows.length-1]){
   const [x,z,h]=spine[i],centre=mark(b,[x,(h+foot)*.5,z],1,0,.29,.83);
   const p=rows[i];
   for(let j=1;j<p.length;j++)face([p[j-1],p[j],centre],slate[2]);
   face([p.at(-1),p[0],centre],slate[0]);
 }
}

function west(b){
 windowCliff(b);
 crag(b,198.2,-119.34,5.37,6.41,6.14,-1.16,5);
 crag(b,201.18,-122.8,3.64,4.23,3.25,-1.49,2);
 incline(b,[
   [206.59,-132.86,5.68,1.43],[207.06,-134.16,5.75,1.81],
   [207.58,-135.48,6.38,2.34],[207.52,-136.74,6.33,2.81],
   [208.45,-138.52,6.71,3.92],[209.53,-139.71,6.52,4.07],
   [210.76,-141.46,5.08,4.53],[211.14,-142.41,5.27,3.86],
   [212.14,-143.45,4.61,3.93],[213.61,-144.36,4.32,3.61],
   [214.54,-145.61,3.11,3.14],[215.96,-146.37,2.34,2.74],
   [216.73,-147.19,1.56,1.65],[218.56,-147.69,.64,1.22]
 ]);
 crag(b,210.58,-135.22,2.16,3.51,1.42,.63,4);
 crag(b,216.96,-147.8,3.48,2.85,1.89,-.63,7);
 crag(b,221.97,-147.12,1.23,1.45,.62,-.39,8);
 crag(b,231.28,-146.54,2.71,2.84,1.32,.77,3);
}

function north(b){
 // The elder has its own stone foot at Z -166. Each headland descends
 // through the water before the open pass. The first slope reads in
 // profile from the pool, the second from the ferry beyond the mill.
 incline(b,[
   [232.53,-150.57,-1.24,.42],[233.47,-151.18,.55,.91],
   [234.50,-151.76,1.45,1.5],[235.61,-152.51,2.1,1.9],
   [236.10,-153.05,3.94,2.46],[236.52,-153.44,4.56,2.79],
   [237.01,-153.83,5.94,3.17],[237.71,-154.27,6.15,3.61],
   [238.22,-154.44,6.62,3.49],[238.88,-154.68,6.61,3.54],
   [239.16,-154.72,5.41,3.58],[239.91,-154.93,4.92,3.26],
   [240.19,-155.16,4.1,3.27],[240.73,-155.18,4.02,3.16],
   [241.23,-155.54,2.47,2.77],[241.98,-155.98,1.87,2.29],
   [242.96,-156.21,1.51,1.66],[244.27,-156.64,.62,1.81],
   [245.12,-156.86,.68,1.33],[246.24,-157.14,-.27,.98],
   [246.83,-157.27,-.98,.58],[247.36,-157.49,-1.26,.33]
 ]);
 incline(b,[
   [273.72,-158.73,-1.24,.42],[274.48,-158.84,-.83,.61],
   [275.91,-158.68,-.29,.94],[276.82,-158.97,.32,1.13],
   [277.91,-159.19,.39,1.61],[279.31,-159.43,.87,2.10],
   [280.04,-159.51,1.25,2.57],[281.35,-159.63,1.59,2.91],
   [282.13,-159.74,2.05,3.09],[282.50,-159.68,3.26,3.29],
   [283.40,-159.44,3.61,3.57],[284.47,-159.16,4.97,3.63],
   [285.27,-158.76,5.22,4.08],[285.77,-158.39,5.17,3.91],
   [286.51,-157.94,6.14,4.09],[287.30,-157.28,7.35,4.41],
   [288.69,-156.74,7.74,4.44],[289.13,-156.17,8.55,3.86],
   [289.74,-155.11,8.48,3.63],[290.86,-153.93,7.86,4.1],
   [291.38,-152.62,6.76,3.59],[292.84,-151.88,6.1,3.44],
   [293.47,-150.79,4.17,2.91],[294.27,-150.63,3.2,2.14],
   [295.03,-149.95,1.73,1.94]
 ]);
}

const gorges=new Map([
 ['WestPeaks',[west,213,-133,22,22,9,-1.45]],
 ['NorthPeaks',[north,264,-154,33,10,9,-1.45]]
]);
export function gorgeBounds(id){
 const entry=gorges.get(id);
 if(!entry)return null;
 const [,x,z,rx,rz,top,bottom]=entry;
 return {x,z,rx,rz,top,bottom};
}
export function buildSpringGorge(id,batch){
 const entry=gorges.get(id);
 if(!entry)return false;
 entry[0](batch);
 return true;
}
