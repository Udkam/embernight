import {tideLand} from '../land.js';
import {crossings,crossWays,islands,roadAllowed,routeTo} from './delta.js';
import {gradeSupport} from '../tide/ground.js';
import {section} from '../tide/town-layout.js';
import {mailWaypoint} from './postmark.js';
import {copySpringFoot,isSpringFoot,springPaths} from './spring-paths.js';
import {springFieldAt} from './spring-fields.js';

const {hypot,cos,sin,abs}=Math;
const turns=new WeakMap(),routes=new WeakMap();
// A preview inherits the fork the traveller has already chosen, but can
// turn around or test another pin without changing the live guidance.
export function surveyFoot(p){
 const foot=copySpringFoot(p,{...p});
 if(turns.has(p))turns.set(foot,{...turns.get(p)});
 return foot;
}
const length=(points,start=points[0])=>points.reduce((d,[x,y],i)=>{
 const [a,b]=points[i-1]||start;
 return d+hypot(x-a,y-b);
},0);

// Cache only the chart beyond each landing. The part underfoot changes
// with every step. An opened route or a different letter invalidates it.
function onward(s,target){
 const mask=crossWays(s);
 let memo=routes.get(s);
 if(!memo||memo.target!==target||memo.mask!==mask){
  memo={target,mask,from:new Map()};
  routes.set(s,memo);
 }
 return to=>{
  if(!memo.from.has(to)){
   const path=routeTo(to,target,s);
   memo.from.set(to,{next:path[0]?.to,
    cost:path.length?path.reduce((d,q)=>d+length(q.path.points),0):Infinity});
  }
  return memo.from.get(to);
 };
}

function pinned(s,target,choices,prev){
 const local=choices.some(q=>q.to===target),tail=local?null:onward(s,target);
 let best,prior;
 for(const q of choices){
  if(local&&q.to!==target)continue;
  const rest=tail?.(q.to);
  // No need to land, turn around and retrace a local road to an exit
  // already accessible from this junction.
  if(rest&&(!Number.isFinite(rest.cost)||choices.some(k=>k.to===rest.next)))continue;
  q.cost=length(q.bank,[s.p.x,s.p.y])+(rest?.cost||0);
  if(!best||q.cost<best.cost)best=q;
  if(prev?.to===q.to&&prev.forward===q.forward)prior=q;
 }
 // Two approaches reach Petals. A small sidestep near equal distance
 // must not turn the arrow around. The two costs change in opposition.
 return prior&&prior.cost<=best.cost+1.4?prior:best;
}

// drift is the last accepted travel direction. Looking around, opening
// the map or drawing extra frames while standing still cannot turn a route.
function heading(p,line,i,prev,fallback){
 const [x,y]=line[i-1],dx=line[i][0]-x,dy=line[i][1]-y;
 const dot=(dx*cos(p.drift)+dy*sin(p.drift))/hypot(dx,dy);
 if(!prev)return {forward:abs(dot)>.42?dot>0:fallback,turn:0};
 const {forward}=prev,distance=p.walk-prev.walk;
 if(!distance)return prev;
 const aim=forward?dot:-dot;
 const turn=aim<-.42?prev.turn-distance*aim:0;
 return turn<.52?{forward,turn}:{forward:!forward,turn:0};
}

// The ridge meets the middle of an existing, level crossing. Until a
// traveller actually lands, s.id is still the shore they last left.
let transverse;
export function springPass(s){
 const {p,id}=s;
 if(!s.spring||!isSpringFoot(p)||p.floor===0&&tideLand.site(p,.394)){
  turns.delete(p);return null;
 }
 const field=springFieldAt(p.x,p.y,p.r)?.field;
 if(!field&&(p.x<220||p.x>267||p.y< -126||p.y> -90)){turns.delete(p);return null;}
 const {high,low,ridge}=springPaths(crossings),east=crossings.DewfallToPetals;
 const on=gradeSupport(p,p.r,p.floor);
 if(on&&Math.abs(on.floor-p.floor)>.002)return null;
 let way=on?.way,i=on?.branch;
 const pin=islands[s.pin]?s.pin:null,target=pin&&(mailWaypoint(s,pin)?.id||pin);
 // A traveller walking straight across the old diagonal briefly has
 // support from both surfaces. Give the entire overlap to the diagonal.
 if(!field&&p.floor===0&&(!way||way===ridge)){
  transverse??={points:east.points.map(([x,y])=>[x,y,0,east.width*.5])};
  const q=section(transverse,p.x,p.y);
  if(q.edge>=p.r){way=east;i=q.branch;}
 }
 if(!way||way!==field&&way!==high&&way!==low&&way!==ridge&&way!==east)return null;
 if(!roadAllowed(s,high)||!roadAllowed(s,low)||!roadAllowed(s,east))return null;

 const prior=turns.get(p),same=prior?.id===id&&prior.pin===pin&&prior.target===target&&p.walk>=prior.walk;
 const prev=same&&prior.way===way?prior:null;
 const line=way.nursery?.points||way.points,fore=line.slice(i),back=line.slice(0,i).reverse();
 const choices=[];
 function add(to,forward,bank,via=way){
  choices.push({to,forward,bank,via});
 }
 if(way===ridge){
  add('Mayfly',false,[...back,high.points[0]]);
  add('Dewfall',true,[...fore,east.points[0]]);
  if(target){
   add('Petals',false,[...back,high.points[2]]);
   add('Petals',true,[...fore,east.points[2]]);
  }
 }else{
  add(way.street,false,back);
  add(way.end,true,fore);
  if(target&&way===high)add('Dewfall',true,[...ridge.points,east.points[0]],ridge);
  if(target&&way===east)add('Mayfly',false,[...ridge.points.toReversed(),high.points[0]],ridge);
 }
 let leg,turn=0;
 if(target)leg=pinned(s,target,choices,prev);
 else{
  const last=same&&choices.find(q=>q.to===prior.to&&(!field||q.forward===prior.forward));
  const fallback=last?.forward??(id===choices[0].to);
  const aim=heading(p,line,i,prev,fallback);
  leg=choices[aim.forward?1:0];turn=aim.turn;
 }
 if(!leg)return null;
 const {to,bank,via,forward}=leg,road=via.slug;
 turns.set(p,{id,pin,target,way,walk:p.walk,to,forward,turn});
 const title=field?field.name:via===ridge?'老树脊':via===high?'晾种坡':via===low?'浅水道':'斜径';
 const label=islands[to].zh,goal=pin||to;
 const exit=field&&field.street===field.end?(forward?'北口':'西口'):'';
 const clue=title+exit+' · '+(to===goal?'往'+label:'经'+label+'去'+islands[goal].zh);
 return {to,goal,label,clue,road,bank,junction:true};
}
