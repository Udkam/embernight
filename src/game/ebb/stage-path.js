import {dist} from '../land.js';
import {streetRoute,walkLine} from '../street-route.js';
import {islands} from './delta.js';

function toward(p,track){
 if(!track)return null;
 let k=0;
 for(let i=1;i<track.length;i++)if(dist(p,track[i])<dist(p,track[k]))k=i;
 if(k+1<track.length){
  const a=track[k],b=track[k+1];
  if((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y)>-.43)k++;
 }
 return track.slice(k);
}
function visibleFrom(p,line){
 // The long look-ahead of the floating arrow can cut the inside lip
 // of the soaking pit. Expose only as far as the next reachable bend.
 let i=0;
 while(i+1<line.length&&dist(p,line[i])<5.6)i++;
 if(walkLine(p,[line[i]]))return line;
 while(i>0&&!walkLine(p,[line[i]]))i--;
 return line.slice(0,i+1);
}

export function stagePath(s,g,to,id,door,track){
 const line=streetRoute(s,door,id,toward(s.p,track));
 if(!line?.length)return null;
 const path=visibleFrom(s.p,line),label=islands[to].zh;
 return {...g,to,label,line:path,pos:path[0],surveyed:true,local:to===s.id,
  clue:g.goal===to||!islands[g.goal]?g.clue:'经'+label+' · 去'+islands[g.goal].zh};
}
