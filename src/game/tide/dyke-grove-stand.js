import * as T from '../../vendor/three.min.js';

// The baked GroveFresco has separately welded fronds/trunks. Pull out each
// obstructing piece as a whole, keeping a natural irregular edge and the
// remaining forest's original vertex colours; no runtime alpha trick.
const oldDyke=([a,b,c,d,e,f])=>d>-28.65&&a< -17.0&&c<5.39&&f> -8.2&&e> -2.7&&(a+d)*.5> -30.5;
// Do not change the mesh until its complete replacement is available.
// The original entry point below remains synchronous for the old stands.
export function* prepareDykeGrove(mesh,exclude=oldDyke){
 const old=mesh.geometry,positions=old.attributes.position,index=old.getIndex();
 if(!index||!positions)return 0;
 const n=positions.count,links=new Uint32Array(n),matrix=mesh.matrixWorld.clone();
 const weld=new Map(),v=new T.Vector3(),world=new Float64Array(n*3);
 const root=i=>{while(i!==links[i]){links[i]=links[links[i]];i=links[i];}return i;};
 const join=(i,j)=>{links[root(i)]=root(j);};
 for(let i=0;i<n;i++){
  if(i&&(i&1023)===0)yield;
  links[i]=i;
  v.fromBufferAttribute(positions,i).applyMatrix4(matrix).toArray(world,i*3);
  const key=Math.round(v.x*1000)+'/'+Math.round(v.y*1000)+'/'+Math.round(v.z*1000);
  if(weld.has(key))join(i,weld.get(key));else weld.set(key,i);
 }
 for(let i=0;i<index.count;i+=3){
  if(i&&i%12288===0)yield;
  const a=index.getX(i);join(a,index.getX(i+1));join(a,index.getX(i+2));
 }
 const ranges=new Map();
 for(let i=0;i<n;i++){
  if(i&&(i&4095)===0)yield;
  const k=root(i),x=world[i*3],h=world[i*3+1],y=world[i*3+2],b=ranges.get(k)||[x,h,y,x,h,y];
  b[0]=Math.min(x,b[0]);b[1]=Math.min(h,b[1]);b[2]=Math.min(y,b[2]);
  b[3]=Math.max(x,b[3]);b[4]=Math.max(h,b[4]);b[5]=Math.max(y,b[5]);ranges.set(k,b);
 }
 const off=new Set();
 for(const [k,range] of ranges){
  if(exclude(range))off.add(k);
 }
 const kept=[];
 for(let i=0;i<index.count;i+=3){
  if(i&&i%12288===0)yield;
  const j=index.getX(i);if(!off.has(root(j)))kept.push(j,index.getX(i+1),index.getX(i+2));
 }
 const removed=(index.count-kept.length)/3;
 if(removed&&kept.length){
  yield;
  const geometry=old.clone();geometry.setIndex(kept);
  return {geometry,removed};
 }
 return {removed};
}
export function retreatDykeGrove(mesh,exclude){
 const work=prepareDykeGrove(mesh,exclude);
 let next;
 do next=work.next();while(!next.done);
 if(next.value?.geometry)mesh.geometry=next.value.geometry;
 return next.value?.removed||0;
}
