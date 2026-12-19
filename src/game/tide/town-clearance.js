import {groveBank,groveAllowed} from './grove-bank.js';
import {freightRoad,marketRoad,townFoot} from './town-layout.js';
import {canalFinish,revealGallery} from './well-shade.js';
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
export function* prepareTownCanopy(mesh,masks){
 const old=mesh.geometry,attrs=Object.entries(old.attributes);
 if(!attrs.length)return false;
 const pos=old.attributes.position;old.computeBoundingBox();
 const bb=old.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
 const bounds=bb.min.toArray().concat(bb.max.toArray());
 masks=masks.filter(x=>overlap(x.bounds,bounds));if(!masks.length)return false;
 // Inspect positions first. Most triangles in the merged town mesh are
 // nowhere near a gallery mouth; do not allocate their full vertex records.
 const matrix=mesh.matrixWorld.clone(),world=new Float64Array(pos.count*3);
 for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i).applyMatrix4(matrix).toArray(world,i*3);
   if((i&4095)===4095)yield;
 }
 const index=old.index,n=index?.count??pos.count;
 const at=i=>index?index.getX(i):i;
 const read=i=>[
   world[i*3],world[i*3+1],world[i*3+2],
   ...attrs.flatMap(([,v])=>Array.from({length:v.itemSize},(_,k)=>v.getComponent(i,k))),
 ];
 const changed=new Map();
 let count=n;
 for(let i=0;i<n;i+=3){
   if(i&&i%6144===0)yield;
   const a=at(i)*3,b=at(i+1)*3,c=at(i+2)*3;
   const x=world[a],y=world[a+1],z=world[a+2],u=world[b],v=world[b+1],w=world[b+2],j=world[c],k=world[c+1],l=world[c+2];
   const x0=min(x,u,j),y0=min(y,v,k),z0=min(z,w,l),x1=max(x,u,j),y1=max(y,v,k),z1=max(z,w,l);
   let reach=null;
   for(const q of masks){
     const d=q.bounds;
     if(x0>d[3]||x1<d[0]||y0>d[4]||y1<d[1]||z0>d[5]||z1<d[2])continue;
     if(q.planes.every(p=>p[0]*x+p[1]*y+p[2]*z+p[3]>-.00001||
       p[0]*u+p[1]*v+p[2]*w+p[3]>-.00001||p[0]*j+p[1]*k+p[2]*l+p[3]>-.00001))
       (reach??=[]).push(q);
   }
   if(!reach)continue;
   const tri=[read(a/3),read(b/3),read(c/3)],part=difference(tri,reach);
   if(part.length===1&&part[0].length===3&&part[0].every((p,i)=>p===tri[i]))continue;
   const written=[];
   for(const f of part)for(let k=1;k<f.length-1;k++)written.push(f[0],f[k],f[k+1]);
   changed.set(i,written);count+=written.length-3;
 }
 if(!changed.size)return false;
 const raw=new T.BufferGeometry();
 let start=3;
 for(const [name,a] of attrs){
   const data=new Float32Array(count*a.itemSize);
   let offset=0;
   for(let i=0;i<n;i+=3){
     if(i&&i%12288===0)yield;
     const made=changed.get(i);
     if(made){
       for(const p of made)for(let k=0;k<a.itemSize;k++)data[offset++]=p[start+k];
     }else for(let j=0;j<3;j++){
       const vertex=at(i+j);
       for(let k=0;k<a.itemSize;k++)data[offset++]=a.getComponent(vertex,k);
     }
   }
   raw.setAttribute(name,new T.BufferAttribute(data,a.itemSize));start+=a.itemSize;
 }
 raw.computeBoundingBox();raw.computeBoundingSphere();
 return raw;
}
export function trimTownCanopy(mesh,masks){
 const work=prepareTownCanopy(mesh,masks);
 let next;
 do next=work.next();while(!next.done);
 if(!next.value)return false;
 mesh.geometry=next.value;
 return true;
}
export function mountTownClearance(parts,light){
 const mesh=[],veil=light.material();
 const wash=canalFinish(light.material(),true),under=revealGallery(canalFinish(light.material(),true));
 under.depthWrite=false;
 veil.transparent=true;veil.depthWrite=false;
 for(const [name,masks] of Object.entries(townGalleries)){
  const node=parts[name];if(!node)continue;
  node.updateWorldMatrix(true,true);
  node.traverse(o=>{
    if(!o.isMesh)return;
    trimTownCanopy(o,masks);
    if(name==='PierReed'||name==='Houseboats'||name==='NightWall'||name==='ShutterHouse')
      mesh.push({o,mat:o.material,night:name==='NightWall'});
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
 let prior=false,modern=false,well=false;
 return s=>{
   const open=groveAllowed(s);
   if(open!==woodlandOpen){switchable.forEach(({o,original,open:cut})=>o.geometry=open?cut:original);woodlandOpen=open;}
   const q=s.tide?.voyage&&!s.fight&&!s.cut&&s.p.floor<-1.26&&townFoot(s.p,.045);
   const next=q?.way===freightRoad;
   const live=!!(s.run&&s.tide?.voyage&&s.tide.chronicle?.modern&&!s.cut);
   const deep=live&&s.p.floor<-.35&&s.p.x> -24.8&&s.p.x<14.3&&s.p.y>16.6&&s.p.y<41.4;
   if(next!==prior||modern!==live||deep!==well){
    mesh.forEach(({o,mat,night})=>o.material=live&&night?(next||deep?under:wash):next?veil:mat);
    prior=next;modern=live;well=deep;
   }
   if(next)veil.uniforms.peel.value=s.p.floor;
   if(next||deep)under.uniforms.peel.value=s.p.floor;
 };
}
