import {Group} from '../../vendor/three.min.js';
import {finished,crossings} from './delta.js';
import {frame} from './festival-joinery.js';
import {wolfName,wolfSnag} from './wolf-cairn-read.js';
import {ashCoat,cairnCoat,hearthCoat} from './wolf-cairn-finish.js';
import {layIce} from './wolf-cairn-ice.js';
import {wreck} from './wolf-cairn-furnace.js';
import {socket,tackle,trailingRope,letterFold} from './wolf-cairn-tackle.js';

const {sin,cos,PI,min,max}=Math;
const heading=[.577,-.682,-.187];

export function mountWolfCairn(o,batch,light,letter){
 const group=new Group(),metal=ashCoat(light);
 group.name='WolfCairn';
 function put(b,name,material=metal){
  const mesh=b.bake(material);mesh.name=name;group.add(mesh);return mesh;
 }
 const top=batch(),walls=batch(),hull=batch(),fire=batch();
 const exits=Object.values(crossings).filter(path=>path.street===o.id||path.end===o.id);
 layIce(o,exits,top,walls);
 put(top,'CairnIce',cairnCoat(light,o));put(walls,'CairnShore');
 wreck(hull,fire);put(hull,'CairnBeacon');
 const coals=put(fire,'CairnCoals',hearthCoat(light));
 const feet=batch();
 const stops=o.props.map(([dx,dz,r],id)=>{
  const x=o.x+dx,z=o.y+dz,b=batch();
  socket(feet,x,z,r,heading[id]);
  tackle(b,r,id);
  const mesh=put(b,['CairnDrum','CairnThroat','CairnPulley'][id]);
  mesh.position.set(x,0,z);
  return mesh;
 });
 put(feet,'CairnSockets');
 let letterEnd,line;
 if(letter){
  const paper=batch(),thread=batch();
  const [x,z]=o.props[2];
  trailingRope(thread,[o.x+x,o.y+z],letter);
  line=put(thread,'CairnTow');
  letterFold(paper,frame(0,0,0,-.233));
  letterEnd=put(paper,'CairnEnvelope');
  letterEnd.position.set(letter.x,0,letter.y);
 }
 let last=-Infinity,owner;
 return {group,lamps:[],draw(s,t,f={}){
  const battle=s.id===o.id&&s.fight;
  const wolf=battle&&s.enemies.find(e=>e.hp&&e.model===wolfName);
  const rest=!battle&&finished(s,o.id),pull=wolf&&wolfSnag(o,wolf);
  if(owner!==s.p||last>s.now)last=-Infinity;
  if(battle)last=s.now;
  owner=s.p;
  const drop=rest?f.reduced?1:min(1,max(0,(s.now-last)/.743)):0;
  coals.visible=drop<.31;
  if(letterEnd){
   letterEnd.visible=!!rest&&!s.tide.arc.readings.includes(o.id);
   line.visible=!!rest;
   line.scale.y=1+.413*(1-drop);
   letterEnd.rotation.z=-.52*(1-drop);
   letterEnd.position.y=.394*(1-drop);
  }
  for(const [i,mesh] of stops.entries()){
   const load=pull&&pull.index===i?pull:null;
   const u=load?load.age/.357:1;
   const twist=load?(f.reduced?.131:.51*sin(PI*u*1.71)*(1-u)):0;
   const tilt=twist*.177;
   mesh.rotation.set(tilt*sin(load?.heading||0),-heading[i]+twist+(i===2?1.4*drop:0),
     -tilt*cos(load?.heading||0),'YXZ');
  }
 }};
}
