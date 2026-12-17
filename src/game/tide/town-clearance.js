import {groveBank,groveAllowed} from './grove-bank.js';
import {freightRoad,marketRoad,townFoot} from './town-layout.js';
import * as T from '../../vendor/three.min.js';
const {min,max,hypot,PI,cos,sin,atan2}=Math;
const stations={PierReed:[freightRoad],NightWall:[freightRoad,marketRoad],Houseboats:[freightRoad],ShutterHouse:[freightRoad],
 Street:[marketRoad],HavenFoundation:[marketRoad],HavenStone:[marketRoad],DocksStone:[freightRoad]};
const aperture=[-.032,2.36];
function volume(a,b){
 const delta=[b[0]-a[0],b[1]-a[1]],l=hypot(...delta),u=delta[0]/l,v=delta[1]/l,h=(b[2]-a[2])/l;
 const angle=atan2(v,u),p=[];
 for(const [q,bias] of [[b,-.5],[a,.5]])for(let i=0;i<=8;i++){
   const t=angle+PI*(bias+i/8),r=q[3]+.125;
   p.push([q[0]+r*cos(t),q[1]+r*sin(t)]);
 }
 const planes=p.map(([x,z],i)=>{
  const [w,y]=p[(i+1)%p.length],A=z-y,B=w-x;
  return [A,0,B,-x*A-z*B];
 });
 // Normal plane of the actual grade. Trim only the space between foot and
 // lintel; the deck overhead remains a deck, and its piers remain outside.
 const base=a[2]-h*(a[0]*u+a[1]*v);
 planes.push([-h*u,1,-h*v,-base-aperture[0]],[h*u,-1,h*v,base+aperture[1]]);
 const bounds=[min(...p.map(q=>q[0])),min(a[2],b[2])+aperture[0]-.35,min(...p.map(q=>q[1])),
    max(...p.map(q=>q[0])),max(a[2],b[2])+aperture[1]+.35,max(...p.map(q=>q[1]))];
 return {bounds,planes};
}
export const townGalleries=Object.fromEntries(Object.entries(stations).map(([name,ways])=>[
 name,ways.flatMap(({points})=>points.slice(1).map((p,i)=>volume(points[i],p))),
]));
export function thresholdOpening(a,b,c,d,low=.13,high=2.18){
 return {bounds:[a,low,b,c,high,d],planes:[
  [1,0,0,-a],[-1,0,0,c],[0,0,1,-b],[0,0,-1,d],[0,1,0,-low],[0,-1,0,high],
 ]};
}
export const oldThresholdRails={
 Way0:[thresholdOpening(-4.57,42.12,4.58,45.92)],
 Way5:[thresholdOpening(-4.87,10.88,-1.81,16.46)],
};
// Two former houseboats were authored at (-26.775,56.831) and
// (-25.624,62.131). The latter's roof entered the new work shed. Clear only
// that displaced berth in the voyage; the original model remains intact.
export const formerWestBerth=[thresholdOpening(-34.1,52.31,-21.47,67.11,-10,8)];
// Keep the old physical ropework and its sign (not the undulating ribbon
// under it). The surrounding bank now comes from the movement survey.
export const oldRopeworkTrim=[
 thresholdOpening(-60,40,30,90,-10,1.712),
 thresholdOpening(-60,40,-21.2,90,1.712,12),
 thresholdOpening(-16.7,40,30,90,1.712,12),
 thresholdOpening(-21.2,40,-16.7,69.31,1.712,12),
 thresholdOpening(-21.2,72.93,-16.7,90,1.712,12),
];
function overlap(a,b){return a[0]<=b[3]&&a[1]<=b[4]&&a[2]<=b[5]&&b[0]<=a[3]&&b[1]<=a[4]&&b[2]<=a[5];}
const dot=(plane,v)=>plane[0]*v[0]+plane[1]*v[1]+plane[2]*v[2]+plane[3];
function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t);}
function split(vertices,plane){
 const inside=[],outside=[];
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length];
  const x=dot(plane,a),y=dot(plane,b),A=x>=-.000001,B=y>=-.000001;
  (A?inside:outside).push(a);
  if(A!==B){
    const p=mix(a,b,x/(x-y));
    inside.push(p);outside.push(p);
  }
 }
 return [inside,outside];
}
function difference(tri,masks){
 let current=[tri];
 for(const {planes} of masks){
  const out=[];
  for(const face of current){
    let rest=face;
    for(const p of planes){
      if(rest.length<3)break;
      const [inside,outside]=split(rest,p);
      if(outside.length>=3)out.push(outside);
      rest=inside;
    }
  }
  current=out;
  if(!current.length)break;
 }
 return current;
}
const point=new T.Vector3();
export function trimTownCanopy(mesh,masks){
 const old=mesh.geometry,attrs=Object.entries(old.attributes);
 if(!attrs.length)return false;
 const pos=old.attributes.position;old.computeBoundingBox();
 const bb=old.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
 const bounds=bb.min.toArray().concat(bb.max.toArray());
 masks=masks.filter(x=>overlap(x.bounds,bounds));if(!masks.length)return false;
 const read=i=>[
   ...point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).toArray(),
   ...attrs.flatMap(([,a])=>Array.from({length:a.itemSize},(_,k)=>a.getComponent(i,k))),
 ];
 const cached=new Map(),index=old.index,vertices=[],n=index?.count??pos.count;
 let edited=false;
 for(let i=0;i<n;i+=3){
   const tri=[i,i+1,i+2].map(q=>index?index.getX(q):q).map(j=>{
    if(!cached.has(j))cached.set(j,read(j));return cached.get(j);
   });
   const ext=tri.reduce((r,q)=>[min(r[0],q[0]),min(r[1],q[1]),min(r[2],q[2]),max(r[3],q[0]),max(r[4],q[1]),max(r[5],q[2])],[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]);
   const reach=masks.filter(q=>overlap(q.bounds,ext)&&q.planes.every(p=>tri.some(v=>dot(p,v)>-.00001)));
   const part=reach.length?difference(tri,reach):[tri];
   if(part[0]?.length!==3||part.length!==1||part[0].some((v,n)=>v!==tri[n]))edited=true;
   for(const f of part)for(let k=1;k<f.length-1;k++)vertices.push(f[0],f[k],f[k+1]);
 }
 if(!edited)return false;
 const raw=new T.BufferGeometry();
 let start=3;
 for(const [name,a] of attrs){
  const data=new Float32Array(vertices.length*a.itemSize);
  for(let i=0;i<vertices.length;i++)for(let k=0;k<a.itemSize;k++)data[i*a.itemSize+k]=vertices[i][start+k];
  raw.setAttribute(name,new T.BufferAttribute(data,a.itemSize));start+=a.itemSize;
 }
 raw.computeBoundingBox();raw.computeBoundingSphere();
 mesh.geometry=raw;
 return true;
}
export function mountTownClearance(parts,light){
 const mesh=[],veil=light.material();
 veil.transparent=true;veil.depthWrite=false;
 for(const [name,masks] of Object.entries(townGalleries)){
  const node=parts[name];if(!node)continue;
  node.updateWorldMatrix(true,true);
  node.traverse(o=>{
    if(!o.isMesh)return;
    trimTownCanopy(o,masks);
    if(name==='PierReed'||name==='Houseboats'||name==='NightWall'||name==='ShutterHouse')
      mesh.push({o,mat:o.material});
  });
 }
 const mouth=parts.GroveFoundation,switchable=[];
 let woodlandOpen=false;
 if(mouth){
  // Open the two old brass parapets only at the actual root path mouths.
  // Build the trimmed geometry once without disturbing its old save look.
  mouth.updateWorldMatrix(true,true);
  const p=groveBank.points,marks=[[p[0],p[1]],[p[1],p[2]],[p[6],p[7]],[p[7],p[8]]].map(([a,b])=>volume(a,b));
  mouth.traverse(o=>{
   if(!o.isMesh)return;
   const original=o.geometry;
   if(!trimTownCanopy(o,marks))return;
   switchable.push({o,original,open:o.geometry});
   o.geometry=original;
  });
 }
 let prior=false;
 return s=>{
   const open=groveAllowed(s);
   if(open!==woodlandOpen){switchable.forEach(({o,original,open:cut})=>o.geometry=open?cut:original);woodlandOpen=open;}
   const q=s.tide?.voyage&&!s.fight&&!s.cut&&s.p.floor<-1.26&&townFoot(s.p,.045);
   const next=q?.way===freightRoad;
   if(next!==prior){mesh.forEach(({o,mat})=>o.material=next?veil:mat);prior=next;}
   if(next)veil.uniforms.peel.value=s.p.floor;
 };
}
