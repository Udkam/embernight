// Street signs identify a door. Only the active route may carry the gold
// needle. Its footprint, tangent and shadow all come from one walkable line.
import {crossings,crossWays,gardenRoot,islands,keyhole} from './delta.js';
import {rootReady,seedTerrace} from './nursery-way.js';
import {gradePlan,gradeProfile} from './graded-path.js';
import {kilnProfile} from './kiln-way.js';
import {allowDraft} from './kiln-spine.js';
import {oldDecks} from '../terrain.js';
import {lead} from './skiff.js';
import {springPaths} from './spring-paths.js';

const {abs,min,max,hypot}=Math;
const graph=new WeakMap();
function survey(way){
  let map=graph.get(way);
  if(map)return map;
  const bed=gradePlan(way),spine=bed?.main||bed?.points||way.points;
  const lanes=way.kiln?kilnProfile(way):null;
  const branches=lanes?lanes.map(b=>b.points.map(p=>[p.x,p.y,p.h,b.half])):
    [spine,bed?.unload?.points,bed?.balcony,way.slug===seedTerrace&&gardenRoot.branch].filter(Boolean);
  if(way.slug==='MayflyToPetals'&&way===springPaths(crossings).high)
    branches.push(springPaths(crossings).ridge.nursery.points);
  const points=branches.flat(),x=points.map(p=>p[0]),y=points.map(p=>p[1]);
  map={branches,lanes,minX:min(...x)-6,maxX:max(...x)+6,minY:min(...y)-6,maxY:max(...y)+6};
  graph.set(way,map);
  return map;
}
function revealed(q,s,i){
  if(q.branches[i]===gardenRoot.branch)return rootReady(s);
  const lane=q.lanes?.[i].lane;
  if(lane==='cold')return !!s?.tide?.arc?.coldEarBowl;
  if(lane==='draft')return !!s&&allowDraft(s);
  return true;
}
// These visits share a chart, never a mutable road or a permanent gate.
function localSurvey(way,s){
  if(s?.spring===true){
    if(way===crossings.MayflyToPetals)return survey(springPaths(crossings).high);
    if(way===crossings.MayflyToDewfall)return survey(springPaths(crossings).low);
  }
  return survey(way);
}
// Paving an alley into a courtyard removes the former bridge from both
// surveys. A guided route can still run over that surface in the atlas.
export function oldAlley(way){
  return oldDecks.has(way.slug)&&!gradePlan(way)&&!way.kiln;
}
export function streetChain(way,from=way.street,to=way.end){
  const a=islands[from],b=islands[to],main=survey(way).branches[0];
  const forward=hypot(a.x-main[0][0],a.y-main[0][1])<=hypot(a.x-main.at(-1)[0],a.y-main.at(-1)[1]);
  return [[a.x,a.y],...(forward?main:main.toReversed()),[b.x,b.y]];
}
export function visibleStreets(s,reachX,reachY){
  const open=crossWays(s),{x,y}=s.p,result=[];
  for(const route of Object.values(crossings)){
    if(route.gate&&!(route.gate&open))continue;
    if(oldAlley(route))continue;
    const q=localSurvey(route,s);
    if(q.minX>x+reachX||q.maxX<x-reachX||q.minY>y+reachY||q.maxY<y-reachY)continue;
    for(const [i,points] of q.branches.entries()){
      if(!revealed(q,s,i))continue;
      let span=route.width,level=0;
      for(const p of points){
        if(p[3]!=null)span=min(span,p[3]*2);
        if(abs(p[2]||0)>abs(level))level=p[2];
      }
      result.push({route,points,span:i?span:route.width,level,side:i>0,lane:q.lanes?.[i].lane});
    }
  }
  // Laying higher decks last creates gaps in the lower road at crossovers.
  return result.sort((a,b)=>a.level-b.level);
}

// Make a swept silhouette for the low beaches and the saddle. Keep
// the mitre bounded on a hairpin so a tip cannot point across water.
export function bankImprint(points,k,co){
 const ps=points.map(([x,y])=>co({x,y})),a=[],b=[];
 const normal=(i,j)=>{
   const x=ps[j][0]-ps[i][0],y=ps[j][1]-ps[i][1],len=hypot(x,y);
   return len<.002?null:[-y/len,x/len];
 };
 for(let i=0;i<ps.length;i++){
   const from=i&&normal(i-1,i),to=i+1<ps.length&&normal(i,i+1);
   const [x,y]=ps[i],left=from||to,right=to||from;
   if(!left)continue;
   const w=max(1.48,k*points[i][3]),dot=left[0]*right[0]+left[1]*right[1];
   const dx=(left[0]+right[0])*w/max(1.28,1+dot),dy=(left[1]+right[1])*w/max(1.28,1+dot);
   a.push([x+dx,y+dy]);b.push([x-dx,y-dy]);
 }
 return a.concat(b.reverse());
}
export function drawStreets(d,s,k,r,co){
  const {shape,segment}=d;
  for(const {route,points,level,span,side} of visibleStreets(s,1.54*r/k,r/k)){
    const ps=points.map(([x,y])=>co({x,y}));
    const w=min(6.1,max(side?1.32:1.83,k*span*.43));
    const color=level<-.2?'#669ca6':level>.24?'#d8bc95':side?'#749f95':'#9eb8ac';
    const surveyed=route.bank||route.reed;
    if(surveyed){
      const shore=bankImprint(points,k,co);
      shape(shore,'#376463','#07141e',1.26);
      shape(ps,null,color,min(2.15,w),false);
    }else{
      shape(ps,null,'#07141e',w+2.56,false);
      shape(ps,null,color,w,false);
    }
    if(abs(level)<.5)continue;
    // A transverse threshold on steep approaches is still readable in grey.
    for(let i=1;i<ps.length;i++){
      const high=abs(points[i][2]||0)>=.4,was=abs(points[i-1][2]||0)>=.4;
      if(high===was||!surveyed&&!high)continue;
      const [x,y]=ps[i],dx=ps[i-1][0]-x,dy=ps[i-1][1]-y,len=hypot(dx,dy);
      if(len<.12)continue;
      const n=(surveyed?max(1.5,points[i][3]*k-.54):w*.5+.45)/len;
      segment(x-dy*n,y+dx*n,x+dy*n,y-dx*n,'#071825',1.11);
    }
  }
}

export function branchLines(way,s){
  const q=localSurvey(way,s);
  return q.branches.filter((_,i)=>i>0&&revealed(q,s,i));
}
export function mouthSign(path){
  const [a,b]=path.points;
  const x=a[0]*.61+b[0]*.39,y=a[1]*.61+b[1]*.39;
  const profile=gradePlan(path);
  const q=profile&&gradeProfile(profile,x,y);
  return q&&q.edge<.4?null:{x,y,floor:q?.floor||0};
}

// The button and its hit rectangle belong to the action that E would
// actually perform. A broader search can return a different, nearer prop
// whose interaction radius is shorter. Never put the button on that prop.
export function guideOffer(s,g,action,distant){
  if(action)return action;
  if(!distant||!islands[s.id])return distant;
  if(distant.id==='challenge'&&(keyhole(s,s.id)||g&&!g.local))return null;
  if(g&&['recall','reread','replay'].includes(distant.id)&&
    (!g.local||g.signal==='letter'))return null;
  // On the far side of a barrier the first step takes priority over a
  // letter seal projected straight through the obstruction.
  if(distant.id==='letter'&&g?.signal==='letter'&&g.line?.length>1)return null;
  return distant;
}
export function routeMarker(p,g,project,{w,h,portrait},low){
  const line=g?.line?.length?g.line:g?.pos?[g.pos]:null;
  if(!line)return null;
  // A short first segment must never grow into a ray through a shop.
  // Walk the polyline for a few metres. If it bends, use the local tangent.
  const hero=project(p);
  if(g.signal==='letter'&&g.local&&line.length===1){
    const q=line[0],{x,y}=project(q,1.04);
    if(x>51&&x<w-51&&y>(portrait?157:x<409?165:96)&&y<min(h-86,low)-21&&
       !(abs(x-hero.x)<46&&y<hero.y&&hero.y-y<91))
      return {x,y,q,seal:true,showLabel:true};
  }
  if(g.threshold){
    const q=g.threshold.point,v=project(q,.091),z=project(g.threshold.next,.091);
    const {x,y}=v,d=hypot(x-hero.x,y-hero.y);
    if(d>59&&x>46&&x<w-46&&y>(portrait?157:x<409?165:94)&&y<min(h-86,low)-28)
      return {x,y,a:Math.atan2(z.y-y,z.x-x),q,showLabel:d>99&&x>71&&x<w-71};
  }
  // On a completed trial the next destination becomes live immediately,
  // while the box is still entering the cradle. Search *along the actual
  // route* for dry stone first. No arrow is better than a sign on the seal.
  const chamber=islands.Airlock;
  const clear=q=>Math.max(abs(q.x-chamber.x),abs(q.y-chamber.y));
  const atPool=clear(p)<9.17&&!g.local&&line.length&&clear(line.at(-1))>5.45;
  const far=portrait?4.1:5.12;
  for(let range=atPool?15.97:far;range>1;range-=.39){
    const q=lead(p,line,range);
    if(!q)return null;
    if(atPool&&(clear(q)<5.42||clear(q)>8.77&&range>far))continue;
    const point=project(q,.091),{x,y}=point;
    if(x<33||x>w-33||y<(portrait?151:x<409?165:92)||y>min(h-86,low)-27)continue;
    const v=lead(p,line,range+.38),z=v&&project(v,.091);
    const distance=hypot(x-hero.x,y-hero.y);
    if(distance<30||abs(x-hero.x)<31&&y<hero.y&&hero.y-y<67)continue;
    const a=z&&hypot(z.x-x,z.y-y)>1?Math.atan2(z.y-y,z.x-x):Math.atan2(y-hero.y,x-hero.x);
    return {x,y,a,q,showLabel:!g.threshold&&g.signal!=='letter'&&distance>69&&x>62&&x<w-62&&!(abs(x-hero.x)<72&&y<hero.y&&hero.y-y<106)};
  }
  return null;
}
export function throughLine(s,g,task){
  if(!g||g.local||!islands[g.to]||!islands[g.goal]||g.goal===g.to||s.fight)return task;
  if(!task.includes(islands[g.goal].zh)||!(/^(下一处|沿金线去|下一站)/.test(task)))return task;
  return '经'+islands[g.to].zh+' · 去'+islands[g.goal].zh;
}
