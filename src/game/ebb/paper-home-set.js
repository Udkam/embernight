import {paperHomeRoom,paperHomeAt,paperCourtyard,paperRack,paperRoutes,paperStations,paperDesk,springReplyOffset} from './paper-home-layout.js';
import {paperLand,paperHanded,paperReceiver} from './paper-home.js';
import {clamp,mix,sin,PI} from '../land.js';

const senderScale=.93;
const duration=.71;
const names={return:'EavesLowCradle',archive:'EavesTallWindow'};

function install(key,put,xy,scale,yaw){
 const box=put(names[key],...xy,scale,yaw);
 const slip=put('EavesCarriedSlip',...xy,.84,yaw);
 const pieces=['CradleSlide','CradleEmber','WindowLeafL','WindowLeafR','WindowEmber']
  .map(k=>box.getObjectByName('Eaves'+k));
 return {box,slip,pieces,key,at:xy,scale,yaw,trayZ:pieces[0]?.position.z};
}
function animate(q,open,k,placed){
 const [tray,wick,left,right,lens]=q.pieces;
 const {box,slip,at,scale,yaw}=q;
 if(tray){tray.rotation.x=.652*(1-open);tray.position.z=q.trayZ+.041*open;}
 if(wick)wick.visible=open>.67;
 if(left)left.rotation.y=-1.021*open;
 if(right)right.rotation.y=1.021*open;
 if(lens)lens.visible=open>.67;
 slip.visible=placed;
 const high=q.key==='archive';
 slip.position.set(at[0]+.065*Math.sin(yaw),(high?1.11:.556)*scale+.024,at[1]-(high?.16:.09)*Math.cos(yaw));
 slip.rotation.set(high?-.95:.227,yaw+(k===q.key?.053:0),high?-.12:0,'YXZ');
}
function smooth(n){return n*n*(3-2*n);}

// Match teaching objects, landing glyph and receiving props to the same
// surveyed branch. Only the small transfer gesture is transient; a restored
// checkpoint after the handoff shows the paper already at its chosen place.
export function mountPaperHome(o,put){
 if(o.id!==paperHomeRoom){
   const kind=Object.keys(paperRoutes).find(k=>paperRoutes[k].to===o.id);
   if(!kind)return ()=>{};
   const item=install(kind,put,paperStations[kind].recipient,.89,paperStations[kind].yaw-.372);
   const {box,slip}=item;
   let observed=false,prior=false,start=-Infinity;
   return (s,t,f)=>{
     const chosen=paperLand(s)===kind,handed=chosen&&paperHanded(s)===kind;
     const here=s.id===o.id&&!f.wardrobe&&!s.cut;
     if(!here)observed=false;
     else if(!observed){prior=handed;start=-Infinity;observed=true;}
     else if(handed!==prior&&!s.panel){prior=handed;start=handed?s.now:-Infinity;}
     const accepted=handed&&(!here||!s.panel||prior);
     const slide=accepted&&here&&!f.reduced&&!s.panel?smooth(clamp(1-(s.now-start)/.48)):0;
     box.visible=chosen;
     animate(item,accepted?1-slide*.29:chosen?.47:0,chosen?kind:null,accepted);
     if(accepted){
       // Seat this same sheet on the lip and let it settle into the existing
       // cradle/window once. A reload shows the completed pose, not a replay.
       slip.position.x-=sin(item.yaw)*.34*slide;
       slip.position.y+=.16*slide;
       slip.position.z+=Math.cos(item.yaw)*.34*slide;
       slip.rotation.z+=.203-.203*slide;
     }
   };
 }
 const beam=put('NameEavesArch',.191,-4.781,1.049,-.134,.021);
 const rack=put('NameEavesRack',paperRack.x,paperRack.y,1.042,-.262,.033);
 paperCourtyard.forEach(([x,y],i)=>put('NameEavesMarker',x,y,.73+(i%2)*.071,i*.174));
 const branches=Object.fromEntries(Object.entries(paperStations).map(([k,p])=>[k,install(k,put,p.desk,senderScale,p.yaw)]));
 const flight=put('EavesCarriedSlip',paperRack.x,paperRack.y,1.06,-.262,.85);
 flight.visible=false;
 const flap=rack.getObjectByName('PaperRackFlap'),strap=beam.getObjectByName('HangingName');
 let observed=false,prior=null,start=-Infinity;
 return (s,t,f)=>{
   const k=paperLand(s)||null,here=s.id===o.id&&!f.wardrobe&&!s.cut;
   if(!here)observed=false;
   else if(!observed){prior=k;start=-Infinity;observed=true;}
   else if(k!==prior&&!s.panel){start=s.now;prior=k;}
   const sent=paperHanded(s)===k;
   const sending=!!(k&&!sent&&here&&!f.reduced&&!s.panel&&s.now-start<duration);
   const progress=sending?clamp((s.now-start)/duration):1;
   const phase=smooth(progress),active=branches[k];
   for(const [key,item] of Object.entries(branches)){
     const chosen=k===key;
     animate(item,chosen?Math.max(.12,phase):0,k,chosen&&!sent&&!sending&&(!s.panel||prior===k));
   }
   if(flap){flap.visible=!k||s.panel&&prior!==k;flap.rotation.x=-.351;}
   if(strap)strap.rotation.x=f.reduced?0:.078*sin(t*1.751);
   flight.visible=!!(sending&&active);
   if(sending&&active){
     const [x,y]=active.at,key=active.key;
     const z=key==='archive'?.958:.59,hop=sin(phase*PI);
     flight.position.set(mix(paperRack.x,x,phase),mix(.802,z,phase)+hop*.78,mix(paperRack.y,y,phase)+hop*.62);
     flight.rotation.set(mix(-.258,key==='archive'?-.95:.227,phase),mix(-.262,active.yaw,phase),hop*.314,'YXZ');
   }
 };
}
export function paperEavesGlow(s){
 if(s.fight||s.panel||s.cut)return null;
 const row=paperReceiver(s);
 if(s.spring&&row){
  const [x,z]=springReplyOffset[row.key];
  return {x:row.pos.x+x,y:row.pos.y+z,z:row.key==='archive'?.941:.317,w:row.done?.746:.513};
 }
 if(row)return {...row.pos,z:row.key==='archive'?1.057:.734,w:row.done?1.32:.894};
 const key=paperLand(s);
 if(s.id!==paperHomeRoom||!paperStations[key])return null;
 if(s.spring)return null;
 const [x,y]=paperDesk(s,key);
 return {x:paperHomeAt[0]+x,y:paperHomeAt[1]+y,z:.92,w:1.391};
}
