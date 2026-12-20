// Only two-ended descents without a junction or a local pilot. The roof,
// sorting ramp, theatre, mill and rook tailrace have their own decisions.
import {dist,tideLand} from '../land.js';
import {gradeSupport} from '../tide/ground.js';
import {islands,routeTo,roadAllowed} from './delta.js';
import {gradePlan} from './graded-path.js';
import {mailWaypoint} from './postmark.js';
import {spillSlug} from './warm-tail.js';

const channel=new Map([
 [spillSlug,'四合低渠'],['VitrifyToTeaBarges','茶篓低道'],
 ['AirlockToBronchus','进气道'],['DewfallToAurora','雨沟'],
 ['PaperGoesHome','归家桥'],['UnrolledCinema','方票木桥'],
 ['WingWashLane','贴水洗布巷'],
]);
const length=points=>points.reduce((d,[x,y],i)=>i?d+Math.hypot(x-points[i-1][0],y-points[i-1][1]):0,0);

// The raised spillway hides the middle of the deepest cut behind its lip.
// Walk the exposed strip of clay on the ice-house side, in both directions.
// The extra width tapers out before the two shutters.
function openClay([x,y,,width]){
 const d=Math.min(.74,Math.max(0,width-2.55));
 return [x+d,y-d];
}

function bankCost(s,way,to,bank,target){
 const path=routeTo(to,target,s);
 // A route which walks back down this same channel cannot improve that exit.
 if(!path.length||path[0].path.slug===way.slug)return Infinity;
 return path.reduce((d,q)=>d+length(q.path.points),length(bank));
}

export function lowerPass(s){
 const {p,id}=s;
 if(!s.run||s.fight||s.death||s.cut||!p||p.floor>0)return null;
 const on=gradeSupport(p,p.r,p.floor),way=on?.way;
 if(!way||!channel.has(way.slug)||id!==way.street&&id!==way.end||
    Math.abs(on.floor-p.floor)>.002||!roadAllowed(s,way))return null;
 // At the flat mouth use the same full landing as explore(). During the
 // descent the old room still records the bank we actually left.
 if(p.floor===0&&tideLand.site(p,.394)===id)return null;
 const bed=gradePlan(way).points,i=on.branch;
 const [x,y]=bed[i-1],[u,v]=bed[i],dx=u-x,dy=v-y;
 const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy)));
 const points=way.slug===spillSlug?bed.map(openClay):bed;
 const cut=[0,1].map(k=>points[i-1][k]*(1-t)+points[i][k]*t);
 const start=[cut,...points.slice(0,i).reverse()],end=[cut,...points.slice(i)];
 const pin=islands[s.pin]?s.pin:null;
 let to=id===way.street?way.end:way.street;
 if(pin){
  const target=mailWaypoint(s,pin)?.id||pin;
  if(target===way.street||target===way.end)to=target;
  else{
   const a=bankCost(s,way,way.street,start,target),b=bankCost(s,way,way.end,end,target);
   if(a<b)to=way.street;
   if(b<a)to=way.end;
  }
 }
 const label=islands[to].zh,goal=pin||to;
 const clue=goal===to?channel.get(way.slug)+' · 往'+label:'经'+label+' · 去'+islands[goal].zh;
 return {to,goal,clue,label,road:way.slug,bank:to===way.end?end:start};
}

export function lowerGuide(s){
 const pass=lowerPass(s);
 if(!pass)return null;
 const {bank,...guide}=pass,p=s.p,line=[],foot={...p};
 // Follow the actual body from the shoulder to the surveyed bend, then up
 // the first dry tread. A room centre beyond that tread may be behind a wall.
 let a=p;
 for(const [x,y] of bank){
  const n=Math.ceil(Math.hypot(a.x-x,a.y-y)/.46);
  for(let k=1;k<=n;k++){
   const q={x:a.x+(x-a.x)*k/n,y:a.y+(y-a.y)*k/n};
   if(!tideLand.support(q,p.r,foot))return null;
   line.push(q);
   Object.assign(foot,q);
  }
  a={x,y};
 }
 while(line.length>1&&dist(p,line[0])<.36)line.shift();
 return line.length?{...guide,line,pos:line[0],local:false}:null;
}
