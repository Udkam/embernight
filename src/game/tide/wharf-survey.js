import {skiffFoot} from './medicine-skiff.js';

// X, Y, elevation in metres; +Y south. Old deck and Reed joins remain at
// precisely the Tide-1 heights. One descriptor backs collision, art and guide.
export const wharfPassages = {
  "gallery": {"name":"验药长廊","width":4.36,"points":[[10.7,57.9,0],[14.4,58.18,0],[17.88,58.18,0],[21.7,58.18,0],[23.12,60.72,0],[21.61,63.6,0],[18.04,64.61,0],[14.28,64.42,0],[10.48,62.63,0],[8.93,60.92,0]]},
  "terrace": {"name":"晒绳高地","width":4.6,"points":[[-8.17,62.81,0],[-10.39,64.42,0],[-11.62,66.41,0],[-14.2,69.39,0.83],[-18.61,70.04,1.62],[-21.16,68.05,1.62],[-22.27,64.73,0.97],[-21.79,61.14,0.24],[-20.43,59.37,0],[-18.47,58.18,0]]}
};
const {hypot,min,max}=Math;
const segments=Object.entries(wharfPassages).flatMap(([id,q])=>q.points.slice(1)
 .map((p,i)=>({id,a:q.points[i],b:p,half:q.width*.5})));
export function wharfSurface(p,r,floor,skiff=p.skiff){
 if(p.y<54.9)return skiff===true?skiffFoot(p,r,floor):null;
 if(p.x< -25.0||p.x>26.2||p.y>74.1)return null;
 let best=null, nearest=Infinity;
 for(const {id,a,b,half} of segments){
  const dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy;
  const t=max(0,min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/n));
  const d=hypot(p.x-a[0]-dx*t,p.y-a[1]-dy*t);
  const grade=a[2]+(b[2]-a[2])*t;
  if(d+r>half||d>=nearest||Math.abs(grade-floor)>.49)continue;
  nearest=d;best={id,floor:grade};
 }
 return best;
}
// Bases are measured in the same world space as the models. Supports along
// the two routes don't create invisible hitboxes over the old passage.
const dockFurniture=[{x:21.91,y:60.94,r:.43},{x:-19.13,y:72.15,r:.29},{x:-17.79,y:72.18,r:.29}];
export const wharfObstruction=(p,r)=>dockFurniture.some(o=>hypot(o.x-p.x,o.y-p.y)<r+o.r);
export const wharfEvidence={
  gallery:{name:'验药长廊的水尺',action:'沿缺口看水记',x:21.26,y:60.48,floor:0,
    text:'货单写的都是“已过闸”，梁底却留着新一截水线。有人把验药桌移到高处，为的是让孩子不必涉水领药。'},
  terrace:{name:'晒绳高地的两把刻刀',action:'看绞架旧刻',x:-18.9,y:69.97,floor:1.62,
    text:'旧刻朝着西栈，刻刀朝着屋里。晒绳人每天上下来回走两趟。只有涨潮那晚，他在绳上多打了一个结。'}
};
export function wharfNote(s,id){
 return s.tide.chronicle?.wharf?.includes(id);
}
export function markWharf(s,id){
 if(!s.tide.chronicle||!Object.hasOwn(wharfEvidence,id))return false;
 const known=s.tide.chronicle.wharf??=[];
 if(known.includes(id))return false;
 known.push(id);return true;
}
export function validWharf(s){
 const r=s.tide.chronicle?.wharf;
 return r==null||Array.isArray(r)&&!!s.seen.Docks&&r.length<=2&&new Set(r).size===r.length&&
   r.every(k=>Object.hasOwn(wharfEvidence,k));
}
