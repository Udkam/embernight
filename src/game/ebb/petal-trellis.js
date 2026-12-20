import {carpentry,frame,interp} from './festival-joinery.js';
const {cos,sin,PI,abs,min,max}=Math;
const leafInk=['496449','405844','52724e','4c724f','37554b','52715e'];
const vein=['73824f','788051','607e4b','889353'];
const cone=[['f3cc9f','c08576','f9d29a'],['b693a1','805471','f1c397'],['d7775d','9e5855','f3b774']];

// The two banks share a planted edge. Keep a bell-shaped corolla on a
// real twisting stem. A flower has a tapered tube, folded mouth and eye.
export function bindweed(b){
 const {face,beam}=carpentry(b);
 function leaf(base,width,a,j,droop){
  const q=frame(...base,a),lift=.41*sin(j*1.274),h=width*(lift-droop);
  const at=(u,t,v)=>q(width*u,width*t+h*u,width*v);
  const eye=at(.19,.115,0),tip=at(1.067,-.13,0);
  for(const sign of [-1,1]){
   const pts=[[0,0,0],[-.159,-.047,.236],[.067,.015,.494],[.46,.047,.433],[.751,-.042,.24]].map(([x,y,z])=>at(x,y,z*sign));
   pts.push(tip);
   for(let i=1;i<pts.length;i++)face([pts[i-1],pts[i],eye],leafInk[(j+(sign>0?1:3))%leafInk.length],0,.749+.068*i);
  }
  face([at(0,.018,0),at(.276,.127,-.042),at(.882,-.069,0),at(.285,.122,.035)],vein[j%vein.length]);
 }
 function flower(base,r,turn,tone){
  const p=frame(...base,turn),[outer,inside,seed]=cone[tone];
  const at=(a,t,y)=>p(r*(.27*y+cos(a)*t),r*(y-.497*t*cos(a)),r*sin(a)*t);
  const ring=(a,t,y)=>at(a,t*(.939+.109*cos(5*a)),y+.112*cos(5*a));
  for(let j=0;j<10;j++){
   const a=j*PI/5,next=a+PI/5;
   const head=ring(a,1,1.39),end=ring(next,1,1.39),eye=at(a,.225,.765),far=at(next,.225,.765);
   face([base,eye,far],seed,0,.73);
   face([eye,far,end,head],j%2?inside:outer,.027,j%2?1.13:.93);
   face([eye,head,at(a+.084,.823,1.253)],outer,.079);
   face([eye,far,at(a,0,.821)],seed,.181);
  }
 }
 function cluster(base,radius,seed,n=9,flowers=1){
  for(let j=0;j<n;j++){
   const angle=seed*2.341+2.39996*j,u=.711*radius*((j*.634) % 1),h=radius*(.234+.435*cos(angle*1.734)**2);
   const tip=[base[0]+u*cos(angle),base[1]+h,base[2]+u*sin(angle)];
   beam(base,tip,.045,.046,'6e6734');
   leaf(tip,radius*(.422+.211*sin(seed*5.9+j)**2),angle,seed+j,j>5?.13:.006);
   if(j<flowers)flower(tip,radius*(j===0?.374:.278),angle*.7+.836,(seed+j)%3);
  }
 }
 return {leaf,cluster};
}

// Radial edge of the existing survey, including every short corner.
export function lip(o,a){
 const x=cos(a),z=sin(a);let r=Infinity;
 for(const [i,p]of o.edge.entries()){
  const next=o.edge[(i+1)%o.edge.length],dx=next[0]-p[0],dz=next[1]-p[1];
  const side=x*dz-z*dx;
  if(abs(side)<.0001)continue;
  const t=(p[0]*z-p[1]*x)/side;
  const radius=(p[0]*dz-p[1]*dx)/side;
  if(t>=0&&t<=1&&radius>0)r=min(r,radius);
 }
 return r;
}
export function gardenTerrace(o,b,plants){
 const {face,beam}=carpentry(b),{cluster}=bindweed(plants);
 const edge=(a,w,h)=>{const r=lip(o,a)+w;return [r*cos(a),h,r*sin(a)];};
 const rows=[],n=56;
 for(let i=0;i<=n;i++){
  const t=i/n,a=2.811+2.683*t;
  const top=max(0,sin(t*PI))**.59,bank=top*(5.02+.82*sin(t*11.84)+.63*cos(3.98*t));
  const rise=top*(1.8+.625*sin(17*t)+.307*sin(t*28));
  const settle=1-.804*max(0,1-abs(t-.684)*11);
  const set=(u,h)=>edge(a,u*bank+.642,h*rise+.073*sin(i*3.17));
  const shelf=[edge(a,.013,-1.77),edge(a,.024,-.092),set(.074,.143*settle),set(.26,.302*settle),set(.301,.621*settle),
   set(.584,.84),set(.649,1.28),set(1,1.334),set(1.23,.947),edge(a,1.4*bank,-2.107)];
  rows.push(shelf);
  if(i>0){
   const prev=rows[i-1];
   const c=['374443','524e45','565044','4b342d','534c42','483a31','5c5938','3a5239','273f37'];
   for(let k=0;k<c.length;k++){
    face([prev[k],shelf[k],shelf[k+1],prev[k+1]],c[k],0,.89+.157*sin(i*1.23+k*4.41));
   }
   // Glimpses of the two woven retainers through the vine leaves.
   for(const v of [3,5]){
    beam(prev[v+1],shelf[v+1],.15,.139,v===3?'897548':'775a3e');
    if(i%3===0)beam(prev[v],prev[v+1],.138,.122,'64432a');
   }
   if(top>.43){
    const foot=edge(a,.106,-.019),crown=shelf[2];
    const toe=interp(foot,crown,.32);
    toe[1]+=.118+.117*sin(i*1.364)**2;
    face([prev[1],foot,toe,prev[2]],'3b4248',0,.871+.148*sin(i*1.41));
    face([toe,crown,prev[2]],'424c4b');
    if(i%5===3||i%9===0){
     // Old exposed tendrils pin the wet cobble under the cut edge.
     for(const shift of [-.004,.011,.029]){
      const start=edge(a+shift,.821,crown[1]+.062),bend=edge(a+.017+shift,.464,toe[1]+.056);
      const end=edge(a+.023+shift,.168,.015);
      beam(start,bend,.047,.055,'796049');beam(bend,end,.042,.043,'644e33');
     }
     cluster(toe,.314,i+271,6,i%2);
    }
   }
  }
  if(top>.16){
   cluster(shelf[2],(.493+.188*cos(i*8.12))*min(.98,top+.269),i,6,(i%4===1)?1:0);
   if(i%2===0)cluster(shelf[4],(.831+.271*sin(i*3.842))*top,59+i,10,i%3?1:2);
   if(i%2===1)cluster(shelf[6],(.947+.381*sin(i*7.42))*top,103+i,10,i%4===1?2:0);
  }
 }
 for(const i of [0,n])face(rows[i],'493f32');
 // A long, pitched trellis catches the morning light above the nursery.
 // Its open ends slope back into the beds, never framing a false door.
 const bent=(i,back)=>{
  const t=i/6,source=rows[19+4*i][back?7:5],h=3.729+1.308*sin(t*2.98)-.952*t;
  return [source[0]+.399*t,h+(back?.933:0),source[2]+(back?-.217:.338)];
 };
 for(let i=0;i<=6;i++){
  const r=rows[19+4*i],a=bent(i,false),z=bent(i,true);
  beam(r[4],a,.125,.147,'705339');beam(r[7],z,.121,.165,'57452f');
  beam(a,z,.161,.139,'9f7143');
  if(i===0)continue;
  const prev=bent(i-1,false),rear=bent(i-1,true);
  beam(prev,a,.216,.191,'75533c');beam(rear,z,.134,.143,'665634');
  for(const u of [.19,.39,.59,.79]){
   const l=interp(prev,rear,u),h=interp(a,z,u);
   beam(l,h,.098,.092,'937243');
  }
  for(const u of [.26,.84]){
   const plant=interp(prev,a,u);
   cluster(plant,.978+.251*cos(i*3.64+u),167+2*i+ +(u>.5),9,u>.5?1:2);
   const end=interp(r[3],plant,.413);
   beam(plant,end,.064,.063,'5a6232');
   cluster(interp(plant,end,.721),.562,i+181,5,i%3===2?1:0);
  }
 }
}
