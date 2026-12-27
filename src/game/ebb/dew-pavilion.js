import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {carpentry,frame,stain} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {mountDewCopy} from './dew-copy-set.js';
import {mountPaperHome} from './paper-home-set.js';
import {mountKeepsake} from './spring-keepsake.js';
import {bankExit} from './bank-layout.js';
import {sightOfBank} from './bank-cues.js';
import {riverWall,bankSeats,drownedMat,washLips} from './dew-sill.js';
import {buildDewSill} from './spring-field-sill.js';
import {writingWing,pleatedShade} from './dew-canopy.js';
import {springWritingWing,springShade} from './spring-dew-canopy.js';
import {paperLand} from './paper-home.js';
import {writingStones,washedTimber} from './dew-inkwash.js';
import {setDewWash} from './dew-inlet.js';

// A shallow sliding shutter is passable before, during and after the
// fight. No box appears in the path of a player retrieving the coins.
export function dewShutter(s){
 const a=s.tide.arc;
 const open=a.openedBanks?.includes('Dewfall');
 const taken=a.bankFinds?.includes('Dewfall');
 const battle=s.id==='Dewfall'&&s.fight;
 const q=battle&&sightOfBank(s);
 if(!q)return {lift:open?1:0,coin:!!(open&&!taken&&!battle)};
 if(!q.opening)return {lift:0,coin:false};
 return {lift:1,coin:!taken};
}

function flowerHatch(batch,add,surface){
 const body=batch(),leaf=batch(),coins=batch();
 const base=carpentry(body),cover=carpentry(leaf),gold=carpentry(coins);
 const [x,y]=bankExit.bloom;
 const table=frame(x,.034,y,-.241);
 const slab=(a,h=0)=>[table(-a,h,-.47),table(a,h,-.47),table(a,h,.47),table(-a,h,.47)];
 base.face(slab(.779),'201c1d');
 for(const s of [-1,1]){
  base.beam(table(-.739,.034,s*.463),table(.739,.034,s*.463),.171,.059,'936844');
  base.beam(table(s*.743,.029,-.536),table(s*.743,.029,.536),.094,.057,'56321d');
 }
 for(const u of [-.33,.082,.238]){
  const coin=frame(...table(u,.019,.141*Math.sin(u*7)));
  gold.lathe(coin,[[0,.078],[.034,.116,'9b5e22'],[.046,.092,'e6af51',.14]],7);
 }
 for(const j of [-2,-1,0,1,2]){
  const z=j*.156;
  cover.beam([-.008,.054,z],[.698,.054,z],.138,.062,j%2?'76583f':'684c36');
 }
 cover.beam([.046,.094,-.384],[.046,.094,.384],.084,.024,'b39657');
 cover.face([[.048,.111,0],[.244,.12,-.173],[.468,.118,0],[.222,.118,.179]],'987341');
 cover.face([[.134,.125,0],[.244,.126,-.088],[.365,.127,0],[.236,.126,.095]],'463544');
 add(body.bake(surface),'InkDrain');
 const coin=add(coins.bake(surface),'PetalReturn');
 const slides=[-1,1].map(s=>{
  const lid=add(leaf.bake(surface),'WovenShutter'+s);
  lid.rotation.y=.241+(s<0?Math.PI:0);
  return {lid,s};
 });
 let was,owner,opening;
 return (state,f)=>{
  const show=dewShutter(state),lift=show.lift;
  if(owner!==state||state.id!=='Dewfall'||!lift||state.now<opening){opening=undefined;was=undefined;}
  if(was===0&&lift)opening=state.now;
  const progress=f.reduced||opening==null?lift:Math.min(1,(state.now-opening)/.263);
  coin.visible=show.coin;
  for(const {lid,s}of slides)lid.position.set(...table(s*(progress*progress*(3-2*progress)*.642),0,0));
  was=lift;
  owner=state;
 };
}

export function mountDewPavilion(o,batch,light,parts,note,spring=false){
 const group=new Group(),shade=openEaves(light),pinned=openEaves(light);
 const flutter={value:0};
 pinned.material.uniforms.pageWind=flutter;
 if(pinned.material.vertexShader)pinned.material.vertexShader='uniform float pageWind;\n'+
  pinned.material.vertexShader.replace('world = q.xyz;',`
   float hem=clamp(3.535+.022*(position.x-7.165)-position.y,0.,1.);
   q.z+=pageWind*hem*hem*(.69+.31*sin(1.942*position.x));
   world = q.xyz;`);
 group.position.set(o.x,0,o.y);
 const floor=writingStones(light.material()),surface=light.material(),wood=washedTimber(light.material());
 surface.uniforms.printGain={value:0};
 const add=(node,name,flat=false)=>{
  if(name)node.name=name;
  if(flat)node.layers.set(paintOnlyLayer);
  group.add(node);return node;
 };
 const put=(id,x,z,scale=1,yaw=0,height=0)=>{
  const item=parts[id].clone(true);item.visible=true;
  item.position.set(x,height,z);item.rotation.y=yaw;item.scale.setScalar(scale);
  item.traverse(q=>{if(q.isMesh)q.material=surface;});
  return add(item);
 };
 const bed=batch(),sill=batch(),bench=batch(),wing=batch(),sheets=batch();
 bed.cap(o.edge,.004,stain('504639'));washLips(bed);
 if(spring)buildDewSill(o,sill);
 else{riverWall(o,sill);drownedMat(sill);}
 bankSeats(o,bench);
 (spring?springWritingWing:writingWing)(wing,sheets);
 add(bed.bake(floor),'WritingSlate',true);
 add(sill.bake(wood),'WashedCrib');
 add(bench.bake(shade.material),'LivingFeet');
 add(wing.bake(shade.material),'DewAwning');
 add(sheets.bake(pinned.material),'DewRail');
 const roofs=[false,true].map(folded=>{
  const section=batch();(spring?springShade:pleatedShade)(section,folded);
  return add(section.bake(shade.material),folded?'TiedPaper':'PaperRoof');
 });
 const drawHatch=flowerHatch(batch,add,surface),copy=mountDewCopy(o,put,note);
 const receive=spring?mountKeepsake(o,batch,surface,group,'return'):mountPaperHome(o,put);
 const sheet={x:note.x-1.34,y:note.y-1.25,z:1.443,w:.41};
 const pocket={x:o.x+bankExit.bloom[0],y:o.y+bankExit.bloom[1],z:.251,w:.57};
 const lamps=[sheet];
 return {group,lamps,draw(s,t,f){
  shade.update(s,f);pinned.update(s,f);
  roofs[1].visible=paperLand(s)==='return';
  roofs[0].visible=!roofs[1].visible;
  const writing=copy(s,f);
  receive(s,t,f);drawHatch(s,f);
  const duel=s.id===o.id&&!!s.fight;
  flutter.value=f.reduced||duel?0:.037*Math.sin(s.now*1.525)+.164*Math.sin(Math.PI*(writing||0));
  setDewWash(floor,s,f.reduced,writing);
  sheet.w=duel?.136:writing?.694:.912;
  lamps.length=1;
  if(!duel&&dewShutter(s).coin)lamps.push(pocket);
 }};
}
