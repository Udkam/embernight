// The roof, sorting ramp, theatre, mill and rook tailrace have their own
// pilots. The garden has a local junction after the first victory.
import {dist,tideLand} from '../land.js';
import {streetRoute} from '../street-route.js';
import {gradeSupport} from '../tide/ground.js';
import {crossings,gardenRoot,islands,routeTo,roadAllowed} from './delta.js';
import {gradePlan} from './graded-path.js';
import {mailWaypoint} from './postmark.js';
import {spillSlug} from './warm-tail.js';
import {rainTerrace,rootGate,rootReady,seedTerrace} from './nursery-way.js';
import {springPass} from './spring-paths-guide.js';
import {springErrand} from './spring-story.js';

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

// Travel can span two half-roads without ever entering the arena. Until
// the next dry landing, id still names the room left two turnings ago.
function gardenPass(s,on){
 const {p,id}=s,way=on.way,high=crossings[seedTerrace],low=crossings[rainTerrace];
 if(way!==gardenRoot&&way!==high&&way!==low||!rootReady(s))return null;
 const pin=islands[s.pin]?s.pin:null,goal=mailWaypoint(s,pin)?.id||pin;
 const other=way===high?low:high,span=way===gardenRoot;
 // Preserve the old rain-channel pilot and unpinned seedhouse prompt.
 // On the high bank, a pin can now lead down either side of the fork.
 if(!span&&(id===way.street||id===way.end)&&(!goal||way===low&&goal!==other.street))return null;
 let exit=way;
 if(span){
  const towardLow=Math.cos(p.a)*.84+Math.sin(p.a)*.54>0;
  exit=towardLow?low:high;
 }
 let to=exit.street;
 if(goal){
  const banks=[exit.street,exit===high?low.street:high.street,high.end];
  if(banks.includes(goal))to=goal;
  else{
   let cost=Infinity;
   for(const bank of banks){
    const d=routeTo(bank,goal,s).length||Infinity;
    if(d<cost){cost=d;to=bank;}
   }
  }
  if(to===high.end&&span){
   const line=gardenRoot.nursery.points;
   exit=length(line.slice(0,on.branch))<length(line.slice(on.branch))?high:low;
  }
  if(to!==high.end)exit=to===low.street?low:high;
 }
 const bank=[];
 if(span){
  const line=gardenRoot.nursery.points;
  bank.push(...(exit===high?line.slice(0,on.branch).reverse():line.slice(on.branch)));
 }else if(exit!==way){
  const path=exit===high?gardenRoot.points.toReversed():gardenRoot.points;
  if(Math.hypot(p.x-path[0][0],p.y-path[0][1])>4.8)bank.push(way.points[1]);
  bank.push(...path);
 }
 if(exit===way){
  // Resuming beyond the turn must not send the traveller back to it.
  const line=way.nursery.points;
  bank.push(...(to===exit.end?line.slice(on.branch):line.slice(0,on.branch).reverse()));
 }else bank.push(exit.points[1],to===exit.end?exit.points.at(-1):exit.points[0]);
 const label=islands[to].zh,clue=!pin||pin===to?label:'经'+label+' · 去'+islands[pin].zh;
 return {to,goal:pin||to,clue,label,road:span||exit!==way?gardenRoot.slug:way.slug,bank,junction:true};
}

// The page can open halfway across a flat bridge, where there is no
// island ID or graded deck. Start at the nearest point of the real walk,
// and use the selected bank even after reversing on the same plank.
const paperBridges=[
 ['DewfallToRegistry','纸槽桥'],['ShadeRegistration','月门'],
 ['PaperInDawn','晴窗桥'],['PaperGoesHome','归家桥']
];
function paperPass(s){
 const {p,id}=s;
 if(p.x<270||p.y> -90||p.floor===0&&tideLand.site(p,.394))return null;
 let best=null;
 for(const [slug,title] of paperBridges){
  const way=crossings[slug];
  if(!way||id!==way.street&&id!==way.end||!roadAllowed(s,way))continue;
  const line=gradePlan(way)?.points||way.points;
  for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1],[u,v]=line[i],dx=u-x,dy=v-y;
   const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy)));
   const point=[x+dx*t,y+dy*t],d=Math.hypot(p.x-point[0],p.y-point[1]);
   if(d>way.width*.5+.1||best&&best.d<=d)continue;
   best={way,line,point,d,title,i};
  }
 }
 if(!best)return null;
 const {way,line,point,i,title}=best,goal=s.pin||springErrand(s)?.id;
 const first=goal&&routeTo(id,goal,s)[0];
 const out=goal?first?.path.slug===way.slug:true;
 const to=out?(id===way.end?way.street:way.end):id;
 const bank=to===way.end?line.slice(i):line.slice(0,i).reverse();
 const label=islands[to].zh;
 return {to,goal:goal||to,label,road:way.slug,clue:title+'   ·   去'+label,bank:[point,...bank]};
}

export function lowerPass(s){
 const {p,id}=s;
 if(!s.run||s.fight||s.death||s.cut||!p)return null;
 if(s.spring===true){
  const branch=springPass(s);if(branch)return branch;
  const paper=paperPass(s);if(paper)return paper;
 }
 const garden=(p.openRoutes&rootGate)&&(id==='Aurora'||id==='Petals'||id==='Dewfall');
 if(!garden&&p.floor>0)return null;
 const on=gradeSupport(p,p.r,p.floor),way=on?.way;
 if(garden&&on&&Math.abs(on.floor-p.floor)<.002&&(p.floor!==0||!tideLand.site(p,.394))){
  const branch=gardenPass(s,on);if(branch)return branch;
 }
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
 if(pass.junction){
  const track=bank.map(([x,y])=>({x,y}));
  const route=streetRoute(s,{...track.at(-1),floor:0},pass.road,track);
  return route?.length?{...guide,line:route,pos:route[0],local:false}:null;
 }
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
