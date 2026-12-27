import {areas,inside} from '../land.js';
import {activeLot,within,surveyFoot,plat,districts,lots} from '../terrain.js';
import {townFoot,freightRoad,marketRoad} from '../tide/town-layout.js';
import {rootChart} from '../tide/root-chart.js';
import {upperYard} from '../tide/upper-yard-layout.js';
import {keelLanes} from '../tide/keel-yard-way.js';
import {ropeTrack} from '../tide/ropewalk-way.js';
import {exposedLines,paperLine} from '../tide/survey.js';
import {lower,gradeSupport} from '../tide/ground.js';

const {abs,min,max,hypot}=Math;
// A room is a gameplay boundary. The player only sees a bank where
// the union of all open surfaces actually drops to water. Split edges
// at real intersections, including coincident ends on the mill apron.
function shoreline(shapes,newEdges){
 const strokes=[];
 for(const a of shapes){
  const near=shapes.filter(b=>a!==b&&a.x1>=b.x0&&a.x0<=b.x1&&a.y0<=b.y1&&a.y1>=b.y0);
  for(const {a:[x,y],dx,dy,l2} of a.edge){
   if(l2<1e-8)continue;
   const stops=[0,1];
   for(const b of near)for(const edge of b.edge){
    const q=edge.a[0]-x,p=edge.a[1]-y,D=dx*edge.dy-dy*edge.dx;
    if(abs(D)<1e-8){
     if(abs(dx*p-dy*q)<.00001){
      const t=(q*dx+p*dy)/l2,u=t+(edge.dx*dx+edge.dy*dy)/l2;
      if(t>0&&t<1)stops.push(t);
      if(u>0&&u<1)stops.push(u);
     }
     continue;
    }
    const t=(q*edge.dy-p*edge.dx)/D,u=(q*dy-p*dx)/D;
    if(t>0&&t<1&&u>-.00001&&u<1.00001)stops.push(t);
   }
   stops.sort((a,b)=>a-b);
   const w=.006/Math.sqrt(l2);
   for(let i=1;i<stops.length;i++){
    const lo=stops[i-1],hi=stops[i];
    if(hi-lo<1e-5)continue;
    const t=(lo+hi)*.5,px=x+t*dx,py=y+t*dy;
    const above=shapes.some(q=>within(q,px-dy*w,py+dx*w));
    if(above===shapes.some(q=>within(q,px+dy*w,py-dx*w)))continue;
    const line=[[x+dx*lo,y+dy*lo],[x+dx*hi,y+dy*hi]];
    strokes.push(line);
    if(!a.room&&newEdges)newEdges.push(line);
   }
  }
 }
 return strokes;
}
const cache=new Map();
const surveyBounds=new WeakMap();
// The soaking court runs through the old dye and stage districts. Keep
// the logical wards independent; draw their shared bank edge only once.
const companies=districts.filter(z=>z.id==='wick'||z.id==='theater'||z.id==='film');
export const stageCoast={id:'stageCoast',rooms:companies.flatMap(z=>z.rooms)};
const chartAreas=districts.filter(z=>!companies.includes(z)).concat(stageCoast);
function roomShape(id){
 const {edge}=areas[id];
 return plat({outline:edge.map(q=>[q.x,q.y]),room:id});
}
// Cull using the full district, including a shut gate. Cutting all the
// distant shorelines during the first rendered frame stalls the first turn.
function reach(zone){
 let bound=surveyBounds.get(zone);
 if(!bound){
  const rooms=zone.rooms.map(roomShape),pieces=lots.filter(q=>zone===stageCoast?companies.includes(q.zone):q.zone===zone);
  const all=[...rooms,...pieces];
  if(zone===upperYard)all.push(roomShape('Ink'));
  bound={rooms,pieces,x0:min(...all.map(q=>q.x0)),x1:max(...all.map(q=>q.x1)),
   y0:min(...all.map(q=>q.y0)),y1:max(...all.map(q=>q.y1))};
  surveyBounds.set(zone,bound);
 }
 return bound;
}
// One immutable survey for each latched combination. No player, time,
// viewport or save state is retained. The same districts serve both maps.
export function outlines(zone,p){
 const {pieces:solids,rooms}=reach(zone);
 const mask=solids.reduce((v,q,i)=>v|(activeLot(q,p.openRoutes||0,p)?1<<i:0),0);
 const opened=zone===upperYard&&p.groveRoot===true;
 const key=zone.id+'/'+mask+(opened?'/root':'');
 if(cache.has(key))return cache.get(key);
 const courtyards=solids.filter((q,i)=>mask&(1<<i));
 // Include the Ink shore in the union only after the shoal. Its east
 // line disappears where the newly exposed root actually meets it.
 if(opened)courtyards.push(plat(rootChart(),zone));
 const shapes=opened?[...rooms,roomShape('Ink'),...courtyards]:[...rooms,...courtyards];
 const fresh=opened||zone===upperYard&&(p.keelRamp||p.reeved)?[]:null;
 const survey={zone,shapes,courtyards,shore:shoreline(shapes,fresh),fresh,
  x0:min(...shapes.map(q=>q.x0)),x1:max(...shapes.map(q=>q.x1)),
  y0:min(...shapes.map(q=>q.y0)),y1:max(...shapes.map(q=>q.y1))};
 cache.set(key,survey);return survey;
}
export function plotTitle(s){
 const {p}=s;
 if(!s.fight&&s.tide){
  if(s.id==='Steps'||s.id==='Docks'||s.id==='Haven'){
   const way=townFoot(p,.02)?.way;
   if(way===marketRoad&&p.y>8.32&&p.y<17.8)return '穿檐巷';
   if(way===freightRoad&&p.x< -10.91&&p.y<46.37)return '井下货道';
   if(s.id==='Steps'&&lower(p)){
    if(p.floor> -3.48)return p.x>0?'东侧楼梯':'西侧楼梯';
    return '转桥井底';
   }
  }
  // The side-stage room id can persist right up to the dye sill. Use
  // the same lower bed as the guide, including the new wash-step exit.
  if(p.floor<-.03&&(s.id==='Wings'||s.id==='Wick'||s.id==='Tint')&&
     gradeSupport(p,p.r,p.floor)?.way?.slug==='WingWashLane')return '贴水洗布巷';
  const q=surveyFoot(p,.03,p.floor??0,p.openRoutes||0,p);
  if(q&&!q.room&&!withinOrigin(s,q)){
   const sign=q.sign?.(p.x,p.y);
   if(sign)return sign;
   if(q.name==='OilPressYard')return '油坊';
   if(q.name)return q.name;
  }
 }
 return areas[s.id]?.zh;
}
function withinOrigin(s,q){
 const o=areas[s.id];
 if(!o)return false;
 // One surveyed apron can span several named places. Let the playable
 // room own its name up to its real edge. A basement, slip or raised
 // lane can pass below the same coordinates and still needs its sign.
 if(!q.slope&&q.zone?.id!=='upper'&&q.zone?.rooms.includes(s.id)&&
    abs((s.p.floor||0)-q.floor)<.035&&inside(o,s.p))return true;
 return q.home===s.id&&hypot(s.p.x-o.x,s.p.y-o.y)<8.91;
}
function regionFill(d,q,xy,c){
 // Use the winding of an individual hole only within its own lot.
 // A roof opening may expose a second playable level underneath.
 const k=d.c;
 if(q.space.length&&k?.beginPath&&k?.fill){
  k.beginPath();
  for(const loop of [q.outline,...q.space]){
   k.moveTo(...xy(...loop[0]));
   for(let i=1;i<loop.length;i++)k.lineTo(...xy(...loop[i]));
   k.closePath();
  }
  k.fillStyle=c;k.fill('evenodd');
 }else d.shape(q.outline.map(v=>xy(...v)),c);
}
function drawRoof(d,ring,xy,k,wide){
 const screen=ring.map(v=>xy(...v));
 const lift=min(wide?3.58:2.53,k*.93);
 d.shape(screen,'#17252d','#0a141e',wide?1.9:1.32);
 const cap=screen.map(([x,y])=>[x,y-lift]);
 d.shape(cap,'#563f35','#bc9a6f',wide?1.11:.79);
 if(!wide||ring.length<4)return;
 const xs=cap.map(a=>a[0]),ys=cap.map(a=>a[1]);
 const x=(min(...xs)+max(...xs))*.5,y=(min(...ys)+max(...ys))*.5;
 if(max(...xs)-min(...xs)>max(...ys)-min(...ys)){
  d.segment(min(...xs)+1,y,max(...xs)-1,y,'#e3c0849e',.97);
 }else d.segment(x,min(...ys)+1,x,max(...ys)-1,'#e3c0849e',.97);
}
const bound=(q,t)=>q.x0<t.x1&&q.x1>t.x0&&q.y0<t.y1&&q.y1>t.y0;
function localBounds(p,w,h){return {x0:p.x-w,x1:p.x+w,y0:p.y-h,y1:p.y+h};}

// The large map has an engraved, cached city beneath the live overlay.
// Keep the original paper landing legible through the newly exposed bank.
// The pale paths stay below the gold of the player's moving pin.
export function drawExposedBank(d,p,v){
 if(p.groveRoot!==true&&p.keelRamp!==true)return;
 drawWorkings(d,{groveRoot:p.groveRoot,keelRamp:p.keelRamp},v);
}
// Clearing the drying rack is independent of draining the grove or
// unloading the ship. Put this dry lane on its own plate at either zoom.
export function drawRopeLane(d,p,v){
 if(p.reeved===true)drawWorkings(d,{reeved:true},v);
}
function drawWorkings(d,p,v){
 const {courtyards,fresh}=outlines(upperYard,p);
 const k=min(v.rx,v.ry),xy=(x,y)=>v.at({x,y});
 const view=localBounds({x:v.cx,y:v.cy},v.width*.5/v.rx,v.height*.5/v.ry);
 if(!courtyards.some(q=>bound(q,view)))return;
 const detail=v.z>1.26;
 const shore=fresh.map(([a,b])=>[...xy(...a),...xy(...b)]);
 if(detail)for(const line of shore)d.segment(...line,'#0c24318c',k*1.32);
 for(const q of courtyards)if(bound(q,view))regionFill(d,q,xy,q.home==='Haven'?'#375456e0':q.home==='Keel'||p.reeved?'#604937ef':'#2b504bf2');
 for(const line of shore)d.segment(...line,'#9ac4a8',max(.91,k*.25));
 const tracks=exposedLines(p).map(line=>line.map(q=>xy(...q)));
 if(p.groveRoot){
  const paper=paperLine(p).slice(1);
  // Stop before the two woodcuts. The revealed section between the old
  // landing stones meets the root at precisely the same fork as the guide.
  const end=paper.pop(),last=paper.at(-1);
  paper.push([last[0]+(end[0]-last[0])*.53,last[1]+(end[1]-last[1])*.53]);
  tracks.push(paper.map(q=>xy(...q)));
 }
 if(p.keelRamp)for(const route of keelLanes)tracks.push(route.map(q=>xy(...q)));
 if(p.reeved)tracks.push(ropeTrack.map(q=>xy(...q)));
 for(const line of tracks)d.shape(line,null,'#152a2ec9',max(1.4,k*.72),false);
 for(const line of tracks)d.shape(line,null,'#b8c6a5d4',max(.77,k*.258),false);
 for(const q of courtyards)if(bound(q,view))
  for(const block of q.blocks||[])drawRoof(d,block,xy,k,k>=4);
}

export function drawCoasts(d,s,xy,k,centre,halfX,halfY,detail=null){
 const view=localBounds(centre,halfX,halfY),drawn=new Set(),wide=!!detail;
 const world=areas[s.id]?.delta;
 for(const zone of chartAreas){
  if((zone.id==='upper')===!!world)continue;
  if(wide&&!zone.rooms.some(id=>detail.has(id)))continue;
  if(!bound(reach(zone),view))continue;
  const sheet=outlines(zone,s.p);
  if(!bound(sheet,view))continue;
  const {shapes,courtyards,shore}=sheet;
  for(const q of shapes)if(q.room)drawn.add(q.room);
  for(const q of shapes){
   if(!bound(q,view))continue;
   const known=!wide||s.seen[q.room||q.home];
   const tone=known?(zone.id==='porcelain'?'#514540':zone===stageCoast?'#384044':'#234448'):'#172e38';
   regionFill(d,q,xy,tone);
  }
  for(const q of courtyards){
   if(!bound(q,view))continue;
   for(const footprint of q.blocks||[])drawRoof(d,footprint,xy,k,wide);
  }
  for(const [[x,y],[u,v]] of shore){
   if(max(x,u)<view.x0||min(x,u)>view.x1||max(y,v)<view.y0||min(y,v)>view.y1)continue;
   const a=xy(x,y),b=xy(u,v);
   d.segment(a[0],a[1]+2,b[0],b[1]+2,'#081320',wide?2.47:1.91);
   d.segment(...a,...b,'#a5b4a6',wide?1.37:1.06);
  }
 }
 return drawn;
}
