import {kilnPlaces} from './kiln-trace.js';
import {clamp,direction,mix} from '../land.js';

export const kilnJoin='kilnJoin';
export const kilnRows=[['Shardgate',2.86,'青釉净口，薄金相接，朱印收尾。最小的缺还留着。','金缮阶']];
export const kilnCues=[[.573,'plate',.257,.814],[1.052,'air2',.182,1.107],
 [1.367,'crock',.219,1.117],[1.917,'hatch',.263,.952],[2.474,'pad',.215,.871]];
export function kilnJoinFrame(s,frame,subject,reduced){
 const {bench}=kilnPlaces,unclip=clamp((s.cut.elapsed-2.58)/.26);
 const u=reduced?0:unclip**2*(3-2*unclip);
 Object.assign(subject,{x:s.p.x,y:s.p.y,a:direction(s.p,bench),pose:'idle'});
 return frame(mix(bench.x+.017,s.p.x,u*.21),mix(bench.y+.034,s.p.y,u*.23),
    1.075-.323*u,3.42+2.429*u,.317,.812+.056*u,u<.42);
}
