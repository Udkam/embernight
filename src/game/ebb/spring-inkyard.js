import {Group} from '../../vendor/three.min.js';
import {printSheet,oldPrint} from './spring-inkyard-print.js';
import {finished} from './delta.js';
import {paperWindow} from './spring-inkyard-window.js';
import {buildImplements} from './spring-inkyard-tools.js';
import {inkShore} from './spring-inkyard-bank.js';
import {dryingRack} from './spring-inkyard-rack.js';
import {paperBoat} from './spring-inkyard-boat.js';
import {yardPaint} from './spring-inkyard-paint.js';

function makeYard(o,batch,light,press){
 const group=new Group(),floor=batch(),border=batch(),stream=batch(),paint=yardPaint(o,light);
 group.name='SpringInkyard';
 printSheet(floor,o);
 inkShore(border,stream,o);
 const ground=floor.bake(paint.ground);
 ground.name='RegistryPaperGround';
 group.add(ground);
 paperWindow(border);
 const proofs=dryingRack(border,paint.sheets);
 group.add(proofs);
 const furnishings=border.bake(paint.joinery);
 furnishings.name='RegistryBlocks';
 group.add(furnishings);
 const fixtures=batch();
 buildImplements(fixtures,o,press);
 const stone=fixtures.bake(paint.joinery);
 stone.name='RegistryImplements';
 group.add(stone);
 const ink=stream.bake(paint.water);
 ink.name='RegistryInkRun';
 group.add(ink);
 const cargo=batch();
 paperBoat(cargo);
 const barge=cargo.bake(paint.joinery);
 barge.name='RegistryPaperBarge';
 group.add(barge);
 const step=batch();
 oldPrint(step);
 const track=step.bake(paint.ground);
 track.name='RegistryOldTracks';
 group.add(track);
 return {group,draw(s,t,f){
  paint.update(s,t,f);
  const quiet=f.reduced||s.fight||f.atlas;
  barge.position.y=quiet?0:.022*Math.sin(t*1.44)+.013*Math.cos(t*.928);
  proofs.morphTargetInfluences[0]=quiet?0:.54+.29*Math.sin(t*1.46)+.17*Math.cos(t*2.39);
  track.visible=!!s.tide?.ledger&&!s.fight&&finished(s,o.id);
 }};
}

// The press lever, moving block, proof and old letter have their own
// animation and visibility contracts. Only retire the generic quay art.
export function mountSpringInkyard({o,court,batch,light}){
 if(o.id!=='Registry')return court;
 const {group,draw,lamps}=court;
 const legacy=group.children.filter(q=>(q.isMesh&&!q.name)||q===court.sheet||q.name==='ReedFerry'||
  q.name==='XuanStone'&&o.props.some(([x,z])=>x===q.position.x&&z===q.position.z));
 const visible=[];
 let yard,active=false;
 const lights=[{x:o.x,y:o.y-7.8,z:1.32,w:.38}],unlit=[];
 court.draw=function(s,t,f){
  const on=s.spring===true&&!f.frontGarden;
  if(active&&!on){
   legacy.forEach((q,i)=>q.visible=visible[i]);
   court.lamps=lamps;
   yard.group.visible=false;
  }
  draw.call(court,s,t,f);
  if(on){
   if(!yard){
    yard=makeYard(o,batch,light,group.getObjectByName('DocketPrintingPress'));
    group.add(yard.group);
   }
   for(const [i,q] of legacy.entries()){
    if(!active)visible[i]=q.visible;
    q.visible=false;
   }
   court.lamps=s.fight?unlit:lights;
   yard.group.visible=true;
   yard.draw(s,t,f);
  }
  active=on;
 };
 return court;
}
