import {BufferGeometry,Float32BufferAttribute,Color,Vector3} from '../../vendor/three.min.js';

const {sin,cos,PI}=Math;
export const tau=2*PI;
export const gold=[0x89401b,0xd99443,0xffdc87,0xffefb9,0xbf772f,0x733616];
export const jade=[0x0d2825,0x245448,0x396e50,0x285342,0x12342e];
export const copper=[0x59211c,0x922519,0xd74221,0xf86930,0xb73523,0x6a251b];
export const skin=[0x96512c,0xc38146,0xe8af70,0xffdda3,0xffbc7f,0xb46f48];

// Catmull–Rom evaluated in the local coordinate frame. The fourth
// component follows the same curve as the centre to taper the section.
export function curve(path,steps=3){
 const out=[];
 for(let i=1;i<path.length;i++){
  const a=path[Math.max(0,i-2)],b=path[i-1],c=path[i],d=path[Math.min(path.length-1,i+1)];
  for(let j=0;j<steps;j++){
   const u=j/steps;
   out.push(b.map((n,k)=>{
    const p=.5*(c[k]-a[k]),q=.5*(d[k]-n),h=c[k]-n;
    return n+u*(p+u*(3*h-2*p-q+u*(p+q-2*h)));
   }));
  }
 }
 out.push(path.at(-1));
 return out;
}
export function pathAlong(segments,get){
 return Array.from({length:segments+1},(_,i)=>get(i/segments));
}
const pigments=new Map();
function paint(hex){
 if(!pigments.has(hex))pigments.set(hex,new Color(hex));
 return pigments.get(hex);
}

// The kit uses joint space (Y up, Z forward). UVs encode roughness and
// emission for lacquer.js. Indexed strips keep folds soft across each panel.
export function carving(){
 const position=[],color=[],uv=[],indices=[];
 function point(x,y,z,hex,shade=1,rough=.64,lit=0,alpha=1){
  const c=paint(hex);
  color.push(c.r*shade,c.g*shade,c.b*shade,alpha);
  uv.push(rough,1-lit);
  return position.push(x,y,z)/3-1;
 }
 function join(a,b,loop=false){
  for(let i=0;i<a.length-(loop?0:1);i++){
   const j=(i+1)%a.length;
   indices.push(a[i],a[j],b[j],a[i],b[j],b[i]);
  }
 }
 // One longitudinal strip per radius. All points, including fine veins,
 // stay on the same indexed surface, in both the game and the fit export.
 function fabric(rows,cols,get,closed=false){
  let last;
  for(let i=0;i<=rows;i++){
   const row=[];
   for(let j=0;j<cols+(closed?0:1);j++)row.push(point(...get(i/rows,j/cols,i,j)));
   if(last)join(last,row,closed);
   last=row;
  }
 }
 // Parallel-transport a ring along the grain. The stripe follows the bends
 // instead of changing sides where a twig turns through vertical.
 function stem(path,tones,n=7,rough=.61,lit=0,grain=0){
  let ref=new Vector3(.161,.339,.927),last;
  for(let i=0;i<path.length;i++){
   const [x,y,z,r]=path[i],before=path[Math.max(0,i-1)],after=path[Math.min(path.length-1,i+1)];
   const tangent=new Vector3(after[0]-before[0],after[1]-before[1],after[2]-before[2]).normalize();
   const side=new Vector3().crossVectors(tangent,ref).normalize();
   ref=new Vector3().crossVectors(side,tangent).normalize();
   const row=[];
   for(let j=0;j<n;j++){
    const a=j*tau/n+.076*i,phase=4*a-.173*i+.49*sin(.812*i);
    const radius=Math.max(r,.00032)*(1+grain*(.146*sin(phase)+.057*sin(3*a+.73*i)));
    const u=radius*cos(a),v=radius*sin(a);
    row.push(point(x+ref.x*u+side.x*v,y+ref.y*u+side.y*v,z+ref.z*u+side.z*v,
     tones[j%tones.length],.93+.07*sin(i*1.48+j)+.221*grain*sin(phase),rough,lit));
   }
   if(last)join(last,row,true);
   if(!i||i===path.length-1){
    const cap=i?row:row.slice().reverse();
    for(let j=2;j<n;j++)indices.push(cap[0],cap[j-1],cap[j]);
   }
   last=row;
  }
 }
 // Varying elliptical cross sections, from a heel to a folded shoulder.
 function form(path,tones,n=20,fold=0,steps=2){
  const rows=curve(path,steps);
  fabric(rows.length-1,n,(t,u,i,j)=>{
   const [x,y,z,w,d]=rows[i],a=-tau*u;
   const wave=sin(a*7+.72*sin(7*t)+t*2.3)+.42*sin(11*a-4*t);
   const k=1+fold*wave;
   return [x+cos(a)*w*k,y,z+sin(a)*d*k,tones[j%tones.length],.91+.088*sin(t*PI)+fold*wave*3.1];
  },true);
 }
 function finish(){
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(position,3));
  geometry.setAttribute('color',new Float32BufferAttribute(color,4));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
 }
 return {fabric,form,stem,finish};
}
