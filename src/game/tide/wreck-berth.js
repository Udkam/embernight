import {areas} from '../land.js';
import {beam} from './upper-craft.js';
import {refuge,brake} from './pressure.js';
import {pierAnchor} from './pier-watch-layout.js';
import {townThresholds} from './town-layout.js';

const {cos,sin}=Math;
const tar='241f22',pitch='3b302b',oak='644534',sap='96704b';
const slate='404441',stone='646458',joint='323736',shell='b48f61';
const at=([x,y],h)=>[x,h,y];
const lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const mix=(a,b,u)=>a+(b-a)*u;
const groove=(b,a,d,w,h,c)=>b.line(a,d,w,h,c);
function prism(b,poly,low,high,top,edge){
 b.cap(poly,high,top);
 for(let i=0;i<poly.length;i++)b.side(poly[i],poly[(i+1)%poly.length],low,high,edge);
}

// A narrow bow with a broad broken stern, rather than a straight dividing
// strip. Both feet stay on the old level. Only the *outside* rail rises.
const ribs=[
 [46.43,-6.94,-6.34],[47.18,-9.92,-4.01],[48.41,-11.69,-2.64],
 [50.93,-14.28,-1.29],[53.86,-14.92,-.19],[56.11,-14.75,.43],
 [59.44,-14.12,1.86],[61.81,-12.87,2.35],[63.83,-10.62,2.49],
 [65.03,-8.61,1.94],[65.48,-3.64,-.23],
];
const point=(row,t)=>[mix(row[1],row[2],t),row[0]];
function border(y,k){
 const i=ribs.findIndex(q=>q[0]>=y);
 if(i<1)return ribs[i<0?ribs.length-1:0][k];
 const a=ribs[i-1],d=ribs[i];
 return mix(a[k],d[k],(y-a[0])/(d[0]-a[0]));
}
export const brokenSeam=y=>border(y,2);

// Cut individual uneven setts to the real quay outline. The second surface
// underneath the joints also backs the optional southern freight route.
function crop(poly,a){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length];
  const edge=v=>(v[0]-a.x)*a.nx+(v[1]-a.y)*a.ny;
  const x=edge(p),y=edge(q);
  if(x>=0)out.push(p);
  if((x<0)!==(y<0))out.push(lerp(p,q,x/(x-y)));
 }
 return out;
}
function surface(b,poly,dye,tone){
 if(poly.length<3)return;
 const center=poly.reduce((m,v)=>[m[0]+v[0]/poly.length,m[1]+v[1]/poly.length],[0,0]);
 const inset=poly.map(p=>lerp(center,p,.981));
 const crown=inset.map(p=>lerp(center,p,.968));
 for(let i=0;i<poly.length;i++){
  const j=(i+1)%poly.length;
  b.facet([at(inset[i],-.018),at(inset[j],-.018),at(crown[j],-.005),at(crown[i],-.005)],dye,true,0,tone*(i===2?1.18:.83));
 }
 b.cap(crown,-.005,dye,0,tone);
}
const landing=townThresholds.find(o=>o.id==='DockForecourt').shape;
const apron=landing.map(([x,y],i)=>{
 const [u,v]=landing[(i+1)%landing.length];
 return {x,y,nx:y-v,ny:u-x};
});
function sett(b,poly,dye,tone){
 let north=poly.some(([x,z])=>Math.abs(x)<11&&z<47.72)?poly:[];
 for(const a of apron)north=crop(north,a);
 // Preserve the upper bridge. The old overhanging boards are just below
 // the surface and would otherwise clip into the new shoulder stones.
 north=crop(north,{x:0,y:43.839,nx:0,ny:1});
 for(const a of areas.Docks.bounds){
  // Each chipped course continues right through the old quay/approach
  // join without laying two coplanar faces over the north corner.
  if(north.length){
   surface(b,crop(north,{...a,nx:-a.nx,ny:-a.ny}),dye,tone);
   north=crop(north,a);
  }
  poly=crop(poly,a);
 }
 surface(b,poly,dye,tone);
}
export const settCorner=(i,j)=>[2.956*i+.394*sin(j*1.464)+.47*sin(i*2.331+j*5.66),
 45.691+1.684*j+.186*cos(i*1.837-j*1.485)-.232*i];
export function displacedStones(b){
 const rock=['64665e','5b6059','62655b','646458','595f59'];
 // The concave skiff corner and the old upper bridge both keep their
 // exact plan. Only the cover of the mortar bed continues behind them.
 for(let i=0;i<landing.length;i++){
  const q=[[0,45.279],landing[i],landing[(i+1)%landing.length]];
  for(const k of [-1,1]){
   const shoulder=crop(q,{x:2.993*k,y:0,nx:k,ny:0});
   b.cap(shoulder,-.026,i%3?'514d42':'47483f');
  }
 }
 for(let j=-2;j<14;j++)for(let i=-6;i<6;i++){
  const q=[settCorner(i,j),settCorner(i+1,j),settCorner(i+1,j+1),settCorner(i,j+1)];
  if(q.every(([x,y])=>y>47.9&&y<63&&x<brokenSeam(y)-.3&&x>border(y,1)+.3))continue;
  const dye=rock[(i+2*j+35)%rock.length],light=.927+.062*sin(i*3.92+j*2.153);
  if(i===2&&j===3){
   // The tree has lifted one corner of this very block. Keep the far
   // side flush with the lane to the two breakable vessels.
   const [a,r,d,l]=q,u=lerp(a,r,.456),v=lerp(a,l,.676);
   sett(b,[u,r,d,l,v],dye,light);
   const tip=[5.976,.443,50.584],left=[5.805,.206,51.076],right=[6.323,.328,50.387];
   b.facet([at(u,.003),right,tip,left,at(v,.005)],'7b7565',true);
   for(const [x,y] of [[at(u,.003),right],[right,tip],[tip,left],[left,at(v,.005)]])
    b.facet([x,y,[y[0],-.036,y[2]],[x[0],-.036,x[2]]],'3a3e35',false);
   continue;
  }
  if((i+4*j)%7===0){
   const a=lerp(q[0],q[1],.217),d=lerp(q[2],q[3],.365);
   sett(b,[q[0],a,d,q[3]],dye,light);
   sett(b,[a,q[1],q[2],d],dye,light*.94);
  }else sett(b,q,dye,light);
 }
 // Water steps descend off the non-walkable eastern edge, never across
 // the aisle to the cargo house.
 for(let i=0;i<5;i++){
  const off=i*.38,edge=(u,k)=>[11+u*3.98+.79*k,48+u*5-.616*k];
  const corners=[edge(.06,off),edge(.922,off),edge(.922,off+.4),edge(.06,off+.4)];
  prism(b,corners,-2.1,-.13-.266*i,i>2?'354642':stone,joint);
 }
}

const plankAxis=.328;
const lineSpace=(u,z)=>[brake.x+u+plankAxis*(z-brake.y),z];
const gap=.484;
const timber=['664733','765840','71533e','6b4c3b','644b3b','69503a'];
function plank(b,outline,i,lo,hi){
 const base=lineSpace(0,0)[0],u=i*gap-.272;
 let p=crop(outline,{x:base+u,y:0,nx:1,ny:-plankAxis});
 p=crop(p,{x:base+u+gap-.017,y:0,nx:-1,ny:plankAxis});
 p=crop(p,{x:0,y:lo,nx:0,ny:1});
 p=crop(p,{x:0,y:hi,nx:0,ny:-1});
 if(p.length>2)b.cap(p,.007,timber[(i+24)%6],0,.939+.046*cos(i*2.49));
}
function breach(i){
 const count=Math.max(0,1-Math.pow((i+.123)/5.79,2));
 const north=brake.y-2.324*Math.sqrt(count)+.156*sin(i*4.73);
 const south=brake.y+1.995*Math.sqrt(count)-.112*cos(i*3.36);
 return [north,south];
}

// The ends of planks either bend under the lip or spring up along a split.
// Only the last plank stubs *inside* the bell's post radius stand proud.
function brokenEnds(b){
 for(let i=-5;i<=5;i++)for(const k of [-1,1]){
  const u=i*gap-.272,a=breach(i)[k<0?0:1];
  const inner=Math.abs(i)<=2;
  const length=inner?.986+.209*sin(i*1.642+k):.431+.299*cos(i*1.459+k);
  const end=inner?.373+.249*cos(i*1.726+k):.086+.076*sin(i*.989+k);
  const pt=(w,s,h)=>at(lineSpace(u+(gap-.021)*w,a-k*s),h);
  const heel=pt(0,0,.007),toe=pt(1,0,.007);
  const left=pt(0,length*.82,.015+.69*end),right=pt(1,length,.012+end);
  const snapped=pt(.566,length*.56,end*.54);
  b.facet([heel,toe,right,snapped,left],timber[(i+6)%6],true);
  for(const [v,d] of [[left,snapped],[snapped,right],[right,toe],[heel,left]]){
   const low=p=>[p[0],Math.max(.006,p[1]-.122),p[2]];
   b.facet([v,d,low(d),low(v)],v===snapped?sap:pitch,false);
  }
  if(inner){
   const point=pt(.046,length+.163,end+.206);
   b.facet([left,snapped,point],i===1?sap:'856443',true);
   b.facet([left,point,pt(0,length*.853,end*.58)],pitch,false);
  }
 }
 const ribs=[[[-10.32,.021,50.513],[-8.677,.229,50.647],[-8.191,.633,50.595]],
  [[-3.469,.017,51.626],[-4.951,.168,51.072],[-5.795,.714,51.235]]];
 for(const [p,q,r] of ribs){
  beam(b,p,q,.137,oak,.151,4);beam(b,q,r,.141,oak,.127,4);
  beam(b,r,lerp(q,r,1.163),.132,sap,.024,4);
 }
}

function planks(b){
 for(let j=1;j<ribs.length;j++){
  const row=ribs[j-1],next=ribs[j];
  const section=(k,t)=>lerp(point(row,k),point(next,k),t);
  const run=(a,d,lo=0,hi=1)=>[section(a,lo),section(d,lo),section(d,hi),section(a,hi)];
  const outline=run(0,1);
  b.cap(outline,.001,tar);
  for(let i=-24;i<=18;i++){
   if(i>=-5&&i<=5){
    const [north,south]=breach(i);
    if(row[0]<north)plank(b,outline,i,46,north);
    if(next[0]>south)plank(b,outline,i,south,66);
   }else{
    const joint=54.413+4.947*sin(i*2.13);
    plank(b,outline,i,46,joint);
    plank(b,outline,i,joint+.039,66);
   }
  }
  for(const [k,d] of [[0,.045],[1,.954]]){
   b.cap(run(k,d),.011,pitch);
   if((k===0||j<4||j>=8))b.cap(run(mix(k,d,.386),mix(k,d,.456)),.014,'906241');
   const a=point(row,k),z=point(next,k);
   b.side(a,z,-1.23,.006,tar);
   if(k===0||j>7){
    const height=j<4?.677:j===6||j>7?.127:.268;
    const left=at(a,height*.59),right=at(lerp(a,z,.946),height);
    beam(b,at(a,0),left,.097,oak,.11,5);
    beam(b,left,right,.103,j%2?oak:pitch,.112,6);
    b.facet([left,right,at(z,.003),at(a,.003)],pitch,false);
   }
  }
 }
 brokenEnds(b);
}

function hatch(b){
 // Its fore rail and the moving brake share the exact protected area.
 // A deep framing timber continues across the ship's old hold cover.
 const pad=(x,z)=>[refuge.x+x+(z>1.12?(z-1.12)*.398:0),refuge.y+z];
 const strip=(a,d,lo,hi)=>[pad(a,lo),pad(d,lo),pad(d,hi),pad(a,hi)];
 b.cap(strip(-3.979,3.979,-1.593,5.47),.015,tar);
 for(let j=0;j<11;j++){
  const y=-1.232+.574*j;
  b.cap(strip(-3.714,3.73,y,y+.549),.018,j%3===1?'78553d':'7f5c42');
  if(j%4===0)b.cap(strip(-3.716,3.716,y+.53,y+.564),.022,'a2784f');
 }
 for(const x of [-3.82,-1.729,1.729,3.82]){
  const a=Math.abs(x)>3.1,edge=a?.263:.135;
  for(const [lo,hi] of [[-1.421,1.12],[1.12,5.31]]){
   b.cap(strip(x-edge,x+edge,lo,hi),.026,a?oak:pitch);
   b.cap(strip(x-.031,x+.046,lo,hi),.029,a?sap:'846347');
  }
 }
 for(const y of [-1.37,5.23])b.cap(strip(-3.98,3.98,y-.146,y+.146),.031,oak);
 for(const k of [-1,1]){
  groove(b,pad(k*1.729,-1.357),[brake.x+k*.94,brake.y],.146,.032,pitch);
  b.cap(strip(k*3.33-.12,k*3.33+.12,-1.412,-.68),.034,shell);
 }
}

export function brokenHold(b){
 planks(b);hatch(b);
 const center=[pierAnchor.x,pierAnchor.y];
 // The small responding bell rises through a closed deck plate in wave 2.
 b.ring(center,.796,.792,.022,pitch,10);
 b.ring(center,.658,.655,.026,'86613c',10);
 b.ring(center,.53,.054,.029,'b18b50',10);
 for(const k of [-1,1])b.line([k*.133+center[0],center[1]-.43],[k*.133+center[0],center[1]+.43],.126,.033,'4b3927');
}

export function northSteps(b){
 // The lower courses fan out in one continuous bevel onto the berth.
 const width=i=>3.02+.154*Math.max(0,5-i);
 for(let i=0;i<10;i++){
  const y=49.41-.581*i,w=width(i),v=width(i+1);
  const h=.013+.006*Math.min(i,4);
  const p=[[-w,y],[w,y],[v,y-.573],[-v,y-.573]];
  const groove=.571*Math.sin(i*1.61)-.21;
  const middle=[groove,y],back=[groove+.094,y-.573];
  prism(b,[p[0],middle,back,p[3]],-.121,h,i%2?'666153':'6f6757',joint);
  prism(b,[[groove+.033,y],p[1],p[2],[back[0]+.029,back[1]]],-.119,h,'706858',joint);
  b.line([-w,y-.066],[w,y-.066],.063,h+.002,'928366');
 }
}
