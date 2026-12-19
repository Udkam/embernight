import {carpentry,frame} from './festival-joinery.js';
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
  thrown(b,place,[[-.18,.741],[.139,.836,'42322b'],[.316,.957,'7e5332'],
   [.418,.988,'af8853'],[.492,.871,'bd8f5e'],[.294,.772,'6d4a33'],[.365,.712,'5f5850']]);
  const tilt=x>0?1:-1;
  beam(place(-.51,.431,.256*tilt),place(.712,.952,-.36*tilt),.105,.091,'bd8a4c');
  beam(place(-.677,.386,.339*tilt),place(-.162,.554,.08*tilt),.294,.073,'735338');
  return;
 }
 if(id==='Spin'){
  thrown(b,place,[[-.14,.743],[.209,.77,'443326'],[.296,.577,'79593c'],
   [.62,.466,'694632'],[.631,.871,'4a3529'],[.715,.912,'966342'],[.776,.899,'ba8a5f']]);
  if(x>0)vessel(b,x,.776*r,z,.656*r);
  else thrown(b,place,[[.773,.418],[.922,.584,'915538'],[1.191,.633,'b5794a'],
   [z<0?1.81:1.33,z<0?.306:.635,'c08d66'],[z<0?1.83:1.35,z<0?.216:.53,'ecbd8d'],
   [1.089,.309,'643d2e']]);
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
