import * as T from '../../vendor/three.min.js';
import {coldBench,kilnAt,kilnFloor} from './kiln-way.js';
import {crossings,islands} from './delta.js';
import {kilnMasks,cutKilnScenery} from './kiln-cut.js';
import {buildKilnSkin} from './kiln-skin.js';
import {mountColdBowlTurn} from './cold-bowl-set.js';
import {draftDoor,draftLever,draftPhase,draftHalf,yardHalf,kilnTower} from './kiln-spine.js';
import {courses,plat} from '../terrain.js';
import {porcelainYard} from './porcelain-yard.js';
import {stain} from './festival-joinery.js';
import {fireCoat} from './porcelain-ground.js';
import {flueCrown} from './porcelain-draught.js';

const {abs,atan2,ceil,cos,sin,PI,hypot,min,max}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;

function cross(a,b){
 const x=b.x-a.x,y=b.y-a.y,n=hypot(x,y)||1;
 return [-y/n,x/n];
}
function edges(points){
 const n=points.slice(1).map((p,i)=>cross(points[i],p));
 return points.map((p,i)=>{
  const a=n[i-1]||n[i],b=n[i]||a,x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
  const len=max(.71,x*b[0]+y*b[1]);
  return {...p,u:x/len,v:y/len};
 });
}
const fly=(p,w,h=0)=>[p.x+p.u*w,p.h+h,p.y+p.v*w];
const xyz=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),h:lerp(a.h,b.h,t),u:lerp(a.u,b.u,t),v:lerp(a.v,b.v,t)});
function mountainCut(b,trail,half,side,crest,bank){
 const p=edges(trail),ridges=p.map((t,i)=>{
  const a=crest[i],w=bank[i],near=side*half;
  return [
   fly(t,near+.024*side,-.14),
   fly(t,near+.41*side,.34+min(.91,a*.37)),
   fly(t,near+side*w*.57,.61+a*.73),
   fly(t,near+side*w,a),
   fly(t,near+side*(w+1.79+(i%2)*.41),a-.78),
   fly(t,near+side*(w+3.34+.65*cos(i*1.78)),-2.29),
  ];
 });
 const pigment=['654e41','8c634a','a57756','816047','60493e'];
 for(let i=1;i<ridges.length;i++){
  const r=ridges[i-1],s=ridges[i];
  for(let j=1;j<r.length;j++){
   const face=[r[j-1],s[j-1],s[j],r[j]];
   if(side>0)face.reverse();
   b.facet(face,pigment[j-1],j<5,0,.82+.14*cos(j+1.15*i));
  }
 }
}
function coldWall(b){
 const p=[
  [391.13,46.09,-.29],[392.76,47.73,.04],[394.85,48.38,.38],[396.70,49.02,.202],
  [398.54,48.15,.49],[399.97,46.57,.29],[400.76,44.25,-.04],
 ];
 for(let i=1;i<p.length;i++){
  const a=p[i-1],z=p[i],wrap=(q,o,h)=>[q[0]+o*.38,h,q[1]+o*.51];
  for(const [low,high,paint] of [[-1.40,-.65,'483e37'],[-.65,-.18,'766952'],[-.18,.18,'9c8368']]){
   const l0=wrap(a,0,min(low,a[2])),l1=wrap(z,0,min(low,z[2])),
     h0=wrap(a,.07,min(high,a[2])),h1=wrap(z,.07,min(high,z[2]));
   b.facet([l0,l1,h1,h0],paint,false);
   b.facet([h0,h1,wrap(z,1,min(high,z[2])-.047),wrap(a,1,min(high,a[2])-.039)],paint,true);
  }
 }
}
// The loading yard cuts under one bank. A single drying frontage gives it
// a use distinct from the straight firing road: clay trays sheltered by a
// vented eave, not another landmark column. The walk masks also trim this
// work face, so its foundation cannot become a false walking surface.
function dryingYard(b){
 const base=(x,y,h)=>[x,h,y];
 const deck=[[387.66,51.84],[391.18,51.47],[391.61,53.08],[387.31,53.31]];
 const shelf=[.12,.11,.10,.11],roof=[1.39,1.33,1.65,1.68];
 const row=(p,i,h)=>base(p[0],p[1],h[i]);
 const band=(shape,lo,hi,colour)=>{
  for(let i=0;i<shape.length;i++){
   const j=(i+1)%shape.length;
   b.facet([row(shape[i],i,lo),row(shape[j],j,lo),row(shape[j],j,hi),row(shape[i],i,hi)],colour,false);
  }
 };
 band(deck,[-1.48,-1.51,-1.60,-1.55],shelf,'675740');
 b.facet(deck.map((p,i)=>row(p,i,shelf)),'ab9473',true,0,.92);
 // Back wall and piers carry the same roof, leaving the front open to dry.
 const prism=(x,y,u,v,low,high,colour)=>{
  const shape=[[x,y],[u,y],[u,v],[x,v]],bottom=Array(4).fill(low),top=Array(4).fill(high);
  band(shape,bottom,top,colour);
 };
 prism(387.57,52.95,391.40,53.14,.10,1.61,'786144');
 for(const [x,y] of [[387.78,52.09],[390.97,51.81]])prism(x,y,x+.154,y+.163,.105,1.50,'544637');
 band(deck,roof.map(q=>q-.11),roof,'75523d');
 b.facet(deck.map((p,i)=>row(p,i,roof)),'9c7758',true,0,.94);
 // Three actual shallow clay trays rest on this ledge. Their broken rhythm
 // leaves working room; no emissive material competes with combat telegraphs.
 for(const [x,y,w,d] of [[388.02,52.18,.63,.494],[388.73,52.21,.53,.40],[389.73,52.06,.87,.58]]){
  const box=[[x,y],[x+w,y-.047],[x+w,y+d],[x,y+d]],floor=Array(4).fill(.136);
  band(box,floor,Array(4).fill(.209),'92634d');
  b.facet(box.map((p,i)=>row(p,i,floor)),'b08666',true);
 }
}
const measuredRoads=Object.values(crossings).filter(q=>q.kiln);
// The old banks closed off the south of the kiln. Trim only their
// scenic clay against the real unloading inlet and the expanded court.
// The arch, old cold-bowl shelf and the pressure leaf keep their seats.
const workingFloors=porcelainYard.lots.flatMap(q=>courses(plat(q)))
 .filter(poly=>poly.some(([x,y])=>x>=379&&y>=33&&y<=68));
const clearTrail=kilnMasks(measuredRoads,[...['Biscuit','Flue','Vitrify'].map(n=>
 islands[n].edge.map(([x,y])=>[x+islands[n].x,y+islands[n].y])),...workingFloors]);
export function mountKilnWay(way,batch,light,parts){
 const group=new T.Group(),q=way.kiln,b=batch(),beads=[],steam={value:0};
 const kilnStone={facet:(v,c,...args)=>b.facet(v,stain(c),...args)};
 const earth=cutKilnScenery(kilnStone,clearTrail);
 const clay=light.material();clay.uniforms.bakedClay.value=q.cold?.17:.31;
 clay.uniforms.printGain={value:0};
 fireCoat(clay);
 group.name=q.kind==='vault'?'冷窑拱腹':'窑脊升道';
 buildKilnSkin(measuredRoads,q.kind,kilnStone);
 if(q.cold){
  // Same grey clay forms the visible yard edge and the back of its vault,
  // not extra detached shelves. Trim is taken against all walkable routes.
  mountainCut(earth,q.yard,yardHalf,1,[.024,.085,.15,.23,.32],[.61,1.14,1.86,1.44,.68]);
  coldWall(earth);
  dryingYard(earth);
  const wall=q.deck.slice(1,-1);
  mountainCut(earth,wall,q.half,-1,[.26,.99,1.42,1.19,.38],[1.23,1.37,1.92,1.52,.96]);
 }else{
  const fires=light.material(),jacket=batch();
  fires.uniforms.printGain={value:0};
  fires.uniforms.steam=steam;
  fireCoat(fires);
  if(fires.fragmentShader){
   fires.fragmentShader='uniform float steam;\n'+fires.fragmentShader.replace('if(wick.w>.001)',
    'if(glow>.21)c=mix(vec3(.192,.151,.128),c,steam);if(wick.w>.001)');
  }
  const shoulder=q.draft.slice(0,4);
  mountainCut(earth,shoulder,draftHalf,1,[.071,.49,.87,.274],[1.45,2.30,2.94,1.18]);
  mountainCut(earth,shoulder,draftHalf,-1,[.13,.77,1.48,.39],[.58,.88,1.57,1.91]);
  flueCrown(cutKilnScenery(jacket,clearTrail));
  const chamber=jacket.bake(fires);
  chamber.name='KilnBellows';group.add(chamber);
  // This steep shoulder ties the west loading terrace into the east hill.
  // It stays below the edges of the two actual walking strips.
  const spur=[[397.77,48.91,-.61],[401.72,48.29,.42],[405.52,50.08,.95],
    [405.91,53.38,.48],[402.55,54.03,.19],[399.52,51.9,-.72]];
  const rock=[402.7,1.18,51.10];
  for(let i=0;i<spur.length;i++){
    const a=spur[i],z=spur[(i+1)%spur.length];
    earth.facet([[a[0],a[2],a[1]],[z[0],z[2],z[1]],rock],
      i%2?'775e4c':'826851',true,0,.88+.07*cos(i));
  }
  const main=q.deck.slice(1,-1);
  mountainCut(earth,main,q.half,1,[.078,.18,.49,.86,.25],[.93,1.18,1.39,1.47,.61]);
 }
 group.add(b.bake(clay));
 const object=(id,x,y,h,yaw=0,scale=1,material=clay)=>{
  const n=parts[id].clone(true);n.position.set(x,h,y);n.rotation.y=PI*.5-yaw;n.scale.setScalar(scale);
  n.visible=true;n.traverse(o=>{if(o.isMesh)o.material=material;});
  group.add(n);return n;
 };
 let roof=null,veil=null,door=null,leaf=null,lever=null,dial=null,coldBowl=null;
 if(q.kind==='vault'){
  const mouth=kilnAt(q,12.82),end=kilnAt(q,19.08),mid=kilnAt(q,15.95);
  object('KilnPortal99',mouth.x,mouth.y,mouth.h,mouth.yaw);
  object('KilnPortal99',end.x,end.y,end.h,end.yaw,.996);
  veil=light.material();veil.uniforms.bakedClay.value=.57;veil.uniforms.printGain={value:0};veil.transparent=true;veil.depthWrite=false;
  fireCoat(veil);
  roof=object('KilnBarrel99',mid.x,mid.y,mid.h,atan2(end.y-mouth.y,end.x-mouth.x),1,veil);
  coldBowl=mountColdBowlTurn(object('KilnColdBowl99',coldBench.x,coldBench.y,coldBench.floor,-.53));
  beads.push({x:mouth.x-.41,y:mouth.y+.45,z:mouth.h+2.62,w:.51},
    {x:coldBench.x,y:coldBench.y,z:-.34,w:.49});
 }else{
  object('KilnSpineTower100',kilnTower.x,kilnTower.y,kilnTower.h-.16,kilnTower.yaw,1.03);
  door=object('KilnDraftFrame100',draftDoor.x,draftDoor.y,draftDoor.h,draftDoor.yaw);
  leaf=door.getObjectByName('KilnDraftLeaf100');
  // The model turns about local Z. The old placement presented its
  // narrow outer edge instead of its spokes to the main camera.
  lever=object('KilnDraftWheel100',draftLever.x,draftLever.y,draftLever.floor,PI*.5+.246,.86);
  dial=lever.getObjectByName('KilnDraftDial100');
  if(dial){
   const rim=light.material();
   rim.uniforms.printGain={value:0};rim.uniforms.steam=steam;
   fireCoat(rim);
   if(rim.fragmentShader)rim.fragmentShader='uniform float steam;\n'+rim.fragmentShader.replace(
    'if(wick.w>.001)','c=mix(c,vec3(.98,.683,.271)*(.783+.217*h),steam*.62);if(wick.w>.001)');
   dial.traverse(o=>{if(o.isMesh)o.material=rim;});
  }
  beads.push({x:kilnTower.x,y:kilnTower.y,z:kilnTower.h+2.51,w:.81},
   {x:draftDoor.x,y:draftDoor.y,z:draftDoor.h+1.73,w:.41});
 }
 group.userData.drawKiln=(s,f)=>{
  const common=kilnFloor(measuredRoads,s.p,.01,s.p.floor),at=common?.slug===way.slug?common:null;
  if(roof){
   const inside=at&&(at.lane==='cold'||s.p.x>391.5&&s.p.x<399.92);
   veil.uniforms.fade.value=inside?.14:1;
   // Write depth normally when seen from outside; the roof is a solid object.
   veil.depthWrite=!inside;
   roof.renderOrder=inside?2:0;
  }
  coldBowl?.draw(s,f.reduced);
  const draft=draftPhase(s),op=draft*draft*(3-2*draft);
  if(leaf)leaf.position.y=op*2.83;
  steam.value=1-op;
  if(dial)dial.rotation.z=-op*1.763;
  group.userData.receipt={kind:q.kind,foot:at?.floor??null,lane:at?.lane??null,
    roof:veil?.uniforms.fade.value??null,door:leaf?.position.y??null,draft:lever?draft:null};
  return beads;
 };
 return group;
}
