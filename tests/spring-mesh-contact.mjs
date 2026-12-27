import {Vector3} from '../src/vendor/three.min.js';

// Shared in world space by the coat and the moving paper. Each triangle
// carries its edges and box so the per-frame test can reject most pairs.
export function worldFaces(node){
 const rows=[];
 node.traverseVisible(mesh=>{
  if(!mesh.isMesh)return;
  const {attributes:{position},index}=mesh.geometry;
  const point=i=>new Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0,n=index?index.count:position.count;i<n;i+=3){
   const a=point(i),b=point(i+1),c=point(i+2);
   rows.push({a,b,c,e:b.clone().sub(a),f:c.clone().sub(a),
    lo:a.clone().min(b).min(c),hi:a.clone().max(b).max(c)});
  }
 });
 return rows;
}

const h=new Vector3(),s=new Vector3(),q=new Vector3(),dir=new Vector3();
export function ray(origin,direction,{a,e,f}){
 const det=e.dot(h.crossVectors(direction,f));
 if(Math.abs(det)<1e-13)return -Infinity;
 const u=s.subVectors(origin,a).dot(h)/det;
 if(u<0||u>1)return -Infinity;
 const v=direction.dot(q.crossVectors(s,e))/det;
 return v<0||u+v>1?-Infinity:f.dot(q)/det;
}
function penetrates(a,b,face){
 const t=ray(a,dir.subVectors(b,a),face);
 return t>1e-6&&t<1-1e-6;
}
export function intersects(A,B){
 for(let i=0;i<A.length;i++)for(let j=A===B?i+1:0;j<B.length;j++){
  const x=A[i],y=B[j];
  if(x.hi.x<y.lo.x||x.lo.x>y.hi.x||x.hi.y<y.lo.y||x.lo.y>y.hi.y||x.hi.z<y.lo.z||x.lo.z>y.hi.z)continue;
  if(A===B&&[x.a,x.b,x.c].some(p=>p===y.a||p===y.b||p===y.c))continue;
  if(penetrates(x.a,x.b,y)||penetrates(x.b,x.c,y)||penetrates(x.c,x.a,y)||
     penetrates(y.a,y.b,x)||penetrates(y.b,y.c,x)||penetrates(y.c,y.a,x))return true;
 }
 return false;
}
