import {carpentry,frame,interp} from './festival-joinery.js';

// A retractable awning on the existing west mast and two piles in the water.
// Only the moving leaf crosses PaperGoesHome. The ridge and the eave hems
// gather against the eastern fork when the return opens.
const west=[7.338,3.563,-5.391],east=[14.616,3.74,-6.661],back=[16.248,3.84,-9.813];
const ridge=.55,rows=[0,.12,.25,.37,.47,ridge,.64,.75,.87,1];
function cloth(u,v,h=0){
 const a=1.30*u-.17,crest=v<ridge?v/ridge:(1-v)/(1-ridge);
 const tip=(2*u-1)**4*(.68-.43*crest);
 return [west[0]+7.278*a+1.632*v,3.81+.21*a+.12*v+1.15*crest**1.68+tip+h,
  west[2]-1.27*a+.57-4.29*v];
}

export function springShade(batch,folded){
 const {beam,face}=carpentry(batch),bays=8;
 const at=(u,v,h=0)=>cloth(folded?.8+.2*u:u,v,h-(folded?.142:.046)*Math.sin(u*bays*Math.PI)**2);
 // Stitched lap seams on faded blue-green cloth. The stitching is raised
 // on one edge, leaving a fine sliver of shadow under grazing light.
 const dyes=['37555b','416365','436767','406160','395d5d','3f6364','456864','38595d'];
 for(let j=0;j<bays;j++){
  const u=j/bays,m=(j+.5)/bays,w=(j+1)/bays;
  for(let k=1;k<rows.length;k++){
   const l=rows[k-1],r=rows[k],value=.89+.13*Math.sin(l*Math.PI);
   face([at(u,l),at(m,l),at(m,r),at(u,r)],dyes[j],0,value);
   face([at(m,l),at(w,l),at(w,r),at(m,r)],dyes[j],0,value+.045);
   if(j&&!folded){
    face([at(u-.005,l),at(u,l,.035),at(u,r,.035),at(u-.005,r)],'29484b');
    face([at(u,l,.035),at(u+.004,l),at(u+.004,r),at(u,r,.035)],'789187');
   }
   if(!j||j===bays-1){
    const side=j?1:0;
    beam(at(side,l,-.051),at(side,r,-.051),.117,.132,'583d30');
   }
  }
  for(const v of [0,ridge,1]){
   const high=v===ridge;
   for(const [a,b] of [[u,m],[m,w]]){
    const top=high?.055:0,bottom=high?-.043:-.132;
    face([at(a,v,top),at(b,v,top),at(b,v,bottom),at(a,v,bottom)],high?'395857':'342f2a');
    const hem=high?.021:v?-.022:.022;
    face([at(a,v,top),at(b,v,top),at(b,v+hem,.013),at(a,v+hem,.013)],high?'688177':'8c754b');
   }
  }
 }
 // Bows taper into raised eave tips. When drawn in, two pale bindings hold
 // the gathered cloth and its bows at the east pile.
 if(folded){
  for(const v of [.25,.75])beam(at(0,v,.034),at(1,v,.034),.081,.064,'b69e70');
 }else{
  beam(west,at(0,0,-.085),.138,.14,'805434');
  beam(west,at(.13,ridge,-.116),.12,.13,'694333');
 }
 for(const u of folded?[.5]:[.13,.5,.875]){
  const l=at(u,.12,-.29),r=at(u,.87,-.29);
  beam(l,r,.116,.139,'593c2d');
  for(const v of [0,.37,ridge,.75,1])
   beam(interp(l,r,v),at(u,v,-.028),.088,.094,'91683f');
 }
}

// The last exercise in the spring story. Use the same curved sheet for the
// ink and the paper so the corners and strokes receive the same pageWind.
function lastPage(batch,p){
 const {face}=carpentry(batch);
 const at=(u,v,z=0)=>{
  const x=(u-.5)*1.76,curl=Math.max(0,(u+v-1.68)/.32)**2;
  return [p[0]+x-.078*v,p[1]+.022*x-1.66*v+.164*curl,
   p[2]-.174*x+.083*v*v+.026*v*Math.sin(4*u+v)+.19*curl+z];
 };
 for(let j=0;j<10;j++){
  const a=j/10,b=(j+1)/10;
  for(let i=0;i<10;i++){
   const u=i/10,w=(i+1)/10;
   face([at(u,a),at(w,a),at(w,b),at(u,b)],'e6dabb',.012,1-.23*(1-a)**4);
  }
 }
 // Curved, pressure-weighted brush strokes, including the horizontal
 // where A-Que filled in the missing ink. Break long strokes for the wind.
 function stroke(points,tone='2a3330'){
  let previous;
  for(let i=0;i<points.length;i++){
   const [u,v,r]=points[i],a=points[i-1]||points[i],b=points[i+1]||points[i];
   const dx=b[0]-a[0],dy=b[1]-a[1],f=r/Math.hypot(dx,dy);
   const edge=[at(u+dy*f,v-dx*f,.016),at(u-dy*f,v+dx*f,.016)];
   if(previous)face([...previous,edge[1],edge[0]],tone);
   previous=edge;
  }
 }
 stroke([[.151,.162,.006],[.187,.202,.035],[.194,.34,.028],[.20,.49,.026],[.212,.66,.032],[.218,.77,.032],[.226,.814,.009]]);
 stroke([[.168,.21,.007],[.241,.203,.022],[.394,.183,.018],[.56,.166,.018],[.719,.153,.024],[.786,.15,.037],[.821,.185,.031]]);
 stroke([[.795,.135,.01],[.805,.188,.044],[.79,.342,.035],[.778,.493,.033],[.766,.65,.036],[.759,.756,.044],[.744,.809,.009]]);
 stroke([[.331,.334,.003],[.37,.371,.027],[.387,.496,.023],[.399,.622,.031],[.405,.65,.004]]);
 stroke([[.354,.384,.01],[.454,.371,.02],[.58,.354,.025],[.634,.361,.034],[.62,.46,.031],[.598,.579,.035]]);
 stroke([[.388,.608,.013],[.472,.591,.022],[.59,.575,.026],[.644,.579,.005]]);
 stroke([[.198,.759,.011],[.276,.747,.033],[.428,.736,.025],[.562,.729,.023],[.702,.724,.032],[.765,.734,.012]],'3a4037');
 for(const [u,v,r]of [[.743,.871,.033],[.7,.835,.014],[.731,.819,.015],[.767,.822,.014]]){
  face(Array.from({length:8},(_,k)=>at(u+r*Math.cos(k*Math.PI/4),v+.85*r*Math.sin(k*Math.PI/4),.017)),'a24e35');
 }
}

export function springWritingWing(batch,sheets){
 const {beam,lathe}=carpentry(batch);
 for(const head of [east,back]){
  const [x,y,z]=head,base=frame(x,-1.767,z,-.17);
  lathe(base,[[0,.53],[.88,.44,'333e39'],[1.19,.321,'55574b'],[1.31,.32,'644d38']],8);
  lathe(frame(x,0,z),[[-.5,.202],[.12,.196,'493529'],[.21,.202,'916c42'],
   [y-.56,.142,'5f3e2b'],[y-.46,.157,'947441'],[y,.161,'5b3a27']],8);
  beam([x,y-.78,z],cloth(.902,ridge,-.068),.154,.162,'6e4931');
  beam(head,cloth(.902,head===east?0:1,-.042),.143,.127,'765136');
 }
 beam(east,back,.183,.162,'4c352b');
 beam(west,east,.178,.158,'513726');
 beam([east[0],east[1]-.96,east[2]],interp(west,east,.861),.121,.13,'795235');
 const page=interp(west,east,.635);
 page[1]-=.167;page[2]+=.166;
 const rail=x=>[page[0]+x,page[1]+.022*x,page[2]-.174*x];
 beam(rail(-1.011),rail(1.011),.088,.083,'765539');
 for(const x of [-.716,.716]){
  const [x0,y,z]=rail(x);
  beam([x0,y+.21,z-.157],[x0,y-.064,z+.045],.069,.067,'b08a54');
 }
 lastPage(sheets,page);
}
