import {kilnTrace,kilnPlaces,fittingProp,flueBowlOnGrate} from './kiln-trace.js';
import {flueBowlRest} from './flue-floor.js';
import {kilnJoin} from './kiln-director.js';
import {clamp,mix,PI} from '../land.js';

export function mountKilnTrace(o,put){
 const own=(p)=>[p.x-o.x,p.y-o.y];
 if(o.id==='Flue'){
   const b=flueBowlRest,piece=put('KilnOxHalfBowl63',...own(kilnPlaces.grate),1,b.yaw,b.height);
   piece.rotation.set(b.pitch,b.yaw,b.roll,'YXZ');
   return (s,frame)=>{piece.visible=flueBowlOnGrate(s,frame);};
 }
 if(o.id!=='Shardgate')return ()=>{};
 const [x,z]=fittingProp,seat=put('KilnFittingStand65',x,z);
 const piece=put('KilnOxHalfBowl63',x,z-.08,1,PI,.979);
 const band=seat.getObjectByName('KilnJoinedGold65');
 const clampTool=seat.getObjectByName('KilnStaple65'),rest=clampTool?.position.clone();
 const marks=['Rinse','Staple','Seal'].map(k=>seat.getObjectByName('Kiln'+k+'Mark65'));
 return (s,frame)=>{
   const k=kilnTrace(s),close=s.id===o.id&&s.cut?.name===kilnJoin;
   const elapsed=close?s.cut.elapsed:Infinity;
   const u=frame.reduced?1:clamp((elapsed-.144)/.821),smooth=u*u*(3-2*u);
   piece.visible=k==='fitted';
   piece.position.set(x+.386*(1-smooth),.979+.214*Math.sin(PI*u),mix(z+.771,z-.08,smooth));
   piece.rotation.set(.144*(1-smooth),PI+.67*(1-smooth),.182*(1-smooth),'YXZ');
   // The fragments settle into their socket before washing. Gold is only
   // visible when the existing little clamp reaches the seam, not on entry.
   const smooth01=v=>{const n=clamp(v);return n*n*(3-2*n);};
   const contact=1.917,join=close&&!frame.reduced;
   const grip=join?smooth01((elapsed-1.69)/(contact-1.69))*(1-smooth01((elapsed-2.04)/.24)):0;
   if(rest)clampTool.position.set(rest.x,rest.y+.124*grip+.286*Math.sin(PI*grip),
     mix(rest.z,.073,grip));
   band.visible=k==='fitted'&&(!join||elapsed>=contact);
   for(let i=0;i<marks.length;i++)if(marks[i])marks[i].visible=k==='fitted'&&close&&
     (frame.reduced?i===2:elapsed>=1.186+i*.514&&elapsed<1.754+i*.514);
 };
}
