import {carpentry,frame} from './festival-joinery.js';
import {siltTool} from './porcelain-launder.js';
import {plat,courses} from '../terrain.js';

const {cos,sin,PI}=Math;

// A mended ear on only one half of the bowl. The missing two pieces
// run across the channel, in the direction a foot can truly cross.
// The whole mark sits inside the narrower player-centre clearance.
export function earBreak(b,place,lit=.18){
 const {face}=carpentry(b);
 for(const side of [-1,1]){
  const at=(a,r,h)=>place(side*cos(a)*r,h,sin(a)*r*.866);
  const glaze=[[.504,.012],[.591,.027,'274446'],[.738,.049,'acbda4'],
   [.796,.044,'e6ddb0'],[.872,.02,'395157']];
  for(let i=0;i<16;i++){
   const a=(i-8)*.14,z=a+.14;
   for(let k=1;k<glaze.length;k++){
    const [r,h]=glaze[k-1],[u,v,c]=glaze[k];
    face([at(a,r,h),at(a,u,v),at(z,u,v),at(z,r,h)],c,k===3?lit:0,.956+.069*cos(i*3.77+side));
   }
  }
 }
 const handle=(a,r)=>place(-.831-r*cos(a),.029,-.072+r*sin(a));
 for(let i=0;i<12;i++){
  const a=(i-6)*PI/12,z=a+PI/12;
  face([handle(a,.091),handle(a,.211),handle(z,.211),handle(z,.091)],'dad2a4',lit);
 }
}

// A thrown profile can turn back inside itself. Keep the glazed lip and
// unglazed foot separate, even when seen from the high combat camera.
export function thrown(b,at,rings,n=24){
 const {face}=carpentry(b),shell=rings.map(([h,r])=>Array.from({length:n},(_,i)=>{
  const a=i*PI*2/n;
  return at(r*cos(a),h,r*sin(a));
 }));
 for(let j=1;j<rings.length;j++){
  const [,,c,lit=0]=rings[j],row=shell[j],prev=shell[j-1];
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   face([prev[i],prev[k],row[k],row[i]],c,lit,.946+.045*sin(i*.497+j)+.043*cos(i*1.773));
  }
 }
 const [,,c,lit=0]=rings.at(-1);
 face(shell.at(-1),c,lit);
}

export function masonry(b,wall,levels){
 const {face}=carpentry(b);
 for(let j=1;j<levels.length;j++){
  const [h]=levels[j-1],[top,c]=levels[j];
  for(let i=0;i<wall.length;i++){
   const [x,y]=wall[i],[u,v]=wall[(i+1)%wall.length];
   face([[x,h,y],[x,top,y],[u,top,v],[u,h,v]],c,0,.9+.12*sin(i*11.94+j*.532));
  }
 }
 const [h,c]=levels.at(-1);
 for(const loop of courses(plat({outline:wall})))face(loop.map(([x,y])=>[x,h,y]),c);
}

export function vessel(b,x,h,z,size,glazed=false){
 const clay=glazed?'6fa09d':'c79863',lip=glazed?'cad4b4':'e1ba80',shade=glazed?'284854':'77533e';
 const at=(u,v,w)=>[x+u*size,h+v*size,z+w*size];
 thrown(b,at,[[0,.41],[.093,.408,shade],[.117,.413,lip],[.173,.537,shade],
  [.308,.799,clay],[.57,.963,clay],[.63,.995,shade],[.664,1,lip],
  [.68,.908,lip],[.587,.885,clay],[.317,.691,clay],[.211,.457,lip]],18);
}

// Each original obstacle remains seated on the same collision disk.
// Keep their different functions legible from above without tall props.
export function clayBench(b,id,[x,z,r]){
 const {face,beam}=carpentry(b),place=(u,h,v)=>[x+u*r,h*r,z+v*r];
 if(id==='Flue'){
  // The brick catchers face the work yard. Dark lids distinguish them
  // from the three pressure mouths that a horn can actually open.
  const box=(half,depth,h)=>[[-.84,-1],[.84,-1],[1,-.71],[1,.71],[.84,1],
   [-.84,1],[-1,.71],[-1,-.71]].map(([a,d])=>place(a*half,h,d*depth));
  const borders=[box(.811,.58,-.19),box(.827,.59,.231),box(.818,.562,.333),box(.758,.506,.344)];
  for(let j=1;j<borders.length;j++)for(let i=0;i<8;i++){
   const q=(i+1)%8;
   face([borders[j-1][i],borders[j-1][q],borders[j][q],borders[j][i]],
    ['','432e24','864b2f','ba7740'][j]);
  }
  face(borders.at(-1),'2f2824');
  for(let i=0;i<3;i++){
   const a=(i-1)*.41;
   beam(place(a,.404,-.416),place(a,.404,.416),.34*r,.114*r,i===1?'725042':'604236');
  }
  for(const a of [-.601,.601])beam(place(a,.424,-.47),place(a,.424,.47),.093*r,.207*r,'956638');
  return;
 }
 if(id==='Vitrify'){
  const shell=[[0,.91],[.121,.966,'243540'],[.215,.988,'346374'],[.254,.97,'a2c3b2'],
   [.302,.904,'204757'],[.323,.866,'477787'],[.318,.786,'b1c8af'],[.19,.686,'4c8087']];
  thrown(b,place,shell);
  for(let i=0;i<3;i++){
   const a=i*2.1+.38;
   vessel(b,x+.341*r*cos(a),.193*r,z+.341*r*sin(a),.28*r,true);
  }
  return;
 }
 if(id==='Silt'){
  siltTool(b,place,r,x<0);
  return;
 }
 if(id==='Spin'){
  turningTool(b,x,z,r);
  return;
 }
 // Stacked fireclay setters in the bisque kiln, flat repair trays at
 // the gold bench. Their crowns stay below the adjacent player's eye.
 const high=id==='Biscuit',top=high?.757:.508;
 thrown(b,place,[[-.16,.858],[.21,.959,'684334'],[top-.116,.861,'a77552'],
  [top,.936,'c19258'],[top+.016,.806,'63422b']]);
 if(high){
  const count=x<0?2:3;
  for(let j=0;j<count;j++)vessel(b,x,(top+j*.198)*r,z,.721*r);
 }else{
  vessel(b,x-.128*r,top*r,z,.497*r,true);
  const tool=frame(x+.476*r,top*r+.039,z,-1.33);
  beam(tool(-.441,0,0),tool(.337,0,0),.068,.072,'d09148');
  beam(tool(.251,0,-.126),tool(.251,0,.137),.113,.104,'5c645f');
 }
}

function turningTool(b,x,z,r){
 const {beam,face,cord}=carpentry(b);
 const foot=frame(x,0,z,z<0?.327:x<0?-.266:.398);
 const q=(u,h,v)=>foot(u*r,h*r,v*r);
 const plank=(a,d,w,h,c,l=0)=>beam(q(...a),q(...d),w*r,h*r,c,l);
 if(z<0){
   // The broken corner holds a measuring board. Each nick has a
   // slightly different length. The topmost stops before the nail.
   for(let i=0;i<4;i++){
     const a=i*.367-.724;
     const y=[1.677,2.534,2.618,2.021][i];
     plank([a,y*.5,-.276],[a+.351,y*.5,-.276],.312,y,i%2?'674735':'7f5738');
   }
   plank([-.858,.277,-.211],[.834,.277,-.211],.616,.439,'48362a');
   plank([-.814,1.597,-.106],[.813,1.597,-.106],.197,.217,'885933');
   plank([.429,.259,-.168],[.429,2.937,-.168],.387,.499,'69402c');
   plank([-.142,.05,.101],[-.142,2.811,.101],.441,.187,'ad8358');
   for(const [i,y] of [.849,1.218,1.514,1.737,1.891,2.176,2.251].entries()){
     const end=i===6?-.016:.019+.047*(i%3);
     plank([-.378,y,.223],[end,y-.019*(i%2),.223],.024,i===6?.05:.033,'4c3024');
     plank([-.371,y-.029,.223],[end-.079,y-.036,.223],.023,.019,'e4bd86');
   }
   plank([-.652,.09,-.234],[-.652,1.047,.529],.235,.158,'6b432e');
   plank([-.677,.851,.477],[.638,.851,.477],.418,.172,'785039');
   for(let i=0;i<3;i++)plank([-.255+i*.162,.977,.49],[-.146+i*.165,.96,.387],.07,.041,'dfcba2');
   return;
 }
 if(x<0){
   // A treadle and a curved splash guard. The lower opening shows the
   // edge of the flywheel that the operator once turned with a heel.
   thrown(b,q,[[-.08,.715],[.121,.828,'45342a'],[.227,.778,'724a32'],[.242,.633,'714831'],
    [.313,.188,'483123'],[.93,.187,'694636'],[.986,.471,'7b5437'],[1.076,.594,'876542'],
    [1.112,.615,'aa835a'],[1.138,.532,'a58b67']],20);
   for(const v of [-.65,.65])plank([v,.071,-.317],[v,1.03,-.387],.176,.269,'4b352a');
   plank([-.742,1.056,-.502],[.739,1.056,-.502],.34,.328,'6b4a31');
   plank([-.642,.327,.391],[.743,.143,.461],.259,.123,'a47946');
   for(let i=0;i<15;i++){
     const a=(i-14)*PI/14-.162,d=a+PI/14;
     const arc=(w,h)=>q(.783*cos(w),h,.757*sin(w));
     face([arc(a,.879),arc(d,.879),arc(d,1.289),arc(a,1.286)],i%3?'6d543c':'936d49');
   }
   thrown(b,q,[[1.126,.257],[1.34,.481,'87765d'],[1.442,.384,'af9a78'],[1.51,.291,'c1ad86']],16);
   return;
 }
 // At the far end the trimming board folds over the clay box.
 for(const v of [-.571,.571])plank([-.668,.351,v],[.668,.351,v],.183,.723,'543625');
 for(const u of [-.58,.58]){
   plank([u,.366,-.53],[u,.366,.536],.112,.667,'79573e');
   plank([u,.677,-.531],[u,.677,.539],.153,.153,'987449');
 }
 for(let i=0;i<4;i++)plank([-.671,.782,(i-1.5)*.326],[.689,.782,(i-1.5)*.326],.314,.151,i===0?'84593f':'94613d');
 // A cut of blue-grey waxed linen hangs below the open edge.
 const folds=(i,k)=>q(-.547+.154*i,[.903,.922,.843,.387+.15*sin(i*1.21)][k]+.032*cos(i*2.331),
  [-.444,.282,.679,.689+.049*cos(i*4.63)][k]);
 for(let j=0;j<5;j++)for(let i=0;i<3;i++)
   face([folds(j,i),folds(j+1,i),folds(j+1,i+1),folds(j,i+1)],j%2?'656d63':'7e8470');
 for(const side of [-1,1])plank([.273,.934,.432],[.431+side*.169,.947,-.378],.065,.081,'543322');
 cord(q(.261,.954,-.393),q(.61,.963,-.377),-.063,.024,'d0b17a',5);
}
