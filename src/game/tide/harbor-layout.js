import {avenues} from './wards.js';

// Surveyed more than one landing. World X and Y in metres, Y south.
export const harborYard = [[-11.24,62.23],[13.01,62.31],[22.43,64.22],[24.01,66.87],[16.44,69.28],[10.41,70.55],[-3.47,71.17],[-9.89,71.43],[-10.28,68.14],[-10.75,65.28]];
export const harborLower = [[-8.43,68.73,0],[-7.95,70.93,0],[-6.12,73.29,-.03],[-3.02,73.22,-1.28],[3.42,73.13,-1.28],[9.24,72.94,-1.28],[12.88,72.39,-.98],[15.56,70.17,-.46],[17.18,68.30,0]];
export const harborLowerHalf = 1.76;
export const harborClue = Object.freeze({
 name:'南埠的药篓签',action:'翻过秤边木签',x:3.36,y:73.96,floor:-1.28,
 text:'篓子落秤，药票没到。管秤的不用把它拖去正桥，把轻的交给验药棚，重的装船绕西汊。背面还刻着一句：盖章等潮，救人不等。',
});
export const harborSupports=[
 {x:-1.79,y:69.53,r:.49,h:0}, {x:2.28,y:68.97,r:.49,h:0},
 {x:3.70,y:74.56,r:.27,h:-1.28}, {x:9.75,y:74.44,r:.29,h:-1.26},
];
const {hypot,min,max,abs}=Math,clamp=x=>min(1,max(0,x));
const edge=(a,b)=>{
 const [x,y]=a,dx=b[0]-x,dy=b[1]-y;
 return {x,y,endY:b[1],dx,dy,d2:dx*dx+dy*dy,z:a[2],dz:b[2]-a[2]};
};
const shoreEdges=harborYard.map((a,i)=>edge(a,harborYard[(i+1)%harborYard.length]));
const deck=avenues.Deck,freightEdges=deck.points.slice(1).map((b,i)=>edge(deck.points[i],b));
const lowerEdges=harborLower.slice(1).map((b,i)=>edge(harborLower[i],b));
const along=(p,e)=>clamp(((p.x-e.x)*e.dx+(p.y-e.y)*e.dy)/e.d2);
const away=(p,e,t)=>hypot(p.x-e.x-t*e.dx,p.y-e.y-t*e.dy);
export function harborEdge(p){
 let right=false,margin=Infinity;
 for(const e of shoreEdges){
  if((e.y>p.y)!==(e.endY>p.y)&&p.x<e.dx*(p.y-e.y)/e.dy+e.x)right=!right;
  margin=min(margin,away(p,e,along(p,e)));
 }
 return right?margin:-margin;
}
export function harborGrade(p){
 const shore=harborEdge(p);
 // The old freight road always owns its flat landing.
 let roadDistance=Infinity;
 for(const e of freightEdges)roadDistance=min(roadDistance,away(p,e,along(p,e)));
 const road=deck.width/2-roadDistance,yard=max(shore,road),distance=[],grade=[];
 let near=Infinity;
 for(const e of lowerEdges){
  const t=along(p,e),d=away(p,e,t);
  near=min(near,d);distance.push(d);grade.push(e.z+t*e.dz);
 }
 let total=0,w=0;
 for(let i=0;i<distance.length;i++){const t=max(0,1-(distance[i]-near)/.68)**2;total+=t*grade[i];w+=t;}
 const reach=harborLowerHalf-near,low=total/w;
 const mix=min(1,max(0,reach/.39)),weight=min(1,max(0,yard/.48));
 const blend=(mix+weight)===0?0:mix/(mix+weight)*clamp(-road/1.10);
 return {edge:max(yard,reach),floor:Math.round(low*blend*1e8)/1e8,
  id:yard>=.18&&yard>reach?'cartyard':'weighing'};
}
export function harborSurface(p,r,h=p.floor||0){
 if(p.x< -12||p.x>25||p.y<61.8||p.y>75.24)return null;
 const q=harborGrade(p);
 return q.edge>=r&&abs(q.floor-h)<=.46?q:null;
}
export const harborBlocked=(p,r,h)=>harborSupports.some(o=>abs(o.h-h)<.32&&hypot(o.x-p.x,o.y-p.y)<o.r+r);
export const seenHarbor=s=>s.tide?.chronicle?.harborManifest===true;
export const validHarbor=s=>s.tide?.chronicle?.harborManifest==null||seenHarbor(s)&&s.seen.Docks;
