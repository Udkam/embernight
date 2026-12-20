// The drain starts on the dry west cheek of the existing drum. Its
// landing is *below* the west retaining wall, on the level foot of
// GillsToTurret. Neither the sloping bridge nor a room moves with it.
// Feather the two ends of the slope. A sharp elbow on the east ramp
// lifted the outside corner of the plank away from a planted foot.
export function rookInvert(y,x){
 const t=Math.min(1,(y-84.96)/4.19,(228.5-x)/5.3);
 return t>0?-.782*t*t*(3-2*t):0;
}
export const rookTreads=[216.38,220.67],treadY=89.6,treadWidth=.77,treadDepth=.863;

// A thin lip begins to move under the edge of the boot. Between the
// two treadles both must return home, even on the way back uphill.
export function treadPressure(p,x){
 const u=Math.max(0,Math.abs(p.x-x)-treadWidth),v=Math.max(0,Math.abs(p.y-treadY)-treadDepth);
 if(u>.3||v>.3||Math.abs((p.floor||0)-rookInvert(p.y,p.x))>.05)return 0;
 const k=Math.max(0,1-Math.hypot(u,v)/.283);
 return k*k*(3-2*k);
}
export const rookByway={
 name:'车底沟',home:'Turret',finish:'towpath',slope:rookInvert,crossStep:.31,blocks:[],holes:[],
 outline:[[208.12,81.43],[211.76,81.43],[211.76,85.41],[213.56,87.21],
  [218.58,87.21],[223.16,87.86],[225.46,89.03],[228.96,93.65],
  [230.18,94.51],[232.18,94.51],[232.18,95.82],[230.84,95.82],
  [228.11,96.75],[226.28,96.14],[222.54,91.95],[220.49,91.61],
  [216.14,92.61],[212.46,92.27],[209.62,90.24],[208.12,86.68]],
};
