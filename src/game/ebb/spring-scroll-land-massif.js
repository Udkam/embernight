import {BufferGeometry,BufferAttribute,DynamicDrawUsage,Mesh} from '../../vendor/three.min.js';
import {scrollSize,scrollBed,scrollRidge,scrollRoots} from './spring-scroll-terrain.js';
import {scrollPerch} from './spring-scroll-land-pages.js';

import {launchAt} from './spring-scroll-launch.js';

const {max,min,cos,sin,abs,floor}=Math;
const half=scrollSize*.5,skirt=scrollSize+3;
const clamp=t=>max(0,min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t),t*t*(3-2*t));

// A pair of opposing slopes and two broken crest lines. The stations
// are deliberately close together at a change in the dip of the strata.
// Each transverse coordinate increases strictly from toe to toe. Every
// point inside the plan therefore sees a single upper surface.
// Stations between the break of the talus and the crest. Their
// spacing follows the two rock ledges, not rings of constant altitude.
const beds=[.046,.112,.203,.296,.351,.455,.562,.692,.747,.89,1];
const lines=beds.length+11,ring=2*lines+2,cols=35,capacity=ring*cols*2;

// Integer knots from the resident paper. The outer shoulder can pass a
// tile boundary. Read the same three knots of the adjacent leaf there,
// without requiring that leaf to exist in the current rendering window.
function groundSampler({i,j,seed,height}){
 const extra=new Map();
 function at(x,z){
  if(height&&abs(x)<=half+1&&abs(z)<=half+1)return height[(z+half+1)*skirt+x+half+1];
  const k=x+128*z;
  let h=extra.get(k);
  if(h===undefined){
   h=scrollBed(seed,x+i*scrollSize,z+j*scrollSize).floor+.005;
   extra.set(k,h);
  }
  return h;
 }
 return function floorAt(x,z){
  const a=floor(x),b=floor(z),u=x-a,v=z-b;
  return at(a,b)*(1-max(u,v))+at(a+1,b+1)*min(u,v)+abs(u-v)*(u>v?at(a+1,b):at(a,b+1));
 };
}

// Use the real trajectory, including the two neighbouring leaves that
// can meet a wing during its climb. This is a construction-time limit,
// independent of whether a visitor has yet approached the pass.
function flightCuts(seed,i,j,q){
 const lanes=[];
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const source=scrollRidge(seed,a,b);
  if(!source||Math.hypot(source.x-q.x,source.z-q.z)>67)continue;
  const heading=Math.atan2(source.uz,source.ux)+(source.ux<0?Math.PI:0);
  const p=scrollPerch(seed,a,b);
  for(let k=0;k<=19;k++){
   const t=.46+k*.18,fly=launchAt(heading,t);
   const x=p.x+fly.x,z=p.z+fly.z;
   if((x-q.x)**2+(z-q.z)**2>35*35)continue;
   lanes.push({tx:cos(fly.dir),tz:sin(fly.dir),x:x-i*scrollSize,z:z-j*scrollSize,
    y:p.y+fly.lift-.54,tail:k<4?2.49:3.34});
  }
 }
 return lanes;
}
function flightCeiling(lanes,x,z){
 let top=Infinity;
 for(const a of lanes){
  const dx=x-a.x,dz=z-a.z;
  if(abs(dx)>11||abs(dz)>11)continue;
  const s=dx*a.tx+dz*a.tz,cross=abs(dz*a.tx-dx*a.tz);
  const shell=max(0,cross-4.95,-s-a.tail,s-3.41);
  top=min(top,a.y+1.93*shell*shell);
 }
 return top;
}

// Between samples the rising paper can cut through a long, shallow
// stone lip. The difference of the two surfaces is piecewise linear.
// Its extrema lie at a stone corner, a paper knot, or where an edge
// crosses a horizontal, vertical or NW-SE line of the paper grid.
function fitShore(xyz,uv,ground){
 function crossing(a,b){
  const x=xyz[a],z=xyz[a+2],y=xyz[a+1];
  const dx=xyz[b]-x,dz=xyz[b+2]-z,dy=xyz[b+1]-y;
  let delta=0;
  for(let axis=0;axis<3;axis++){
   const p=axis===0?x:axis===1?z:x-z,d=axis===0?dx:axis===1?dz:dx-dz;
   for(let n=floor(min(p,p+d))+1;n<max(p,p+d);n++){
    const t=(n-p)/d;
    delta=max(delta,ground(x+t*dx,z+t*dz)+.018-y-t*dy);
   }
  }
  return delta;
 }
 function lift(k,d){
  const a=k*3+1,y=xyz[a];
  xyz[a]+=d;
  uv[k*2+1]+=xyz[a]-y;
 }
 return (a,b,c)=>{
  if(min(uv[2*a+1],uv[2*b+1],uv[2*c+1])>.64)return;
  const p=a*3,q=b*3,r=c*3,x=xyz[p],z=xyz[p+2],y=xyz[p+1];
  const dx=xyz[q]-x,dz=xyz[q+2]-z,ex=xyz[r]-x,ez=xyz[r+2]-z;
  const area=dz*ex-dx*ez;
  if(area<=0)return;
  let delta=max(crossing(p,q),crossing(q,r),crossing(r,p));
  for(let i=floor(min(x,x+dx,x+ex))+1;i<max(x,x+dx,x+ex);i++){
   for(let j=floor(min(z,z+dz,z+ez))+1;j<max(z,z+dz,z+ez);j++){
    const u=((j-z)*ex-(i-x)*ez)/area,v=((i-x)*dz-(j-z)*dx)/area;
    if(u>=0&&v>=0&&u+v<=1)
     delta=max(delta,ground(i,j)+.018-y-u*(xyz[q+1]-y)-v*(xyz[r+1]-y));
   }
  }
  if(delta>0){lift(a,delta);lift(b,delta);lift(c,delta);}
 };
}

export function mountainPage(stone){
 const g=new BufferGeometry();
 function field(key,n){
  const attr=new BufferAttribute(new Float32Array(capacity*n),n).setUsage(DynamicDrawUsage);
  g.setAttribute(key,attr);
  return attr.array;
 }
 const xyz=field('position',3),cliff=field('scrollCliff',3);
 const paint=field('color',4),uv=field('uv',2);
 field('normal',3);
 const ids=new Uint16Array(capacity*6);
 g.setIndex(new BufferAttribute(ids,1).setUsage(DynamicDrawUsage));
 const mesh=new Mesh(g,stone);
 mesh.name='ScrollMassif';
 mesh.visible=false;
 function print(data){
  const {seed,i,j,spines}=data;
  const q=scrollRidge(seed,i,j,spines);
  if(!q){mesh.visible=false;return;}
  const ground=groundSampler(data);
  const seat=fitShore(xyz,uv,ground);
  const eastward=Math.sign(q.ux),tx=eastward*q.ux,tz=eastward*q.uz;
  const x=q.x-i*scrollSize,z=q.z-j*scrollSize;
  const lanes=flightCuts(seed,i,j,q);
  let vertex=0,face=0,tipLimit=Infinity,spur,span;
  // The same bank that stops the player also controls the amount of
  // stone above it. A narrow point can carry a sloping shoulder, but
  // never a full-height needle. Follow the nearest edge on *either*
  // flank, also where a neighbour clips the outline at an angle.
  function buttress(x,z,u,v,rise){
   let width2=25;
   for(const a of spur.edges){
    const dx=x-a.x,dz=z-a.z,t=clamp((dx*a.dx+dz*a.dz)*a.inv);
    const u=dx-t*a.dx,v=dz-t*a.dz;
    width2=min(width2,u*u+v*v);
   }
   // On the shorter arm a diagonal gully separates a low, complete
   // side summit from the tall divide. The groove widens downstream.
   const depth=Math.sqrt(width2);
   let bound=.29+1.43*depth+1.79*width2;
   if(u<0){
    // Follow the shoulder out from the stream before turning uphill.
    const station=-.64*u-.768*v;
    const step=smooth((station-4.45)/2.35);
    const rise=smooth((station-9.01)/4.26);
    const rib=1.46*cos(.697*u-.477*v+.91)+.51*sin(2.13*v);
    const narrow=1-smooth((span-8.77)/4.96);
    const slope=2.03+.845*station+2.45*step+17.9*rise+rib*step;
    const shoulder=3.43+.22*station+.35*cos(.56*u+.19*v);
    bound=min(bound,max(.69,mix(slope,shoulder,narrow)));
   }else{
    const along=(.64*u+.768*v)/span;
    const notch=.739+.013*sin(.83*u)-.009*cos(1.7*v);
    const shoulder=smooth((along-notch+.198)/.117);
    const cleft=smooth((along-notch+.099)/.133);
    // Flatten the crest of the outer spur and lean the upper face
    // into the main valley. There is room for one broad shoulder here.
    const spurHeight=4.31+1.82*smooth((along-notch+.007)/.112)+.32*sin(1.42*u);
    const foot=min(bound,mix(22.4-12.9*shoulder,spurHeight,cleft));
    // Below the divide, open the longitudinal face in two steps.
    // The next ridge points diagonally out across the valley. Fade
    // into the original wooded slopes before reaching the river.
    const brow=smooth((rise-5.15)/3.43)*smooth((depth-.91)/1.55);
    const flank=smooth((along-.44)/.15)*(1-smooth((along-.654)/.097));
    const gully=smooth(1-abs(u-9.38-.28*(v-4))/.51);
    const saddle=smooth(1-abs(u-10.54-.13*(v-4))/1.21);
    const crest=(.88+.12*cos(1.76*u-.89*v))*(1-.39*gully-.23*saddle);
    bound=foot+min(20.35-foot,7.56*flank*crest*brow);
    // Above the trees the skyline should fall across the slope.
    // Its first fold leans towards the stream and the second runs
    // down-valley into a lower, flatter promontory.
    const trace=(along-.548)*span+.126*cos(1.65*u-.485*v);
    const skyline=max(6.42,19.96-4.77*trace+.61*sin(3.9*trace));
    bound=min(bound,skyline);
    const bench=smooth(1-abs(along-.814)/.093)*smooth((depth-.61)/.96);
    bound+=bench*(.87+.47*cos(.73*u-.31*v));
    rise+=bench*1.26*smooth((rise-3.97)/2.33);
    rise+=smooth((rise-6.55)/5.4)*flank*(2.03*gully+1.51*saddle);
   }
   if(rise<bound*.79)return rise;
   const top=max(0,1-(rise-.79*bound)/(.42*bound));
   return bound*(1-.21*top*top);
  }
  function put(u,v,y,h,reference){
   const k=vertex++,a=3*k;
   xyz[a]=x+tx*u-tz*v;xyz[a+2]=z+tz*u+tx*v;
   const land=ground(xyz[a],xyz[a+2]);
   // A low slab can be several metres uphill of its toe. Lift each
   // ledge from the local paper, merging into the fixed high crest.
   if(reference!==undefined)y+=(land-reference)*(1-smooth((h-.08)/.35));
   if(y>land+.53){
    y=land+buttress(xyz[a]+i*scrollSize,xyz[a+2]+j*scrollSize,u,v,y-land);
    const limit=flightCeiling(lanes,xyz[a],xyz[a+2]);
    const span=max(.38,limit-land-.26),d=y-land-.26-.69*span;
    if(d>0)y=land+.26+.69*span+d/(1+d/(.31*span));
   }
   // The last cross section can be compressed to less than a metre
   // between neighbouring hills. Run the crest into a low shingle toe
   // so a carried hook can swing over it on the outside turn.
   if(y>land+.6*tipLimit){
    const excess=y-land-.6*tipLimit;
    y=land+.6*tipLimit+excess/(1+excess/(.4*tipLimit));
   }
   xyz[a+1]=y;
   cliff[a]=eastward*u;cliff[a+1]=eastward*v;cliff[a+2]=clamp(h);
   uv[2*k]=.805;uv[2*k+1]=xyz[a+1]-land;
   paint[4*k]=.041+.123*h;paint[4*k+1]=.091+.164*h;
   paint[4*k+2]=.112+.165*h;paint[4*k+3]=1;
  }
  function tri(a,b,c){
   ids[face++]=a;ids[face++]=b;ids[face++]=c;
  }
  for(const root of scrollRoots(seed,i,j)){
   const {side,sections}=root;
   const phase=q.h*1.33+side*1.76,left=side<0;
   spur=root;
   span=6;
   for(const row of sections)span=max(span,.64*row.s+.768*row.high);
   const heel=sections[0].s,length=sections[sections.length-1].s-heel;
   for(let k=0;k<cols;k++){
    const a=sections[k>>1],b=sections[(k+1)>>1],t=k/(cols-1);
    const s=(a.s+b.s)*.5,lo=(a.low+b.low)*.5,hi=(a.high+b.high)*.5;
    const runOut=sections[sections.length-1].s-s;
    tipLimit=runOut<.84?.195+1.24*runOut+5*runOut*runOut:Infinity;
    const width=hi-lo,base=vertex;
    const grain=sin(k*1.683+phase),fold=cos(8.5*t-1.042*phase);
    // Two watersheds, one high and one broad. Set the divide back
    // from the river, with a first spur, a saddle and a long descent.
    const reach=(s-heel)/length;
    const notch=left?.347:.642;
    const saddle=smooth(1-abs(reach-notch)/(left?.143:.169));
    const shoulder=smooth(reach/(left?.338:.433))*smooth((1-reach)/(left?.358:.477));
    const west=(a.h+b.h)*.557*(.51+.49*shoulder)*(1-.177*saddle);
    // Place the head of the eastern ridge well behind its long apron.
    // A second, lower spur breaks the descent beyond the saddle.
    const east=3.1+17.3*shoulder+2.9*smooth(1-abs(reach-.444)/.154)
     -6.67*saddle+2.8*smooth(1-abs(reach-.784)/.107);
    const crown=left?west:east;
    const crest=left?.62+.053*fold-.037*cos(12*reach):
     .373+.105*cos(8.3*reach-3.31)-.093*smooth((reach-.475)/.18);
    const apron=.046+.017*cos(14.12*t+phase)+.009*grain;
    for(const dir of [-1,1]){
     const rear=dir>0,lip=sin(13.2*reach+.92*phase-1.22*dir);
     const toe=rear?hi:lo,peak=lo+(crest+dir*apron)*width;
     const u=s*side;
     const land=ground(x+tx*u-tz*side*toe,z+tz*u+tx*side*toe);
     // Sink the entire basal chord below the sheet, including where a
     // hillside crosses a lower drainage. The contact strip is vertical
     // through the exact footprint, not a shelf above a second obstacle.
     put(u,side*toe,-2.25,0);
     put(u,side*toe,land-.35,0);
     put(u,side*toe,land+.055+.031*grain,.012);
     // A broad slope leads into the high faces. Its two buttresses
     // part around a hanging valley. The cut drifts along the ridge
     // as it descends, so its edges continue across multiple sections.
     const run=abs(peak-toe);
     const lee=left!==rear;
     const cut=reach-notch-.16*dir*side;
     const rib=cos(16.7*reach+.63*dir+phase);
     const fan=.5+.5*cos(12.4*reach-1.12*dir+.73*phase);
     const bank=.275+.104*fan+.041*rib+.016*grain;
     const last=smooth((1-reach)/(.263+.036*dir+.025*fold));
     const riseIn=smooth(.078+reach/(left?.142:.178));
     const summit=mix(land+.19,max(land+.47,crown+dir*(.19+.54*lip)+.15*grain),last*riseIn);
     const relief=summit-land;
     const knee=relief*(.06+.079*fan+.033*lip+.073*smooth(1-abs(cut)/.12));
     // Two smaller, split runouts climb locally from the exact toe.
     // Broken steps die into the slope and do not encircle the hill.
     const grit=sin(4.2*k+phase+dir),block=cos(1.73*k+phase-.51*dir);
     const stones=min(.94,relief*.24,run*.27);
     const lower=stones*smooth(.4+.48*rib-.21*grit);
     const upper=stones*smooth(.51-.4*lip+.19*block);
     const foot=(f,y)=>{
      const rise=.077+f*(knee-.077)*(.45+.55*f)+y;
      // Reserve 0.. .012 exclusively for the submerged and exposed
      // pair on the collision boundary, even on a tall bluff.
      put(u,side*mix(toe,peak,f*bank),land+rise,max(.019,clamp(rise/max(.4,relief))),land);
     };
     foot(.067+.024*grit,.046*lower);
     foot(.204+.041*block,.172*lower);
     foot(.281+.031*grain,.568*lower);
     foot(.365+.045*grit,.293*lower);
     foot(.508+.067*rib,.092*lower);
     foot(.639+.046*grain,.623*upper);
     foot(.783+.066*grit,.326*upper);
     foot(1,0);
     for(const d of beds){
      // Two oblique spurs fork below the high divide. Their hollows
      // are not parallel and reach different parts of the floodplain.
      const slip=reach+(lee?1:-1)*(.235*d-.17);
      const inlet=smooth(1-abs(slip-(left?.286:.381))/.125);
      const lower=smooth(1-abs(reach-.758+.29*d)/.162);
      const hollow=smooth(1-abs(slip-.515)/.096);
      const blink=sin(8.4*d+6*reach+phase);
      const dip=.048*lip+.127*inlet+.198*lower-.074*hollow+.03*blink;
      const tier=clamp(d+sin(Math.PI*d)*dip);
      const f=bank+(1-bank)*d;
      const y=mix(knee,relief,tier);
      put(u,side*mix(toe,peak,f),land+y,max(.019,clamp(y/max(.4,relief))),land);
     }
    }
    const l=(base+lines-1)*3,last=(base+2*lines-1)*3;
    for(const part of [.28,.714]){
     const v=eastward*mix(cliff[l+1],cliff[last+1],part);
     put(s*side,v,mix(xyz[l+1],xyz[last+1],part)+(.61+.21*fold+.32*part)*(.21+.79*smooth((1-t)*6.1)),1);
    }
    if(k){
     const old=base-ring;
     function strip(a,b,shore=false){
      if(shore){
       seat(old+a,old+b,base+a);
       seat(old+b,base+b,base+a);
      }
      tri(old+a,old+b,base+a);tri(old+b,base+b,base+a);
     }
     for(let l=1;l<lines;l++){
      strip(l-1,l,l>2);strip(lines+l,lines+l-1,l>2);
     }
     strip(lines,0);strip(lines-1,2*lines);
     strip(2*lines,2*lines+1);strip(2*lines+1,2*lines-1);
    }
    if(!k||k===cols-1){
     const end=(a,b,c)=>tri(base+a,base+(k?c:b),base+(k?b:c));
     for(let l=1;l<lines;l++){
      end(l-1,lines+l-1,l);end(l,lines+l-1,lines+l);
     }
     end(lines-1,2*lines-1,2*lines);end(2*lines,2*lines-1,2*lines+1);
    }
   }
  }
  ids.fill(0,face);xyz.fill(0,vertex*3);
  g.setDrawRange(0,face);
  g.index.needsUpdate=true;
  for(const attr of Object.values(g.attributes))attr.needsUpdate=true;
  g.computeVertexNormals();g.computeBoundingSphere();
  mesh.visible=face>0;
 }
 return {mesh,print};
}
