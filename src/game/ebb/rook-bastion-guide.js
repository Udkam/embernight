import {areas,dist,inside} from '../land.js';
import {surveyFoot} from '../terrain.js';
import {gradeSupport} from '../tide/ground.js';
import {hintTarget,routeTo} from './delta.js';
import {uncollected} from './pursuit.js';
import {rookTailrace} from './machine-cut.js';
import {rookByway,rookTreads,treadPressure} from './rook-bastion-way.js';
import {rookKey} from './rook-yard.js';

// The sign over the player can still say Bells when the next physical
// step is in the tailrace, or Gills after turning back on the low bank.
const point=([x,y])=>({x,y});
const gutter=[[209.88,75.04],[209.88,81.6],[209.88,86.19],[213.56,89.63],
 [219.98,89.63],[223.27,90.18],[227.48,94.79],[229.77,95.16],[232.01,95.16]].map(point);
const tail=[[233.52,90.49],[234.61,82.62]].map(point);
const south=point([232.08,98.72]);
const routes={
 Bells:[...tail.toReversed(),...gutter.toReversed()],
 Turret:[...gutter,...tail],
 Gills:[...gutter,south],
};
function forward(p,line){
 let best=Infinity,next=1;
 for(let k=1;k<line.length;k++){
  const a=line[k-1],b=line[k],x=b.x-a.x,y=b.y-a.y;
  const t=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y)));
  const d=(p.x-a.x-t*x)**2+(p.y-a.y-t*y)**2;
  if(d<best){best=d;next=k;}
 }
 if(next<line.length-1&&dist(p,line[next])<.37)next++;
 return line.slice(next);
}
export function rookTrip(s,pin){
 const {p,id}=s;
 if(!p||p.y<77.6||p.y>96.8||p.x<208||p.x>237.3||!s.run||s.fight||s.cut||s.death||
  !s.tide?.arc||!['Turret','Bells','Gills'].includes(id))return null;
 if(inside(areas[id],p,.394))return null;
 const lot=surveyFoot(p,.03,p.floor);
 const neck=p.x<211.82&&p.y<85.42&&lot?.home==='Turret';
 const race=gradeSupport(p,.04,p.floor)?.way.slug===rookTailrace;
 if(lot?.outline!==rookByway.outline&&!neck&&!race)return null;
 const goal=pin||(uncollected(s,id)?id:hintTarget(s));
 let to=goal;
 if(!Object.hasOwn(routes,to)){
  // Pendula and Bells both reach the fire market. Resolve this
  // three-way junction from the actual exits instead of assuming the
  // walk started in the middle of Turret.
  let hops=Infinity;
  for(const end of ['Turret','Bells','Gills']){
   const n=routeTo(end,goal,s).length;
   if(n&&n<hops){hops=n;to=end;}
  }
  if(!Number.isFinite(hops))return null;
 }
 // Once on the public channel leave the original return in charge.
 // Only a turn back into the drain or a lingering Bells label needs help.
 if(race&&lot?.outline!==rookByway.outline&&id!=='Bells'&&to!=='Bells')return null;
 const west=to==='Bells';
 const pad=to==='Turret'&&s.tide.ledger?.[rookKey]!=='won'?
  rookTreads.findIndex(x=>treadPressure(p,x)>.56):-1;
 const clue=west?(p.x>211.8?'循低沟往西，回十二簧':'绕过鼓脚，向北回十二簧'):
  pad===0?'单纹先起，四齿之间有缝':
  pad===1?'双纹后起，别踩回亮齿上':
  p.y<86.12&&p.x<212?'沿鼓脚下坡，进车底沟':
  p.x<226?'贴沟底向东，沿斜坡上岸':
  to==='Gills'?'过石嘴，向南去鳃轮井':'过石嘴，向北回转轮堡';
 return {goal,to,clue,path:forward(p,routes[to])};
}
