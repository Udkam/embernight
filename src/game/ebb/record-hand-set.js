import * as T from '../../vendor/three.min.js';
import {bookStand,bookStrokes,recordHand} from './record-hand.js';

export function mountRecordHand(records,put){
 function use(id,size=1){
   const v=put(id,0,0,size);
   records.add(v);
   v.position.set(0,0,0);
   return v;
 }
 const clerk=use('WakeBookClerk76',.973);
 clerk.position.fromArray(bookStand);
 clerk.rotation.y=Math.PI+.353;
 const head=clerk.getObjectByName('WakeClerkPrintHead76');
 const torso=clerk.getObjectByName('WakeClerkFoldedJacket76');
 const tool=use('WakeBookBrush76'),sleeve=use('WakeBookForearm76');
 const slip=use('WakeBookSlip76',.859),paper=use('WakeBookOpenFolio76');
 const threads=bookStrokes.map(({start,end})=>{
   const v=use('WakeBookLayInk76'),d=Math.hypot(end[0]-start[0],end[2]-start[2]);
   v.position.fromArray(start);v.rotation.y=Math.atan2(end[0]-start[0],end[2]-start[2]);
   return {v,d};
 });
 const up=new T.Vector3(0,1,0),arm=new T.Vector3(),base=new T.Vector3(),wrist=new T.Vector3();
 return (visible,wake)=>{
  clerk.visible=tool.visible=sleeve.visible=slip.visible=paper.visible=visible;
  for(const {v} of threads)v.visible=false;
  if(!visible)return;
  const f=recordHand(wake);
  slip.position.fromArray(f.tab);
  slip.rotation.y=-.12+.101*f.work;
  tool.position.fromArray(f.nib);
  tool.rotation.y=-.773+.19*f.work;
  tool.rotation.z=.043+.095*f.work;
  if(head){head.rotation.x=-.178+.277*f.work;head.rotation.y=.221-.328*f.work;}
  if(torso)torso.rotation.x=.078-.138*f.work;
  // Single shoulder-to-cuff sleeve. The nib pivot literally passes along
  // the same board coordinates used to lay down the coloured strokes.
  base.set(.787,1.002,.637-.052*f.work);
  wrist.set(.239,.302,.168).applyEuler(tool.rotation).add(tool.position);
  arm.copy(wrist).sub(base);
  sleeve.position.copy(base);
  sleeve.scale.y=arm.length()/.58;
  sleeve.quaternion.setFromUnitVectors(up,arm.normalize());
  for(let i=0;i<threads.length;i++){
    const {v,d}=threads[i],k=f.passed[i];v.visible=k>.002;v.scale.z= Math.max(.001,d*k);
  }
 };
}
