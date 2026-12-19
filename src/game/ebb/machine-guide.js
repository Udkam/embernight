// The canal can be entered from the charter, from the festival and from
// either adjacent ward. Nothing here grants passage or mutates a map pin.
import {creeks,crossings,finished,heart,islands,keyhole,roadAllowed,routeTo} from './delta.js';
import {areas,dist,inside,lineDist} from '../land.js';
import {gradeSupport,byway} from '../tide/ground.js';
import {gradePlan,gradeProfile} from './graded-path.js';
import {serviceSlug} from './machine-cut.js';
import {gallerySlug,galleryTrail} from './reed-gallery.js';
import {clockBackchannel} from './clock-backchannel.js';
import {fireAwning,gongWagon,processionWay} from './lantern-arcade-way.js';

const canal=new Set([heart,'Catch','Winder','Counter','Turret','Pendula','Bells',
  'Firetrail','Clappers','HourDrum','LongWatch','MeasureHall']);
export const canalRoom=id=>canal.has(id);

// A boat arrival can leave both keys unclaimed. The Counter is one
// crossing from the landing, whereas the Winder is beyond another bank.
export function canalKey(s){
  return finished(s,'Pendula')&&['Pendula','Bells','Clappers','Firetrail'].includes(s.id)?
    'Counter':'Winder';
}

// On a return or a trip to an unlocked court, prefer a cleared bank to
// walking into a new auto-encounter. Never drop the selected destination.
export function canalRoute(s,goal){
  const from=s.id,ordinary=routeTo(from,goal,s);
  if(ordinary[0]?.path.slug==='WinderToCounter'&&canalDeck(s)?.way.slug===serviceSlug){
    ordinary[0]=creeks[from].find(q=>q.path.slug===serviceSlug);
  }
  if(ordinary.length<2||!canal.has(from)||!canal.has(goal)||
    goal!==heart&&!finished(s,goal)&&(!islands[goal].boss||keyhole(s,goal)))return ordinary;
  const safe=id=>id===goal||id===heart||islands[id].quiet||islands[id].boss||
    finished(s,id)||s.tide.arc?.rallies?.[islands[id].key]?.held;
  if(ordinary.every(q=>safe(q.to)))return ordinary;
  // Limit a detour to one extra crossing within the same neighbourhood.
  const seen=new Set([from]),queue=[[from,[]]];
  for(const [at,path] of queue){
    if(path.length>ordinary.length)break;
    for(const edge of creeks[at]){
      const {to}=edge;
      if(seen.has(to)||!canal.has(to)||!safe(to)||!roadAllowed(s,edge.path))continue;
      const next=[...path,edge];
      if(to===goal)return next;
      seen.add(to);queue.push([to,next]);
    }
  }
  return ordinary;
}

const ways=new Map([[serviceSlug,'检修槽'],[clockBackchannel,'回更短闸'],
  [gallerySlug,'平桥'],
  [fireAwning,'灯棚'],[gongWagon,'货槽'],[processionWay,'踏棚口'],['Rulewalk','量夜栈道']]);

// Between shores s.id still names the departure bank. A letter left on
// that bank must not pull the pilot off the walkable deck.
function canalDeck(s){
  const p=s.p;
  if(!p||!canal.has(s.id)||s.id===heart||s.fight||s.cut||s.death||
    Math.abs(p.floor)<.01&&inside(areas[s.id],p,.394))return null;
  const grade=gradeSupport(p,.04,p.floor);
  if(grade){
    const w=grade.way;
    if(ways.has(w.slug)&&(s.id===w.street||s.id===w.end)&&
      Math.abs(grade.floor-p.floor)<.05&&roadAllowed(s,w))return grade;
    return null;
  }
  if((s.id!=='Bells'&&s.id!=='MeasureHall')||byway(p,p.r)?.id!=='Rulewalk')return null;
  const way=crossings.Rulewalk;
  let branch=1,near=Infinity;
  for(let i=1;i<way.points.length;i++){
    const [x,y]=way.points[i-1],[u,v]=way.points[i];
    const d=lineDist(p,{x,y},{x:u,y:v});
    if(d<near){near=d;branch=i;}
  }
  return {way,branch};
}

export function canalCrossing(s,goal){
  const deck=canalDeck(s);if(!deck)return null;
  const {way}=deck,other=s.id===way.street?way.end:way.street;
  const far=!goal||goal===other||canalRoute(s,goal)[0]?.to===other;
  const to=far?other:s.id,bed=gradePlan(way);
  const unloading=way.slug===fireAwning&&deck.lane==='unload';
  const {points,branch}=unloading?{points:bed.unload.points,branch:deck.branch}:
    way.slug===gallerySlug?galleryTrail(bed,deck.branch,s.p):
    {points:bed?.points||way.points,branch:deck.branch};
  const line=[],{p}=s;
  const [x,y]=points[branch-1],[u,v]=points[branch],dx=u-x,dy=v-y;
  const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy)));
  // Rejoin the centreline before rounding a bend. Sample the same blended
  // heights as walking so the paper boat and the wick stay on the ramp.
  let a=[x+t*dx,y+t*dy];
  const ahead=to===way.end?points.slice(branch):points.slice(0,branch).reverse();
  const add=(x,y)=>line.push({x,y,floor:bed?gradeProfile(bed,x,y).floor:0});
  add(...a);
  for(const b of ahead){
    const n=bed?Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.78):1;
    for(let i=1;i<=n;i++)add(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);
    a=b;
  }
  while(line.length>1&&dist(p,line[0])<.42)line.shift();
  const listening=bed?.balcony===points;
  const name=unloading?'卸灯汊':listening?'听簧台':ways.get(way.slug);
  const practice=listening&&p.floor>1.02&&s.tide.ledger?.undertowBells!=='won';
  const label=islands[to].zh,clue=name+' · '+
    (practice&&!goal?'试簧无伤，侧退等回拨':(far?'往':'先回')+label);
  return {goal:goal||to,to,label,local:!far,road:way.slug,line,pos:line[0],clue};
}
