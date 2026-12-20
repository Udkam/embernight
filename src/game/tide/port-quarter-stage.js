import * as T from '../../vendor/three.min.js';
import {areas} from '../land.js';
import {contourSkin} from '../terrain-skin.js';
import {loadingLip} from './ropewalk-bank.js';
import {goodsGrade,goodsShore,westHouses,houseWalls,housePoint,westPosts,goodsLatch,goodsGate,goodsReturnHalf,westFreight} from './port-quarter.js';

const {abs,sin,cos,min,max,hypot}=Math;
const base=p=>goodsGrade(p).floor;
const oak='463226',brick='5a4539',ridge='664332';
const v=(p,h)=>[p.x,h,p.y];
const shape=(b,data,c,shade=1,lit=0)=>b.facet(data,c,true,lit,shade);
const trim=(b,a,z,w,h,c)=>b.line([a.x,a.y],[z.x,z.y],w,h,c);
function solid(b,a,z,height,c){
 // Make one wall out of cut stone base and the plaster panel, not boxes.
 const rr=hypot(a.x-z.x,a.y-z.y)||1,u=.165*(z.y-a.y)/rr,y=.165*(a.x-z.x)/rr;
 const A=base(a)-.12,B=base(z)-.12,q={x:a.x+u,y:a.y+y},w={x:z.x+u,y:z.y+y};
 const r={x:a.x-u,y:a.y-y},s={x:z.x-u,y:z.y-y};
 for(const [p,k,x,j] of [[q,w,A,B],[s,r,B,A],[r,q,A,A],[w,s,B,B]]){
  b.facet([v(p,x),v(k,j),v(k,j+.57),v(p,x+.57)],brick,false,0,.82);
  b.facet([v(p,x+.57),v(k,j+.57),v(k,j+.66),v(p,x+.66)],oak,false,0,.82);
  b.facet([v(p,x+.66),v(k,j+.66),v(k,height),v(p,height)],c,false,0,.915);
 }
 shape(b,[v(q,height),v(w,height),v(s,height),v(r,height)],oak);
}
function timbers(b,h,a,thick,floor,z,paint=oak){
 const r=[housePoint(h,a-thick,z-thick),housePoint(h,a+thick,z-thick),
  housePoint(h,a+thick,z+thick),housePoint(h,a-thick,z+thick)];
 for(let i=0;i<4;i++){
  const p=r[i],q=r[(i+1)%4];
  b.side([p.x,p.y],[q.x,q.y],floor[0],floor[1],paint,.89+(i%3)*.04);
 }
 shape(b,r.map(p=>v(p,floor[1])),paint);
}
function canopy(b,h,mean){
 const w=h.w*.5+.48,d=h.d*.5+.49;
 const at=(x,y,z)=>v(housePoint(h,x,y),z+mean);
 const courses=[[0,3.97],[.38,3.40],[.72,2.99],[.91,2.76],[1,2.80]];
 for(const s of [-1,1]){
  const point=(k,j,bias=0)=>{const [y,z]=courses[j];return at(k,s*y*d,z+bias);};
  for(let j=1;j<courses.length;j++){
   const span=w-.108*(1-j/(courses.length-1));
   shape(b,[point(-span,j),point(span,j),point(span,j-1),point(-span,j-1)],s<0?'43302c':'563829',.84+j*.047);
   for(let k=-7;k<8;k++){
    const x=k*.371+(j%2)*.044;
    shape(b,[point(x,j,.018),point(x+.064,j,.021),point(x+.054,j-1,.027),point(x,j-1,.025)],
      s<0?'604336':'6e4c39',.88+(k*k%7)*.024);
   }
   for(const k of [-span,span])b.facet([point(k,j,-.093),point(k,j),point(k,j-1),point(k,j-1,-.093)],oak,false);
  }
 }
 const crest=3.97;
 shape(b,[at(-w,-.045,crest),at(w,-.045,crest),at(w,.074,crest+.043),at(-w,.074,crest+.043)],ridge);
 for(const sign of [-1,1]){
  const x=sign*w;
  b.facet([at(x,-d,2.71),at(x,0,crest-.095),at(x,d,2.71)],'4e382c',false);
 }
}
function houseFrame(b,h,roof){
 const mid=base(h),top=mid+2.58;
 for(const [a,z] of houseWalls(h))solid(b,a,z,top,'806347');
 for(const q of westPosts(h)){
   const dx=q.x-h.x,dy=q.y-h.y,u=cos(h.a),w=sin(h.a);
   timbers(b,h,dx*u+dy*w,.128,[base(q)-.076,top+.08],dy*u-dx*w);
 }
 for(const k of [-1,1]){
  const y=k*h.d*.5,a=housePoint(h,-h.w*.5,y),z=housePoint(h,h.w*.5,y);
  // This is above the actor: the two wall ends leave the surveyed door.
  b.facet([v(a,top-.192),v(z,top-.192),v(z,top),v(a,top)],'645448',false);
  trim(b,a,z,.27,top,'5f4b3e');
 }
 canopy(roof,h,mid);
}
export function buildGoodsFloor(b){
 const dock=areas.Docks;
 contourSkin(b,{bounds:[-40.35,-5.44,52.55,73.86],pitch:.235,footer:'514335',drop:2.18,
  sample(x,y){
    const q=goodsShore({x,y});
    const inside=min(...dock.bounds.map(w=>(x-w.x)*w.nx+(y-w.y)*w.ny));
    return {...q,edge:min(q.edge,.061-inside),floor:q.floor+.012};
  },
  paint(v){
    const p=v[0],wear=max(0,1-abs(p.x+25.1+.384*(p.y-60))/2.91),wet=max(0,1-p.edge/.78);
    return {colour:p.use==='return'?'62513f':p.use==='rope-yard'?'755b41':'695d4c',
     shade:.89+.073*wear-.083*wet+.025*sin(p.x*.443+p.y*.573)+.017*cos(p.y*.924)};
  },
 });
}
function gateShape(b,leaf){
 const {x,y,a}=goodsGate,mid=base({x,y}),u=cos(a),v0=sin(a);
 const pt=(s,k)=>({x:x+s*u-k*v0,y:y+s*v0+k*u});
 for(const k of [-1,1]){
  const p=pt(0,k*(goodsReturnHalf+.165)),q=pt(.36,k*(goodsReturnHalf+.165));
  solid(b,p,q,mid+2.45,'75634c');
 }
 const A=pt(0,-goodsReturnHalf-.21),B=pt(0,goodsReturnHalf+.21);
 shape(b,[v(A,mid+2.38),v(B,mid+2.38),v(pt(.35,goodsReturnHalf+.21),mid+2.4),v(pt(.35,-goodsReturnHalf-.21),mid+2.4)],oak);
 for(const h of [.5,1.37,1.97]){
   const p=pt(.073,-goodsReturnHalf),q=pt(.073,goodsReturnHalf);
   trim(leaf,p,q,.248,mid+h,'5f5044');
   leaf.facet([v(p,mid+h-.09),v(q,mid+h-.09),v(q,mid+h),v(p,mid+h)],'7e694c',false);
 }
 const h=base(goodsLatch),a0={x:goodsLatch.x-.27,y:goodsLatch.y},b0={x:goodsLatch.x+.27,y:goodsLatch.y};
 solid(b,a0,b0,h+.81,'8c7357');
 shape(b,[v({x:a0.x,y:a0.y-.21},h+.89),v({x:b0.x,y:b0.y-.21},h+.89),v({x:b0.x,y:b0.y+.24},h+.8),v({x:a0.x,y:a0.y+.24},h+.8)],'b09a6b',1,.13);
}
export function mountGoods(scene,light,batch){
 const group=new T.Group(),mat=light.material(),tops=westHouses.map(()=>light.material());
 group.name='DockWorkQuarter104';group.visible=false;scene.add(group);
 mat.uniforms.bakedClay.value=.30;
 mat.uniforms.quay.value=1;
 const lip=loadingLip(mat);
 for(const q of tops){q.transparent=true;q.depthWrite=false;q.side=T.DoubleSide;q.uniforms.quay.value=2;}
 let gate=null,stages=[];
 return (s,t,f,pool)=>{
  const c=f.center,p=s.p;
  group.visible=!!s.tide?.voyage&&s.run&&!s.cut&&!f.wardrobe&&f.mode!=='title'&&
    abs(c.x+25.3)<c.w*.5+19&&abs(c.z-62.3)<c.depth+11;
  if(!group.visible)return;
  lip.value=s.tide.chronicle?.modern?1:0;
  if(!gate){
   const wall=batch(),leaf=batch();buildGoodsFloor(wall);gateShape(wall,leaf);
   for(let i=0;i<westHouses.length;i++){
      const roof=batch();houseFrame(wall,westHouses[i],roof);stages.push(roof.bake(tops[i]));
   }
   gate=leaf.bake(mat);group.add(wall.bake(mat),gate,...stages);
  }
  const open=westFreight(s);gate.visible=!open;
  for(let i=0;i<westHouses.length;i++){
    const h=westHouses[i],dx=p.x-h.x,dy=p.y-h.y,u=cos(h.a),v=sin(h.a),
       cross=abs(dx*u+dy*v)-h.w*.5,depth=abs(dy*u-dx*v)-h.d*.5;
    const d=max(cross,depth,0),inRoom=1-min(1,d/.63);
    tops[i].uniforms.fade.value=1-.88*inRoom;
  }
  if(hypot(p.x-goodsLatch.x,p.y-goodsLatch.y)<8.3)
    pool.push({...goodsLatch,z:base(goodsLatch)+1.32,w:open?.57:1.27});
 };
}
