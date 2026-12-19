import {kilnReturn,kilnLoadYard,draftHalf,yardHalf,allowDraft} from './kiln-spine.js';

// Profile of the two travelled kiln approaches. Distances are in metres along
// the pre-existing surveyed roads; zero-height lips stay on their old courts.
export const kilnProfiles=Object.freeze({
 BiscuitToFlue:{kind:'vault',rise:[[0,0],[7.4,0],[12,-.94],[19.4,-.94],[23.5,0],[35,0]]},
 FlueToVitrify:{kind:'rise',rise:[[0,0],[7.4,0],[11.65,1.61],[14.0,1.61],[18.23,0],[26,0]]},
});
const {hypot,min,max}=Math,at=(a,b,t)=>a+(b-a)*t,unit=x=>max(0,min(1,x));
export function kilnRun(slug,points,width){
 const p=kilnProfiles[slug];if(!p)return null;
 let len=0;
 const bends=[{d:0,x:points[0][0],y:points[0][1]}];
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i],q=bends.at(-1);
  len+=hypot(x-q.x,y-q.y);bends.push({d:len,x,y});
 }
 const ref={kind:p.kind,shape:p.rise,bends,len,half:width*.5};
 const d=[...new Set([0,len,...bends.slice(1,-1).map(q=>q.d),...p.rise.map(q=>q[0]).filter(t=>t<len)])].sort((a,b)=>a-b);
 ref.deck=d.map(t=>kilnAt(ref,t));
 if(p.kind==='vault'){
  const l=kilnAt(ref,12),r=kilnAt(ref,21.1);
  ref.cold=[l,{x:392.73,y:45.70,h:-.94},{x:395.87,y:46.52,h:-.94},
    {x:399.44,y:44.33,h:-.90},r];
  ref.yard=kilnLoadYard;
 }else ref.draft=kilnReturn;
 return ref;
}
export function kilnAt(way,d){
 const u=max(0,min(way.len,d));
 const i=way.bends.findIndex(b=>b.d>=u&&b.d>0),b=way.bends[i]??way.bends.at(-1);
 const a=way.bends[i-1]??way.bends[0],t=(u-a.d)/(b.d-a.d);
 const n=way.shape.findIndex((z,j)=>j>0&&z[0]>=u),hi=way.shape[n]??way.shape.at(-1),lo=way.shape[n-1]??way.shape[0];
 return {d:u,x:at(a.x,b.x,t),y:at(a.y,b.y,t),h:at(lo[1],hi[1],unit((u-lo[0])/(hi[0]-lo[0]))),
   yaw:Math.atan2(b.y-a.y,b.x-a.x)};
}
export const coldBench=Object.freeze({x:396.50,y:47.20,floor:-.94});
export const coldNote={title:'冷窑里的歪耳碗',loot:9,story:
 '一排素胎都少了一只耳，只有最小的一只补了回去。底下不是厂记，是六斤用指甲钩的字：「凉透再拿给我。」窑牛到现在都没把它的半只碗递进火里。'};
export function kilnProfile(w){
 const q=w.kiln;
 return [['through',q.deck,q.half],['cold',q.cold,1.92],['yard',q.yard,yardHalf],['draft',q.draft,draftHalf]]
  .filter(k=>k[1]).map(([lane,points,half])=>({slug:w.slug,lane,points,half,
    pieces:points.slice(1).map((b,i)=>{
      const a=points[i],dx=b.x-a.x,dy=b.y-a.y;
      return {a,b,dx,dy,rr:1/(dx*dx+dy*dy),i:i+1};
    })}));
}
const layouts=new WeakMap();
const measured=ways=>layouts.get(ways)??(layouts.set(ways,ways.flatMap(kilnProfile)),layouts.get(ways));
function nearest(row,p,smooth=true){
 let best=null,near=Infinity;
 const samples=[];
 for(const {a,b,dx,dy,rr,i} of row.pieces){
   const t=unit(((p.x-a.x)*dx+(p.y-a.y)*dy)*rr);
   const d=hypot(p.x-at(a.x,b.x,t),p.y-at(a.y,b.y,t)),floor=at(a.h,b.h,t);
   if(smooth)samples.push([d,floor]);
   if(d>=near)continue;
   near=d;best={slug:row.slug,lane:row.lane,half:row.half,dist:d,index:i,t,floor};
 }
 if(!smooth)return best;
 // A sharp turn in a ramp is not a step across the angle bisector.
 let total=0,weight=0;
 for(const [d,floor] of samples){
   const rel=max(0,1-(d-near)/.72)**2;
   total+=floor*rel;weight+=rel;
 }
 return {...best,floor:total/weight};
}
// There is only one standing height where ramps merge. Old geometry drew
// both ribbons at their own height and the physics could choose either one.
export function kilnSurface(ways,p,r=0){
 let available=-Infinity,total=0,weight=0,key=null,closest=Infinity;
 for(const row of measured(ways)){
  const q=nearest(row,p),interior=q.half-q.dist;
  available=max(available,interior);
  if(q.dist<closest){closest=q.dist;key=q;}
  if(interior<=0)continue;
  const part=(1-(q.dist/q.half)**2)**3;
  total+=part*q.floor;weight+=part;
 }
 const edge=available-r;
 return {...key,floor:Math.round((weight>0?total/weight:key?.floor??0)*1e8)/1e8,edge};
}
export function kilnFloor(ways,p,r=0,h=p.floor){
 if(p.x<378||p.x>440||p.y<35||p.y>69)return null;
 const q=kilnSurface(ways,p,r);
 return q.edge>=0&&(h==null||Math.abs(q.floor-h)<=.47)?q:null;
}
export function formerKilnFloor(ways,p,r=.026){
 return measured(ways).map(row=>nearest(row,p,false)).filter(q=>q.dist+r<=q.half)
  .sort((a,b)=>a.dist-b.dist);
}
export const kilnObstruction=(p,r,floor)=>Math.abs(floor-coldBench.floor)<.37&&
 hypot(coldBench.x-p.x,coldBench.y-p.y)<r+.34;
// Entering by the new low incline keeps the last dry room as the
// player's address until the far bank. The same bowl is close enough
// on this approach only once the original pressure wheel has opened.
export const kilnReadRoom=s=>s.tide?.arc&&(['Biscuit','Flue'].includes(s.id)||
 ['Shardgate','Vitrify'].includes(s.id)&&allowDraft(s))&&
 !s.cut&&!s.fight&&!s.death&&Math.abs(s.p.floor-coldBench.floor)<.34;
export function coldSignal(s,far){
 if(!kilnReadRoom(s)||hypot(s.p.x-coldBench.x,s.p.y-coldBench.y)>(far?3.15:1.48))return null;
 return {id:'coldEarBowl',name:coldNote.title,action:s.tide.arc.coldEarBowl?'再看碗底':'翻看冷碗',pos:coldBench};
}
