import {turnToThree} from '../swordsman.js';
import {finished} from './delta.js';
import {dewCopyRoom,dewCopyReply,dewCopyPath,dewCopyPose} from './dew-copy.js';

export function mountDewCopy(site,put,note){
 if(site.id!==dewCopyRoom||!note)return ()=>{};
 const {desk,facing}=dewCopyPath(note),yaw=turnToThree(facing);
 const x=desk.x-site.x,y=desk.y-site.y;
 const board=put('DewCopyDesk89',x,y,1,yaw);
 const print=put('DewCopySheets89',x,y,1,yaw);
 const edge=put('DewCopyGuide89',x,y,1,yaw,.869);
 // Keep the desk height and old hinge. The paper and straightedge gain
 // width together. The original letter contact remains two metres away.
 const depth=1.549;
 for(const piece of [board,print,edge])piece.scale.set(1.333,1,depth);
 const cover=print.getObjectByName('DewReturningLeaf89'),trace=print.getObjectByName('DewReturnInk89');
 let was=null,begun=null,run=null;
 return (s,frame)=>{
  const place=finished(s,dewCopyRoom)&&!(s.id===dewCopyRoom&&s.fight);
  board.visible=print.visible=edge.visible=place;
  if(!place||s.id!==dewCopyRoom||run!==s){was=null;begun=null;run=s;}
  if(!place)return;
  const read=s.tide.arc.readings.includes(dewCopyRoom);
  if(was===false&&read&&s.id===dewCopyRoom)begun=s.now;
  was=s.id===dewCopyRoom?read:null;
  if(!read||begun!=null&&(s.now<begun||s.now-begun>dewCopyReply))begun=null;
  const mark=dewCopyPose(begun==null?null:s.now-begun,read,frame.reduced);
  cover.rotation.x=mark.fold;
  trace.visible=mark.word;
  edge.position.set(x+Math.sin(yaw)*mark.guide*depth,.869,y+Math.cos(yaw)*mark.guide*depth);
  return read?1-mark.fold/dewCopyPose(null,false).fold:0;
 };
}
