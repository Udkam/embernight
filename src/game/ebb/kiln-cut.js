// Boolean trim in the common survey plane. Scenic faces may never occupy a
// player corridor; render quads and collision capsules come from one road plan.
const {hypot,atan2,cos,sin,PI,min,max}=Math;
const xy=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const side=(a,b,p)=>(b[0]-a[0])*(p[2]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
export function walkMask(a,b,w){
 const theta=atan2(b.y-a.y,b.x-a.x),m=[];
 for(const [p,bias] of [[b,-.5],[a,.5]])for(let j=0;j<=8;j++){
   const t=theta+PI*(bias+j/8);
   m.push([p.x+cos(t)*w,p.y+sin(t)*w]);
 }
 const x=m.map(p=>p[0]),y=m.map(p=>p[1]);
 return {m,box:[min(...x),min(...y),max(...x),max(...y)]};
}
function walkMasks(rows,half){
 if(!rows)return [];
 return rows.slice(1).map((b,i)=>walkMask(rows[i],b,half+.38));
}
export function kilnMasks(ways,wardWalls=[]){
 return ways.flatMap(w=>{
   const q=w.kiln;
   return [...walkMasks(q.deck,q.half),...walkMasks(q.cold,1.92),
     ...walkMasks(q.yard,2.45),...walkMasks(q.draft,2.18)];
 }).concat(wardWalls.map(m=>{
   const x=m.map(p=>p[0]),y=m.map(p=>p[1]);
   return {m,box:[min(...x),min(...y),max(...x),max(...y)]};
 }));
}
function boxOver(p,[x,y,u,v]){
 const wx=p.map(p=>p[0]),wy=p.map(p=>p[2]);
 return !(min(...wx)>u||max(...wx)<x||min(...wy)>v||max(...wy)<y);
}
function partition(points,a,b){
 const yes=[],no=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],v=side(a,b,p),w=side(a,b,q);
  const take=v>=-.00001,next=w>=-.00001;
  (take?yes:no).push(p);
  if(take!==next){
   const t=v/(v-w);const r=xy(p,q,t);
   yes.push(r);no.push(r);
  }
 }
 return [yes,no];
}
export function cutKilnScenery(facets,masks){
 return {facet(points,...paint){
   let remainder=[points];
   for(const {m,box} of masks){
     const output=[];
     for(const face of remainder){
       if(!boxOver(face,box)){output.push(face);continue;}
       let inside=face;
       for(let i=0;i<m.length&&inside.length>=3;i++){
          const [keep,out]=partition(inside,m[i],m[(i+1)%m.length]);
          if(out.length>=3)output.push(out);
          inside=keep;
       }
     }
     remainder=output;if(!remainder.length)break;
   }
   for(const face of remainder)facets.facet(face,...paint);
 }};
}
