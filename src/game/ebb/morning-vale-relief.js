import {BufferAttribute} from '../../vendor/three.min.js';

// Stage facets may reverse winding or drop degenerate triangles. Match
// authored coordinates to the final Float32 vertices, then release the
// table. One batch can carry curved stone, leaves and ordinary flat joinery.
const {fround}=Math;
const tables=new WeakMap();
// Vertices share an X coordinate along the posts and regular ledges.
// Keep exact Y and Z in a short bucket rather than allocating decimal
// strings for thousands of vertices during a single frame's prewarm.
export function vertexTable(){
 const columns=new Map();
 return {
  set([x,y,z],data){
   const k=fround(x);
   columns.set(k,{y:fround(y),z:fround(z),data,next:columns.get(k)});
  },
  get(x,y,z){
   for(let p=columns.get(x);p;p=p.next)if(p.y===y&&p.z===z)return p.data;
  }
 };
}
export function mark(b,p,kind,u,v,w){
 let table=tables.get(b);
 if(!table){table=vertexTable();tables.set(b,table);}
 table.set(p,[kind,u,v,w]);
 return p;
}
export function bakeRelief(b,mat){
 const m=b.bake(mat),table=tables.get(b);
 if(!table)return m;
 const xyz=m.geometry.attributes.position.array,detail=new Float32Array(xyz.length/3*4);
 for(let i=0,j=0;i<xyz.length;i+=3,j+=4){
  const data=table.get(xyz[i],xyz[i+1],xyz[i+2]);
  if(data)detail.set(data,j);
 }
 // A brace or stem may touch one exact point of a roof pan or a blade.
 // Keep the whole plain triangle plain. Interpolating two material IDs
 // would introduce a spurious contour where the surfaces meet.
 for(let j=0;j<detail.length;j+=12){
  if(detail[j]!==detail[j+4]||detail[j]!==detail[j+8])detail.fill(0,j,j+12);
 }
 m.geometry.setAttribute('valeDetail',new BufferAttribute(detail,4));
 tables.delete(b);
 return m;
}
