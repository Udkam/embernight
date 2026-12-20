import {brief,soupInHand,soupRadius,canFerry,ferrySlip} from './ferry.js';
import {heart,islands} from './delta.js';
import {carpentry,frame} from './festival-joinery.js';

const {sin,cos,PI}=Math;
export function soupSteps(){
 const bed=islands[heart],{angle}=ferrySlip('Shardgate');
 const lane=frame(bed.x,0,bed.y,angle);
 return brief[2].map(([u,v])=>lane(v,0,u));
}

// Two different dishes glazed into the step. The brass rim is also the
// exact limit for putting the soup down. The blue one bears a running vine.
function plate(b,[x,,z],gold){
 const {face}=carpentry(b);
 const polar=(t,r,h)=>[x+cos(t)*r,h,z+sin(t)*r];
 const edge=gold?'e1aa54':'cee7d7',ink=gold?'975731':'153563';
 const bands=[[0,.016],[.812,.016,gold?'573722':'223566'],[.866,.023,ink],
  [.9,.028,edge],[.958,.026,ink],[1.071,.04,gold?'b77e4b':'537692'],
  [soupRadius,.045,edge],[soupRadius+.067,.009,'45382e']];
 for(let k=0;k<48;k++){
   const a=k*PI/24,t=a+PI/24;
   for(let i=1;i<bands.length;i++){
     const [r,h]=bands[i-1],[v,y,c]=bands[i];
     face([polar(a,r,h),polar(t,r,h),polar(t,v,y),polar(a,v,y)],c,i===6?.34:.04,
       .85+.14*sin(3.115*k+i));
   }
   if(k%4===1||k%4===2)
    face([polar(a,.929,.054),polar(t,1.015,.054),polar(a,1.054,.054)],gold?'dba458':'36575c',.1);
 }
 // An open foot, a deliberately narrow waist and a wide mouth remain
 // recognisable at 32 pixels. Use a broken blue-and-white wave on the full cup.
 const place=(u,v,y=.036)=>[x+u,y,z+v];
 const curve=(t,m)=>place(t*(.63-.17*m),-.28+.704*m*(1-.603*t*t),.039);
 for(let k=0;k<16;k++){
   const a=k/8-1,t=a+.125;
   face([curve(a,0),curve(t,0),curve(t,1),curve(a,1)],edge,.28);
 }
 const line=(u,v,w,r,c,h)=>face([place(u,v,h),place(w,v,h),place(w,r,h),place(u,r,h)],c,.16);
 line(-.187,.397,.187,.492,edge,.043);
 line(-.68,-.313,.68,-.21,edge,.045);
 if(!gold){
   for(let j=0;j<18;j++){
     const at=(i,q)=>place((i-9)*.059,.018+.054*sin(i*.729)+q,.048);
     face([at(j,0),at(j,.084),at(j+1,.084),at(j+1,0)],ink);
   }
 }
}

// A translucent brush stroke would need sorting against the ferryman's
// steam. Use small tapered opaque threads and lift only the warm ends.
function vapour(b){
 const {face}=carpentry(b);
 for(let i=0;i<3;i++){
   const p=(j,s)=>{
     const t=j/10;
     return [(i-1)*.222+.085*sin(5.51*t+i*2.04)+s*.042*sin(t*PI),
       .08+t*(i===1?.76:.59),t*-.137];
   };
   for(let j=0;j<10;j++)face([p(j,-1),p(j,1),p(j+1,1),p(j+1,-1)],j<4?'efc991':'e8d6ac',.39,1-j*.064);
 }
}

export function mountWarmBowls(make){
 const spots=soupSteps();
 make('StonewareInlay',b=>spots.forEach((p,i)=>plate(b,p,i)),false);
 const wisp=make('WarmCup',vapour,false);
 return (s,t,still)=>{
   const time=soupInHand(s),p=s.p;
   const completed=canFerry(s,'Shardgate');
   wisp.visible=!completed&&!s.fight&&!s.cut&&!s.death;
   if(!wisp.visible)return [];
   const [x,,z]=spots[time>0?1:0],rise=still?0:.043*sin(4.39*t);
   const size=time>0?.563+.371*time/4.915:1;
   // Steam moves to the free side of the carrier. The *light* lands on
   // the receiving dish so that it remains visible beneath the sword.
   wisp.position.set(time>0?p.x-.463:x,(time>0?.797:-.066)+rise,time>0?p.y+.15:z-.465);
   wisp.scale.set(size,size*(1+2*rise),size);
   return time>0?[{x,y:z,z:.52,w:.876+rise*1.54}]:[];
 };
}
