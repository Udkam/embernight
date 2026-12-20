import * as T from '../../vendor/three.min.js';
import {hullCradle,shipSides,workingSling,bridle} from './keel-yard-hull.js';
import {timberLoft,smith,easternSill} from './keel-yard-loft.js';
import {shipFloor,basinSkids,capstans,shipGong,slipCoat} from './keel-yard-bank.js';
import {keelDelivered,keelApron} from './keel-yard-way.js';

const {abs,min,max,sin}=Math;
const aboard=(s,f)=>!!(s.run&&s.tide?.voyage&&!s.cut&&!f.wardrobe&&!f.river&&!f.home&&f.mode!=='title');
// Early charcoal studies had a pair of amber lamps on the unbuilt work
// floor. Only scene lamps (never the combat lights) pass through here.
function retiredLight(s,f,q){
 return aboard(s,f)&&(q.x> -56.54&&q.x< -29.92&&q.y>40.12&&q.y<60.79||
     q.x> -32.78&&q.x< -25.06&&q.y>33.46&&q.y<45.78);
}
// The two houseboats and a single lamp at the Reed turn are disconnected
// islands of triangles. Share the original attribute buffers and omit just
// their indices. No vertex cutting or recolouring on the reward frame.
function without(o,mask){
 const old=o.geometry,p=old.attributes.position,idx=old.index,q=new T.Vector3();
 const hit=new Uint8Array(p.count),keep=[];
 o.updateWorldMatrix(true,false);
 for(let i=0;i<p.count;i++){
  q.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
  hit[i]=+mask(q.x,q.y,q.z);
 }
 const n=idx?.count??p.count;
 for(let k=0;k<n;k+=3){
  const a=idx?idx.getX(k):k,b=idx?idx.getX(k+1):k+1,c=idx?idx.getX(k+2):k+2;
  if(!hit[a]&&!hit[b]&&!hit[c])keep.push(a,b,c);
 }
 if(keep.length===n)return null;
 const mesh=new T.BufferGeometry();
 for(const [key,attr] of Object.entries(old.attributes))mesh.setAttribute(key,attr);
 mesh.setIndex(keep);
 mesh.boundingBox=old.boundingBox;mesh.boundingSphere=old.boundingSphere;
 return mesh;
}
function cutOldMoorings(scene,parts){
 const rows=[];
 for(const [id,mask] of [
   ['Houseboats',(x,h,y)=>x> -33.61&&x< -21.69&&y>36.48&&y<48.44],
   ['PierReed',(x,h,y)=>x> -25.24&&x< -23.27&&y>42.31&&y<46.23&&h>.056],
 ]){
  parts[id]?.traverse(o=>{
   if(o.isMesh)rows.push({o,mask,openOnly:id==='PierReed',cuts:new WeakMap()});
  });
 }
 let rocks=false;
 return (show,open)=>{
  if(show&&!rocks){
   rocks=true;
   for(const m of scene.children){
    if(m.name!=='Vista'||m.position.x> -22||m.position.z<31||m.position.z>51)continue;
    const o=m.getObjectByName('Silhouette_surface');
    if(o)rows.push({o,mask:(x,h,y)=>x> -52.74&&x< -51.71&&y>42.1&&y<43.58&&h>-.334||
      x> -26.64&&x< -26.17&&y>39.63&&y<40.19&&h> -4.369,cuts:new WeakMap()});
   }
  }
  for(const row of rows){
   const {o,cuts}=row;
   // The freight cut and the dispensary each have their own version
   // of the old promenade. Keep the version supplied in this frame.
   if(row.changed&&o.geometry===row.changed)o.geometry=row.before;
   row.changed=null;
   if(!show||row.openOnly&&!open)continue;
   const old=o.geometry;
   if(!cuts.has(old))cuts.set(old,without(o,row.mask));
   const replacement=cuts.get(old);
   if(!replacement)continue;
   row.before=old;row.changed=replacement;o.geometry=replacement;
  }
 };
}

export function mountKeelYard(scene,parts,light){
 const cuts=cutOldMoorings(scene,parts),old=['KeelFloor_geometry','KeelStud0_skin','KeelStud1_skin','KeelSummon_skin'].map(k=>parts[k]).filter(Boolean);
 let dock;
 function build(batch){
  const wood=slipCoat(light),deck=slipCoat(light,true);
  function add(name,craft,coat=wood){
   const b=batch();craft(b);const mesh=b.bake(coat);
   mesh.name=name;mesh.visible=false;scene.add(mesh);return mesh;
  }
  const floor=add('KeelMouldFloor',shipFloor,deck);
  const basin=add('KeelBasin',basinSkids,deck);
  let incline;
  const posts=add('KeelCapstans',capstans);
  const gong=add('KeelBell',shipGong);
  const ship=add('KeelOpenHull',b=>{hullCradle(b);shipSides(b);workingSling(b);});
  const house=add('KeelMouldLoft',b=>{timberLoft(b);easternSill(b,true);});
  const man=add('KeelWoodBender',smith);
  const lift=add('KeelRaisedPlanks',b=>easternSill(b,false));
  let bends;
  const line=add('KeelSling',b=>{bends=bridle(b);}),p=line.geometry.attributes.position;
  const hinge=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(bends.some(q=>(x-q[0])**2+(y-q[1])**2+(z-q[2])**2<.01))hinge.push([i,x]);
  }
  const body=man.geometry.attributes.position,rest=body.array.slice(),stroke=[];
  for(let i=0;i<body.count;i++){
   const height=body.getY(i)-1.48,reach=body.getZ(i)-33.95;
   if(height<.11)continue;
   const grip=max(0,min(1,(reach-.193)*5.1));
   stroke.push([3*i,grip*.158+height*.026,grip*.022+height*.013]);
  }
  let lastSlack=0,lastStep=0;
  return (s,t,f,lights,show,open)=>{
   floor.visible=posts.visible=show;
   basin.visible=show&&!!parts.PierBasin?.visible;
   if(show&&open&&!incline){
    incline=scene.getObjectByName('Street · '+keelApron.name);
    if(incline)incline.material=deck;
   }
   gong.visible=show&&!!parts.KeelSummon?.visible;
   const north=show&&!(s.p.y<32.5&&s.p.x> -59&&s.p.x< -22);
   house.visible=man.visible=ship.visible=line.visible=north;
   lift.visible=north&&!open;
   if(!north)return;
   const a=s.fight?.key==='ark'&&s.enemies[0]?.attack;
   const wind=a&&['winch','bale','holdfast'].includes(a.id);
   const load=wind?(a.stage==='wind'?min(1,a.winded/a.wind):a.stage==='live'?1:
    a.stage==='recover'?max(0,a.left/a.recovery):0):0;
   const slack=f.reduced?0:open?.231:wind?-.381*load:0;
   if(lastSlack!==slack){
    for(const [i,x] of hinge)p.setX(i,x-slack);
    p.needsUpdate=true;lastSlack=slack;
   }
   // The plane and both hands run along the steamed timber. The bottom
   // of the apron stays planted, independent of the load on the sling.
   const step=open&&!f.reduced?sin(t*2.4):0;
   if(step!==lastStep){
    for(const [i,dx,dz] of stroke){
     body.array[i]=rest[i]+dx*step;
     body.array[i+2]=rest[i+2]-dz*step;
    }
    body.needsUpdate=true;lastStep=step;
   }
   lights.push({x:-27.66,y:33.67,z:2.64,w:1.214},{x:-29.97,y:34.08,z:3.04,w:.591});
  };
 }
 function draw(s,t,f,lights,batch){
  const active=aboard(s,f),c=f.center;
  const show=active&&!!parts.Keel?.visible&&abs(c.x+42)<c.w*.5+23&&abs(c.z-48)<c.depth+19;
  const open=keelDelivered(s);
  for(const raw of old)raw.visible=!active;
  if(active&&parts.KeelFront)parts.KeelFront.visible=false;
  if(parts.PierBasin_skin)parts.PierBasin_skin.visible=!show;
  cuts(show,open);
  if(show&&!dock)dock=build(batch);
  if(dock)dock(s,t,f,lights,show,open);
 }
 draw.retiredLight=retiredLight;
 return draw;
}
