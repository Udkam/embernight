import {tideLand} from '../land.js';
import {streetRoute,walkLine} from '../street-route.js';
import {gradeSupport} from '../tide/ground.js';
import {crossings,islands,routeTo} from './delta.js';
import {gradePlan} from './graded-path.js';
import {lowerPass} from './lower-passage.js';
import {rootGate,rootReady,seedTerrace} from './nursery-way.js';
import {isSpringFoot,springPaths} from './spring-paths.js';
import {surveyFoot} from './spring-paths-guide.js';
import {springMapSites} from './spring-story.js';

const empty=()=>({points:[],stops:[]});
const {high,low}=springPaths(crossings);

// Before the root grows, the raised seed terrace has no junction pilot.
// A survey part-way across starts at the current section, not the old island.
function seedExit(s,target){
  const p=s.p,way=crossings[seedTerrace],on=gradeSupport(p,p.r,p.floor);
  if(on?.way!==way)return null;
  const next=routeTo(s.id,target,s)[0];
  const to=next?.path.slug===seedTerrace?next.to:s.id;
  const line=way.nursery.points;
  return {to,bank:to===way.end?line.slice(on.branch):line.slice(0,on.branch).reverse()};
}

// Flat creek records already face the destination. Heights and shoulder
// stations, by contrast, are shared with the original forward survey.
function stations({path,to}){
  const way=path.slug===high.slug?high:path.slug===low.slug?low:path;
  const deck=gradePlan(way);
  if(!deck)return path.points;
  return to===way.street?deck.points.toReversed():deck.points;
}

export function surveyRoute(s,focus){
  const springSites=springMapSites(s);
  if(!s?.spring||!s.run||s.cut||s.death||!isSpringFoot(s.p)||!springSites.includes(s.id))return empty();
  const goal=focus===s.id&&s.pin?s.pin:focus;
  if(!springSites.includes(focus)||!springSites.includes(goal))return empty();

  // Copy both the foot's visit marker and its stable choice at a fork.
  // Probing another pin must never steer the traveller after the map closes.
  const p=surveyFoot(s.p),probe={...s,p,pin:goal};
  if(!rootReady(s))p.openRoutes&=~rootGate;
  if(!tideLand.support({x:p.x,y:p.y},p.r,p))return empty();
  let from=p.floor===0&&tideLand.site(p,.394);
  const stops=[],via=[];
  function land(id){
    const {x,y}=islands[id];
    stops.push(id);
    via.push([x,y]);
  }
  if(!from){
    const exit=lowerPass(probe)||seedExit(probe,goal);
    if(!exit||!springSites.includes(exit.to))return empty();
    from=exit.to;
    via.push(...exit.bank);
    land(from);
  }else{
    if(!springSites.includes(from)||from===goal)return empty();
    stops.push(from);
  }
  for(const edge of routeTo(from,goal,probe)){
    if(!springSites.includes(edge.to))return empty();
    via.push(...stations(edge));
    land(edge.to);
  }
  if(stops.at(-1)!==goal)return empty();

  // Use collision heights, including the sloping root seams and the lifts
  // on the two fields. Route around a tree when a direct join is blocked.
  const points=[[p.x,p.y,p.floor]];
  for(const [x,y] of via){
    if(Math.hypot(x-p.x,y-p.y)<1e-6)continue;
    const end={x,y};
    const line=walkLine(p,[end])||streetRoute(probe,end,goal);
    if(!line?.length)return empty();
    for(const q of line)points.push([q.x,q.y,q.floor]);
    Object.assign(p,line.at(-1));
  }
  return points.length>1?{points,stops}:empty();
}
