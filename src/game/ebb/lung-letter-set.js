import {clamp,mix,PI} from '../land.js';
import {turnToThree} from '../swordsman.js';
import {finished} from './delta.js';
import {stitchRoom,stitchPath,stitchReply,stitchMotion} from './lung-letter.js';

export function mountLungLetter(o,put,note,valve){
 if(o.id!==stitchRoom||!note)return ()=>{};
 const T=stitchPath(o,note),yaw=turnToThree(T.a)+PI,angle=-Math.atan2(T.top-T.end,T.gap);
 const machine=put('LungStitch82',T.valve.x-o.x,T.valve.y-o.y,1.13,yaw-PI/2,.03);
 const chute=put('LungPaperFeed82',T.inlet.x-o.x,T.inlet.y-o.y,1,yaw,T.top);
 chute.rotation.set(angle,yaw,0,'YXZ');chute.scale.z=Math.hypot(T.gap,T.top-T.end);
 const paper=put('LungLetter82',0,0,1.22,yaw,T.top);
 const wheel=machine.getObjectByName('LungStitchWheel82'),pedal=machine.getObjectByName('LungStitchTreadle82');
 const needle=machine.getObjectByName('LungStitchNeedle82'),hinge=machine.getObjectByName('LungSpareJoint82');
 const needleHeight=needle.position.y;
 let previous=null,start=null,owner=null;
 return (s,t,frame)=>{
  // The dock mesh survives a restore. Only a pickup in the same voyage
  // can start (or continue) a feed; an older clock must not rewind it.
  if(owner!==s){owner=s;previous=null;start=null;}
  const active=finished(s,stitchRoom)&&!(s.id===stitchRoom&&s.fight);
  if(valve)valve.visible=!active;
  machine.visible=chute.visible=active;
  const a=s.tide.arc,read=a?.readings?.includes(stitchRoom)===true;
  hinge.visible=a?.workshops?.includes('Airlock')===true;
  if(s.id!==stitchRoom||!active){previous=null;start=null;paper.visible=false;return;}
  if(previous===false&&read)start=s.now;
  previous=read;
  if(start!=null&&s.now-start>=stitchReply)start=null;
  const age=start==null?null:s.now-start,m=stitchMotion(age,frame.reduced);
  const feed=m?.feed??0, force=m?.foot??0;
  wheel.rotation.z=frame.reduced?0:-t*.39-force*1.45;
  pedal.rotation.x=frame.reduced?-force*.053:-force*.27-.044*Math.sin(t*3.1);
  needle.position.y=needleHeight-(m?.needle??0);
  paper.visible=!read||m?.show===true;
  if(paper.visible){
   paper.position.set(mix(T.inlet.x,T.note.x,feed)-o.x,mix(T.top,T.end,feed)+.08,
     mix(T.inlet.y,T.note.y,feed)-o.y);
   paper.rotation.set(mix(angle,0,clamp(feed*1.56)),yaw,0,'YXZ');
  }
 };
}
