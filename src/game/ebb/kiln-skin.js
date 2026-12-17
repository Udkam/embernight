import {kilnSurface} from './kiln-way.js';
const RANGE={vault:[377,408,33,55],rise:[408,441,33,70]},PITCH=.25;
const hue=['827d66','827261','8e7961','8a765d','92735b'];
const ids={through:0,cold:1,yard:2,draft:3};
const mid=(a,b)=>a.edge/(a.edge-b.edge);
const blend=(a,b,t)=>a.map((x,j)=>x+(b[j]-x)*t);
const level=q=>[q.x,q.floor-.035,q.y];
// The gameplay profile and these vertices use the same unique, blended
// ground height. Neither the main climb nor the bypass draws a second slab.
export function buildKilnSkin(ways,kind,b){
 const [x0,x1,y0,y1]=RANGE[kind],rows=[];
 for(let y=y0;y<=y1+.0001;y+=PITCH){
  const row=[];for(let x=x0;x<=x1+.0001;x+=PITCH)row.push({x,y,...kilnSurface(ways,{x,y})});
  rows.push(row);
 }
 const add=input=>{
  const face=[],cuts=[];
  for(let i=0;i<3;i++){
   const a=input[i],z=input[(i+1)%3],ai=a.edge>=0,zi=z.edge>=0;
   if(ai)face.push(level(a));
   if(ai===zi)continue;
   const t=mid(a,z),e=blend(level(a),level(z),t);
   face.push(e);cuts.push(e);
  }
  if(face.length<3)return;
  const palette=kind==='rise'?4:(ids[input.find(q=>q.edge>=0)?.lane??'through']??0);
  const p=input[0],shade=.968+.021*Math.sin(p.x*.46+p.y*.31)+.016*Math.sin(p.y*.63);
  b.facet(face,hue[palette],true,0,shade);
  if(cuts.length===2){
    const [a,z]=cuts;
    b.facet([a,z,[z[0],z[1]-1.39,z[2]],[a[0],a[1]-1.39,a[2]]],'564a40',false,0,.82);
  }
 };
 for(let y=1;y<rows.length;y++)for(let i=1;i<rows[y].length;i++){
  const a=rows[y-1][i-1],q=rows[y-1][i],r=rows[y][i],z=rows[y][i-1];
  if(Math.max(a.edge,q.edge,r.edge,z.edge)<0)continue;
  add([a,q,r]);add([a,r,z]);
 }
}
