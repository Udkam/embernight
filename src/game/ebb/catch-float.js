import {carpentry} from './festival-joinery.js';

const {hypot,ceil,cos}=Math;
// A continuous pressure joint between the winding house and the drift
// ice. Use the two real centre lines, including their full inside turn.
export function springSpans(link){
 const [a,b,c]=link.points.slice().reverse();
 function section(p,q){
  const x=q[0]-p[0],y=q[1]-p[1],len=hypot(x,y);
  return {p,q,len,n:[-y/len,x/len]};
 }
 const first=section(a,b),last=section(b,c),n=first.n,m=last.n;
 const den=1+n[0]*m[0]+n[1]*m[1],joint=n.map((v,i)=>(v+m[i])/den);
 return [first,last].map(({p,q,len},i)=>{
  const start=i?joint:n,end=i?m:joint;
  const at=(d,u,h=-.024)=>{
   const t=d/len;
   const v=k=>(1-t)*(p[k]+start[k]*u)+t*(q[k]+end[k]*u);
   return [v(0),h,v(1)];
  };
  return {at,len};
 });
}
export function frostSplice(link,b){
 const {beam,face}=carpentry(b);
 const half=link.width*.5;
 for(const [i,{at,len}] of springSpans(link).entries()){
  face([at(0,-half,-.101),at(0,half,-.101),at(len,half,-.101),at(len,-half,-.101)],'2d3431');
  const n=ceil(len/1.36);
  for(let k=0;k<n;k++){
   const a=len*k/n,d=len*(k+1)/n-.013;
   const colour=i?(k<3?'5f5544':k<5?'525751':'577270'):'5e503d';
   face([at(a,-half),at(a,half),at(d,half),at(d,-half)],colour,0,.89+.116*cos(k*4.166));
   const crack=.44+.37*cos(k*17.2);
   for(const side of [-1,1]){
    if(!i||k<2)continue;
    const p=(t,u)=>at(a+(d-a)*t,side*(half-u),-.019);
    const run=k===2?.353:k*.131+.317;
    face([p(.31,.174),p(.14,run*.611),p(crack,run),p(.57,run*.699),p(.905,.34),p(.9,.158)],k>6?'799899':'718987');
   }
  }
  for(const side of [-1,1]){
   const low=(u,y)=>at(u,half*side,y);
   face([low(0,-.023),low(0,-.492),low(len,-.492),low(len,-.023)],'453d33');
   face([low(0,-.492),low(0,-1.815),low(len,-1.815),low(len,-.492)],'253b39');
   // The spring is strapped down flush to the timber; no posts pierce
   // the older flat fighting floor under either end of this road.
   for(const [u,v,h,c] of [[.04,.187,-.017,'625138'],[.187,.228,-.016,'997a49'],[.55,.603,-.021,i?'7e8e79':'755534']]){
    const p=(d,w)=>at(d,side*(half-w),h);
    face([p(0,u),p(0,v),p(len,v),p(len,u)],c);
   }
   const p=(d,h)=>at(d,side*(half+.032),h);
   beam(p(0,-.21),p(len,-.21),.141,.246,'50432f');
   if(i)beam(p(0,-.656),p(8.82,-.795),.225,.291,'345452');
  }
  const d=i?.12:len-.26;
  face([at(d,-half,-.013),at(d,half,-.013),at(d+.143,half,-.013),at(d+.143,-half,-.013)],'866b42');
 }
}
export function mountSpringSplice(link,batch,light){
 const mat=light.material(),b=batch();
 mat.uniforms.printGain={value:0};
 frostSplice(link,b);
 const m=b.bake(mat);
 m.name='SpringSplice';return m;
}
