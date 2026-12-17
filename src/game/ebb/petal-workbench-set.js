import {turnToThree} from '../swordsman.js';
import {petalRoom,petalAngle,petalDocks,petalState,petalMove,petalPose,petalBright} from './petal-workbench.js';

export function mountPetalWorkshop(site,put){
 if(site.id!==petalRoom)return ()=>{};
 const basin=put('PetalCollector88',0,0,1,.118,.022);
 const trellis=petalDocks.map((p,i)=>{
  const root=put('PetalFrame88',p.x,p.y,1,turnToThree(petalAngle(i)),.014);
  const joint=root.getObjectByName('PetalTurnLeaf88'),pin=root.getObjectByName('PetalIndexLever88');
  const knot=i===6?put('PetalLastThread88',p.x,p.y,1,turnToThree(petalAngle(i)),.014):null;
  return {root,joint,pin,knot};
 });
 const cup=basin.getObjectByName('PetalCollectorSeed88');
 let before=null,move=null,run=null;
 return (s,frame)=>{
  const state=petalState(s);
  if(!state)return;
  const here=s.id===site.id;
  if(run!==s||!here){move=null;before=null;run=s;}
  move=petalMove(before,state,s.now,move);
  before=here?state:null;
  const q=petalPose(state,move,s.now,frame.reduced);
  if(move&&s.now>=move.at+move.duration)move=null;
  const opened=state.done&&!move;
  cup.visible=opened;
  for(const [i,leaf] of trellis.entries()){
   leaf.joint.rotation.z=q[i].angle;
   leaf.pin.rotation.x=-(q[i].angle/Math.PI)*.526+q[i].pulse*.113;
   if(leaf.knot)leaf.knot.visible=state.done||!petalBright(state.bits,i);
  }
 };
}
