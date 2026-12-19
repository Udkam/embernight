import {openEaves} from '../ebb/harbour-house.js';
import {soak} from '../shore-pigment.js';
import {marketFinish,tideSlot} from './haven-finish.js';
import {marketMask} from './haven-refit.js';
import {mountSupper} from './haven-supper.js';
import {havenStone,havenDeck,lockWater,streetSpan,pannierPlanks,northernBasin,towWalk} from './haven-paving.js';
import {basinHouses,basketScale,chainBed,emptySieve,sieveLoad,
 receivingSling,houseRopes,slingSocket} from './haven-berth.js';
import {mooringHeel,sailcloth,stoveBody,stoveLantern} from './haven-hearth.js';

export function mountHaven(piece,parts,light){
 if(!parts?.Market)return ()=>{};
 const front=openEaves(light),stone=marketFinish(light.material()),plank=marketFinish(light.material(),true);
 const tide=tideSlot(light.material());
 const block=(name,fn,mat=front.material)=>piece(name,fn,mat,true);
 const quay=piece('HavenSteps',b=>{havenStone(b);northernBasin(b);},stone);
 const deck=piece('HavenSlip',havenDeck,plank);
 const water=piece('HavenLockWater',lockWater,tide);
 const porch=piece('HavenEntrance',b=>streetSpan(b,5),plank);
 const orchard=piece('HavenGroveWalk',b=>streetSpan(b,8),plank);
 const landing=piece('HavenPanniers',pannierPlanks,plank);
 const loft=piece('HavenLoft',b=>towWalk(b,'Loft'),plank);
 const dyke=piece('HavenDyke',b=>towWalk(b,'Dyke'),plank);
 const station=block('HavenScale',basketScale),home=block('HavenRiceHouse',basinHouses);
 const sling=block('HavenSling',receivingSling),ropes=block('HavenTackle',houseRopes);
 const load=block('HavenSieveLoad',sieveLoad);
 const gear=block('HavenHaul',b=>{chainBed(b);mooringHeel(b);emptySieve(b);});
 const cloth=block('HavenSail',sailcloth);
 const fire=block('HavenStove',stoveBody);
 const supper=mountSupper(piece,parts,light,light.material());
 const legacy=[parts.Broth,parts.TeaVeil,parts.SilkRow,parts.PierLoft_skin,parts.PierDyke_skin].filter(Boolean);
 const original=legacy.map(o=>o.visible);
 let last=false;
 return (s,t,f,lights)=>{
  const mask=marketMask(s,f),modern=!!(mask&1),c=f.center;
  const near=(x,y,w,d)=>Math.abs(c.x-x)<c.w/2+w&&Math.abs(c.z-y)<c.depth+d;
  if(last!==modern){
   for(const [i,o] of legacy.entries())o.visible=!modern&&original[i];
   last=modern;
  }
  const west=!!(mask&2)&&near(-17.93,8.77,9.82,8.28);
  const cargo=west&&s.p.groveRoot;
  const live=modern&&parts.Market.visible;
  const toWell=modern&&parts.PierLoft.visible;
  const toDyke=modern&&parts.PierDyke.visible;
  const south=modern&&near(0,14.5,4,8.71);
  if(live||west||south||toWell||toDyke){soak();front.update(s,f);}
  quay(live);deck(live);water(live);home(live);cloth(live);gear(live);fire(live);
  load(live&&s.tide.route!=='turn');
  supper(s,f,live);
  porch(south);orchard(west);landing(cargo);station(cargo);
  loft(toWell);dyke(toDyke);
  const tray=sling(live),lines=ropes(live);
  if(!live)return;
  const now=f.reduced?0:s.now;
  tide.uniforms.lockTime.value=now;
  const y=.392+.533*Math.sin(now*.729-.369);
  const [u,h,v]=slingSocket;
  tray.position.set(u,y,v);tray.rotation.y=.307;
  lines.position.set(u,y+1.486,v);lines.rotation.y=.307;lines.scale.y=h-y-1.486;
  const [x,z,y0]=stoveLantern;
  if(near(0,0,3.2,6.9))lights.unshift({x,y:y0,z,w:1.453});
 };
}
