import {clamp,sin,cos,dist} from '../land.js';
import {pierBell,pierMeet,pierAnchor,pierTurn,pierQuiet} from './pier-watch-layout.js';
import {pierPressure} from './pier-watch.js';

export function mountPierWatch(scene,parts){
  const frame=parts.PierWatchGong.clone(true);
  const swing=frame.getObjectByName('PierWatchGongSwing');
  const lamp=(where,face)=>{
    const item=parts.PierReturnLamp.clone(true),flame=item.getObjectByName('PierReturnLampLight');
    const flag=item.getObjectByName('PierReturnLampFlag');item.position.set(where.x,0,where.y);
    item.rotation.y=face;item.visible=false;scene.add(item);
    return {item,flame,flag,where};
  };
  const third=lamp(pierTurn,-.49),north=lamp(pierQuiet,.287);
  frame.visible=false;scene.add(frame);
  return (s,t,f,lights)=>{
    const shown=pierMeet(s)&&!s.cut&&!f.wardrobe&&f.mode!=='title';
    frame.visible=third.item.visible=north.item.visible=!!shown;
    if(!shown)return;
    const bell=pierBell(s),pos=bell||pierAnchor,progress=pierPressure(s,bell);
    frame.position.set(pos.x,.013,pos.y);
    const read=f.reduced?0:progress.draw,beat=progress.phase==='sound'?1-progress.front:0;
    const released=s.tide.ledger.pier==='won',fallen=s.tide.ledger.pier==='lost';
    swing.visible=!!bell?.hp;
    swing.rotation.z=.112*read+.301*beat*(f.reduced?1:sin(t*9.411))-.227*clamp((bell?.flash||0)/.144);
    swing.rotation.x=.207*read-.288*beat;
    if(bell?.hp&&dist(s.p,bell)<15){
      lights?.unshift({x:pos.x,y:pos.y,z:1.779,w:1.15+progress.draw*.78+Math.max(0,beat)*.33});
    }
    for(const [i,obj] of [third,north].entries()){
      obj.flame.visible=released||fallen&&i===1;
      obj.flag.rotation.y=f.reduced?0:sin(t*2.622+i)*(.06+(released?.124:0));
      obj.flag.rotation.z=f.reduced?0:cos(t*1.731+i)*.061;
      if(obj.flame.visible&&dist(s.p,obj.where)<16){
        lights?.unshift({x:obj.where.x,y:obj.where.y,z:1.079,w:i===0?1.19:1.62});
      }
    }
  };
}
