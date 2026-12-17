import {eastDikeCrank,eastDikeMarks,eastDikePose} from './east-dyke.js';
const near=(f,q,margin=3.4)=>Math.abs(q.x-f.center.x)<f.center.w/2+margin&&
 Math.abs(q.y-f.center.z)<f.center.depth+margin;

export function mountEastDyke(scene,parts){
 const w=parts.EastDykeWheelhouse74.clone(true);
 const chain=w.getObjectByName('EastDykeChain74'),weight=w.getObjectByName('EastDykePlummet74'),
  order=w.getObjectByName('EastDykeOrder74'),tally=w.getObjectByName('EastDykePassTall74');
 const restY=weight.position.y;
 w.position.set(eastDikeCrank.x,.06,eastDikeCrank.y);w.visible=false;
 scene.add(w);
 const stones=eastDikeMarks.map(q=>{
   const stone=parts.EastDykeSaltTurn74.clone(true);
   stone.position.set(q.x,.012,q.y);stone.rotation.y=q.angle;stone.visible=false;
   scene.add(stone);return {stone,q};
 });
 return (s,_,frame,lights)=>{
   const q=frame.mode!=='title'&&!frame.wardrobe&&!frame.home&&eastDikePose(s,frame.reduced);
   w.visible=!!(q&&near(frame,eastDikeCrank));
   if(w.visible){
     parts.DykeBody.visible=false;
     parts.DykeHandle.rotation.z=-2.38*q.f;
     // The copper cuff lifts out to the side; nothing moves across walkable
     // ground. Its bright paper front is visible in both normal and still poses.
     order.rotation.y=-1.632*q.f;
     order.rotation.z=-.719*q.f;
     weight.position.y=restY-.458*q.f;
     chain.scale.y=1+.687*q.f;
     tally.visible=q.tally;
     tally.rotation.z=frame.reduced?0:Math.sin(Math.PI*q.f)*.109;
     if(q.dry)lights.unshift({...eastDikeCrank,z:1.62,w:.94});
   }
   for(const {stone,q:spot} of stones)stone.visible=!!(q?.dry&&near(frame,spot,1.3));
 };
}
