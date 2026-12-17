// Openings in three original districts, not new districts or teleport edges.
// Each surveyed centre carries grade and half-width. X east, +Y south.
export const freightRoad=Object.freeze({id:'FreightCut',ends:['Steps','Docks'],shape:'water-slot',guard:true,
 points:[[-8.94,29,-3.6,1.56],[-12.63,29,-3.6,1.56],[-15.91,30.06,-3.6,1.7],[-16.66,32.88,-3.6,1.62],[-16.42,36.42,-3.58,1.88],[-15.6,39.84,-3.24,1.67],[-13.45,42.97,-2.04,1.55],[-11.98,44.96,-.94,1.66],[-10.6,46.99,0,1.78],[-9.16,48.31,0,1.8]]});
export const marketRoad=Object.freeze({id:'EaveLane',ends:['Steps','Haven'],shape:'roofed-rise',
 points:[[8,18.51,0,1.47],[8.49,17.24,0,1.64],[8.76,15.89,.31,1.79],[8.12,13.72,.88,2.18],[7.31,12.37,.92,2.53],[6.75,10.59,.7,2.11],[6.18,9.04,.16,1.85],[5.55,7.5,0,1.67],[4.66,6.19,0,1.61]]});
export const townRoads=Object.freeze([freightRoad,marketRoad]);
export const marketPosts=Object.freeze([-2.07,.11,2.18].flatMap(k=>[-2.02,2.02].map(u=>({x:7.51+.906*u+.423*k,y:12.65-.423*u+.906*k,r:.182,k,u}))));
export const freightGate=Object.freeze({x:-11.82,y:29,floor:-3.6,half:1.56});
export const marketHall=Object.freeze({x:7.51,y:12.65,floor:.908});
const {abs,max,min,sqrt,hypot}=Math;
const clamp=n=>min(1,max(0,n));
export function section(way,x,y){
 const key=way.points;
 let edge=-Infinity,n=0,z=0,depth=Infinity;
 for(let i=1;i<key.length;i++){
  const a=key[i-1],b=key[i],dx=b[0]-a[0],dy=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));
  const d=(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2;
  edge=max(edge,a[3]+(b[3]-a[3])*t-sqrt(d));
  if(d<depth){depth=d;n=i;z=a[2]+(b[2]-a[2])*t;}
 }
 return {edge,floor:z,branch:n};
}
const bounds={
 FreightCut:[-19.25,-7.19,27,50.3],
 EaveLane:[2.8,11.32,4.42,20.18],
};
export const townBounds=way=>bounds[way.id];
export const townFreight=s=>s.tide?.signal===true;
export function townFoot(p,r=0,height=p.floor||0){
 for(const way of townRoads){
  const [a,b,c,d]=bounds[way.id];
  if(p.x<a||p.x>b||p.y<c||p.y>d)continue;
  const q=section(way,p.x,p.y);
  if(q.edge>=r&&abs(q.floor-height)<.38)return {...q,way};
 }
 return null;
}
export function townBarrier(foot,p,r){
 // Links to the already-existing copper pipe, not to an independently
 // earned key. Seal the whole original-size cross-section, at either end.
 if(foot.way===marketRoad)return marketPosts.some(q=>hypot(q.x-p.x,q.y-p.y)<q.r+r);
 return foot.way.guard && !p.freight && abs(p.x-freightGate.x)<.17+r &&
  abs(p.y-freightGate.y)<freightGate.half+.028;
}
export function townSite(p,r){
 const q=townFoot(p,r);
 if(!q||abs(q.floor-(p.floor||0))>.14)return null;
 if(q.way===freightRoad)return p.x>-10.0&&p.y>47.62?'Docks':null;
 return p.y<7.80?'Haven':null;
}
export const townIndicator=s=>s.tide?.signal && s.id==='Steps'&&s.p.floor< -3.11&&s.p.x<-8.67&&
 abs(s.p.y-29)<1.68;
export function centerlineLength(way){
 return way.points.reduce((d,p,i,a)=>i?d+hypot(p[0]-a[i-1][0],p[1]-a[i-1][1],p[2]-a[i-1][2]):d,0);
}
