// This fork is special: after the last cord the roof *physically* meets
// the harbour boardwalk. Room ownership survives until the far shore, so
// a room graph alone cannot tell which of the four arms the walker is on.
import {areas,dist,inside,pathAround} from '../land.js';
import {crossings,islands,roadAllowed,routeTo,finished} from './delta.js';
import {gradeProfile} from './graded-path.js';
import {driftId,mooringId,driftNoteLocal} from './drift-layout.js';
import {berthAxis} from './night-hull-plan.js';

const north='RoofLanding',east='AxleLanding',west='DriftMooring',watch='WatchHandoffWalk';
const plus=(x,y)=>({x,y,floor:0});
const chain=(w,points)=>points.map(([x,y])=>({x,y,floor:w.lung?gradeProfile(w.lung,x,y).floor:0}));
const span=arr=>arr.reduce((total,p,i)=>i?total+dist(p,arr[i-1]):0,0);
const from=(p,way)=>{
 let best=null;
 const line=chain(way,way.points);
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b.x-a.x,dy=b.y-a.y;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
  const point=plus(a.x+dx*t,a.y+dy*t);
  if(way.lung)point.floor=gradeProfile(way.lung,point.x,point.y).floor;
  const d=dist(p,point);
  if(d>way.width*.5+.01||best&&best.d<=d||Math.abs((p.floor||0)-point.floor)>.21)continue;
  best={d,way,point,low:[point,...line.slice(0,i).reverse()],high:[point,...line.slice(i)]};
 }
 return best;
};
const cross=(a,b,c,d)=>{
 const ax=b[0]-a[0],ay=b[1]-a[1],cx=d[0]-c[0],cy=d[1]-c[1];
 const t=((c[0]-a[0])*cy-(c[1]-a[1])*cx)/(ax*cy-ay*cx);
 return plus(a[0]+t*ax,a[1]+t*ay);
};

function branch(node,s){
 const {way,low,high,point}=node;
 const links=[{to:way.street,line:low},{to:way.end,line:high}];
 if(![north,watch].includes(way.slug)||!roadAllowed(s,crossings[north]))return links;
 const roof=crossings[north],wharf=crossings[watch];
 const [a,b]=roof.points,[,c,d]=wharf.points;
 const turn=cross(a,b,c,d),onRoof=way===roof;
 // Walk back along the current arm before changing direction. Do not
 // project a straight shortcut across the water on either side of a bend.
 const behind=onRoof?point.y<turn.y:point.x>turn.x;
 const course=behind?low:high,axis=onRoof?'y':'x',prefix=[point];
 for(const p of course.slice(1)){
  if((p[axis]-turn[axis])*(point[axis]-turn[axis])<=0)break;
  prefix.push(p);
 }
 prefix.push(turn);
 const other=onRoof?wharf:roof,split=onRoof?2:1;
 const path=chain(other,other.points);
 links.push({to:other.street,line:[...prefix,...path.slice(0,split).reverse()]},
   {to:other.end,line:[...prefix,...path.slice(split)]});
 return links;
}

function choose(node,s,pin){
 const {way,point}=node;
 const links=branch(node,s);
 if(pin&&islands[pin]){
  const same=links.find(q=>q.to===pin);
  if(same)return same;
  const cost=q=>{
   const trail=routeTo(q.to,pin,s);
   if(!trail.length)return Infinity;
   return span(q.line)+trail.reduce((d,z)=>d+span(chain(z.path,z.path.points)),0);
  };
  const sorted=links.map(q=>[q,cost(q)]).sort((a,b)=>a[1]-b[1]);
  return Number.isFinite(sorted[0][1])?sorted[0][0]:null;
 }
 if(way.slug===watch&&s.id!==way.street&&s.id!==way.end){
  // A traveller who turns sideways on the chapel roof has not been
  // assigned a new room yet. Use their side of the actual crossing.
  const [a,b]=crossings[north].points,[,c,d]=way.points;
  return links[point.x<cross(a,b,c,d).x?0:1];
 }
 return links[way.end===s.id?0:1];
}

function course(p,goal,to,path,road,local=false,label=islands[to].zh){
 while(path.length>1&&dist(p,path[0])<.19)path.shift();
 return {goal,to,line:path,pos:path[0],local,road,label};
}
export function berthGuide(s,pin){
 const {id,p}=s;
 if(![mooringId,driftId,'Crystal','FloodOffice','Simmer'].includes(id)||!s.tide?.arc)return null;
 const a=s.tide.arc;
 if(!inside(areas[id],p,.04)){
   let here=null;
   for(const slug of [north,east,west,watch]){
    const way=crossings[slug];
    if(!roadAllowed(s,way))continue;
    const site=from(p,way);
    if(!site)continue;
    // Both surfaces support a whole body in the overlap. Keep the
    // through course until the traveller has actually stepped onto a
    // side arm. The choice is geometric and survives a save at the bend.
    if(slug===watch&&here?.way.slug===north){
     const incoming=id===way.street||id===way.end;
     if(incoming&&site.d<way.width*.5-(p.r||.377))here=site;
     else if(!incoming&&here.d<here.way.width*.5-(p.r||.377))continue;
    }
    if(!here||site.d+.023<here.d)here=site;
   }
   if(!here)return null;
   const leg=choose(here,s,pin);
   if(!leg)return null;
   const {to,line}=leg,shore=islands[to];
   const end={...line.at(-1),r:p.r||.377};
   // The pier is graded, the court beyond the sill is level. Do not
   // carry the previous (possibly submerged) grade onto the last leg.
   line.push(...pathAround(to,end,shore,false).map(t=>plus(t.x,t.y)));
   return course(p,pin||to,to,line,here.way.slug);
 }
 // Unpinned, finish the local promise before falling back to the next
 // chapter. The letter is optional and has its own interaction diamond.
 if(pin)return null;
 let slug;
 if(id===mooringId&&a.driftRig&&!finished(s,driftId))slug=west;
 if(id===driftId&&finished(s,id)&&!a.driftMail){
  if(a.driftResult==='still'){
    const target=plus(areas[id].x+driftNoteLocal.x,areas[id].y+driftNoteLocal.y);
    return course(p,id,id,pathAround(id,p,target,false),null,true,'舱尾泊船单');
  }
  if(a.driftResult==='fast')slug=east;
  if(a.driftResult==='lights')slug=north;
 }
 const w=crossings[slug];
 if(!w||!roadAllowed(s,w))return null;
 const path=chain(w,w.points),mouth=path[0];
 const line=[...pathAround(id,p,mouth,false),...path.slice(1)];
 const g=course(p,w.end,w.end,line,null);
 if(id===driftId){
  // Name a visible threshold there, away from the roof underfoot.
  const {axis}=berthAxis(w);
  let lo=0,hi=9;
  const step=t=>plus(mouth.x+axis[0]*t,mouth.y+axis[1]*t);
  for(let j=0;j<17;j++){
   const t=(lo+hi)*.5;
   if(inside(areas[driftId],step(t),0))lo=t;else hi=t;
  }
  g.threshold={point:step(hi+.226),next:step(hi+.776)};
 }
 return g;
}
export function berthTask(s,pin){
 if(![mooringId,driftId,'Crystal','FloodOffice','Simmer'].includes(s.id))return null;
 if(!inside(areas[s.id],s.p,.04)){
   const g=berthGuide(s,pin);
   if(g?.road){
    if(islands[pin]&&pin!==g.to)return '经'+islands[g.to].zh+' · 去'+islands[pin].zh;
    if(g.road===west&&g.to===driftId)return '沿绷紧的泊绳登上夜航浮坞';
    return '沿'+({RoofLanding:'屋脊',WatchHandoffWalk:'更道',AxleLanding:'低舷',DriftMooring:'泊绳'})[g.road]+'去'+g.label;
   }
 }
 return null;
}
