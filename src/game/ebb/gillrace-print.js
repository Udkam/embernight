// The pier's own print, using the shipwright's paper and navigation stamps.
// The working side is downstream/southwest, beside the actual carrier tread.
// Never inscribe a combat circle, a direction arrow or the next room's route.
import {arc,at,bez,cos,sin} from './artboard.js';
import {shipwrightGrid,shipwrightCompass} from './waterprint.js';

export const gillraceWork=Object.freeze({x:228.7,y:112.1});
export const gillraceUV=(x,y)=>[512+32*(x-231),512+32*(y-107)];
export function gillraceMat(b){
 const {rect,spot,fill,line,oval,group,strokes,alpha}=b;
 shipwrightGrid(b,true);
 // A diffuse bloom, shaped like worn paper near a working door; no extra
 // panel edge the player could mistake for a floor height or boundary.
 rect(77,553,490,407,spot(307,737,187,
  ['#3d667745','#38617232','#2e556618','#22455800']));
 // Broad stains and dark hand-drawn seams give the empty centre the same
 // wood/paper grain as the edge, without competing with incoming foam.
 for(let j=0;j<18;j++){
  const y=144+j*42,k=41+12*sin(j*.8);
  line(bez([92,y],[307,y-k*.06],[727,y+k*.15],[943,y-4],16),'#3e788927',.88);
 }
 alpha(.27,()=>{shipwrightCompass(b,302,255,74);shipwrightCompass(b,741,747,65);});
 group(...gillraceUV(gillraceWork.x,gillraceWork.y),-.31,1,()=>{
  // Cropped paddle crown: seven unequal birch impressions, never a closed
  // ring. Their continuations end behind a printed hub cut across its axis.
  const lower=arc(-59,12,88,.61,2.32,32),mid=arc(-59,12,74,.72,2.37,29);
  strokes(lower,9,'#3e616a');strokes(lower,3.4,'#84acb3d4');strokes(mid,3.1,'#769b9a9f');
  for(const a of [.91,1.52,2.03]){
   const u=at(-59,12,20,a),v=at(-59,12,72,a);
   line([u,v],'#375968d0',6.3);
   line([u,v],'#789fa4a9',2.14);
  }
  line([[-95,-10],[-61,11],[-42,17]],'#779aa2a7',2.45);
  for(let j=0;j<7;j++){
   const a=.69+j*.253,t=at(-59,12,85,a),u=at(-59,12,71+(j%3)*2,a-.066);
   const v=at(-59,12,68,a+.084),w=at(-59,12,88,a+.056);
   fill([u,v,w,t],j%3?'#60828b9a':'#889d9999');
   line([u,t,w],'#accac5bc',2.03);
  }
  const shaft=[[-107,-12],[-96,-23],[-52,-20],[-46,-8],[-77,7],[-114,5]];
  fill(shaft,'#284b59');line(shaft,'#789e9f91',2.2,true);
  line([[-117,3],[-85,14],[-46,-7]],'#9aa99c86',2.38);
  line([[-96,-11],[-86,-14],[-54,-10]],'#95b2adcb',2.7);
  line([[-94,-4],[-86,-5],[-83,-12]],'#a0b9b3a5',1.73);
  oval(-89,-7,8,2.5,'#739c9dad',-.17);
  // The three little fish are discrete stamps, not movement instructions.
  for(const [i,u,v,a] of [[0,-23,50,-.94],[1,16,61,.46],[2,32,31,-.32]])group(u,v,a,1,()=>{
   const body=bez([-21,0],[-10,-10],[10,-11],[18,0],15)
     .concat(bez([18,0],[6,9],[-12,9],[-21,0],15));
   fill(body,'#264e5e');
   line(body,i===1?'#819f9eb1':'#729ea4ac',2.24,true);
   line([[-20,0],[-30,6],[-28,-6],[-20,0]],'#7e9e9da1',1.58);
   oval(9,-.7,1.58,1.32,'#b4c2afa1');
  });
 });
 // Narrow worn wash beneath the print is chromatically cool and static;
 // real attack paint keeps the warmest, highest-contrast colours.
 for(let j=0;j<17;j++){
   const u=141+j*10.6,v=718+7.5*sin(j*.72);
   const q=bez([u,v],[u+22,v+7],[u+38,v+5],[u+55,v-6],11);
   strokes(q,1.34+1.1*cos(j*.7),'#6b939737');
 }
}
