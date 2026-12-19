import {groveSnagPost} from './haul-cue.js';
import {grovePresent,groveInFrame,willowInFrame} from './grove-read.js';
import {grovePaint} from './grove-wash.js';
import {buildGroveBed,buildGroveRoots} from './grove-land.js';
import {buildGroveWood,buildGroveShore} from './grove-wood.js';
import {mountInkWash} from './ink-wash-stage.js';
import {mountRinse} from './grove-rinse.js';
import {soak} from '../shore-pigment.js';
import {warmTeaPaint} from '../ebb/tea-atlas.js';

export function mountGroveSnag(scene,parts,batch,light){
 const {x,y}=groveSnagPost,model=parts.GroveSnagPost95.clone(true);
 model.position.set(x,0,y);
 model.visible=false;scene.add(model);
 const paintInk=mountInkWash(parts,batch,light);
 const rinse=batch&&light&&mountRinse(scene,parts,batch,light);
 let wash,bed,trees,north;
 return (s,f)=>{
  const {center:c}=f,live=grovePresent(s,f);
  paintInk(s,f,live);
  model.visible=live&&
    Math.abs(x-c.x)<c.w*.5+2.8&&Math.abs(y-c.z)<c.depth+3.2;
  const near=live&&groveInFrame(f);
  if(rinse)rinse(s,f,near);
  if(near&&!wash&&batch&&light){
   wash=grovePaint(light);
   const land=batch(),timber=batch();
   buildGroveBed(land);buildGroveRoots(timber);buildGroveWood(timber);
   bed=land.bake(wash.bank);trees=timber.bake(wash.wood);
   bed.name='MoonGroveWells';trees.name='MoonGroveWood';
   scene.add(bed,trees);
  }
  if(!wash)return;
  bed.visible=trees.visible=near;
  const frame=live&&willowInFrame(s,f);
  if(frame&&!north){
   const bank=batch();buildGroveShore(bank);
   north=bank.bake(wash.wood);north.name='MoonGroveWillow';scene.add(north);
  }
  if(north)north.visible=frame;
  if(near){soak();warmTeaPaint(s.played||0);wash.draw(s,f.reduced);}
 };
}
