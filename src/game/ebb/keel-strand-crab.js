import {BufferAttribute,BufferGeometry,Mesh,Vector3} from '../../vendor/three.min.js';
import {dist} from '../land.js';
import {haulWitness,keelKey} from './keel-haul.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const {sin,cos,min,max}=Math;
const loaded=new WeakMap();
const ink=(c,j)=>Math.round(c.getX(j)*255)*65536+Math.round(c.getY(j)*255)*256+Math.round(c.getZ(j)*255);
const gold=0xd86d18,wood=0x030f31,cover=0x080f14;

// The shipped crab is a single mesh per limb. Split by the authored
// material islands, never edit the shared GLB or assume a vertex order.
// Keep all UVs, normals and normalized colours on the detached pieces.
function piece(g,select,pivot,adjust){
 const map=new Map(),indices=[];
 const {color,position}=g.attributes;
 for(let i=0;i<g.index.count;i+=3){
  const j=g.index.getX(i);
  if(!select(ink(color,j),position.getY(j),position.getZ(j)))continue;
  for(let k=0;k<3;k++){
   const a=g.index.getX(i+k);
   if(!map.has(a))map.set(a,map.size);
   indices.push(map.get(a));
  }
 }
 const part=new BufferGeometry();
 for(const [name,attr] of Object.entries(g.attributes)){
  const data=new BufferAttribute(new attr.array.constructor(map.size*attr.itemSize),attr.itemSize,attr.normalized);
  for(const [a,j] of map)data.copyAt(j,attr,a);
  part.setAttribute(name,data);
 }
 const p=part.attributes.position;
 if(adjust)for(const [a,j] of map)adjust(ink(color,a),p,j,part.attributes.color);
 part.setIndex(indices);
 if(pivot)part.translate(-pivot[0],-pivot[1],-pivot[2]);
 return part;
}

function articulate({parts:m}){
 const body=m.CaseCrabBody,swaps=[],joints=[],legs=[],claws=[];
 const take=(mesh,select,adjust)=>{
  swaps.push({mesh,old:mesh.geometry,local:piece(mesh.geometry,select,null,adjust)});
 };
 const join=(mesh,name,filter,pivot,adjust)=>{
  const child=new Mesh(piece(mesh.geometry,filter,pivot,adjust),mesh.material);
  child.name=name;child.layers.mask=mesh.layers.mask;child.position.set(...pivot);
  child.castShadow=mesh.castShadow;child.receiveShadow=mesh.receiveShadow;
  mesh.add(child);joints.push(child);return child;
 };
 const lid=join(body,'KeelLid',c=>c===cover||c===gold,[0,.49,.312],(c,p,j)=>{
  // The two copper straps bend across the joint. Their standing
  // lengths stay on the box, only their folded crowns ride the lid.
  if(c===gold)p.setY(j,.466+.22*(p.getY(j)-.024));
 });
 take(body,c=>c!==cover,(c,p,j,color)=>{
  if(c===wood||c===gold){
   p.setY(j,.022+(p.getY(j)-.022)*(c===wood?.833:.815));
   if(c===wood){
    const rim=p.getY(j)>.438;
    color.setXYZ(j,rim?.013:.071,rim?.013:.052,rim?.011:.026);
   }
  }
 });
 for(const [sign,key] of [[-1,'L'],[1,'R']]){
  const arm=m['CaseCrabArm'+key],foot=m['CaseCrabLeg'+key];
  const top=(c,y)=>c===gold&&y>.091;
  const jaw=join(arm,'KeelPincer'+key,top,[.415*sign,.092,.323]);
  take(arm,(c,y)=>!top(c,y));
  claws.push({arm,sign,jaw});
  // Three separate feet plant in alternating tripods. The old centre
  // pair stays on its own joint. Lifting one toe no longer lifts a side.
  for(const rank of [-1,0,1]){
   const part=(c,y,z)=>(z>.14?1:z<-.14?-1:0)===rank;
   const leg=rank?join(foot,'KeelFoot'+key+(rank>0?'Front':'Back'),part,[0,0,rank*.184]):foot;
   if(!rank)take(foot,part);
   const p=(rank?leg.geometry:swaps.at(-1).local).attributes.position;
   const toes=[];
   for(let j=0;j<p.count;j++)if(p.getY(j)<-.151)toes.push(new Vector3().fromBufferAttribute(p,j));
   legs.push({sign,rank,leg,toes});
  }
 }
 return {body,lid,legs,claws,set(on){
  for(const {mesh,old,local} of swaps)mesh.geometry=on?local:old;
  for(const mesh of joints){
   mesh.visible=on;mesh.rotation.set(0,0,0);
  }
 }};
}

// Body tilt is independent from a foot's planted elevation. Solve the
// centre pair first. A fore or aft toe then rotates about its own knee,
// in the moving frame of that side. No previous-frame state on a reload.
function plant(leg,toes,target){
 const m=leg.parent.matrixWorld.elements;
 const {x,y,z}=leg.position;
 const low=m[1]*x+m[5]*y+m[9]*z+m[13];
 let angle=0;
 for(let j=0;j<3;j++){
  const c=cos(angle),s=sin(angle);
  const dx=m[1]*c+m[5]*s,dy=m[5]*c-m[1]*s;
  let h=Infinity,slope=0;
  for(const p of toes){
   const t=p.x*dx+p.y*dy+p.z*m[9]+low;
   if(t<h){h=t;slope=p.x*dy-p.y*dx;}
  }
  if(Math.abs(slope)<.012||Math.abs(target-h)<.0001)break;
  angle=min(.71,max(-.71,angle+(target-h)/slope));
 }
 leg.rotation.z=angle;
 leg.updateMatrixWorld(true);
}

export function poseCaseCrab(s,e,item,reduced){
 let rig=loaded.get(item);
 if(s.id!=='Keelbone'||s.fight?.key!==keelKey&&s.fight?.key!=='encoreKeelbone'){
  // Other crews share this exact pool, including the second Gills wave.
  rig?.set(false);return;
 }
 if(!rig){rig=articulate(item);loaded.set(item,rig);}
 rig.set(true);
 // Keep the timber case through the authored arrival and death arcs.
 // Only take over stance while the body is at its fighting scale.
 if(!e.hp||e.gather>.18)return;
 const {root}=item,{body,lid,claws,legs}=rig;
 const a=e.attack,wind=a?.stage==='wind',live=a?.stage==='live',recover=a?.stage==='recover';
 const load=wind?clamp(1-a.left/a.wind):0;
 const running=a?.id==='clawRun';
 const down=!!(e.stun||e.stagger);
 const guarded=e.armor&&!a&&!down;
 const haul=haulWitness(s),tow=haul?.otter.attack;
 const brace=tow?.stage==='wind'&&haul.braces.some(q=>q.id===e.id)&&!down;
 const letGo=brace&&tow.left<=.235;
 // Outside slipOuter's sidestep radius a trailing crab can have the same
 // cooldown and speed as its partner, but is still running straight.
 const slide=e.windCD>0&&!a&&!down&&e.speedNow>.1&&dist(e,s.p)<=5.662;
 const reach=recover?clamp(a.left/a.recovery):live?1:0;
 const movement=reduced||brace||down?0:clamp(e.speedNow/3.8);
 const step=movement*sin(e.walk*3.17);
 const mark=s.fx?.findLast(f=>f.kind==='contact'&&f.target===e.id&&f.t<.172);
 const contact=mark?clamp(1-mark.t/.172):0;
 const deflect=mark?.response==='glance'?contact:0;
 const recoil=contact-deflect;
 const strength=brace&&!letGo?1:0;
 const slip=slide?e.flank:0;
 const boost=reduced?.49:1;
 const compression=.14*strength+.204*down+.079*deflect+.067*load;
 root.rotation.x=0;root.rotation.z=0;
 root.position.y=(e.floor||0)+e.z+.018-.097*compression;
 body.rotation.set(.118*down-.089*load+.054*reach-.127*recoil*boost,
  -.093*slip+(running?-.18*load*e.flank:.0),boost*(.043*step-.082*recoil*e.flank),'YXZ');
 body.scale.set(1+.24*compression,1-compression,1+.14*compression);
 // The delayed crate belongs to the stroke, not to the owner's current
 // attack. A stance break can leave this second cut wound and waiting.
 const strike=s.fight.strokes?.find(z=>z.owner===e.id&&z.kind==='crate'&&!z.hit&&!z.cut&&z.t<=z.wind);
 const cock=strike?clamp(strike.t/.646)*clamp((strike.wind-strike.t)/.109):0;
 lid.rotation.x=boost*(.93*cock+.224*recoil+(down&&!strike?.137:0)+.104*letGo);
 for(const {sign,arm,jaw} of claws){
  const lead=sign===e.flank;
  const fold=guarded?-.79-.163*deflect-.143*strength:0;
  const angle=down?.28:running?(lead?.327:-.439)*load+(lead?-.627:.198)*reach:
   .417*load-.863*reach;
  arm.rotation.set((guarded?-.117:0)-.418*load+.074*reach+.084*down-.182*deflect,
   sign*(fold+angle+.124*letGo)+.119*slip,sign*(.16*strength+.103*load-.146*recoil));
  jaw.rotation.x=-boost*((wind?.448+.75*load:0)+.24*down+.29*letGo+.34*recoil);
 }
 root.updateMatrixWorld(true);
 const ground=(e.floor||0)+e.z+.018;
 for(const {leg,toes,rank,sign} of legs){
  if(rank)continue;
  leg.rotation.x=0;
  plant(leg,toes,ground+.099*max(0,step*sign));
 }
 for(const {leg,toes,rank,sign} of legs)if(rank)plant(leg,toes,ground+.134*max(0,-step*sign));
}
