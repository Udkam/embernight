import {wharfPassages} from './wharf-survey.js';

// Three places with different work, each wide enough for a route of its
// own. Coordinates are surveyed world metres; no second map ID.
// The small flats at the old stone landings remain where old saves lived.
export const westernGoods={
 spill:[[-23.15,57.81],[-26.30,57.98],[-28.07,58.43],[-29.80,59.49],[-29.66,61.62],[-26.14,63.02],[-23.58,62.23]],
 apron:[[-13.18,54.57],[-16.57,53.65],[-21.82,53.08],[-24.49,53.43],[-26.09,55.46],[-26.23,59.12],[-24.37,62.88],[-20.04,63.18],[-17.03,62.21],[-13.39,59.93]],
 yard:[[-20.97,60.37],[-25.88,59.57],[-29.23,59.72],[-32.52,61.72],[-36.42,64.09],[-35.98,67.22],[-32.44,68.63],[-29.25,69.71],[-26.02,70.68],[-22.23,70.21],[-19.39,68.22],[-18.61,64.91]],
 };
export const westernReturn=[
 [-29.28,65.88,1.192],[-31.61,64.63,1.02],[-33.85,63.82,.65],[-35.4,62.95,.30],
 [-36.96,62.06,0],[-37.93,60.47,0],
];
export const westernJoin=[[-13.05,58.56],[-17.40,58.69],[-22.90,58.92],[-26.90,60.25],
 [-28.85,60.94],[-30.34,62.17],[-31.58,64.05],[-33.15,63.97]];
export const goodsReturnHalf=1.56;
export const goodsLatch=Object.freeze({x:-34.12,y:64.75,floor:.72});
export const goodsGate=Object.freeze({x:-35.40,y:62.95,a:-2.628});
export const goodsLedger=Object.freeze({
 name:'药仓的放行栓',action:'抽出送药船的旧插栓',
 text:'架背写着「泊潮坞接手」。药篓不是等盖章，它要等有人把门从里面打开。沿仓外低道下去，绕过外港，就能从原来的西栈回来。'
});
export const westHouses=Object.freeze([
 {kind:'shed',x:-26.37,y:63.40,w:4.83,d:5.44,a:-.379,door:1.16},
]);
const {hypot,abs,min,max,sin,cos}=Math;
const unit=n=>min(1,max(0,n));
function segment(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
 const t=unit(((p.x-a[0])*dx+(p.y-a[1])*dy)/l);
 return {t,d:hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)};
}
function polygon(p,a){
 let d=Infinity,inside=false;
 for(let i=0;i<a.length;i++){
  const r=a[i],z=a[(i+1)%a.length];
  if((r[1]>p.y)!==(z[1]>p.y)&&p.x<(z[0]-r[0])*(p.y-r[1])/(z[1]-r[1])+r[0])inside=!inside;
  d=min(d,segment(p,r,z).d);
 }
 return inside?d:-d;
}
function strip(p,points){
 let d=Infinity,h=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],q=segment(p,a,b);
  if(q.d>=d)continue;
  d=q.d;h=a[2]+q.t*(b[2]-a[2]);
 }
 return [d,h];
}
export function goodsGrade(p){
 const entry=max(polygon(p,westernGoods.apron),polygon(p,westernGoods.spill)),court=polygon(p,westernGoods.yard);
 const [dock,dh]=strip(p,westernReturn),bay=goodsReturnHalf-dock;
 const [rack,rh]=strip(p,wharfPassages.terrace.points);
 // The original terrace feeds a broad slope; borrowing its exact centre
 // height keeps the seam out of player reach, not a step between models.
 let h=min(1.576,max(0,(p.y-60.18)*.204));
 const merge=unit((3.65-rack)/1.10);h=h*(1-merge)+rh*merge;
 h*=max(merge,unit((court+1.75)/1.08));
 const gateBlend=unit((goodsReturnHalf+.54-dock)/1.15);
 return {edge:max(entry,court,bay),floor:h*(1-gateBlend)+dh*gateBlend,
  use:bay>court&&bay>entry?'return':court>entry?'rope-yard':'loading-court'};
}
export function goodsFoot(p,r,h=p.floor||0){
 if(p.x< -40.1||p.x> -12.1||p.y<52.6||p.y>72.2)return null;
 const q=goodsGrade(p);
 return q.edge>=r&&abs(q.floor-h)<.46?q:null;
}
// Do not render the old overlapping slab ribbon. Its exact old support and
// grade remain in the gameplay survey; feed both skins into one land face.
export function goodsShore(p){
 const q=goodsGrade(p),[d,h]=strip(p,wharfPassages.terrace.points),ledge=wharfPassages.terrace.width*.5-d;
 const weight=unit((ledge+.56)/.67);
 return {edge:max(q.edge,ledge),floor:h*weight+q.floor*(1-weight),use:q.use};
}
export const westFreight=s=>s.tide?.chronicle?.westWing===true;
export const validWest=s=>s.tide?.chronicle?.westWing==null||westFreight(s)&&s.seen.Docks;
export function housePoint(o,x,y){
 const u=cos(o.a),v=sin(o.a);return {x:o.x+x*u-y*v,y:o.y+x*v+y*u};
}
export function houseWalls(o){
 const {w,d,door}=o,span=w*.5,depth=d*.5;
 const plan=[[-span,-depth,-span,depth],[span,-depth,span,depth]];
 for(const k of [-1,1]){
  plan.push([-span,k*depth,-door,k*depth],[door,k*depth,span,k*depth]);
 }
 return plan.map(([x,y,u,v])=>[housePoint(o,x,y),housePoint(o,u,v)]);
}

export function westPosts(house){
 const {x,y,w,d,a}=house,u=cos(a),v=sin(a);
 const point=(a,b)=>({x:x+a*u-b*v,y:y+a*v+b*u,r:.25});
 return [-1,1].flatMap(i=>[-1,0,1].map(k=>point((w*.5-.25)*i,(d*.5-.208)*k)));
}
export function goodsBlocked(p,r,h,open){
 const {x,y,a}=goodsGate,u=cos(a),v=sin(a),dx=p.x-x,dy=p.y-y;
 if(!open&&abs(dx*u+dy*v)<.215+r&&abs(dy*u-dx*v)<goodsReturnHalf+.039)return true;
 for(const [a,b] of wallBases)
   if(segment(p,[a.x,a.y],[b.x,b.y]).d<.19+r&&abs(h-goodsGrade(p).floor)<.51)return true;
 for(const q of fixtures)if(hypot(p.x-q.x,p.y-q.y)<q.r+r&&abs(h-q.floor)<.49)return true;
 return false;
}
const fixtures=westHouses.flatMap(westPosts).map(p=>({...p,floor:goodsGrade(p).floor}));


const wallBases=westHouses.flatMap(houseWalls);
