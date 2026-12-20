import {islands} from './delta.js';
import {ebbEstuarySurface} from './depth.js';
import {lunarFront} from './eclipse-tide.js';

export const bowl={x:12.238,z:9.964,floor:-4.43};
const site=islands.Umbra;
export const basinUV=`vec2(${bowl.x},${bowl.z})`;
// Never draw the rounded cap or skirt of a road over the sunken town.
// Its physics still run into the floor, continuous with the bridge.
export function openWaterEdge(x,y){
 return (Math.hypot((x-site.x)/bowl.x,(y-site.y)/bowl.z)-1.054)*bowl.z;
}
// The street has its own floor and retaining wall. Clip just the lower
// town's sea below the opening. All other stage water shares this shader.
export const poolCut=`
 if(abs(loc.y-(${ebbEstuarySurface}))<.01&&abs(v.x-${site.x})<12.5){
   vec2 aperture=(v-vec2(${site.x},${site.y}))/${basinUV};
   if(dot(aperture,aperture)<1.021)discard;
 }
`;

const {cos,sin}=Math;
export function shadowOnGlass(s){
 const z=lunarFront(s.id,s.fight?.strokes||[]);
 if(!z)return null;
 return {axis:[cos(z.a),sin(z.a),cos(z.reach),z.r],
  origin:[z.x-site.x,z.y-site.y],fallen:z.t>=z.wind};
}

// The face is pitched towards the dry side. Its lowest shard runs into
// the water outside the usable lip, not through the route to the quay.
export const plateRadius=5.646;
export const plateHub=[-4.506,.326,-16.373];
const bearing=.134,lift=1.067;
export const wide=[cos(bearing),0,sin(bearing)];
export const high=[sin(bearing)*cos(lift),sin(lift),-cos(bearing)*cos(lift)];
const normal=[-sin(bearing)*sin(lift),cos(lift),cos(bearing)*sin(lift)];
export const platePoint=(u,v,d=0)=>plateHub.map((a,i)=>a+wide[i]*u+high[i]*v+normal[i]*d);

const lamps=new WeakMap();
export function streetLit(s){
 lamps.set(s,{hero:s.p,at:s.now});
}
export function carriedLight(s,reduced){
 const event=lamps.get(s);
 if(reduced||!event||event.hero!==s.p||event.at>s.now)return 1;
 return Math.min(1,(s.now-event.at)/2.16);
}
