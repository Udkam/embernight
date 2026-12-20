import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
export const fromCheckpoint=JSON.parse(readFileSync(new URL('./ebb-mayfly91-fixture.json',import.meta.url),'utf8')).won;
export function ferryTape(visit=()=>{}){
 return passage({fromCheckpoint,collect:false,finish:false,sideTrip({s,walk,wait,mark,command,menu}){
 const stop=k=>{mark(k);visit(s,k);};
 const w=(x,y,k)=>{walk({x,y},.26);if(k)stop(k);};
 w(227,-91);w(228.56,-83.56);w(232.48,-73.08);w(233.10,-61.91,'arcade');
 w(232.48,-73.08,'old');w(230.15,-79.35,'oldMouth');w(228.56,-83.56,'arrive');w(227,-91,'home');
 w(218.19,-91.17,'west');w(220.89,-89.16,'slip');command('interact');menu('resume');stop('released');
 wait(16);stop('flip');wait(43);stop('ripple');wait(91);stop('sent');
 w(223.42,-83.74,'boat');w(228.56,-83.56,'return');w(233.49,-84.60,'split');w(237.91,-77.43,'net');w(241.52,-72.23,'high');w(240.42,-66.20);w(238.19,-62.97,'dock');
 w(240.42,-66.2);w(241.52,-72.23);w(237.91,-77.43);w(235.7,-81,'newMouth');w(233.49,-84.6,'land');w(224,-86.92,'keeper');
 }});
}
