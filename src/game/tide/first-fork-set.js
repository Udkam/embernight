import {splitLive,splitStage} from './first-fork.js';

// Reuse the actual collision survey: these objects are attached to an
// existing casing or flush with the original stone. They never place a gate.
export function firstForkSet(scene,parts){
  const items=Object.fromEntries(Object.entries(splitStage).map(([key,p])=>{
    const mesh=parts[p.asset].clone(true);
    mesh.position.set(p.x,p.floor,p.y);mesh.scale.setScalar(p.scale);mesh.rotation.y=p.angle;
    mesh.visible=false;scene.add(mesh);
    return [key,mesh];
  }));
  return (s,t,frame)=>{
    const live=splitLive(s)&&s.run&&!frame.wardrobe&&frame.mode!=='title';
    items.gong.visible=live&&s.tide.ledger.pier!=null;
    items.crank.visible=items.down.visible=items.up.visible=live;
    // A tied name/cargo tag, not an animation trigger or tutorial popup.
    items.crank.rotation.z=frame.reduced?0:.062*Math.sin(t*1.189);
  };
}
