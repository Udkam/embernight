import {heart,last} from './delta.js';
import {mountDawnMooring} from './dawn-mooring-set.js';
import {mountRecordHand} from './record-hand-set.js';
import {wakeMode,wakeDesk,wakeHome,wakeSkiff} from './farewell.js';

// The live follow-up is just the evidence of the last deliberate choice.
// Re-entering, skipping, or re-reading never replays funds or routes.
export function mountWake(o,put,mat){
 if(o.id!==heart&&o.id!==last)return ()=>{};
 if(o.id===heart){
  const table=put('WakeTable',wakeHome.x-o.x,wakeHome.y-o.y,.997,.321,.027);
  const seventh=table.getObjectByName('WakeBowl6');
  const pos=seventh?.position.y;
  return (s,t,frame)=>{
    table.visible=wakeMode(s)==='home';
    if(seventh){
      const f=frame.wake;
      seventh.position.y=pos+(f?.kind==='home'?.08*Math.sin(Math.PI*f.depart):0);
    }
  };
 }
 const records=put('WakeDesk',wakeDesk.x-o.x,wakeDesk.y-o.y,1.082,-.218,.042);
 const skiff=put('WakeSkiff',5.18,20.652,.933,-1.341,-1.044);
 const moor=mountDawnMooring(put,skiff,mat);
 const pages=records.getObjectByName('WakeLedger'),rack=records.getObjectByName('WakeClapperRack');
 const name=pages?.getObjectByName('WakeWrittenName'),record=mountRecordHand(records,put);
 const echoes=[['XuanStone',-.847,-.416,.219],['SilkLight',-.44,-.62,.238],['CobaltJar',.038,-.761,.282],
   ['FrostLamp',.482,-.622,.25],['BronzeHub',.799,-.451,.239],['GiltLens',.806,.13,.224]].map(([id,x,z,scale])=>
   put(id,wakeDesk.x-o.x+x,wakeDesk.y-o.y+z,scale,.201*x,.981));
 const tongue=rack?.getObjectByName('WakeClapper');
 return (s,t,frame)=>{
   const m=wakeMode(s),f=frame.wake;
   records.visible=(m==='remember'||m==='answer')&&!s.fight;
   if(pages)pages.visible=m==='remember';
   if(name)name.visible=false;
   record(m==='remember'&&!s.fight,f?.kind==='remember'?f:null);
   for(const [i,object] of echoes.entries()){
     object.visible=m==='answer'&&!s.fight;
     object.position.y=.981+(f?.kind==='answer'&&!f.reduced?.008*Math.sin(4.4*f.t+i):0);
   }
   if(rack)rack.visible=m==='answer';
   if(tongue)tongue.rotation.x=f?.kind==='answer'?
      .442*Math.sin(t*5.67)*Math.exp(-Math.abs(t-3.08)*1.92):.013*Math.sin(t*1.09);
   skiff.visible=m==='letgo'&&!s.fight;
   const u=f?.kind==='letgo'?f.depart:1;
   const q=wakeSkiff(u);
   skiff.position.set(q.x,q.h,q.z);
   skiff.rotation.y=q.a;
   moor(skiff.visible,f?.dock);
 };
}
