import {growth} from './spring-dyeworks-bank.js';
import {interp} from './festival-joinery.js';

// Each bed is a continuous curved section through submerged clay, a salt
// lip and either a hard-packed work surface or a shallow lens of pigment.
// x, z, surface, long radius, short radius, bearing, bend, contents
const beds={
 Azurite:[
  [249.154,-82.874,.021,2.604,.968,-.147,.222],
  [253.344,-83.141,-.084,3.043,.768,-.038,.103,'blue'],
  [257.879,-83.148,-.221,3.319,.721,.049,-.133,'verdigris']
 ],
 Cinnabar:[
  [273.862,-72.161,.093,2.286,1.855,-.41,-.09],
  [276.647,-73.518,-.188,2.784,1.862,-.339,.36,'red'],
  [273.937,-69.859,-.273,3.704,1.934,-.53,.53,'saffron']
 ],
 Shoals:[
  [249.25,-66.287,-.313,3.455,1.417,.392,-.746,'verdigris'],
  [253.148,-65.552,-.579,3.188,1.063,.116,-.325,'blue'],
  [262.057,-65.846,-.434,2.967,1.18,-.064,-.482,'saffron']
 ]
};
const pools={
 blue:['354965','2a5265','316786','3b6789','5987a2','b5c3aa'],
 verdigris:['264848','2e584f','35746c','448775','71a48c','d0c7a0'],
 red:['733b34','863e37','a45339','ab5b3d','cb7253','eecc8b'],
 saffron:['87614a','97693e','b28548','b79159','c39774','d9cda1']
};

const {cos,sin,PI}=Math;

// Bent willow retains the exposed toes of two pans. Warp each withy
// around the uprights so the weave is visible even from above.
function wattle({beam},point,angle,intervals){
 let previous;
 for(let i=0;i<intervals.length;i++){
  const t=intervals[i],p=point(t,1.012,-.499+.116*cos(t*3.6+angle));
  const at=(h,r)=>{
   const a=t*PI/20+angle;
   return [p[0]+r*cos(a),p[1]+h,p[2]+r*sin(a)];
  };
  beam(at(-.804,-.033),at(.248+.074*sin(4.87*t),.04),.087,.088,'664634');
  const course=[0,1,2,3].map(j=>at(-.189+.073*j,.064*cos(PI*(i+j))));
  if(previous)for(const [j,p] of course.entries()){
   const a=previous[j],mid=interp(a,p,.43);
   mid[1]-=.027;
   const colour=['645035','9d794c','956440','ba915b'][j];
   beam(a,mid,.036,.056,colour);beam(mid,p,.033,.054,colour);
  }
  previous=course;
 }
}
const plantings={
 Azurite:[[[17,.85,8],[20,1.13,9,1]],
  [[31,.89,10,1]],[[1,.73,6],[38,.69,7,1]]],
 Cinnabar:[[[18,.49,7]],[[9,.91,9,1],[7,.74,7]],
  [[6,1.01,9,1],[24,.58,7]]],
 Shoals:[[[14,.65,9,1],[16,.72,7]],[[7,.77,8,1],[9,.43,6]],
  [[6,.46,7,1],[9,.61,7]]]
};

function terrace(kit,field,name,index){
 const [x,z,h,a,b,yaw,bend,ink]=beds[name][index];
 const {face,surface}=kit,co=cos(yaw),si=sin(yaw),col=pools[ink];
 const stations=40,phase=x*.83+z*.47;
 function point(i,r,level,rag=0){
  const t=i*2*PI/stations;
  const lobes=(col?1.41:.85)*(.075*cos(3*t+phase)+.042*sin(5*t-phase)+.022*sin(9*t+phase));
  const u=r*cos(t)*(1+lobes),v=r*sin(t)*(1+lobes*.67);
  const dx=a*u,dz=b*v+u*u*bend;
  const px=x+dx*co-dz*si,pz=z+dx*si+dz*co;
  const y=level+rag*(.68*sin(5*t+phase)+.32*sin(t*17-.27)+.77*sin(2*t+phase));
  // Only the toe can tuck beneath a playable edge. Match the map group's
  // contour instead of leaving a raised seam across a player's footsteps.
  const q=field.sample(px,pz);
  const cover=Math.min(1,Math.max(0,1+q.edge/.184));
  return [px,y+cover*Math.min(0,q.floor-.107-y),pz];
 }
 const layers=[
  [1.04,-1.436],[.998,h-.482,'365352',.079],[.948,h-.328,'4e604a',.082],
  [.924,h-.297,'665c47',.072],[.904,h-.241,'695843',.061],
  [.898,h-.096,'816345',.061],[.841,h+.017,'927752',.043]
 ];
 if(col)layers.push([.784,h+.094,'a1895c',.062],[.727,h+.081,'bea67b',.048],
  [.698,h+.029,'9b7554',.018],[.673,h,'74583f'],[.639,h,col[1]],[.513,h,col[2]],
  [.319,h,col[3]]);
 else layers.push([.792,h,'b3956a'],[.73,h,'a9895e']);
 let prev;
 for(let band=0;band<layers.length;band++){
  const [r,y,c,rough]=layers[band];
  const ring=Array.from({length:stations},(_,i)=>point(i,r,y,rough));
  if(prev)for(let i=0;i<stations;i++){
   const j=(i+1)%stations,grain=sin(i*5.963+phase)*.47+sin(i*2.032)*.29+.24*cos(i*.62+phase);
   let colour=c;
   if(col&&band===8&&grain<-.16)colour=grain<-.33?'b89567':'cdaf84';
   if(col&&band===11&&grain>.36)colour=col[4];
   if(col&&band===12&&grain<-.247)colour=col[0];
   const clay=!col||band<10;
   surface([prev[i],ring[i],ring[j],prev[j]],colour,.912+grain*.104,clay?4:0);
  }
  prev=ring;
 }
 const center=point(0,0,h);
 for(let i=0;i<stations;i++){
  surface([center,prev[(i+1)%stations],prev[i]],col?col[3]:'ac8d62',.93+.048*cos(phase+i*.31),col?0:4);
 }
 for(const [i,size,n,blade] of plantings[name][index]){
  growth(kit,point(i,.844,h-.037),size,phase+i,n,blade);
 }
 if(name==='Shoals'&&index===0)wattle(kit,point,yaw,[6,7.33,9,10.5,11.77,13,14.32]);
 if(name==='Cinnabar'&&index===1)wattle(kit,point,yaw,[1,2.53,4,5,6.86,8.06]);
 if(!col)return;
 // Broken crescents of shell bloom within the bath, not a circular trim.
 for(const [first,last,r,width] of [[2,9,.541,.026],[16,19,.39,.021],[25,38,.612,.03]]){
  const start=(first+Math.floor(phase))%stations;
  let edge;
  for(let k=0;k<=last-first;k++){
   const i=start+k,base=r+.016*sin(.67*i),w=width*(.46+.54*sin(k*1.3));
   const next=[point(i,base,h+.009),point(i,base+w,h+.009)];
   if(edge&&w>.004)face([edge[0],next[0],next[1],edge[1]],k%3?col[5]:col[4]);
   edge=next;
  }
 }
}

export function buildPans(kit,field,name){
 for(const i of beds[name].keys())terrace(kit,field,name,i);
}
