import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {shale,snowCover,brokenRidge} from './summit-snow.js';
import {shelter} from './summit-shelter.js';

// Each survey is [x, south toe, bench, first break, ridge height, depth].
// Leave room under the lip for the actual playable saddle. The rock face
// recedes behind the carved shelf. The far ridge falls into the kiln bank.
const escarpment=[
 [335.18,46.44,.776,2.67,3.21,6.9],[335.89,46.99,1.12,2.07,4.53,8.4],
 [336.75,48.02,1.44,2.88,5.34,11.6],[337.36,49.11,1.37,2.62,6.37,9.91],
 [337.85,50.95,1.346,2.46,7.08,11.84],[338.23,51.67,1.39,2.63,6.56,13.29],
 [339.43,52.424,1.307,4.77,5.97,11.43],[341.22,52.48,1.323,5.51,5.51,12.15],
 [343.137,52.68,1.194,5.19,7.34,11.81],[344.39,52.78,1.437,3.57,7.79,11.56],
 [346.37,53.33,1.722,2.84,8.24,11.77],[348.24,53.99,1.43,3.56,6.91,10.41],
 [349.66,54.84,1.249,3.04,6.33,11.46],[351.17,55.2,.99,2.54,5.92,10.32,37.31],
 [353.53,56.79,1.61,4.76,4.78,10.37,41.13],[355.68,56.96,.88,3.25,3.25,6.49,46.77],
 [357.78,55.44,.303,2.611,1.95,4.21,49.11]
];

function outcrop(b){
 const rows=escarpment.map(([x,z,t,bench,h,d,toe=z-d-6.47],i)=>{
  const v=Math.sin(i*3.68),s=Math.cos(i*2.73),j=i===0||i===escarpment.length-1?0:1;
  return [
   [x,-3.79,z],[x,t-.414,z-.035],[x,t,z-.129],
   [x,t-.043,z-bench],[x+.217*j*v,t+(h-t)*.323,z-bench-.35],
   [x+.162*j*s,t+(h-t)*.471,z-(d*.27+bench*.661)],
   [x-.41*j*v,h-.57,z-d*.748],[x-.24*j*s,h-.16,z-d*.779],
   [x,h,z-d],[x,h*.32,(z-d)*.268+toe*.732],[x,-3.62,toe]
  ];
 });
 shale(b,rows,['343e46','697178','8a928c','514f4f','3a414b','59656e','899597','b4c2bf','68757f','39434f']);
 for(const end of [rows[0],rows.at(-1)])shale(b,[end,end.map(([x,h,z])=>[x,-3.82,z])],Array(end.length).fill('46505a'));
 // A torn tongue of snow curls over the tent. Only its upper scar catches
 // the light, so its fracture cannot be confused with the ice bow in combat.
 brokenRidge(b,[344.33,1.12,50.44],[345.79,4.42,48.71],[348.79,.84,52.29],[347.99,2.3,52.5],2.16);
 brokenRidge(b,[336.56,.71,46.73],[337.54,3.21,45.71],[339.89,1.05,47.74],[337.31,1.98,48.08],1.48);
}

function drop(b,p){
 // Meet the cliff at the measured western lip, including the overhang
 // between samples of the underlying survey, rather than its control line.
 const rows=[];
 for(const z of [49.49,50.21,51.19,51.94,52.28,53.41,54.66,55.31,56.027,56.57,57.02]){
  let low=319,high=330;
  for(let k=0;k<16;k++){
   const m=(low+high)/2;
   if(gradeProfile(p,m,z).edge<0)low=m;else high=m;
  }
  const x=high,h=gradeProfile(p,x,z).floor,s=Math.sin(z*2.88),v=Math.cos(z*.68);
  rows.push([[x+.057,h-.083,z],[x-.16,h-.055,z],
   [x-.538+.19*s,h-.33+.113*v,z],[x-1.23-.46*v,h-1.626+.26*s,z],
   [x-2.55-.85*s,-1.681+.19*v,z],[x-4.68+1.13*v,-3.064,z]]);
 }
 shale(b,rows,['83999d','95a9aa','495863','3d4b57','293c47']);
 brokenRidge(b,[323.24,-2.341,51.04],[324.46,-.75,51.89],[325.91,-.918,54.47],[322.39,-1.57,53.1]);
}

export function mountSaddle(way,batch,light){
 const root=new T.Group(),b=batch(),ridge=batch(),tent=batch(),plan=way.winter;
 const [west,east,north,south]=plan.bounds;
 contourSkin(b,{bounds:[west-.27,east+.27,north-.27,south+.29],pitch:.183,
  footer:'263843',drop:3.74,
  sample(x,z){
   const p=gradeProfile(plan,x,z);
   return {...p,floor:p.floor+.013};
  },
  paint(rows){
   const {edge}=rows[0];
   return {colour:'485a64',shade:.916+.063*Math.min(1,edge*.62)};
  }});
 outcrop(ridge);drop(ridge,plan);shelter(tent);
 const stone=light.material();stone.uniforms.printGain={value:0};
 const floor=b.bake(snowCover(light)),steeps=ridge.bake(stone),camp=tent.bake(stone);
 floor.name='WindSaddle';steeps.name='SaddleCleave';camp.name='BirchLeanTo';
 root.add(floor,steeps,camp);root.name='SnowTrace_'+way.slug;
 root.userData.drawWinter=()=>[];
 return root;
}
