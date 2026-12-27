import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';

export function counterReturnMesh(ground,stone,roof,way,quietRoof=true,shortMeasureEave=true){
 const g=way.measure,[x0,x1,y0,y1]=g.bounds,{sin,cos,abs,hypot,ceil,max,min}=Math;
 contourSkin(ground,{bounds:[x0-.18,x1+.18,y0-.18,y1+.18],pitch:.152,drop:.57,footer:'3a4146',
  sample(x,y){const q=gradeProfile(g,x,y);return {...q,floor:q.floor+.033};},
  paint(tri){
   const p=tri[0],axis=.92*p.y+.39*p.x,cross=.92*p.x-.39*p.y,
    row=Math.floor(axis*1.74),crack=abs(sin(axis*5.47))<.105||abs(sin((cross+(row%2)*.23)*3.57))<.075;
   return {colour:p.edge<.49?'5a5751':p.edge<.94?'787469':'8e8374',
    shade:.89+.054*cos(p.x*1.11+p.y*.61)-.19*(crack?1:0)};
  }
 });
 const rows=[],pi=Math.PI;
 let at=0;
 for(let j=1;j<g.points.length;j++){
  const a=g.points[j-1],b=g.points[j],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy),u=dx/d,v=dy/d;
  if(d<.001)continue;
  const n=ceil(d/.325);
  for(let i=1;i<=n;i++){
   const f=i/n,s=at+d*f;
   if(s<9.83||s>24.89)continue;
   const x=a[0]+dx*f,y=a[1]+dy*f,z=gradeProfile(g,x,y).floor;
   const half=a[3]+(b[3]-a[3])*f;
   const xy=w=>[x+v*w,y-u*w],rim=k=>{
    for(let w=half+.155;w<half+2.37;w+=.065){
     if(gradeProfile(g,...xy(w*k)).edge<-.66)return w*k;
    }
    return (half+2.37)*k;
   };
   // Thin upper rooves share the same horizontal rails; the exterior
   // brick support never enters the footprint of the player capsule.
   const cell=max(0,min(1,(s-9.83)*1.08,(24.89-s)*1.03));
   const shape=(t,h)=>{const [x,y]=xy(t);return [x,z+h,y];};
   const left=rim(-1),right=rim(1);
   const crown=.33+.36*Math.sin((s-9.83)*.42)**2;
   const faces=[];
   for(let k=0;k<9;k++){
    const t=k/8,w=(left-.27)+(right-left+.54)*t,h=2.64+(crown+.39)*sin(pi*t);
    faces.push(shape(w,h));
   }
   const wall=k=>{const edge=k<0?left:right;
    return [shape(edge+k*.144,-.53),shape(edge,-.12),shape(edge,.40*cell),shape(edge+k*.18,.45*cell),shape(edge+k*.60,.31*cell),shape(edge+k*.66,-.57)];};
   rows.push({s,x,y,z,faces,l:wall(-1),r:wall(1),left,right,shape,u,v});
  }
  at+=d;
 }
 // Clip the inner masonry against the signed *swept* path, not the
 // local section alone: the next leg of the bend can occupy the same XY.
 function masonry(v,tone,up,lit,shade){
  for(let j=1;j<v.length-1;j++){
   const q=[v[0],v[j],v[j+1]];let intrudes=false;
   for(let a=0;a<=8;a++)for(let b=0;b<=8-a;b++){
    const [x,z,y]=q[0].map((_,k)=>(q[0][k]*a+q[1][k]*b+q[2][k]*(8-a-b))*.125);
    const v=gradeProfile(g,x,y);
    if(v.edge>-.092&&z>v.floor+.09&&z<v.floor+2.16)intrudes=true;
   }
   if(!intrudes)stone.facet(q,tone,up,lit,shade);
  }
 }
 const roofEnd=shortMeasureEave?rows.findLastIndex(row=>row.s<=21.581):rows.length-4;
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  for(const side of ['l','r'])for(let k=1;k<a[side].length;k++){
   const h=['435056','635e58','767264','817767','575b54'][k-1];
   masonry([a[side][k-1],b[side][k-1],b[side][k],a[side][k]],h,true,0,.89+.07*cos(j*.56));
  }
  if(j<4||j>roofEnd)continue;
  const colors=quietRoof?['564e46','5b5148','5d5249','5f534a','5e5249','5b5048','584e46','554c45']:
    ['5f4f48','735952','85685c','66574c','594b44','4e4140','594644','654a41'];
  for(let k=1;k<a.faces.length;k++){
   roof.facet([a.faces[k-1],b.faces[k-1],b.faces[k],a.faces[k]],colors[k-1],true,0,quietRoof?.9+.036*cos(j*.8+k*.81):.85+.14*cos(j*.8+k*.81));
   if(j%4===0&&k===4)roof.facet([a.faces[k-1],b.faces[k-1],b.faces[k],a.faces[k]].map(([x,z,y])=>[x,z+.026,y]),quietRoof?'63574c':'8f6955',true,0,quietRoof?.908:.96);
  }
 }
 if(shortMeasureEave&&roofEnd>=4){
  // Close the original thin weather roof at the last complete transverse
  // section, over the repositioned last support pair, not across the gate.
  const edge=rows[roofEnd].faces,low=([x,z,y])=>[x,z-.086,y];
  for(let i=1;i<edge.length;i++){
   const a=edge[i-1],b=edge[i],q=[a,b,low(b),low(a)];
   roof.facet(q,'574f46',false,0,.90);
  }
 }
 const supports=shortMeasureEave?[5,16,27,roofEnd]:[5,16,27,39,rows.length-6];
 for(const i of supports){
  const a=rows[i];if(!a)continue;
  for(const side of [-1,1]){
   const rim=side<0?a.left:a.right;
   const at=(b,d,h)=>{const [x,y,z]=a.shape(rim+side*(.16+b),h);return [x+a.u*d,y,z+a.v*d];};
   const cap=h=>[at(-.07,-.14,h),at(-.07,.14,h),at(.174,.14,h),at(.174,-.14,h)];
   const z=cap(.33),m=cap(.64),q=cap(2.71);
   for(let k=0;k<4;k++){
    const n=(k+1)%4;
    masonry([z[k],z[n],m[n],m[k]],'716457',false,0,1);
    masonry([m[k],m[n],q[n],q[k]],k%2?'60534b':'715854',false,0,.94);
   }
   const hood=cap(2.71);masonry(hood,'8e705d',true,0,.91);
  }
 }
 return rows;
}

export function mountCounterReturn(way,batch,light){
 const g=new T.Group(),floor=batch(),stone=batch(),roof=batch();
 g.name=way.slug;
 counterReturnMesh(floor,stone,roof,way);
 const veil=light.material(),upper=roof.bake(veil);veil.transparent=true;
 g.add(floor.bake(light.material()),stone.bake(light.material()),upper);
 g.userData.drawMeasure=s=>{
  const p=gradeProfile(way.measure,s.p.x,s.p.y);
  const f=Math.min(1,Math.max(0,(p.edge+.61)*.65))*Math.min(1,Math.max(0,-p.floor*1.8));
  veil.uniforms.fade.value=1-.79*f*f*(3-2*f);
  veil.depthWrite=f<.035;upper.renderOrder=f>.035?2:0;
  return [];
 };
 return g;
}
