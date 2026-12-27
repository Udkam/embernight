import {beam} from './upper-craft.js';
import {hubY,pipe} from './ground.js';

// Water spills down one stair and bends around the plinth. At the
// manifold the channel stands half a metre clear of the copper tongues.
// Both side pavements meet the actual margins of the service gallery.
const {sin,cos,abs}=Math;
const knots=[-9.64,-8.52,-7.32,-6.41,-4.85,-3.276,-2.48,-1.611,-.878,.221,
 1.013,1.833,2.562,3.431,4.615,6.44,7.16,8.49,9.64];
const run=x=>{
 const d=abs(x),t=Math.max(0,Math.min(1,(d-.84)/2.2));
 const r=Math.max(0,Math.min(1,(d-6.44)/1.52));
 return hubY-.169+.423*(1-t*t*(3-2*t))-.37*Math.sign(x)*r*r*(3-2*r);
};
const hues=['455047','454a40','454d46','454942','414c42','415048'];
const row=x=>{
 const at=(z,h)=>[x,pipe.floor+h,z],m=run(x);
 const a=.127+.018*sin(x*1.97);
 return [at(hubY-1.8,.002),at(m-a-.087,.013),at(m-a,.017),at(m-a+.028,-.037),
   at(m+a-.033,-.037),at(m+a,.018),at(m+a+.054,.012),at(hubY+1.8,.002)];
};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function stones(b,a,z,i,n){
 const left=[a[n],z[n]],right=[a[n+1],z[n+1]];
 // Recess the short end joints as well as the long stone lip. The
 // actual height anywhere a foot is planted differs by at most 37 mm.
 const p=(i,t)=>mix(left[i],right[i],t);
 const split=(n ? .62 : .436)+.078*sin(.54*i);
 for(const [j,[s,t]] of [[0,split],[split,1]].entries()){
  const end=(u,v)=>mix(p(0,u),p(1,u),v);
  const lip=[end(s+.011,.011),end(s+.011,.989),end(t-.011,.989),end(t-.011,.011)];
  const rim=[end(s,0),end(s,1),end(t,1),end(t,0)].map(([x,h,z])=>[x,h-.018,z]);
  const tint=hues[(i+j+3*n)%hues.length];
  b.facet(lip,tint,true,0,.943+.067*cos(i*2.371+j*.642+n));
  for(let k=0;k<4;k++){
   const q=(k+1)%4;
   b.facet([rim[k],lip[k],lip[q],rim[q]],k===2?'6d6a52':'303932',true);
  }
 }
}
export function runnel(b){
 b.cap([[-9.64,27.2],[9.64,27.2],[9.64,30.8],[-9.64,30.8]],pipe.floor-.072,'273430');
 let a=row(knots[0]);
 for(let i=1;i<knots.length;i++){
  const z=row(knots[i]);
  stones(b,a,z,i,0);stones(b,a,z,i,6);
  const strip=(k,color,lit=0)=>b.facet([a[k],z[k],z[k+1],a[k+1]],color,true,lit);
  strip(1,i%3?'777357':'67634d');strip(2,'2e3831');
  strip(3,i%3?'294744':'344b46',.019);
  strip(4,'494a39');strip(5,i%4?'5b614c':'6b7058');
  if(i%4!==0){
   const x=mix(a[3],a[4],.414+.21*sin(i)),y=mix(z[3],z[4],.36+.134*cos(i));
   const pt=(u,w)=>{
    const [px,h,pz]=mix(x,y,u);
    return [px,h+.009,pz+w];
   };
   b.facet([pt(.027,.001),pt(.872,-.014),pt(.65,.021),pt(.153,.027)],i%3?'648d7c':'797657',true,.048);
  }
  a=z;
 }
 // Old copper grates catch the leaf litter from the steps. Between
 // these grates the low trickle is open to the stonework, not glowing.
 for(const u of [-7.52,-.127,6.96]){
  for(let i=0;i<4;i++){
   const x=u+.11*i,z=run(x);
   beam(b,[x,-3.603,z-.21],[x,-3.603,z+.21],.027,i%2?'94683d':'75573a',.027,5);
  }
 }
}

// The three speaking tubes emerge from a single recessed sounding box.
// The dark timber behind the tongues catches the warm return from the
// real fitting. Everything stays behind the lip that stops the player.
export function soundingBox(b){
 const x=pipe.x,y=pipe.floor,z=pipe.y;
 const at=(u,h,d)=>[x+u,y+h,z+d];
 const arc=(u,h,d)=>at(1.122*cos(u),h+.853*sin(u),d);
 b.facet([at(-1.122,0,-.39),at(1.122,0,-.39),at(1.122,1.23,-.39),at(-1.122,1.23,-.39)],'252b24',false);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/12,d=(i+1)*Math.PI/12;
  b.facet([at(0,1.221,-.39),arc(a,1.223,-.39),arc(d,1.223,-.39)],'282d25',false);
  beam(b,arc(a,1.223,-.335),arc(d,1.223,-.335),.061,i%3?'906036':'b2804c',.063,6);
 }
 for(const k of [-1,1]){
  beam(b,at(k*1.122,0,-.335),at(k*1.122,1.223,-.335),.064,'84512e',.061,6);
  beam(b,at(k*.931,.382,-.367),at(k*.931,1.191,-.367),.039,'634c31');
 }
 for(let i=-1;i<=1;i++){
  const u=i*.371,h=1.62-.17*abs(i);
  beam(b,at(u,.204,-.266),at(u,h,-.266),.093,'6a4e2d',.077,7);
  beam(b,at(u,h-.147,-.266),at(u,h,-.266),.114,'b0844a',.121,7);
 }
}
