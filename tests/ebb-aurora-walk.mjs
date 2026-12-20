import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';

export const dawnEntry='145-PetalsToAurora-1-mid',dawnVictory='87-base-Aurora-won';
export const dawnCheckpoint=name=>JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+name+'.json','utf8').replace(/^\uFEFF/,''));
function run(fromCheckpoint,visit,route){
 return passage({fromCheckpoint,collect:false,finish:false,sideTrip({s,walk,mark,wait,command,menu}){
  const stop=k=>{mark(k);visit(s,k);};
  const w=(x,y,k)=>{walk({x,y},.26);if(k)stop(k);};
  route({w,stop,wait,command,menu});
 }});
}
export function dawnApproach(visit=()=>{}){
 return run(dawnCheckpoint(dawnEntry),visit,({w,stop,wait,command,menu})=>{
  w(245.39,-131.84,'slope');w(251.63,-134.35,'front');w(255.82,-136.19,'edge');
  w(258.43,-137.16,'arrival');w(265,-139,'center');
  w(263.61,-147.5,'trellis');w(265,-149.7,'north');w(270.58,-146.94,'window');w(271.96,-135.88,'shut');
  w(265.9,-131.53,'rain');w(266.6,-123,'below');w(266.624,-118.3,'trench');
  w(266.1,-131.48,'back');w(265,-139);wait(41);stop('bell');
  command('interact');menu('contest');wait(121);stop('ready');
 });
}
export function dawnAfter(visit=()=>{}){
 return run(dawnCheckpoint(dawnVictory),visit,({w,stop,wait,command,menu})=>{
  w(265,-138.84,'settled');wait(510);stop('still');wait(597);stop('gold');
  wait(28,{x:0,y:-1});stop('ripple');
  w(266.44,-145.75,'note');command('interact');menu('resume');wait(37);stop('taken');
  w(265,-148.447,'beams');wait(1060);stop('quiet');w(264.7,-138.14,'south');
 });
}
