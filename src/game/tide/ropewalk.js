import * as T from '../../vendor/three.min.js';
import {rakeShore,stepsAtBend,shoreMaterial,deckMaterial} from './ropewalk-bank.js';
import {makeHouses,worker,ply} from './ropewalk-court.js';
import {rigCurtains} from './ropewalk-curtain.js';
import {ropeLane} from './ropewalk-way.js';
import {plat,courses} from '../terrain.js';
import {revealGallery} from './well-shade.js';
import {soak} from '../shore-pigment.js';

// From below the raised street a single distant backdrop spire poked
// through the inlet. Its kit is shared by the other 26 vistas. Compress
// that peak below the waterline on one local copy only, keeping the index
// supplied by the neighbouring drydock whenever its cutaway changes.
function wetStone(scene){
 const bank=scene.children.find(m=>m.name==='Vista'&&m.position.x> -27&&m.position.x< -25&&
  m.position.z>39&&m.position.z<42);
 const raw=bank?.getObjectByName('Silhouette_surface');
 if(!raw)return null;
 raw.updateWorldMatrix(true,false);
 const g=raw.geometry,p=g.attributes.position,world=raw.matrixWorld,back=world.clone().invert();
 const v=new T.Vector3(),q=new T.BufferAttribute(new Float32Array(p.count*3),3);
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(world);
  if(v.y> -4.318&&Math.abs(v.x+21.66)<.621&&Math.abs(v.z-40.273)<.621)
   v.y=-4.318+(v.y+4.318)*.014;
  v.applyMatrix4(back);
  q.setXYZ(i,v.x,v.y,v.z);
 }
 const mesh=raw.clone(false),surface=mesh.geometry=new T.BufferGeometry();
 for(const [k,value]of Object.entries(g.attributes))surface.setAttribute(k,k==='position'?q:value);
 mesh.name='RopewalkWaterstone';
 raw.parent.add(mesh);
 return live=>{
  raw.visible=!live;mesh.visible=live;
  if(live&&surface.index!==raw.geometry.index)surface.setIndex(raw.geometry.index);
 };
}

// The two sides of the harbour share one Sculta mesh. Never change its
// indices in place: the dispensary, old films and the slipway each restore
// their own mask. Only the east-side triangles survive the new west quay.
function retainEasternWindows(o){
 if(!o)return null;
 o.updateWorldMatrix(true,false);
 const g=o.geometry,p=g.attributes.position,idx=g.index,n=idx?.count??p.count;
 const m=o.matrixWorld.elements,east=new Uint8Array(p.count),bits=[];
 for(let i=0;i<p.count;i++)east[i]=+(p.getX(i)*m[0]+p.getY(i)*m[4]+p.getZ(i)*m[8]+m[12]>0);
 for(let k=0;k<n;k+=3){
  const i=idx?idx.getX(k):k;
  if(east[i])bits.push(i,idx?idx.getX(k+1):k+1,idx?idx.getX(k+2):k+2);
 }
 const skin=new T.BufferGeometry();
 for(const [key,a] of Object.entries(g.attributes))skin.setAttribute(key,a);
 skin.setIndex(bits);
 const windows=o.clone(false);
 windows.name='RopewalkEasternWindows';windows.geometry=skin;
 o.parent.add(windows);
 return windows;
}

function install(scene,parts,light,batch){
 const walk=new T.Group();walk.name='Ropewalk';scene.add(walk);
 soak();
 const paved=revealGallery(shoreMaterial(light,true)),house=shoreMaterial(light);
 function piece(name,build,m=house){
  const b=batch();build(b);
  const mesh=b.bake(m);mesh.name=name;walk.add(mesh);return mesh;
 }
 piece('RopewalkCauseway',rakeShore,paved);
 piece('RopewalkShoes',stepsAtBend);
 let at;
 piece('RopewalkBerths',b=>{at=makeHouses(b);});
 const plait=ply(piece('RopewalkPlaiter',worker),at);
 const curtains=rigCurtains(piece);
 const board=revealGallery(deckMaterial(light));
 const rack=piece('RopewalkRack',b=>ropeLane.pave(b,courses(plat(ropeLane))),board);
 let landing;
 const raw=parts.Houseboats_skin,east=retainEasternWindows(raw);
 const reef=wetStone(scene);
 const old=[raw,parts.PierReed_skin,parts.Elbow_skin].filter(Boolean);
 const given=old.map(m=>m.visible);
 let was=false;
 return (live,s,f,lamps)=>{
  walk.visible=live;
  reef?.(live);
  if(live!==was){
   was=live;
   for(let i=0;i<old.length;i++)old[i].visible=live?false:given[i];
   if(east)east.visible=live;
  }
  if(!live)return;
  if(east)east.material=raw.material;
  curtains(s,f);
  paved.uniforms.peel.value=s.p.floor<-.35?s.p.floor:0;
  board.uniforms.peel.value=paved.uniforms.peel.value;
  if(s.p.reeved&&!landing){
   landing=scene.children.find(o=>o.name==='Street · '+ropeLane.name);
   if(landing)landing.material=board;
  }
  rack.visible=!landing?.visible;
  // Four lamps in the authored Elbow were explicit station sources.
  // The pressure wheel and the answering pipe have their own lights.
  for(let i=lamps.length-1;i>=0;i--){
   const q=lamps[i];
   if(q.z===.94&&q.w===1.14&&(
    q.x===-18.76&&q.y===30.27||q.x===-20.76&&q.y===27.53||
    q.x===-17.34&&q.y===25.52||q.x===-22.55&&q.y===25.29))lamps.splice(i,1);
  }
  const c=f.center;
  if(Math.abs(c.x+23.897)<c.w*.5+1.5&&Math.abs(c.z-35.31)<c.depth+2)
   plait(f.reduced?0:.398*Math.sin(s.now*1.86-.49*Math.cos(s.now*1.86)));
  if(Math.abs(c.x+23.897)<12&&Math.abs(c.z-35.31)<11)
   lamps.push({x:-24.249,y:36.037,z:2.161,w:.704});
 };
}

const sets=new WeakMap();
export function drawRopewalk(scene,parts,light,batch,s,f,lamps){
 const c=f.center;
 const live=!!(s.run&&s.tide?.voyage&&s.tide.chronicle?.modern&&!s.cut&&!f.wardrobe&&
  f.mode!=='title'&&!f.home&&!f.river&&Math.abs(c.x+18.5)<c.w*.5+12&&Math.abs(c.z-39)<c.depth+23);
 let look=sets.get(parts);
 if(live&&!look){look=install(scene,parts,light,batch);sets.set(parts,look);}
 if(look)look(live,s,f,lamps);
}
