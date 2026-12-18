import {dawnWork,dawnMount,dawnState} from './market-dawn.js';
import {dist,sin,PI,mix} from '../land.js';

// The four original prop bottoms are not coplanar. Seat each on the
// original pull tray, not at a common display pivot beyond its lip.
const seats={letgo:[-.3537,.567],remember:[-.3235,.574],answer:[-.367,.597],home:[-.3298,.588]};

export function mountDawnMarket(scene,parts){
 const frame=parts.MarketDawnHatch.clone(true),leaf=frame.getObjectByName('MarketDawnCorniceDoor');
 const tray=frame.getObjectByName('MarketDawnPullTray');
 frame.position.set(dawnMount.x,dawnMount.z,dawnMount.y);
 frame.rotation.y=-.197;frame.visible=false;scene.add(frame);
 const marks=Object.entries(dawnWork).map(([id,q])=>{
   const p=parts[q.asset].clone(true);
   p.visible=false;frame.add(p);
   return {id,p};
 });
 return (s,_,f,lights)=>{
   const d=dawnState(s,f.reduced),shown=d&&f.mode!=='title'&&!f.wardrobe;
   frame.visible=!!shown;
   if(!shown)return;
   const m=d.f;
   // Past horizontal, not across the insert: from the play camera the
   // leaf clears the four distinctive silhouettes instead of masking them.
   leaf.rotation.x=-m*2.231;
   tray.position.z=mix(.19,.584,m);
   for(const {id,p} of marks){
     p.visible=id===d.key&&m>.083;
     if(!p.visible)continue;
     const [height,depth]=seats[id];
     p.position.y=mix(.219,height,m)+.098*sin(PI*m);
     p.position.z=tray.position.z+mix(-.352,depth-.584,m);
     p.rotation.x=id==='home'?PI*(1-m):id==='remember'?-.983*(1-m):-.351*(1-m);
     p.rotation.z=id==='letgo'?-.473*(1-m):id==='answer'?.27*(sin(PI*m)):0;
   }
   if(dist(s.p,dawnMount)<11){
     lights.unshift({x:dawnMount.x+.281,y:dawnMount.y+.666,z:dawnMount.z+.62,w:.794+.49*m});
   }
 };
}
