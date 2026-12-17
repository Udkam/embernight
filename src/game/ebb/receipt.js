import * as T from '../../vendor/three.min.js';
import {measureReady} from './measure-return.js';
import {receiptKit} from './receipt-geometry.js';

// The hall endpoint cuts an opening in an older wall: keep this shared
// with both visible masonry and the collision/clearance witness.
export const proofEntry=Object.freeze({first:-9.93,last:-2.68,mid:-6.305,z:-13.48,width:7.25,clear:2.71});
export const debtReceipt=Object.freeze({id:'DebtStall',x:161.07,y:93.45,angle:-.73,r:.784});
export const hallReceipt=Object.freeze({id:'MeasureHall',x:178.87,y:115.55,angle:-.23,r:.64});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function proofNote(s,far=false){
 const pos=s.id===debtReceipt.id?debtReceipt:s.id===hallReceipt.id?hallReceipt:null;
 if(far||!pos||s.fight||s.cut||s.death||!s.tide?.ledger?.['undertow'+pos.id]||s.p.floor<-.29)return null;
 if(dist(pos,s.p)>2.19)return null;
 return {id:'proofReceipt',pos,name:'双面尺簿',action:'对一对两道刻痕'};
}
export function proofReceiptCopy(s){
 const open=measureReady(s);
 return open?'摊里那道是给欠账人留的。回廊这道是给过闸人留的。两条刻痕合在一起，才知道低檐下走的是同一拨人。'
 :s.id==='DebtStall'?'帐上从来只有一个数：在水涨前赶到的人。刻痕到这里断了，另一半还留在量夜回廊。'
 :'刻度只记过闸的人数。从这边算不出谁在等，赊账摊上还留着另一面。';
}
export function mountReceipt(batch,mat,x,y,a){
 const group=new T.Group(),stone=batch(),bar=batch(),hinge=new T.Group();
 group.name='ProofReceipt154';hinge.name='ProofReceiptArm154';
 group.position.set(x,0,y);group.rotation.y=a;
 hinge.position.y=1.21;
 for(const p of receiptKit){
  const b=p.name==='arm'||p.name==='armPins'?bar:stone,q=p.points;
  const at=i=>q.slice(i*3,i*3+3).map(x=>x*.0001);
  for(let i=0;i<p.indices.length;i+=3){
   b.facet(p.indices.slice(i,i+3).map(at),p.colour,false,p.name==='armPins'?.102:0,.975);
  }
 }
 hinge.add(bar.bake(mat));group.add(stone.bake(mat),hinge);
 let state=null,result=null,clock=null,current=null;
 const draw=(s,t,calm=false)=>{
  const value=measureReady(s),isFresh=s!==state;
  const target=value?.903:1.437;
  if(isFresh||calm){state=s;result=value;clock=null;current=target;}
  else if(result!==value){result=value;clock=t;}
  const u=clock==null?1:Math.max(0,Math.min(1,(t-clock)/.62));
  if(current==null||u===1)current=target;
  hinge.rotation.z=current+(target-current)*u*u*(3-2*u);
  return hinge.rotation.z;
 };
 return {group,draw};
}
