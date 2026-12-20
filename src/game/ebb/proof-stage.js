import {Group} from '../../vendor/three.min.js';
import {proofPose,proofPlates} from './proof-press.js';
import {proofLanes} from './proof-lanes.js';
import {roller,couchBed,weights} from './proof-couch.js';
import {hangSheet,stockSkin} from './proof-stock.js';
import {mountDye} from './proof-dye.js';
import {fit,clearSkin} from './ink-quay-paint.js';
import {carpentry} from './festival-joinery.js';
import {pageMark,paperScore,paperPractice} from './paper-road.js';

export {proofLanes};
function mountDrySlip(o,group,parts,mat,batch){
 const lesson=parts.RiverFoldLesson.clone(true);
 lesson.visible=true;lesson.position.set(pageMark.x-o.x,.024,pageMark.y-o.y);
 lesson.scale.set(1,.157,1);
 lesson.traverse(obj=>{if(obj.isMesh)obj.material=mat;});
 group.add(lesson);
 // The same hinged teaching slip sits on two old paper leaves. Its
 // centre stays level with the measured rehearsal, including on return.
 const book=batch(),{face}=carpentry(book);
 const sheet=(x,h,z)=>[x,h,z];
 for(const dir of [-1,1]){
   const left=dir<0;
   const q=(u,v,h=.282)=>sheet(dir*u,h,v+.047*u*dir);
   face([q(.002,-.568),q(1.613,-.629),q(2.113,-.501),q(2.006,.514),q(1.573,.538),q(.008,.559)],left?'c6aa75':'d5b87f');
   for(let j=0;j<5;j++){
     const x=.913+j*.196,d=.18+.136*Math.sin(j*7.493+dir);
     const v=(s,t)=>q(x+s,t,.287);
     face([v(0,-.431),v(.061,-.397),v(.063,d),v(0,d+.034)],left?'8f714f':'8d7958');
   }
 }
 const edge=(u,v)=>sheet(u,.295,v);
 face([edge(1.561,.169),edge(1.883,.15),edge(1.977,.241),edge(1.882,.31),edge(1.653,.326)],'ae7334');
 face([edge(1.597,.19),edge(1.864,.177),edge(1.916,.231),edge(1.716,.252)],'d39f5c');
 fit(lesson,book,mat,'SlipAndGinger');
 const leaf=lesson.getObjectByName('RiverLessonLeaf');
 if(leaf)leaf.position.y+=.084;
 return (s,show)=>{
   lesson.visible=show&&!!paperScore(s);
   if(!lesson.visible)return;
   const trial=paperPractice(s);
   if(leaf)leaf.rotation.x=trial?0:-.53;
 };
}
export function mountProof(o,batch,light,parts){
 const group=new Group(),base=batch(),stock=batch(),mat=clearSkin(light);
 group.name='WetRegister';group.position.set(o.x,0,o.y);
 couchBed(base,o);roller(base);weights(stock,o);
 fit(group,base,stockSkin(light),'CouchAndAxle');
 fit(group,stock,mat,'FeltAndMallet');
 const drawSheet=hangSheet(group,batch,light),drawPress=mountDye(group,o,batch,light);
 const dry=mountDrySlip(o,group,parts,mat,batch);
 const lamps=[],side={x:o.x+8.16,y:o.y-12.14,z:2.437,w:.487};
 return {group,lamps,draw(s,t,f){
   const p=proofPose(s,f.reduced);
   drawSheet(p);drawPress(p);dry(s,!s.fight);
   side.w=p.live?.114:.487;
   lamps.length=0;lamps.push(side);
   if(p.next>=0&&s.id===o.id){
     const plate=proofPlates()[p.next];
     lamps.push({x:plate.x,y:plate.y,z:.343,w:p.next===0?-.219:.211});
   }
 }};
}
