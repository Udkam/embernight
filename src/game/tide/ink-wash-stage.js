import {areas} from '../land.js';
import {soak} from '../shore-pigment.js';
import {warmTeaPaint} from '../ebb/tea-atlas.js';
import {inkSlabs,buildWashBed,buildWashRock,buildEmptyInkstone,buildWashRim,foldedInvitation} from './ink-wash-land.js';
import {basinPaint} from './ink-wash.js';
import {windowMoon,moonWall} from './ink-window.js';
import {raceHead,raceCurrent,currentPaint} from './ink-runoff.js';
import {mountInkShores} from './ink-shore.js';

export function mountInkWash(parts,batch,light){
 const {x,y}=areas.Ink,root=parts.Ink;
 if(!root||!batch||!light)return ()=>{};
 const landings=mountInkShores(parts,batch,light);
 // InkSummon is a sibling of the two pillars under InkFloor. Leave
 // its animation, interaction and fight/ward state to the old skyline.
 const retired=[parts.InkFloor_geometry,parts.InkStud0,parts.InkStud1,parts.InkBuildings,parts.InkSummon_skin,
  parts.InkMoon].filter(Boolean);
 const original=retired.map(o=>o.visible);
 let paint,body,stone,rim,moon,wall,empty,paper,hart,head,current,flow,open=false;
 const bake=(name,build,material,group)=>{
  const b=batch();build(b);
  const mesh=b.bake(material);
  mesh.name=name;
  mesh.position.set(-x,0,-y);
  group.add(mesh);
  return mesh;
 };
 return (s,f,live)=>{
  const shore=landings(live);
  const active=live&&root.visible;
  if(shore||active){
   soak();warmTeaPaint(s.played||0,f.reduced);
  }
  if(active!==open){
   retired.forEach((o,i)=>o.visible=active?false:original[i]);
   open=active;
  }
  if(active&&!paint){
   paint=basinPaint(light,inkSlabs);
   body=bake('WashPool',buildWashBed,paint.water,root);
   stone=bake('WashInkstone',buildWashRock,paint.rock,root);
   // The high rock must stay planted even while the original skyline
   // is retracted over the player at the north limit of a fight.
   rim=bake('WashPine',buildWashRim,paint.rock,root);
   wall=bake('WashWindow',moonWall,paint.rock,root);
   moon=parts.InkMoon.clone(true);
   moon.name='WashMoon';
   moon.position.set(windowMoon.x-x,windowMoon.h,windowMoon.z-y);
   moon.scale.multiplyScalar(windowMoon.scale);
   root.add(moon);
   empty=bake('WashedStone',buildEmptyInkstone,paint.rock,root);
   const vellum=light.material();
   Object.assign(vellum.uniforms,{printGain:{value:0},atelier:{value:0}});
   paper=bake('WashInvitationBat',b=>foldedInvitation(b,false),vellum,parts.InkSummon);
   hart=bake('WashInvitationHart',b=>foldedInvitation(b,true),vellum,parts.InkSummon);
   paper.position.set(0,0,0);hart.position.set(0,0,0);
  }
  if(!paint)return;
  const wheel=active&&s.p.groveRoot===true;
  if(wheel&&!head){
   flow=currentPaint(light);
   head=bake('InkMillIntake',raceHead,paint.rock,root);
   current=bake('InkMillRunoff',raceCurrent,flow.material,root);
  }
  if(head){
   head.visible=current.visible=wheel;
   if(wheel)flow.update(s,f);
  }
  body.visible=stone.visible=rim.visible=moon.visible=wall.visible=active;
  empty.visible=!!(active&&!s.fight);
  paper.visible=active&&!s.tide.ledger.paper;
  hart.visible=active&&!!s.tide.ledger.paper;
  if(active)paint.update(s,f.reduced);
 };
}
