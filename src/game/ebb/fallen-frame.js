import {clamp} from '../land.js';

const {min,max,sin,cos}=Math;

// On the south beach the nearest opponent is often the diving comet.
// The second attacker is a hovering mirror whose upper wing is higher
// than a standing fighter. Include it without pulling the view along the
// whole 13m trace or toward the departing comet after it has passed.
export function beachFrame(s,ratio,home,touch=false,reduced=false){
 if(s.id!=='Dust'||!s.fight||s.cut||s.death||s.tide?.relaying||s.tide?.turn)return home;
 const portrait=ratio<.928,tilt=sin(home.phi),rise=cos(home.phi),p=s.p;
 const shift=touch?(portrait?1.853:.094):-.381;
 let left=p.x-1.14,right=p.x+1.14,top=p.y*tilt-1.62*rise,bottom=p.y*tilt+.675*rise;
 let count=0;
 for(const e of s.enemies){
  if(!e.hp||e.targetable===false)continue;
  count++;
  // Fixed envelopes also work with reduced motion and frozen frames:
  // flapping wings and recoil do not move the camera a second time.
  const h=e.model==='Lens'?3.49:e.model==='Comet'?3.27:2.39;
  left=min(left,e.x-1.13);right=max(right,e.x+1.13);
  top=min(top,e.y*tilt-(h-.675)*rise);bottom=max(bottom,e.y*tilt+.675*rise);
 }
 if(!count)return home;
 const side=.443,up=portrait?.284:.378,down=portrait?.278:.307;
 const span=max((right-left)/(2*side),(bottom-top)*ratio/(up+down));
 const w=min(home.w*(reduced?1.224:1.357),max(home.w,span));
 const focus=(x,a,b,step)=>x+clamp((a<=b?clamp(x,a,b):(a+b)*.5)-x,-step,step);
 const x=focus(home.x,right-w*side,left+w*side,2.47);
 const z=focus(home.z,(bottom-w*down/ratio)/tilt-shift,(top+w*up/ratio)/tilt-shift,3.32);
 return {x,z,phi:home.phi,w};
}
