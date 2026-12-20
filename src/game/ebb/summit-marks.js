import {carpentry,frame,interp} from './festival-joinery.js';
import {winterCableRoute} from './winter-cable.js';
import {winterControl} from './winter-banks.js';
const {sin,cos,PI}=Math;

function birch(b,at){
 const {face,beam}=carpentry(b);
 // A real split stump. The missing wood exposes both faces of the old
 // way marks. Keep its entire footing inside the former cover cylinder.
 const rim=[[-.547,-.138],[-.391,-.428],[.087,-.463],[.439,-.314],[.52,.093],[.361,.338],[-.394,.338],[-.538,.134]];
 const splinters=[1.541,2.06,1.732,2.204,1.783,1.672,1.948,2.233];
 const foot=rim.map(([x,z])=>at(x*1.23,-.062,z*1.23));
 const shoulder=rim.map(([x,z])=>at(x,.43,z));
 const crown=rim.map(([x,z],i)=>at(x+.087,splinters[i],z-.039));
 const inside=crown.map(p=>interp(p,at(.09,1.41,-.172),.274));
 for(let i=0;i<rim.length;i++){
  const j=(i+1)%rim.length;
  face([foot[i],foot[j],shoulder[j],shoulder[i]],i%2?'5e5c53':'615746');
  face([shoulder[i],shoulder[j],crown[j],crown[i]],['847c68','655b4f','978672','908776','ac9f88','cdbea1','b2aa94','8b826d'][i]);
  face([crown[i],crown[j],inside[j],inside[i]],'806041');
  face([inside[i],inside[j],at(.054,1.037,-.124)],'48392c',0,.82);
 }
 beam(at(-.47,1.117,-.121),at(-.666,1.528,-.224),.118,.146,'a8a08c');
 beam(at(.361,1.31,.111),at(.617,1.563,.196),.103,.132,'827863');
 // Incisions wrap with the bark, with the lower cut just at knee height.
 const cut=(u,h,d,w)=>{
  const left=interp(shoulder[6],crown[6],(h-.43)/(splinters[6]-.43));
  const right=interp(shoulder[5],crown[5],(h-.43)/(splinters[5]-.43));
  const p=interp(left,right,u);
  return [p[0]+w,p[1]+d,p[2]+.014];
 };
 for(const [h,v] of [[1.331,1],[.651,-1]]){
  const point=(t,d)=>cut(.5+.401*t*v,h,d-.083*t*v,.001);
  const arrow=[[-1,-.046],[.24,-.046],[.141,-.21],[1,.034],[.14,.236],[.27,.051],[-1,.051]];
  face(arrow.slice(0,2).concat(arrow.slice(-2)).map(q=>point(...q)),'472721');
  face(arrow.slice(2,5).map(q=>point(...q)),'6d331d');
 }
 for(const [t,h,w] of [[.051,.984,.288],[.59,1.09,.371],[.1,1.621,.459],[.38,.46,.269]]){
  face([cut(t,h,0,0),cut(t+w,h,-.034,0),cut(t+.097,h,.046,0)],'4f4b42');
 }
}

export function boulderHoles(b,o){
 const {face,beam}=carpentry(b);
 for(const [k,[x,z,r]] of o.props.entries()){
  const at=frame(x,0,z,[.52,.107,-.63][k]);
  if(k===1){birch(b,at);continue;}
  const base=[],ledge=[],ridge=[];
  for(let j=0;j<8;j++){
   const a=j*.25*PI,u=cos(a)*r*.974,v=sin(a)*r*(k?.918:.78);
   const h=(k?.822:1.046)+.263*u-.159*v;
   base.push(at(u,-.111,v));ledge.push(at(u*.826,h-.19,v*.867));
   ridge.push(at(u*.68+.06,h,v*.686));
  }
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   face([base[i],base[j],ledge[j],ledge[i]],['5d6a6c','3e4b53','505a60'][i%3]);
   face([ledge[i],ledge[j],ridge[j],ridge[i]],k?'886c53':'8a999f');
  }
  face(ridge,k?'735d4a':'afbab5');
  if(k){
   beam(at(-.504,.768,.094),at(.53,1.044,.13),.164,.124,'513425');
   beam(at(-.241,.835,-.363),at(-.219,.849,.535),.131,.147,'977048');
  }else{
   face([ridge[7],at(.235,1.644,-.337),ridge[3],ridge[1]],'70848e');
   face([ridge[7],at(.235,1.644,-.337),ridge[3],ridge[5]],'556571');
   face([ridge[7],at(.235,1.644,-.337),ridge[0]],'ccd1c8');
  }
 }
}

export function lostLeaf(b,o,note){
 const {face}=carpentry(b),at=frame(note.x-o.x,0,note.y-o.y,-.32);
 const p=[at(-.258,.031,-.237),at(.227,.047,-.201),at(.29,.032,.258),at(-.208,.087,.24)];
 face(p,'d5b988',.076);
 face([p[0],p[1],at(.014,.168,.031)],'f0dab3',.128);
 face([at(-.092,.14,-.02),at(.104,.156,-.01),at(.096,.167,.069),at(-.093,.163,.086)],'984420');
}

export function slipSocket(b,o){
 const {beam,face}=carpentry(b),at=frame(winterControl.x-o.x,0,winterControl.y-o.y,-.32);
 for(const s of [-1,1]){
  const p=(a,z,h)=>at(a,h,s*z);
  face([p(-1.27,.17,.026),p(-1.06,.63,.026),p(.892,.863,.025),p(1.12,.287,.024)],'474644');
  beam(p(-.817,.658,.033),p(.721,.713,.036),.167,.073,'705439');
  beam(p(-.739,.654,.075),p(-.544,.664,.075),.18,.036,'b09568');
 }
 beam(at(-.126,.012,.719),at(-.582,.012,1.051),.146,.043,'5f5045');
 beam(at(-4.003,.019,1.207),at(-4.398,.023,1.039),.187,.069,'4b3d32');
}

export function pulledGroove(b,o,plan){
 const {face}=carpentry(b),row=winterCableRoute(plan);
 for(let i=1;i<=4;i++){
  const a=row[i-1],z=row[i],d=Math.hypot(a[0]-z[0],a[2]-z[2]);
  const point=([x,,y],w,h)=>[x-o.x+w*(a[2]-z[2])/d,h,y-o.y+w*(z[0]-a[0])/d];
  for(const s of [-1,1]){
   face([point(a,0,.009),point(z,0,.009),point(z,.139*s,.012),point(a,.139*s,.012)],'364145');
   face([point(a,.139*s,.012),point(z,.139*s,.012),point(z,.196*s,.019),point(a,.196*s,.017)],'9aaba6');
  }
 }
}
