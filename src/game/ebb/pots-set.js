import {jugDocks,tankDocks,jugTanks,potsRoom,potsVolumes,fluidLine} from './pots-layout.js';
const {cos,sin,PI,max,hypot,min}=Math,rad=2*PI,detail=28;
const pt=(q,r,a,h)=>[q.x+r*cos(a),h,q.y+r*sin(a)];
const skin=['7f5443','7c5746','8c5f47','9d694f','ae7a55','8c6a58','9f7353','ba986c','9b775a'];
function surface(b,q,levels,mode){
 for(let j=1;j<levels.length;j++){
  const [r,h]=levels[j-1],[R,H]=levels[j];
  for(let i=0;i<detail;i++){
   const a=rad*i/detail,z=rad*(i+1)/detail;
   const fit=[pt(q,r,a,h),pt(q,r,z,h),pt(q,R,z,H),pt(q,R,a,H)];
   b.facet(mode==='inner'?fit:fit.toReversed(),mode==='inner'?'53483f':skin[(j*2+(i>>2))%skin.length],false,0,.89+.118*cos(i*1.12));
  }
 }
}
function tubing(b,a,z,thick,color){
 const dx=z[0]-a[0],dy=z[2]-a[2],l=hypot(dx,dy)||1,u=dy/l*thick,v=-dx/l*thick;
 const at=(p,x,y)=>[p[0]+u*x,p[1]+y*thick,p[2]+v*x];
 b.facet([at(a,-1,.2),at(z,-1,.2),at(z,-.42,1),at(a,-.42,1)],color,true,0,.86);
 b.facet([at(a,-.42,1),at(z,-.42,1),at(z,.43,1),at(a,.43,1)],'a28658',true,0,.91);
 b.facet([at(a,.43,1),at(z,.43,1),at(z,1,.2),at(a,1,.2)],color,true,0,.81);
}
function setFaucet(b,q,i){
 const x=q.x,z=q.y,y=.023;
 const p=(a,b)=>[x+a,z+b],points=[p(-.63,-.39),p(-.31,-.60),p(.45,-.55),p(.72,-.27),p(.64,.42),p(-.37,.54)];
 b.cap(points,y,'73604b',0,1);
 const rot=i===2?-1:1;
 for(const k of [-1,1]){
  b.line(p(k*.19,-.21),p(k*.26,.23),.092,y+.025,'a5946b');
  b.line(p(k*.19,-.21),p(k*.19+rot*.11,-.38),.09,y+.028,'b4a580');
 }
}
export function mountPots(o,group,batch,mat){
 if(o.id!==potsRoom)return ()=>{};
 const b=batch(),d=[...jugDocks,...tankDocks];
 d.forEach((q,i)=>setFaucet(b,q,i));
 // The casting floor contains the grooves and the runners, never another
 // prop collage or above-floor obstacle in the old save landing.
 for(const [a,z] of [[[-4.9,-1.09],[-4.31,7.44]],[[-4.31,7.44],[-4.71,11.45]],
  [[.02,5.24],[.03,8.73]],[[.03,8.73],[-4.5,9.22]],[[.03,8.73],[4.5,9.30]],
  [[4.9,-1.04],[4.44,7.69]],[[4.44,7.69],[4.75,11.74]]]){
  b.line(a,z,.167,.013,'4c4c44');b.line(a,z,.051,.021,'a58b6b');
 }
 const tanks=jugTanks.map((q,i)=>{
  const h=q.h,r=q.r,casing=[[.65,.04],[.74,.20],[.88,.30],[.98,.63],[1,1.12],[.91,1.5],[.73,1.83],[.71,2.02],[.76,2.10]];
  surface(b,q,casing.map(([u,v])=>[r*u*.929,v*h/2.10]),'outer');
  surface(b,q,[[.70,2.095],[.69,1.79],[.82,1.24],[.77,.70],[.64,.26]].map(([u,v])=>[r*u*.929,v*h/2.10]),'inner');
  b.ring([q.x,q.y],r*.712,.095,h+.004,'ad8f68',detail,.04);
  b.ring([q.x,q.y],r*.76,.069,h*.776,'655043',detail,0);
  const faceX=q.x+(i?-1:1)*.38,faceZ=q.y+r*.98;
  for(let k=0;k<=q.units;k++){
   const y=h*fluidLine(k,q.units);
   b.facet([[faceX-.20,y-.019,faceZ],[faceX+.22,y-.019,faceZ],[faceX+.22,y+.031,faceZ],[faceX-.20,y+.031,faceZ]],'d5ba7d',false,0,.96);
  }
  tubing(b,[faceX-.243,.13,faceZ+.007],[faceX-.243,h*1.024,faceZ+.007],.055,'624d3c');
  const water=batch(),radius=r*.609;
  water.cap(Array.from({length:detail},(_,k)=>[q.x+radius*cos(rad*k/detail),q.y+radius*sin(rad*k/detail)]),0,'5a9e96',.061,.964);
  water.ring([q.x,q.y],radius-.083,.032,.004,'b7bc87',detail,.115);
  const fluid=water.bake(mat);group.add(fluid);
  const levels=Array.from({length:q.units},(_,k)=>{
   const b=batch(),y=h*fluidLine(k+1,q.units);
   b.facet([[faceX-.188,y-.143,faceZ+.013],[faceX+.184,y-.143,faceZ+.013],[faceX+.184,y-.043,faceZ+.013],[faceX-.188,y-.043,faceZ+.013]],'b5dcaf',false,.135,.95);
   const lit=b.bake(mat);group.add(lit);return lit;
  });
  return {q,fluid,levels};
 });
 group.add(b.bake(mat));
 let shown=null,tween=null;
 return (s,frame)=>{
  const next=potsVolumes(s), here=s.id===potsRoom;
  if(!here||!shown||frame.reduced||s.countdown){shown=next;tween=null;}
  if(next.some((v,i)=>v!==shown[i])){
   if(!tween||next.some((v,i)=>v!==tween.next[i]))tween={from:shown,next,t:s.now};
   const w=min(1,max(0,(s.now-tween.t)/.385)),phase=w*w*(3-2*w);
   shown=tween.from.map((u,i)=>u+(tween.next[i]-u)*phase);
  }
  tanks.forEach(({q,fluid,levels},i)=>{
   fluid.visible=shown[i]>.03;fluid.position.y=q.h*fluidLine(shown[i],q.units);
   levels.forEach((m,k)=>{m.visible=next[i]>k;});
  });
 };
}
