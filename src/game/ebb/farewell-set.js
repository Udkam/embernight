import {mountAnswerDesk} from './answer-set.js';
import {answerDeskTransform} from './answer-score.js';
import {ordinaryBowls,seatTable} from './seventh-seat.js';
import {heart,last} from './delta.js';
import {mountDawnMooring} from './dawn-mooring-set.js';
import {mountRecordHand} from './record-hand-set.js';
import {wakeMode,wakeDesk,wakeHome,wakeSkiff} from './farewell.js';

// The live follow-up is just the evidence of the last deliberate choice.
// Re-entering, skipping, or re-reading never replays funds or routes.
export function mountWake(o,put,mat,batch){
 if(o.id!==heart&&o.id!==last)return ()=>{};
 if(o.id===heart){
  const table=put('WakeTable',wakeHome.x-o.x,wakeHome.y-o.y,seatTable.scale,seatTable.yaw,seatTable.h);
  const seventh=table.getObjectByName('WakeBowl6');
  const at=seventh?.position.clone();
  for(const [i,[x,z]] of ordinaryBowls.entries()){
    const bowl=table.getObjectByName('WakeBowl'+i);
    if(bowl){bowl.position.x=x;bowl.position.z=z;}
  }
  return (s,t,frame)=>{
    table.visible=wakeMode(s)==='home';
    if(seventh){
      const m=frame.wake?.meal;
      if(m)seventh.position.fromArray(m.m.cup);else seventh.position.copy(at);
    }
  };
 }
 const {s:scale,yaw,h}=answerDeskTransform;
 const records=put('WakeDesk',wakeDesk.x-o.x,wakeDesk.y-o.y,scale,yaw,h);
 const skiff=put('WakeSkiff',5.18,20.652,.933,-1.341,-1.044);
 const moor=mountDawnMooring(put,skiff,mat);
 const pages=records.getObjectByName('WakeLedger'),rack=records.getObjectByName('WakeClapperRack');
 const name=pages?.getObjectByName('WakeWrittenName'),record=mountRecordHand(records,put);
 const tongue=rack?.getObjectByName('WakeClapper'),answer=mountAnswerDesk(put,mat,batch,records,tongue);
 return (s,t,frame)=>{
   const m=wakeMode(s),f=frame.wake;
   records.visible=(m==='remember'||m==='answer')&&!s.fight;
   if(pages)pages.visible=m==='remember';
   if(name)name.visible=false;
   record(m==='remember'&&!s.fight,f?.kind==='remember'?f:null);
   if(rack)rack.visible=m==='answer';
   answer(m==='answer'&&!s.fight,f?.kind==='answer'?f.answer:null);
   skiff.visible=m==='letgo'&&!s.fight;
   const u=f?.kind==='letgo'?f.depart:1;
   const q=wakeSkiff(u);
   skiff.position.set(q.x,q.h,q.z);
   skiff.rotation.y=q.a;
   moor(skiff.visible,f?.dock);
 };
}
