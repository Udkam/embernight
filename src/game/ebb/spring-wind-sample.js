// World X/Z and simulation seconds. The field's GPU grass and the
// traveller's ears sample the same eastbound front, independently of FPS.
export const windX=.936,windZ=-.352;
export function windFieldGust(x,z,t){
 const a=x-195,b=z+146.8;
 return (.5+.5*Math.cos(.61*a-.23*b-1.86*t+.55*Math.sin(.88*b-.71*t)))**2;
}
