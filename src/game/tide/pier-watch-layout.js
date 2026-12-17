// One surveyed place for the pier's real encounter and the frame around its
// resonator. These dimensions never change the walking boundary.
export const pierTrigger=54.2;
export const pierAnchor=Object.freeze({x:0,y:53.7});
export const pierTurn=Object.freeze({x:-2.97,y:49.42});
export const pierQuiet=Object.freeze({x:1.86,y:48.77});
export const pierMeet=s=>s.id==='Docks'&&s.run&&s.tide?.arc&&s.tide.chronicle?.modern;
export function pierBell(s){
  if(!pierMeet(s)||s.fight?.key!=='pier'||s.fight.index!==1)return null;
  return s.fight.bells.find(b=>b.answer)||null;
}
