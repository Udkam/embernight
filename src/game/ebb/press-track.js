import {receiptKnots,foilHold} from './foil-layout.js';
import {clamp} from '../land.js';

const rail=receiptKnots[0].y+.871;
const rect=(x,y,w,h)=>[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]];

// The south walk leads past the parcel desk. Its stone counterpart
// behind the press is continuous, with a turn back around either end.
export function pressWalks(b){
 const ends=receiptKnots[2].x;
 for(const side of [-1,1]){
  const y=side<0?-1.01:3.19,wood=side>0;
  for(let n=-6;n<=6;n++){
   const x=n*.86;
   b.cap(rect(x,y,.421,.50),.036,wood?'655044':'425058',0,n%2?.92:1);
   if(wood)b.line([x-.32,y-.331],[x+.174,y-.31],.044,.039,'80624e');
  }
  for(const k of [-1,1]){
   const edge=y+.524*k;
   b.line([-5.63,edge],[5.63,edge],.072,.04,wood?'a88254':'7b8f89');
   const x=5.62*k;
   b.line([x,edge],[x+k*.51,edge-side*.45],.072,.041,wood?'a88254':'7b8f89');
  }
  for(const [i,c] of receiptKnots.entries()){
   for(let n=0;n<=i;n++){
    const x=c.x+.24*(n-i*.5);
    b.line([x,y-.5*side],[x,y-.23*side],.09,.048,'c7b385',.08);
   }
  }
 }
 b.line([-ends-.31,rail],[ends+.31,rail],.27,.058,'292630');
 for(const d of [-.117,.117])
  b.line([-ends-.23,rail+d],[ends+.23,rail+d],.052,.061,'a57943');
 for(const c of receiptKnots){
  b.line([c.x,c.y+.32],[c.x,rail],.104,.062,'b38555');
  b.cap(rect(c.x,rail,.17,.169),.064,'c4a16a',.08);
  b.cap(rect(c.x,rail,.086,.09),.065,'513e34');
 }
}

// The one-, two- and three-toothed handles stay fixed to the moving
// clamp, matching the marks on both approaches to the press.
export function pressKeys(clampJoint,batch,mat,i){
 const b=batch();
 for(let n=0;n<=i;n++){
  const x=(n-i*.5)*.362,loop=rect(x,-.082,.104,.118);
  for(let j=0;j<4;j++)b.side(loop[j],loop[(j+1)%4],.012,.214,'815139');
  b.cap(loop,.214,'e9c489',.103);
  b.line([x,-.17],[x,-.025],.063,.219,'5a392f');
 }
 const key=b.bake(mat);key.name='PressKey'+i;clampJoint.add(key);
}

// No new order field is saved. Animate only a change actually witnessed
// in this frame sequence. A resumed torn order is already at its stop.
export function mountTransfer(batch,group,mat){
 const lever=batch(),tooth=batch();
 lever.cap(rect(.5,0,.5,.059),.079,'e5b26c',.26);
 tooth.cap([[-.22,-.174],[.031,-.174],[.247,0],[.031,.174],[-.22,.174]],
    .093,'f0e0b9',.22);
 tooth.cap(rect(-.043,0,.061,.122),.096,'85452a');
 const arm=lever.bake(mat),dog=tooth.bake(mat);
 arm.name='ReceiptLink';dog.name='ReceiptShuttle';group.add(arm,dog);
 let seen=null,cut=-1,began=null;
 return (b,reduced=false)=>{
  const q=b?.counterfoil,o=b&&!b.waiting?q?.order:null;
  arm.visible=dog.visible=false;
  if(!o){seen=null;began=null;return;}
  if(seen!==o){seen=o;began=null;}
  else if(cut===-1&&o.cut!==-1)began=b.timer;
  cut=o.cut;
  if(cut<0||cut===o.idx||o.list[o.idx]==='blank')return;
  const start=receiptKnots[cut].x,end=receiptKnots[o.idx].x;
  const dir=Math.sign(end-start);
  const duration=began===null?0:Math.min(.21,Math.max(0,foilHold-(began-o.at)-.06));
  const t=reduced||duration<.06?1:clamp((b.timer-began)/duration);
  const x=start+(end-start)*t*t*(3-2*t);
  arm.visible=Math.abs(x-start)>.008;
  arm.position.set(Math.min(start,x),0,rail);
  arm.scale.x=Math.abs(x-start);
  dog.visible=true;
  dog.position.set(x,0,rail);
  dog.rotation.y=dir>0?0:Math.PI;
 };
}
