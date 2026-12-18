// A continuous terrain skin sampled from the same signed surface and height
// used for support. Region paint and the topology survey are separate inputs.
export function* contourSkinSteps(b,{bounds,pitch=.25,sample,paint,footer='564a40',drop=1.39}){
 const [x0,x1,y0,y1]=bounds,rows=[];
 for(let y=y0;y<=y1+.0001;y+=pitch){
  const row=[];for(let x=x0;x<=x1+.0001;x+=pitch)row.push({x,y,...sample(x,y)});
  rows.push(row);
  if((rows.length&7)===0)yield;
 }
 const level=q=>[q.x,q.floor-.035,q.y];
 const blend=(a,b,t)=>a.map((x,j)=>x+(b[j]-x)*t);
 const add=input=>{
  const face=[],cuts=[];
  for(let i=0;i<3;i++){
   const a=input[i],z=input[(i+1)%3],ai=a.edge>=0,zi=z.edge>=0;
   if(ai)face.push(level(a));
   if(ai===zi)continue;
   const t=a.edge/(a.edge-z.edge),e=blend(level(a),level(z),t);
   face.push(e);cuts.push(e);
  }
  if(face.length<3)return;
  const {colour,shade}=paint(input);
  b.facet(face,colour,true,0,shade);
  if(cuts.length===2){
    const [a,z]=cuts;
    b.facet([a,z,[z[0],z[1]-drop,z[2]],[a[0],a[1]-drop,a[2]]],footer,false,0,.82);
  }
 };
 for(let y=1;y<rows.length;y++){
  if((y&7)===0)yield;
  for(let i=1;i<rows[y].length;i++){
  const a=rows[y-1][i-1],q=rows[y-1][i],r=rows[y][i],z=rows[y][i-1];
  if(Math.max(a.edge,q.edge,r.edge,z.edge)<0)continue;
  add([a,q,r]);add([a,r,z]);
  }
 }
}

export function contourSkin(b,args){
 for(const _ of contourSkinSteps(b,args)){}
}