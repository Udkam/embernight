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
  if(begun!=null&&s.now-begun>dewCopyReply)begun=null;
  const mark=dewCopyPose(begun==null?null:s.now-begun,read,frame.reduced);
  cover.rotation.x=mark.fold;
  trace.visible=mark.word;
  edge.position.set(x+Math.sin(yaw)*mark.guide,.869,y+Math.cos(yaw)*mark.guide);
 };
}
