// Outside-facing foundations follow the polygon. A storefront can only be
// placed on an empty stretch of bank not shared by a landing or a road.
import {islands,names,creeks,crossings,heart,last} from './delta.js';
import {lineDist} from '../land.js';
import {saddleRim} from './tea-saddle.js';
import {axleRim} from './iron-lung-way.js';
import {gradeProfile} from './graded-path.js';
const {sin,cos,hypot,min,max,PI,atan2,abs}=Math;
const fronts=['PaperQuay','LyricQuay','LoamQuay','NetQuay','CanalQuay','MoonQuay','SoupQuay'];
const frontsBeyond=['SwallowPost','GlassArcade','TeaGrotto','WhaleSlip','SpringGate','DawnBower'];
const sizes=[[4.46,2.71],[4.478,3],[4.63,2.96],[3.82,2.9],[4.451,2.82],[4.486,2.986],[3.86,2.38]];
const center=(p,q)=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5];
const pathSegments=Object.values(crossings).flatMap(route=>route.points.slice(1).map((q,i)=>{
  const p=route.points[i];
  return [{x:p[0],y:p[1]},{x:q[0],y:q[1]},route.width*.5+.43];
}));
// Reserve both mouths of an extra quay before allocating a shop or a
// mooring. A hidden building with a walkable foundation is still a wall.
for(const route of Object.values(crossings)){
  const path=route.lantern?.unload?.points??route.machine?.balcony;
  if(!path)continue;
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i];
    pathSegments.push([{x:p[0],y:p[1]},{x:q[0],y:q[1]},Math.max(p[3],q[3])+.43]);
  }
}
const taken=[];
// The theatre is planned by use, not by the spare space from another room's
// scenery draw. Keep the known original Wick façade and give the dye-yard
// the smaller eastern frame instead of putting its old roof over the new lane.
const theatreFronts={
 Wick:{i:2,cx:-2.047,cy:-11.412,nx:.14263,ny:-.98978,x:-1.553,y:-14.834,yaw:-.14312,
  type:'LyricQuay',scale:1.0093,span:4.52,thick:3.028},
 Tint:{i:6,cx:10.665,cy:8.765,nx:.708,ny:.706,x:12.292,y:10.388,yaw:-2.355,
  type:'SilkGate',scale:.724,span:2.453,thick:1.944},
};
const clear=(pt,r)=>{
  if(pathSegments.some(([a,b,width])=>lineDist(pt,a,b)<r+width))return false;
  return !taken.some(q=>hypot(q.x-pt.x,q.y-pt.y)<q.r+r+.71);
};
const outerEdge=(o,px,py,extra=0)=>{
  let outside=false;
  o.edge.forEach(([x,y],i)=>{
    const q=o.edge[(i+1)%o.edge.length],dx=q[0]-x,dy=q[1]-y;
    if((px-o.x-x)*dy-(py-o.y-y)*dx>extra*hypot(dx,dy))outside=true;
  });
  return outside;
};
export function survey(o){
  const k=o.book<0?6:o.book,count=o.edge.length;
  const lanes=o.edge.map(([x,y],i)=>{
    const [qx,qy]=o.edge[(i+1)%count],dx=qx-x,dy=qy-y,l=hypot(dx,dy);
    const [cx,cy]=center([x,y],[qx,qy]),nx=dy/l,ny=-dx/l;
    return {cx,cy,nx,ny,yaw:atan2(-nx,-ny),i,x,y,qx,qy,l};
  });
  const extent=(q,d,t=0)=>({x:o.x+q.cx+d*q.nx-q.ny*t,y:o.y+q.cy+d*q.ny+q.nx*t});
  const shelf=[];
  for(const q of lanes){
    const p=extent(q,.97);
    if(!pathSegments.some(([a,b,w])=>lineDist(p,a,b)<w+2.37))shelf.push(q);
  }
  const list=[];
  if(o.id===heart){
    for(let j=0;j<6;j++){
      const a=j*PI/3, nx=cos(a),ny=sin(a),heading=atan2(-nx,-ny);
      const d=14.36,scale=(ny>.7?.464:.791),height=2.841*scale;
      const p={x:o.x+nx*(d+height),y:o.y+ny*(d+height)};
      const type=j===4?'SoupQuay':ny>.7?'DrownedCairn':fronts[(j+2)%6];
      if(!clear(p,1.6))continue;
      list.push({i:j,x:p.x-o.x,y:p.y-o.y,cx:nx*(d-.52),cy:ny*(d-.52),nx,ny,yaw:heading,
        type,span:4.336*scale,thick:height,scale});
      taken.push({...p,r:3.5*scale});
    }
    return {list,shelf,boat:null};
  }
  const score=q=>q.ny*.884+sin((q.i+1)*(o.variant+.817))*.337+(q.l<6?.23:0);
  let stores=0,landmarks=0;
  const planned=theatreFronts[o.id];
  if(planned){
    list.push(planned);
    for(const t of [-1,-.5,0,.5,1]){
      const k=t*(planned.span-.7);
      taken.push({x:o.x+planned.x-planned.ny*k,y:o.y+planned.y+planned.nx*k,r:planned.thick+.09});
    }
  }
  for(const q of planned?[]:shelf.slice().sort((a,b)=>score(a)-score(b))){
    if(q.ny>.283||q.cy>4.7||list.length>=4)continue;
    const first=stores===0;
    const front=first||landmarks&&stores<2&&o.slot!==2;
    const scale=(first?1.014:.786)+.074*sin(q.i*3.11+o.slot);
    const idx=first?k:o.slot===0||o.id===heart?6:k;
    const type=first&&o.outer?frontsBeyond[k]:front?fronts[idx]:landmarks%2;
    const [half,depth]=front?sizes[idx]:[3.386,1.957];
    const span=scale*half,thick=scale*depth;
    const spot=extent(q,thick+.43);
    const offsets=[-1,-.5,0,.5,1].map(t=>extent(q,thick+.43,t*(span-1.064)));
    const room=offsets.every(p=>clear(p,thick+.223)&&names.every(id=>{
      const n=islands[id];if(id===o.id||hypot(n.x-p.x,n.y-p.y)>22)return true;
      return outerEdge(n,p.x,p.y,thick+.24);
    }));
    if(!room)continue;
    list.push({...q,type,scale,x:spot.x-o.x,y:spot.y-o.y,span,thick});
    for(const p of offsets)taken.push({...p,r:thick+.09});
    if(front)stores++;else landmarks++;
  }
  let boat=null;
  if(o.id!==last)for(const q of shelf.filter(q=>q.ny>-.25).sort((a,b)=>abs(a.ny-.54)-abs(b.ny-.54))){
    const p=extent(q,2.773);
    const spots=[p,extent(q,2.773,-1.884),extent(q,2.773,1.884)];
    if(spots.every(sp=>clear(sp,1.093)&&names.every(id=>id===o.id||hypot(islands[id].x-sp.x,islands[id].y-sp.y)>19||outerEdge(islands[id],sp.x,sp.y,1.6)))){
      boat={x:p.x-o.x,y:p.y-o.y,yaw:q.yaw};for(const sp of spots)taken.push({...sp,r:1.09});break;
    }
  }
  return {list,boat,shelf};
}
export const banks={};
for(const id of names.slice().sort((a,b)=>Number(islands[b].boss)-Number(islands[a].boss)))banks[id]=survey(islands[id]);
export function shoreProps(o){
 const {list}=banks[o.id];
 // The east dike has reclaimed this inlet. Keep the southern net quay
 // and its old seed order, but retire the slip and its matching plinth.
 if(o.id==='Keelbone')return list.filter(q=>q.i!==6||q.type!=='WhaleSlip');
 return o.id==='Washbank'?list.filter(q=>q.type==='PaperQuay'):o.id==='Wings'?list.filter(q=>q.x>=-10||typeof q.type==='string'):
  o.id==='Tint'?list.filter(q=>q.type!=='SilkGate'):o.id==='Crystal'?list.filter(q=>q.nx<.45):o.id==='Wither'?list.filter(q=>typeof q.type==='string'):list;
}
export function apron(o,b,colors,thresholdTread=null,axleRails=null){
  const [,,,floor,side,trim,gilt,lamp]=colors;
  const {list,shelf}=banks[o.id];
  const visible=shoreProps(o);
  const foot=axleRails&&crossings[axleRim].lung;
  const inMouth=p=>foot&&gradeProfile(foot,o.x+p[0],o.y+p[1]).edge>-.155;
  for(const q of visible){
    const along=(t,r)=>[q.cx+t*q.ny+r*q.nx,q.cy-t*q.nx+r*q.ny];
    const outline=[along(-q.span,-.136),along(q.span,-.136),along(q.span,2*q.thick+.54),along(-q.span,2*q.thick+.54)];
    b.cap(outline,-.286,floor,0,.813);
    outline.forEach((a,j)=>{
      const next=outline[(j+1)%4];
      b.side(a,next,-1.86,-.354,side,.976);b.side(a,next,-.354,-.279,trim);
      if(j>0)b.stone(along((j===2?1:-1)*q.span,.443),.131,.44,lamp,true,side);
    });
    for(const j of [-1,1])b.line(along(j*q.span,-.053),along(j*q.span,2*q.thick+.53),.08,-.257,gilt);
  }
  for(const q of shelf){
    const along=(t,r)=>[q.cx+t*q.ny+r*q.nx,q.cy-t*q.nx+r*q.ny];
    const n=min(5,Math.floor(q.l/1.528));
    if(n<=1)continue;
    // Retain the old closed apron; in the open setting the same rail
    // ends on its bank instead of extending into the surveyed neck.
    const settle=point=>{
      if(!inMouth(point))return point;
      for(const d of [.49,.74,.98]){
        const a=[point[0]+d*q.ny,point[1]-d*q.nx];
        const z=[point[0]-d*q.ny,point[1]+d*q.nx];
        const m=[a,z].find(v=>gradeProfile(foot,o.x+v[0],o.y+v[1]).edge<-.24);
        if(m)return m;
      }
      return point;
    };
    for(let k=0;k<n;k++){
      const w=min(3.07,q.l*.372),r=w*(k/(n-1)*2-1);
      const p=along(r,.305),old=along(r-w*2/(n-1),.305);
      if(saddleRim(o,p)||thresholdTread?.(p))continue;
      const lampOn=k===0||k===n-1;
      const post=(batch,at)=>batch.stone(at,.121,.514+.186*cos(3.14*k),lampOn?lamp:trim,lampOn,side,7);
      if(inMouth(p)){post(axleRails.closed,p);post(axleRails.open,settle(p));}
      else post(b,p);
      if(k&&!saddleRim(o,old)&&!thresholdTread?.(along(r-w/(n-1),.305))&&!thresholdTread?.(old)){
        const rail=(batch,a,z)=>batch.line(a,z,.163,.284,trim,.016);
        if(inMouth(old)||inMouth(p)){
          rail(axleRails.closed,old,p);
          rail(axleRails.open,settle(old),settle(p));
        }else rail(b,old,p);
      }
    }
    if(q.ny<-.311||list.some(site=>site.i===q.i))continue;
    for(let j=0;j<8;j++){
      const p=along(.391*q.l*sin((j+1)*4.21),.543+.14*cos(j*3.87));
      b.stone(p,.246+.171*sin(j*9.1),-.54-.09*cos(j*3.55),j%3?side:floor,false,side,5+j%3);
    }
  }
}
