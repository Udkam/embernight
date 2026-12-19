import {passage} from './ebb-pilot.mjs';
import {crossings,islands} from '../src/game/ebb/delta.js';

export function bankWalk(name){
 const sedge=name==='ReedTowpath',way=crossings[name],id=way.end,last=id+'-done';
 const opts=sedge?{seed:214,order:[3],slots:[0,3,5],hunt:'track'}:
  {seed:216,order:[5],slots:[0,2,3,5],exchange:true,battleStyle:{StarExchange:'arc'}};
 const {images}=passage({...opts,collect:false,finish:false,snap:[last],stop:last});
 const source=images.find(([key])=>key===last)[1];
 const points=sedge?[[267,183.71],[274.73,181.61],[278.77,180.72],[282.5,179.52],[285.76,178.54],[287.43,178.23],[290.62,175.86]]:
   [[180.32,-90.77],[182.94,-85.09],[184.46,-81.43],[186.4,-78.2],[187.1,-76.93],[190.52,-71.27],[190.72,-67.71]];
 const answer=passage({fromCheckpoint:source,snap:['crest4','return4'],sideTrip({walk,mark,wait,s}){
   wait(192);walk(islands[id],1.41);mark('basin');
   const walkTo=(path,label)=>path.forEach(([x,y],i)=>{
     walk({x,y},.211);wait(14);mark(label+i);
   });
   walkTo(points,'crest');walk(islands[way.street],1.393);mark('quay');
   walkTo(points.toReversed(),'return');walk(islands[id],1.33);mark('home');
 }});
 return {source,...answer};
}
