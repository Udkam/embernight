import {clamp,mix} from '../land.js';
import {axleOffer,sightOfBank,bankReceiver} from './bank-cues.js';

const {min,max,abs,sin,cos,hypot}=Math;
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const inside=(u,start,end,lip)=>ease((u-start)/lip)*ease((end-u)/lip);

// The launder, the crown of the mill and the low wheel read from different
// directions. Blend the shots from absolute ground coordinates so turning,
// brushing a district boundary or stopping to listen never turns the camera.
export function potterView(s,ratio,home,touch,reduced){
 const {p}=s;
 if(!p||s.cut||s.death||s.tide?.relaying||s.tide?.turn||p.x<335||p.x>406||p.y<1||p.y>42)return home;
 const portrait=ratio<.928;
 let {x,z,phi,theta,w}=home;
 if(s.fight){
   if(!['Silt','Spin'].includes(s.id))return home;
   const spin=s.id==='Spin';
   const hinge=spin&&sightOfBank(s);
   const tow=hinge&&axleOffer(s);
   const hatch=tow?.points?.[2]||(hinge?.opening&&s.fight.timer-hinge.doorAt<.72&&bankReceiver(s));
   const weight=spin?.81:.864;
   const angle=portrait?(spin?.93:.891):(spin?.849:.701);
   phi=mix(phi,angle,reduced?.28:weight);
   // Keep the ends of the active attack sector inside the frame. Never
   // chase a fast shard or a vertical hop with the camera.
   const shift=touch?(portrait?1.853:.094):-.381;
   let l=p.x-1.64,r=p.x+1.64,hi=p.y-1.69,low=p.y+.98;
   for(const e of s.enemies||[]){
    if(e.hp<=0||e.targetable===false)continue;
    const sweep=e.attack?.id==='potTurn'?4.344:e.model==='Wheel'?2.637:1.917;
    l=min(l,e.x-sweep);r=max(r,e.x+sweep);
    hi=min(hi,e.y-sweep-.37);low=max(low,e.y+sweep);
   }
   if(hatch){
    // The player's recoil and the cart's new destination diverge by
    // almost fifteen metres. Frame the action before the wheel accelerates.
    for(const node of tow?.points||[hatch]){
     l=min(l,node.x-1.41);r=max(r,node.x+1.705);
     hi=min(hi,node.y-1.27);low=max(low,node.y+1.27);
    }
   }
   const up=portrait?.298:.362,down=portrait?.277:.327;
   const amount=sin(phi),level=cos(phi);
   const need=max((r-l)/.855,((low-hi)*amount+2.477*level)*ratio/(up+down));
   w=clamp(need,home.w*(portrait?1.008:1.046),home.w*(hatch&&portrait?1.51:1.206));
   const shiftY=(low+.568*level/amount-down*w/(ratio*amount))-shift;
   const frameY=(hi-1.909*level/amount+up*w/(ratio*amount))-shift;
   const aim=(q,a,b,delta)=>q+clamp((a<=b?clamp(q,a,b):(a+b)*.5)-q,-delta,delta);
   z=aim(z-(portrait?.17:.78),shiftY,frameY,2.23);
   x=aim(x,r-.426*w,l+.426*w,hatch?8.13:1.87);
   if(hatch)x=clamp(x,p.x-.358*w,p.x+.358*w);
   return {x,z,phi,w,theta};
 }
 if(reduced)return home;
 const wet=inside(p.x,335,367,8)*inside(p.y,4.2,29.7,7.34);
 const wheel=inside(p.x,357,387,10)*inside(p.y,-2.53,22.9,6.401);
 const shed=inside(p.x,377,406,8)*inside(p.y,2.4,29.08,6.72);
 const tread=inside(p.y,15.3,41.04,7.63)*ease((11.6-abs(p.x-373.257))/8.46);
 const rim=ease((12.352-p.y)/6.16);
 const aim=(weight,u,y,pitch,turn,wide,high)=>{
   z=mix(z,p.y+y*(portrait?.87:1),weight);
   x=mix(x,p.x+u*(portrait?.574:1),weight);
   w=mix(w,portrait?max(13.576,ratio*high):max(.896*wide,ratio*wide*.568),weight);
   phi=mix(phi,pitch+(portrait?.127:0),weight);
   theta=mix(theta,turn*(portrait?.641:1),weight);
 };
 aim(wet,1.345,-1.676,.614,-.141,26.496,31.483);
 aim(wheel,.707,-1.314+rim*3.473,.585+(portrait?.532:.652)*rim,.194-.273*rim,26.081,32.12);
 const near=ease((8.2-hypot(p.x-387.988,p.y-12.313))/6.61);
 aim(shed,.17,-1.834,.694-.121*near,-.204+.12*near,25.116-3.837*near,30.361);
 aim(tread,.412,1.684,.61,.178,23.782,29.491);
 return {x,z,phi,theta,w};
}
