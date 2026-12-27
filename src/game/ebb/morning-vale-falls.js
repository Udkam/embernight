import {carpentry} from './festival-joinery.js';
import {mark} from './morning-vale-relief.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,PI}=Math;

// Each run has a measured lip, sideways deflection and landing. An
// accelerating drop pushes the fine streams away from the heavier flow.
// Stagger the lips and the impact rings instead of cutting vertical strips.
export function fallingWater(b,small=false){
 const {face}=carpentry(b);
 function sheet(start,end,span,drift,phase,tone){
  const [x,h,z]=start,[X,H,Z]=end;
  const edge=(t,s)=>{
   const wind=sin(phase+4.831*t);
   const reach=span*(.461+.129*wind*t+.061*cos(phase+t*9)+.147*t*t);
   const push=(Z-z)*t;
   const left=drift*t*(1-t)*3+span*.117*t*sin(t*6.37+phase);
   const crest=h-.087*sin(t*PI)+span*s*(.067*wind-.086)*(1-t);
   return mark(b,[x+(X-x)*t+s*reach+left,crest*(1-t*t)+H*t*t,
    z+push+s*.177*span*cos(phase+2.1*t)+span*wind*.064],3,s,t,phase);
  };
  let l=edge(0,-1),r=edge(0,1);
  for(const t of [.14,.321,.568,.741,.87,1]){
   const a=edge(t,-1),c=edge(t,1);
   face([l,r,c,a],tone);
   l=a;r=c;
  }
 }
 function plume(x,y,z,size,phase){
  // Foam is fixed at the impact, with the white crest higher on the
  // upstream side. Keep all the surrounding arcs below the spill lip.
  const at=(a,r,h)=>[x+r*size*cos(a),y+size*h,z+.61*r*size*sin(a)];
  for(let i=0;i<8;i++){
   const a=phase+i*PI*.25,d=a+.77,r=.69+.331*cos(i*13.9+phase);
   const up=.091+.354*sin(phase+i*1.43)**2;
   face([at(a,.217,.06),at(a,r,.017),at(d,r,.018),at(d,.414,up)],i%2?'8cc5b1':'d4ead3');
   if(i%3===1)face([at(d,r,.021),at(d+.29,r+.38,.026),at(d+.42,r,.03)],'bce0c4');
  }
 }
 if(small){
  for(const [i,[u,width,shift,reach]]of [
   [.162,.282,-.169,.94],[.291,.32,.124,1.367],[.482,.444,-.282,1.688],
   [.596,.227,.067,1.232],[.791,.349,.219,1.59],[.944,.105,.283,1.192],
  ].entries()){
   const x=235.69+1.93*u,z=-101.29+.496*u,drop=water-.071;
   sheet([x,.762,z],[x+shift,drop,z+reach],width,shift*.87,i+.173,'88bfae');
   if(i===2||i===4)plume(x+shift,drop+.212,z+reach-.027,.497,i);
  }
  return;
 }
 // A dark projecting shoulder splits the upper fall in two. The central
 // run hits the shelf and gathers itself before spilling into the estuary.
 const rows=[
  [[258.95,3.93,-156.64],[258.63,-1.19,-152.91],.487,-.204],
  [[259.31,4.07,-156.61],[259.44,-1.22,-153.29],.624,.246],
  [[259.74,3.98,-156.42],[259.62,-1.17,-152.76],.304,-.262],
  [[260.09,4.08,-156.51],[260.52,.694,-154.182],.739,.166],
  [[260.61,3.97,-156.78],[260.42,.621,-154.119],.584,-.289],
  [[260.938,3.92,-156.53],[261.241,.31,-154.07],.241,.238],
  [[261.571,4.19,-156.66],[261.861,-1.18,-152.88],.273,-.307],
  [[262.145,4.03,-156.67],[262.174,-1.15,-153.42],.768,.131],
  [[262.79,4.11,-156.57],[262.617,-1.19,-153.18],.775,-.298],
  [[263.181,4.09,-156.93],[263.81,-1.16,-152.47],.523,.167],
  [[263.73,3.82,-156.77],[263.94,-1.22,-153.59],.196,.33],
  [[260.012,.801,-154.171],[259.934,-1.23,-152.796],.47,-.221],
  [[260.468,.864,-154.298],[260.661,-1.22,-152.477],.716,.205],
  [[260.927,.711,-154.384],[261.394,-1.19,-152.824],.334,.177],
 ];
 for(const [i,[start,end,span,drift]]of rows.entries()){
  sheet(start,end,span,drift,i*.379+.147,'7baaa8');
  if(i%3!==0){
   const [x,h,z]=start,[u,y,v]=end;
   sheet([x+.137,h-.03,z+.12],[u+.138,y,v+.427],span*.34,drift+.067,i*.374,'e3f0d1');
  }
 }
 plume(260.376,.812,-154.01,.62,.863);
 plume(259.51,water+.063,-152.579,.734,1.44);
 plume(260.725,water+.074,-152.565,.893,2.73);
 plume(262.52,water+.071,-152.773,1.14,1.816);
 plume(263.421,water+.062,-152.77,.652,.187);
}
