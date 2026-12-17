import {groveSnagPost} from './haul-cue.js';
import {splitLive} from './first-fork.js';

export function mountGroveSnag(scene,parts){
 const {x,y}=groveSnagPost,model=parts.GroveSnagPost95.clone(true);
 model.position.set(x,0,y);
 model.visible=false;scene.add(model);
 return (s,f)=>{
  const {center:c}=f;
  model.visible=splitLive(s)&&s.run&&!s.cut&&!f.wardrobe&&f.mode!=='title'&&
    Math.abs(x-c.x)<c.w*.5+2.8&&Math.abs(y-c.z)<c.depth+3.2;
 };
}
