import {carpentry,frame,stain} from './festival-joinery.js';
import {paintOnlyLayer} from '../lacquer.js';

const {sin,cos,PI}=Math;
const tau=PI*2;
const bronze='9b683d',edge='d19854';
const power=(x,h,z)=>[x,h,z];
const hub=(x,h,z,a,d)=>[x+d*cos(a),h,z+d*sin(a)];
// A shipwright's fish-belly mortise. The ends line up with the two
// mooring drums. There is no gap in the walking or collision surface.
export function belly(t,r=1){
 const u=14.773*cos(t)*r;
 return [u,.095*u-.12+4.982*sin(t)*r*(1-.235*(u/14.773)**2)];
}

function gear(b,n,r,hand){
 const {beam,face,lathe}=carpentry(b);
 const y=-.362;
 const at=(t,d,h=y)=>hub(0,h,0,tau*t/n,d);
 const outer=r-.137,inner=outer*.807;
 for(let i=0;i<n;i++){
  const hue=i%6===1?'806248':bronze;
  const p=(u,d,h)=>at(u+i,d,h);
  face([p(0,outer),p(.5,outer),p(1,outer),p(1,inner),p(0,inner)],hue);
  face([p(0,outer),p(1,outer),p(1,outer,y-.156),p(0,outer,y-.156)],'614231');
  face([p(0,inner),p(1,inner),p(1,inner,y-.121),p(0,inner,y-.121)],'664336');
  face([p(0,outer-.049,y+.012),p(1,outer-.049,y+.012),p(1,outer-.079,y+.012),p(0,outer-.079,y+.012)],edge,.037);
  if(!hand){
   const step=i%4===0?.129:.036;
   face([p(.241,inner+.021,y+.016),p(.327,inner+.021,y+.016),p(.361,inner+step+.07,y+.017),p(.227,inner+step+.07,y+.017)],i%4===0?'edd097':'dfab69',.03);
   if(i%4===2)lathe(frame(...p(.301,inner*.481+outer*.519,y)),[[.003,.074],[.069,.061,'684932'],[.082,.043,'dda463']],7);
  }
  if(!hand){
   const a=p(.116,outer),z=p(.488,outer),l=p(.178,r+.116),v=p(.436,r+.116);
   face([a,z,v,l],i%7?'b58653':'8d8870');
   for(const [c,d]of [[a,l],[l,v],[v,z]])
    face([c,d,[d[0],y-.148,d[2]],[c[0],y-.148,c[2]]],'593d31');
  }
 }
 const nSpokes=n>24?7:5;
 for(let j=0;j<nSpokes;j++){
  const a=n*j/nSpokes,u=at(a,inner*.921,y+.026);
  // Split each spoke into two curved tendons that spring from the
  // axle. The earlier radial crossbars stopped short of the rim.
  const begin=at(a-1,.243,y-.04),end=at(a,inner*1.038,y-.02);
  for(const side of [-1,1]){
   let l=begin;
   for(let g=1;g<=5;g++){
    const t=g/5;
    const h=at(a-1+t+side*.882*sin(t*PI),.243+(inner*1.048-.243)*t,y+.031-sin(t*PI)*.053);
    beam(l,h,.106,.113,side===1?'af7d4a':'765437');
    l=h;
   }
  }
  beam(u,end,.142,.111,'a4734a');
  lathe(frame(...u),[[-.131,.095],[.078,.103,'8d663d'],[.128,.082,edge]],7);
 }
 lathe(frame(0,0,0),[[-1.016,.346],[-.36,.384,'71462e'],[-.312,.466,bronze],[-.227,.429,'b7824f'],[-.214,.216,'785533'],[-.14,.184,edge]],16);
 if(hand){
  const p=at(0,r*.925,-.254);
  beam([0,-.254,0],p,.261,.125,edge);
  face([at(-.41,r*.822,-.189),at(0,r,-.172),at(.41,r*.822,-.189)],'cda164');
 }
}

// The two large wheels share a tooth pitch. Drive both from the same
// coordinate so they mesh even when sampling animation at arbitrary times.
const pitch=(1.414+5.15)/(32+24);
export const timingWheels=[[-5.15,-.657,32],[1.414,-.657,24],[1.414+pitch*(24+20),-.657,20]];
export function toothPhase(i,t){
 const n=timingWheels[i][2];
 // The two tooth flanks have their centre at .302 of a pitch. At the
 // mesh their combined offset must be exactly a half pitch.
 return (i===1?.5-2*.302-t:t)*tau/n;
}
export function innerWorks(group,batch,plain,m,frameBatch){
 const {beam,face}=carpentry(frameBatch);
 const below=batch(),bed=carpentry(below),pane=batch(),length=96;
 // Separate, recessed floor and dark inner planking seen through
 // real glass. Use the same opening for the jamb and for the lid.
 const point=(i,h,r=1)=>{
  const [x,z]=belly(tau*i/length,r);
  return [x,h,z];
 };
 for(let i=0;i<length;i++){
  const l=(h,r)=>point(i,h,r),d=(h,r)=>point(i+1,h,r);
  bed.face([l(-1.051),d(-1.051),[0,-1.051,-.12]],i%11===3?'202329':'20252a');
  bed.face([l(-1.041),l(-.001),d(-.001),d(-1.041)],i%4?'563c31':'4a3931');
  face([l(.006),d(.006),d(.007,1.055),l(.007,1.055)],i%5?'6e4837':'795338');
  beam(l(.014),d(.014),.053,.043,'b88954',.026);
  if(i%4===0){
   beam(l(.016),l(.019,1.054),.084,.036,'946f48');
   bed.beam(l(-.928),l(-.827,.803),.135,.142,'714733');
  }
 }
 const loop=Array.from({length},(_,i)=>belly(tau*i/length,1.002));
 pane.cap(loop,.003,stain('3e5161'));
 for(let i=-6;i<=6;i++){
  const x=i*2.12;
  const y=.095*x-.12;
  const d=4.881*Math.sqrt(1-(x/14.773)**2)*(1-.235*(x/14.773)**2);
  bed.beam(power(x,-.914,y-d),power(x,-.914,y+d),.298,.293,'664730');
 }
 const wheels=timingWheels.map(([x,z,n],i)=>{
  const b=batch();
  gear(b,n,n*pitch,false);
  const part=b.bake(plain);
  part.name='TideWheel'+i;part.position.set(x,0,z);group.add(part);
  return part;
 });
 const hand=batch();
 gear(hand,12,1.276,true);
 const needle=hand.bake(plain);
 needle.name='Bearing';needle.position.set(10.76,-.061,1.062);group.add(needle);
 for(const s of [-1,1]){
  const p=(x,z)=>[x,-.772,z+.716*s+.095*x];
  bed.beam(p(-14.652,0),p(-5.28,-.02),.264,.231,'855438');
  bed.beam(p(5.932,-.321),p(14.31,.083),.181,.139,'986a4a');
  for(let j=0;j<5;j++){
   const a=j*.73-13.58;
   bed.beam(p(a,-.359),p(a,.365),.168,.192,'995d39');
  }
 }
 const tray=below.bake(plain),glass=pane.bake(m);
 tray.name='ChainWell';glass.name='HornGlass';
 glass.renderOrder=2;glass.layers.set(paintOnlyLayer);
 group.add(glass,tray);
 return (time,moving)=>{
  const advance=moving?time*2.552/PI:0;
  for(let i=0;i<wheels.length;i++)wheels[i].rotation.y=-toothPhase(i,advance);
  needle.rotation.y=-1.339+advance*.046;
 };
}
