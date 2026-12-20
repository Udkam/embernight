import {wharfSurface} from './wharf-survey.js';
import {mountHarbor} from './harbor-stage.js';
import {areas} from '../land.js';
import {formerWestBerth,oldRopeworkTrim,prepareTownCanopy,trimTownCanopy} from './town-clearance.js';
import {onLanding} from './harbor-handoff.js';
export const wharfLook=(s,f)=>!!s.tide&&s.run&&!f.wardrobe&&f.mode!=='title'&&onLanding(s);
export function mountWharf(scene,parts,light,batch){
 const floor=parts.WharfDeck97.clone(true),hall=parts.WharfHall97.clone(true);
 const roof=parts.WharfHallRoof97.clone(true),terrace=parts.WharfTerrace97.clone(true);
 const ropeworks=terrace.clone(true);ropeworks.name='HarborIntactRopeRack';
 ropeworks.updateMatrixWorld(true);ropeworks.traverse(o=>{if(o.isMesh)trimTownCanopy(o,oldRopeworkTrim);});
 const objects=[floor,hall,roof,terrace],matte=floor.getObjectByName('WharfQuietRefuge97');
 const finishHarbor=mountHarbor(scene,parts,light,batch);
 const raw=floor.getObjectByName('WharfStoneFoundation97');
 let berth=null,last=false,modern=false,job=null,idle=null,harborReady=false;
 // Prepare the berth during the bridge close-ups. Skipping straight to
 // play finishes precisely the same job as cutting to the receipt.
 function* traceBerth(){
  const partsToCut=[];
  parts.Houseboats?.updateWorldMatrix(true,true);
  parts.Houseboats?.traverse(o=>{if(o.isMesh)partsToCut.push(o);});
  const result=[];
  for(const o of partsToCut){
    const old=o.geometry,cleared=yield* prepareTownCanopy(o,formerWestBerth);
    if(cleared)result.push({o,old,cleared});
  }
  // The old blue gallery ramp is a single mesh with the eaves. Trim only
  // the part of the ramp already supported by the stone court, retaining
  // every approach beyond the silhouette of the original walkable area.
  const deck=hall.getObjectByName('WharfHall97Stone');
  if(deck?.isMesh){
   deck.updateWorldMatrix(true,false);
   const planes=areas.Docks.bounds.map(({x,y,nx,ny})=>[nx,0,ny,-x*nx-y*ny]);
   planes.push([0,1,0,.328],[0,-1,0,.186]);
   const old=deck.geometry,cleared=yield* prepareTownCanopy(deck,[{planes,bounds:[7,-.328,54,15,.186,66]}]);
   if(cleared){
    const {position:p,color:c}=cleared.attributes,m=deck.matrixWorld.elements;
    for(let i=0;i<p.count;i++){
     const h=m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13];
     if(h>.186||h<-.328)continue;
     const r=c.getX(i),g=c.getY(i),b=c.getZ(i);
     if(b>r*1.18)c.setXYZ(i,.107+g*.32,.107+g*.38,.088+g*.26);
     else c.setXYZ(i,r*.735,g*.664,b*.72);
    }
    result.push({o:deck,old,cleared,quay:true});
   }
  }
  return result;
 }
 function advance(){
  job??=traceBerth();
  const next=job.next();
  if(next.done){berth=next.value;job=null;}
 }
 function warm(){
  if(berth&&harborReady||idle!==null||typeof globalThis.requestIdleCallback!=='function')return;
  idle=globalThis.requestIdleCallback(deadline=>{
   idle=null;
   const start=performance.now();
   do { if(!berth)advance(); else harborReady=finishHarbor.warm(); }
   while((!berth||!harborReady)&&deadline.timeRemaining()>1.5&&performance.now()-start<6);
   if(!berth||!harborReady)warm();
  },{timeout:260});
 }
 const material=light.material();material.transparent=true;material.depthWrite=false;
 roof.traverse(m=>{if(m.isMesh)m.material=material;});
 for(const x of [...objects,ropeworks]){x.visible=false;scene.add(x);}
 return (s,t,f,pool)=>{
  if(s.cut?.name==='kindle'&&s.tide?.voyage)warm();
  const c=f.center,p=s.p,show=wharfLook(s,f)&&Math.abs(c.x)<37+c.w*.5&&Math.abs(c.z-57)<27+c.depth;
  for(const x of objects)x.visible=show;
  const rebuild=show&&s.tide.voyage;
  const wreck=!!(rebuild&&s.tide.chronicle?.modern);
  terrace.visible=show&&!rebuild;ropeworks.visible=rebuild;
  if(!!rebuild!==last||wreck!==modern){
   last=!!rebuild;
   modern=wreck;
   if(last&&idle!==null){globalThis.cancelIdleCallback(idle);idle=null;}
   if(last)while(!berth)advance();
   for(const q of berth??[])q.o.geometry=(q.quay?modern:last)?q.cleared:q.old;
  }
  if(raw)raw.visible=!rebuild;
  finishHarbor(s,t,f,rebuild,pool);
  const isPractice=!!s.tide?.pressure;
  if(parts.Levee)parts.Levee.visible=!show||isPractice;
  if(parts.BrakeFins)parts.BrakeFins.visible=!show||isPractice;
  if(matte)matte.visible=!isPractice;
  if(!show)return;
  const within=Math.abs(p.y-58.22)<2.46 && p.x>14.48 && p.x<22.79;
  material.uniforms.fade.value=within?.16:1;
  const on=wharfSurface(p,.05,p.floor);
  if(on?.id==='gallery')pool.push({x:19.6,y:57.1,z:2.38,w:.72},{x:21.1,y:61.2,z:1.35,w:.8});
  if(on?.id==='terrace')pool.push({x:-18.39,y:72.1,z:2.38,w:.8});
 };
}
