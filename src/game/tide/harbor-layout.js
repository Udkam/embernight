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
const length=(p,a,b)=>{
 const dx=b[0]-a[0],dy=b[1]-a[1];
 const t=clamp(((p.x-a[0])*dx+(p.y-a[1])*dy)/(dx*dx+dy*dy));
 return {t,d:hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)};
};
export function harborEdge(p){
 let right=false,margin=Infinity;
 for(let i=0;i<harborYard.length;i++){
  const a=harborYard[i],b=harborYard[(i+1)%harborYard.length];
  if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])right=!right;
  margin=min(margin,length(p,a,b).d);
 }
 return right?margin:-margin;
}
export function harborGrade(p){
 const shore=harborEdge(p),distances=[];
 // The School's old street passes along this bank. At the existing
 // freight-road landing it owns zero grade, never the sloped berth.
 const deck=avenues.Deck, road=deck.width/2-min(...deck.points.slice(1).map((b,i)=>length(p,deck.points[i],b).d));
 const yard=max(shore,road);
 let near=Infinity;
 for(let i=1;i<harborLower.length;i++){
  const a=harborLower[i-1],b=harborLower[i],{t,d}=length(p,a,b);
  near=min(near,d);distances.push([d,a[2]+t*(b[2]-a[2])]);
 }
 let total=0,w=0;
 for(const [d,v] of distances){const t=max(0,1-(d-near)/.68)**2;total+=t*v;w+=t;}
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
