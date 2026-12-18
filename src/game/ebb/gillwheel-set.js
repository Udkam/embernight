import * as T from '../../vendor/three.min.js';
import {gillwheelKit} from './gillwheel-geometry.js';
import {airlockState} from './airlock-layout.js';

export const gillWheel=Object.freeze({x:226.86,y:125.01,h:1.19,yaw:.38});
const rparts=new Set(['drum','paddles','rings','spokes']);
// The stalled branch is still a landmark; repairing the real float starts
// this wheel. It does not introduce another gate, flag or reward.
export function wheelAt(s,t,calm=false){
 const live=!!airlockState(s)?.sealed;
 return {live,speed:live&&!calm?.467:0,angle:!live?.215:calm?-.314:-t*.467-.314};
}

export function mountGillWheel(root,batch,light){
 let group=null,rotor=null,present=null;
 const build=()=>{
  group=new T.Group();group.name='GillworksMachine171';
  group.position.set(gillWheel.x,gillWheel.h,gillWheel.y);
  group.rotation.y=gillWheel.yaw;
  rotor=new T.Group();rotor.name='GillworksRotor171';
  const bed=batch(),rim=batch(),material=light.material();
  for(const p of gillwheelKit){
   const q=p.points,b=rparts.has(p.name)?rim:bed;
   const at=i=>q.slice(i*3,i*3+3).map(k=>k*.0001);
   for(let k=0;k<p.indices.length;k+=3){
    b.facet(p.indices.slice(k,k+3).map(at),p.colour,false,p.name==='pins'?.081:0,.962);
   }
  }
  rotor.add(rim.bake(material));group.add(bed.bake(material),rotor);root.add(group);
 };
 function draw(s,t,f){
  const should=!!s.run&&root.visible&&!s.cut&&!f.wardrobe&&
   ['Gills','Bronchus','Airlock'].includes(s.id)&&
   Math.abs(gillWheel.x-f.center.x)<f.center.w*.5+7&&
   Math.abs(gillWheel.y-f.center.z)<f.center.depth+7;
  if(!should){if(group)group.visible=false;present=null;return;}
  if(!group)build();
  group.visible=true;
  const q=wheelAt(s,t,f.reduced);
  rotor.rotation.z=q.angle;
  present={...q,pos:group.position.toArray(),housing:group.rotation.y,parts:gillwheelKit.length};
 }
 return {draw,inspect:()=>present};
}
