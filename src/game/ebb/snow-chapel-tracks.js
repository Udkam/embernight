import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile,surveyWay} from './graded-path.js';
import {stain} from './festival-joinery.js';
import {chapelPaint} from './snow-chapel-paint.js';
import {roofLanding} from './snow-chapel-roof.js';

const {sin,min}=Math;
const high='MuzzleToCrystal',low='SnowdriftToCrystal',roof='RoofLanding';
export const chapelTrack=way=>way.slug===high||way.slug===low||way.slug===roof;

// Each section starts on the old collision edge. The next two values
// describe the sculpted crown; a lower break takes the ice into water.
export function iceCut(b,sections,level=()=>0){
 const rows=sections.map(([x,z,top,u,v],i)=>{
  const ground=level(x,z),d=sin(7.31*x+z*.49),f=min(ground+.037,top-.029);
  const at=(k,h)=>[x+u*k,h,z+v*k];
  return [at(0,-2.156),at(.007,f-.091),at(.061+.029*d,f+.22*(top-f)),
   at(.171-.051*d,f+(.72+d*.147)*(top-f)),at(.37+d*.078,top-.093),
   at(.605+d*.108,top+.067*d),at(1,top-.183),at(1.18,-2.32)];
 });
 const shades=['193235','325c60','52777b','638687','a3b8b6','8fa6a6','3d5558'];
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],n=rows[j];
  for(let k=0;k<shades.length;k++){
   const tone=.914+.105*sin(j*3.718+k*.883);
   b.facet([a[k],n[k],n[k+1],a[k+1]],stain(shades[k]),true,0,tone);
  }
 }
 for(const row of [rows[0],rows.at(-1)])b.facet(row,stain('3d5658'),false);
}

function mouth(b,cloister,sample){
 if(!cloister){
  iceCut(b,[[315.95,116.03,.173,.58,.327],[316.09,116.91,.813,1.46,-.116],
   [316.31,117.98,1.386,1.86,-.786],[316.54,118.76,1.062,1.91,-.963],
   [317.19,119.49,.55,1.63,-.71],[317.68,120.06,.25,1.17,-.64]]);
  iceCut(b,[[311.18,117.57,.208,-.84,.13],[311.3,118.36,1.461,-2.583,.403],
   [311.54,119.76,1.728,-3.206,-.117],[311.99,120.76,.347,-2.19,-.224]]);
  return;
 }
 // A high blue fracture shelters the inner wall. The opposite lip is
 // eroded nearly to the water, exposing the suspended ice on descent.
 iceCut(b,[[336.84,108.14,.18,-1.22,-.23],[335.62,109.54,.74,-2.61,-.832],
  [334.53,110.98,1.344,-3.76,-.614],[333.49,112.36,1.906,-4.833,-1.79],
  [332.76,113.22,2.283,-5.22,-2.81],[331.52,114.69,1.881,-4.781,-2.449],
  [330.68,116.02,1.216,-3.36,-1.877],[329.76,117.72,.894,-2.68,-.93],
  [328.71,119.51,.251,-1.92,-.758]],sample);
 iceCut(b,[[341.32,110.89,.24,1.2,.09],[340.71,112.18,.41,1.8,.47],
  [339.59,114.46,.29,2.3,.826],[338.84,115.971,-.18,1.7,1.04],
  [337.97,117.64,-.374,1.12,.462],[337.34,118.51,-.072,1.614,.604],
  [336.48,119.79,.378,1.97,.522],[336.04,120.61,.186,1.145,.314]],sample);
}
export function mountChapelTrack(way,batch,light){
 if(way.slug===roof)return roofLanding(way,batch,light);
 const cloister=way.slug===low;
 const plan=way.winter||surveyWay({kind:'wolf',rise:[[0,0,0],[20,0,0]]},way.points,way.width);
 const [a,c,d,e]=plan.bounds,root=new T.Group(),walk=batch(),wall=batch();
 const floor=(x,y)=>gradeProfile(plan,x,y).floor;
 contourSkin(walk,{
  bounds:[a-.21,c+.21,d-.21,e+.21],pitch:cloister?.207:.229,footer:'142623',drop:1.81,
  sample:(x,y)=>{
   const q=gradeProfile(plan,x,y);
   return {...q,floor:q.floor+.014};
  },
  paint:()=>({colour:stain('557573'),shade:1})
 });
 mouth(wall,cloister,floor);
 root.add(walk.bake(chapelPaint(light,true)),wall.bake(chapelPaint(light)));
 root.name='SnowIntake_'+way.slug;
 root.userData.drawWinter=()=>[];
 return root;
}
