import {airlockRoom,airlockState,airMove,airPose,airCell,airGoal,airStops,airPull,airDock} from './airlock-layout.js';
import {direction,dist} from '../land.js';
import {turnToThree} from '../swordsman.js';

export function mountAirlock(o,put){
 if(o.id!==airlockRoom)return ()=>{};
 const {x,y}=airCell(airGoal), dock=put('AirlockCradle81',x,y,1,0,.035);
 const seal=dock.getObjectByName('AirlockSealPlate81');
 seal.position.y+=.363;
 const buoy=put('AirlockFloat81',0,0,1,0,.045), spool=buoy.getObjectByName('AirlockFloatSpool81');
 for(const [i,k] of airStops.entries()){
  const p=airCell(k);
  put('AirlockKeelStop81',p.x,p.y,1,[.21,-.47,.28][i],.018);
 }
 const handles=airPull.map(([u,v],n)=>{
  const root=put('AirlockCleat81',u*airDock,v*airDock,1.13,n*Math.PI/2,.021);
  return root.getObjectByName('AirlockCleatHanger81');
 });
 const line=put('AirlockTowline81',0,0);
 let last=null,move=null,showedReply=false;
 return (s,frame)=>{
  const state=airlockState(s);
  if(s.id!==airlockRoom||!state){
   last=null;move=null;showedReply=false;line.visible=false;buoy.visible=!!state;seal.visible=state?.sealed===true;
   if(state){const at=airCell(state.slot);buoy.position.set(at.x,.047,at.y);}
   return;
  }
  move=airMove(last,state,s.now,move);
  last=state;
  // The completed-work dialogue pauses the world clock. Its visible
  // elapsed time drives the last short travel, or closing it snaps closed.
  const reply=state.sealed&&s.panel?.type==='talk';
  if(showedReply&&!reply)move=null;
  showedReply=reply;
  const time=s.now+(reply?(s.panel.elapsed||0):0);
  const p=airPose(state,move,time,frame.reduced);
  if(p.settled)move=null;
  buoy.visible=p.draw;buoy.position.set(p.x,.047+p.lift,p.y);
  buoy.rotation.z=p.roll;
  spool.rotation.y=frame.reduced?0:p.roll*9.3;
  seal.visible=state.sealed&&p.settled;
  let active=move?.pull??-1;
  if(move?.type==='strain')active=airPull.findIndex(([x,y])=>dist(s.p,{x:o.x+x*airDock,y:o.y+y*airDock})<1.49);
  line.visible=active>=0&&!frame.reduced;
  if(line.visible){
   const [x,y]=airPull[active],target={x:x*airDock,y:y*airDock};
   line.position.set(p.x,.254+p.lift,p.y);
   line.rotation.y=turnToThree(direction(p,target))+Math.PI;
   line.scale.set(1,1,dist(p,target));
  }
  handles.forEach((q,i)=>{q.rotation.y=i===active&&!frame.reduced?p.roll*2.69:0;});
 };
}
