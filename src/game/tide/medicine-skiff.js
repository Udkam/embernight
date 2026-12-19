// The deck sits in the water slot between the houseboat's overhang and
// the main bridge. Both ramps meet an existing, level walking surface.
// At the south lip the quay runs diagonally from (-2.57,41.62) to
// (-5.33,43.14). Keep the end of the ramp flush along the entire seam.
const unit=x=>Math.max(0,Math.min(1,x));
export const skiffNorth=40.02, skiffSouth=44.04;
export const skiffLatch=Object.freeze({left:-5.34,right:-3.68,y:40.66});
const outcomes=new Set(['return','evade','brake','hit']);
export function skiffReady(s){
 const t=s.tide;
 return !!(t?.voyage&&t.chronicle?.modern&&t.ledger?.pier&&!t.pressure&&outcomes.has(t.drop));
}

// Like the Grove bank, this capability is derived from actual events. It
// must survive a reload, but must never be granted by a field in a save.
export function applySkiffAccess(s){
 const ready=skiffReady(s);
 if(!!s.p.skiff!==ready)
  Object.defineProperty(s.p,'skiff',{value:ready,writable:true,configurable:true,enumerable:false});
}
export function skiffSection(y){
 const bend=unit((y-40.55)/1.73);
 const center=-4.55-.53*bend;
 const half=.89+.14*bend;
 return {center,half};
}

export function skiffFloor(x,y){
 const shore=41.62+(-x-2.57)*1.52/2.76;
 const depth=unit(Math.min((y-40.81)/1.04,(shore-y)/1.02));
 return depth?-.58*depth:0;
}

export function skiffFoot(p,r,floor){
 if(p.y<skiffNorth||p.y>skiffSouth||p.x< -6.12||p.x> -3.64)return null;
 const {center,half}=skiffSection(p.y);
 if(Math.abs(p.x-center)+r>half)return null;
 const level=skiffFloor(p.x,p.y);
 return Math.abs(level-floor)<.35?{id:'medicineSkiff',floor:level}:null;
}
