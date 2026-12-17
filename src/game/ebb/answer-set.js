import * as T from '../../vendor/three.min.js';
import {answerAnvil,answerKeys,answerPads,restAnswer} from './answer-score.js';

const shape=(x,z,w,d)=>[[x-w*.73,z-d],[x+w*.73,z-d],[x+w,z-d*.62],[x+w,z+d*.62],
  [x+w*.73,z+d],[x-w*.73,z+d],[x-w,z+d*.62],[x-w,z-d*.62]];
function block(b,p,lo,hi,tone,shine=0){
 b.cap(p,hi,tone,shine);
 p.forEach((q,i)=>b.side(q,p[(i+1)%p.length],lo,hi,tone,.91,shine));
}

export function mountAnswerDesk(put,mat,batch,table,tongue){
 const g=new T.Group(),b=batch();g.name='AnswerAssembly157';table.add(g);
 // The whole relief is supported by the original desk top; no new floor
 // obstacles. The raised seventh block takes the actual old clapper tip.
 block(b,shape(0,.421,.955,.452),.942,.963,'705449');
 answerPads.forEach(([x,z],j)=>{
  b.ring([x,z],.172,.065,.974,j%2?'d7b78d':'b58465',12,.091);
  b.line([x-.149,z],[-.95,z],.017,.965,'b59374',.03);
 });
 block(b,shape(answerAnvil.x,answerAnvil.z,.194,.179),.943,1.13,'584842');
 block(b,shape(answerAnvil.x,answerAnvil.z,.163,.147),1.105,1.229,'847363');

 block(b,shape(answerAnvil.x,answerAnvil.z,.13,.122),1.208,1.30,'b58561',.073);
 g.add(b.bake(mat));
 const sockets=answerKeys.map((id,i)=>{
  const scale=[.16,.18,.173,.17,.172,.163][i],obj=put(id,0,0,scale,.17);
  obj.name='AnswerRelic157_'+i;g.add(obj);return obj;
 });
 const signal=batch();
 signal.ring([0,0],.27,.017,0,'f4d8a0',24,.18);
 for(let n=0;n<8;n++){
  const a=n*Math.PI*.25;
  signal.line([.34*Math.cos(a),.34*Math.sin(a)],[.48*Math.cos(a),.48*Math.sin(a)],.023,.013,'fff0c4',.377);
 }
 const burst=signal.bake(mat);burst.position.set(answerAnvil.x,answerAnvil.y+.006,answerAnvil.z);g.add(burst);
 const slide=batch();block(slide,shape(-.282,-.28,.15,.05),.964,1.028,'94765f');
 const pin=slide.bake(mat);pin.name='AnswerLatch157';g.add(pin);
 let last=null;
 return (visible,frame)=>{
  g.visible=visible;if(!visible)return;const p=frame||restAnswer;
  for(let i=0;i<sockets.length;i++){
   const q=sockets[i],v=p.sockets[i];
   q.position.set(v.x,v.y,v.z);q.rotation.y=v.a;
  }
  if(tongue)tongue.rotation.x=p.angle;
  pin.position.x=p.all?Math.min(.29,Math.max(0,(p.t-1.963)*.83)):-.013;
  burst.visible=p.wave>0;
  burst.scale.setScalar(.47+.65*(1-p.wave));
  if(p!==last){last=p;g.userData.answer={positions:sockets.map(q=>q.position.toArray()),seated:p.sockets.map(q=>q.seated),hit:p.hit,wave:p.wave,t:p.t,
   angle:p.angle,latch:pin.position.x,glow:burst.visible};}
 };
}
