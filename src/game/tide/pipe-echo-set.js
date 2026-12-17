import {pipe} from './ground.js';
import {splitLive} from './first-fork.js';
import {tubePose} from './pipe-echo.js';

export function mountPipeEcho(scene,parts){
  const item=parts.SpeakingTube94.clone(true),old=parts.SpeakingTube;
  const leaves=[0,1,2].map(j=>item.getObjectByName('TubeTongue94_'+j));
  const lever=item.getObjectByName('TubePalm94');
  item.position.set(pipe.x,pipe.floor,pipe.y);
  item.visible=false;scene.add(item);
  return {
    draw(s,frame){
      const active=splitLive(s)&&!s.tide.relaying;
      old.visible=!active;
      item.visible=active&&parts.Station.visible&&s.run&&!frame.wardrobe&&frame.mode!=='title';
      if(!item.visible)return;
      const pose=tubePose(s,frame.reduced),open=pose?.leaves||[1,1,+s.tide.signal];
      for(let j=0;j<3;j++)leaves[j].rotation.x=-.095-open[j]*1.285;
      lever.rotation.x=.11+.84*(pose?.lever||0);
    },
    inspect:()=>({visible:item.visible,legacy:old.visible,leaves:leaves.map(x=>x.rotation.x),lever:lever.rotation.x,
      origin:item.position.toArray()}),
  };
}
