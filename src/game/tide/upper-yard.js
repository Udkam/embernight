import {areas} from '../land.js';
import {upperPieces} from './upper-craft.js';
import {buildOilCourt,buildPress,buildMillBank,buildBoom,buildBurner,buildFire,buildLens,oilState} from './oil-court.js';
import {buildHood,hoodFade,buildOilJar} from './oil-works.js';
import {oilFloorMaterial,oilTimber} from './oil-surface.js';
import {millCables,millWheel,pressHouse,wheelPin} from './press-house.js';
import {openEaves} from '../ebb/harbour-house.js';
import {millShut,press,upperYard} from './upper-yard-layout.js';
export {upperYard};

function oilLive(s,f){
 return !!(s.run&&s.tide?.voyage&&!f.wardrobe&&!f.home&&!f.river&&
  f.mode!=='title'&&(!s.cut||s.cut.name==='teeth')&&
  !(s.id==='Opera'&&!s.fight&&s.p.y<-44.77));
}

// Called after the original prop/film visibility pass. HuntWick* and the
// enamel shells share their parent. The concentric floor and four metal
// collars belong to a different mesh.
export function refitOilCourt(s,f,nodes){
 const live=oilLive(s,f);
 nodes.HuntStone.visible=nodes.HuntFoundation.visible=!live;
 if(live){
  nodes.HuntProp0.visible=nodes.HuntProp1.visible=false;
  nodes.HuntProp2.visible=nodes.HuntProp3.visible=false;
 }
 return live;
}

export function mountUpperYard(root,batch,light){
 const dry=oilTimber(light.material());
 const piece=upperPieces(root,batch,dry);
 const floor=piece('BrokenOilSlip',b=>buildOilCourt(b,areas.Hunt),oilFloorMaterial(light));
 const cowl=oilTimber(light.material());
 cowl.transparent=true;
 const flue=piece('CastingHood',buildHood,cowl);
 const pressMat=oilTimber(light.material());
 pressMat.transparent=true;
 const mill=piece('OilScrewPress',b=>buildPress(b,press),pressMat);
 const eaves=openEaves(light);
 const loft=piece('MillLoft',pressHouse,oilTimber(eaves.material),true);
 const wheel=piece('MillTideWheel',millWheel,dry,true);
 const millBank=piece('OilConduit',b=>buildMillBank(b,upperYard.lots[0].outline));
 const barrier=piece('GroveTimberBoom',buildBoom);
 const locks=[false,true].map(west=>piece(west?'MillLock':'OrchardLock',
  b=>millCables(b,areas.Hunt,west),dry,true));
 const jars=[0,1].map(i=>[0,1].map(hot=>piece('OilCask'+i+(hot?'Lit':''),b=>buildOilJar(b,hot))));
 const furnaces=areas.Hunt.walls.filter(w=>w.type==='post').map((p,i)=>{
  const mat=oilTimber(light.material());
  mat.transparent=true;
  const name=i?'DischargeGrille':'PouringFurnace';
  return {p,i,mat,body:piece(name,b=>buildBurner(b,i),mat),
   fire:piece(name+'Fire',b=>buildFire(b,i),mat),
   broken:piece(name+'Fracture',b=>buildLens(b,i,true)),
   warning:piece(name+'Aim',b=>buildLens(b,i,false))};
 });
 return (s,t,f,lights)=>{
  const c=f.center,active=oilLive(s,f);
  const near=(x,y,w,d)=>Math.abs(c.x-x)<c.w*.5+w&&Math.abs(c.z-y)<c.depth+d;
  const visible=active&&near(-43,-16,24,18);
  floor(visible);
  const crates=visible&&!f.subject?s.jars.filter(j=>j.site==='Hunt'):[];
  for(const [i,row] of jars.entries()){
   const jar=crates[i];
   for(const [hot,model] of row.entries()){
    const q=model(!!(jar&&!jar.cracked&&+jar.hot===hot));
    if(!q?.visible)continue;
    q.position.set(jar.x,0,jar.y);
    if(hot)lights.push({x:jar.x,y:jar.y,z:1.21,w:.45});
   }
  }
  const hood=flue(visible);
  if(visible){
   const p=furnaces[0].p;
   hood.position.set(p.x,0,p.y);
   cowl.uniforms.fade.value=hoodFade(s,f,p);
   cowl.depthWrite=cowl.uniforms.fade.value>.987;
  }
  const approach=active&&near(-51,3,14,10);
  const showMill=approach&&!!s.p.groveRoot;
  mill(showMill);
  loft(showMill);
  const tideWheel=wheel(showMill);
  millBank(active&&!!s.p.groveRoot&&near(-49,-7,8,16));
  if(showMill){
   eaves.update(s,f);
   tideWheel.position.set(...wheelPin);
   tideWheel.rotation.z=f.reduced?0:t*.183;
   const behind=Math.min(1,Math.max(0,(2.34-Math.abs(s.p.x+47.53))/1.13))*
    Math.min(1,Math.max(0,(1.11-s.p.y)/.914),Math.max(0,(s.p.y+5.14)/2.34));
   pressMat.uniforms.fade.value=1-.855*behind;
   pressMat.depthWrite=behind<.018;
   lights.push({x:-47.58,y:3.942,z:1.89,w:.63},{x:-55.25,y:2.78,z:2.43,w:1.36});
  }
  barrier(approach&&!s.p.groveRoot);
  for(const [i,lock] of locks.entries()){
   const q=lock(visible&&millShut(s,f)&&i===Number(!!s.p.groveRoot));
   if(!q?.visible)continue;
   const u=f.reduced?1:Math.min(1,(s.fight.timer||0)/.329);
   q.scale.y=.38+.62*(1-(1-u)**3);
  }
  for(const {p,i,mat,body,fire,broken,warning} of furnaces){
   const state=visible&&oilState(s,p,i,t,f.reduced);
   const frame=body(visible),wick=fire(!!state?.lit),split=broken(!!state?.damaged),aim=warning(!!state?.target);
   if(!visible)continue;
   mat.uniforms.fade.value=state.fade;
   mat.depthWrite=state.fade===1;
   frame.position.set(p.x,0,p.y);
   frame.rotation.z=(i?-1:1)*(.221*state.kick+(state.damaged?.118:0));
   if(state.lit){
    wick.position.set(p.x,(i?1.02:1.56)*(1-state.rise),p.y);
    wick.scale.y=state.rise;
    lights.push({x:p.x,y:p.y,z:i?1.13:1.66,w:state.strength});
   }
   if(state.damaged)split.position.set(p.x,0,p.y);
   if(state.target)aim.position.set(p.x,0,p.y);
  }
  return lights;
 };
}
