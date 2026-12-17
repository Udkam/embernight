import {shadeRoom,shadeLampPosts,shadeBeams,shadeReach,shadeSpread,shadeLength} from './shade-lamp.js';
import {areas,ahead,direction,cos,sin,clamp,PI} from '../land.js';

export function mountShadeLamps(o,put,keepers){
 if(o.id!==shadeRoom)return ()=>{};
 const marks=shadeLampPosts.map(r=>{
   const shell=put('WingsRayLantern',r.pole[0],r.pole[1],.869,0);
   const lever=put('WingsRayLever',r.handle[0],r.handle[1],.945,
      PI/2-direction({x:r.handle[0],y:r.handle[1]},{x:r.pole[0],y:r.pole[1]}));
   return {shell,lever,door:shell.getObjectByName('WingsRayLanternHinge'),iris:lever.getObjectByName('WingsRayLeverArm')};
 });
 return (s,frame)=>{
   const beams=shadeBeams(s);
   for(const [i,{shell,lever,door,iris}] of marks.entries()){
     const b=beams[i];shell.visible=lever.visible=!!b;
     if(keepers[i])keepers[i].visible=!b;
     if(!b)continue;
     shell.rotation.y=PI/2-b.angle;
     door.rotation.y=b.live?.57:.087;
     iris.rotation.z=b.mode?-1.842:0;
   }
 };
}

// Clip each lamp to the same surveyed wall circles and convex bank used by
// movement. It is a small soft sector, not post-process shadow removal.
const walls=areas[shadeRoom];
const hullCache=new Map();
function hull(z){
 const key=z.i+':'+z.mode;
 if(hullCache.has(key))return hullCache.get(key);
 const edge=[];
 for(let k=0;k<=12;k++){
   const angle=z.angle+shadeSpread*(k/6-1),x=cos(angle),y=sin(angle);
   let r=shadeLength;
   for(const q of walls.bounds){
     const b=x*q.nx+y*q.ny;
     if(b<-.0001){
       const d=(z.origin.x-q.x)*q.nx+(z.origin.y-q.y)*q.ny-.092;
       r=Math.min(r,d/-b);
     }
   }
   for(const q of walls.walls){
     const dx=q.x-z.origin.x,dy=q.y-z.origin.y,front=dx*x+dy*y;
     const o=(q.r+.073)**2-(dx*y-dy*x)**2;
     if(front>0&&o>0)r=Math.min(r,front-Math.sqrt(o));
   }
   edge.push(ahead(z.origin,angle,clamp(r,0,shadeLength)));
 }
 const h=[z.origin,...edge];hullCache.set(key,h);return h;
}
export function shadeLampDraw(d,s,project,L){
 const beams=shadeBeams(s);
 const handle=shadeReach(s);
 for(const b of beams){
   const hue=b.mode?'#ead3a3':'#bbdecd';
   if(b.live){
     const mask=hull(b).map(v=>project(v,.041));
     const [a,z]=[mask[0],mask[7]];
     const wash=d.linear(...a,...z,[[0,b.mode?'#ffe4a770':'#b4deca53'],[.68,b.mode?'#f1ce9e4f':'#9fceba32'],[1,'#d8cfab23']]);
     d.shape(mask,wash,null);
     d.segment(...a,...mask[1],hue+'ea',2.06);
     d.segment(...a,...mask.at(-1),hue+'ea',2.06);
     const base=project(ahead(b.origin,b.angle,.964),.063);
     d.circle(...base,3.22,hue,'#26353b',1.11);
     const lamp=project(b.pole,1.814);
     d.glow(...lamp,18.19,b.mode?'#ffe4ae65':'#d4f6e948');
   }
   if(handle?.i===b.i){
     const [x,y]=project(b.pole,1.18);
     if(x>36&&x<L.w-36&&y>112&&y<L.h-129){
       d.diamond(x,y,6.674,'#263941',hue,1.62);
       d.segment(x-4.5,y,x+4.5,y,hue,1.43);
     }
   }
 }
}
