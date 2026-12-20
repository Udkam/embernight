// A dry slip between the old market walk and the organ's high gallery.
// Distances are in metres. Collision stays with the three original stones.
// Use the wheel's saved ratchet only for the boat's permanent displacement.
import {islands,finished} from './delta.js';
import {pendulaRoom,reverseFrame,reverseMount,reverseMarks,reverseOrder,returnTime} from './pendula-rite.js';
import {ebbEstuarySurface} from './depth.js';

const {cos,sin,PI,max,min}=Math;
const home=islands[pendulaRoom],unit=t=>min(1,max(0,t));
const ease=t=>{t=unit(t);return t*t*(3-2*t);};
const local=p=>[p.x-home.x,p.y-home.y];
export const drumFoot=local(reverseMount);
export const ferrules=reverseMarks.map((p,i)=>({
 key:local(p),stone:home.props[i].slice(0,3),position:reverseOrder.indexOf(i),
 // Leave a bare striking tongue underfoot. The glass sits on the
 // working side of the tongue, still inside the 1.713 m tapping reach.
 spout:[[.842,0],[-.728,-.247],[.671,0]][i],
 glass:['82dccc','ec8557','e6b94d'][i],fire:['b8fff1','ffc289','ffeb86'][i],
}));
export const towHeading=-.316;
export const bowTie=[2.84,.77,0];
export const bowLamp=[.496,1.29,0];
export const towSeats=Array.from({length:18},(_,i)=>{
 const x=-3.31+6.50*i/17;
 const k=2*i/17-1;
 return {x,beam:1.19-.577*k*k-.535*k**4,sheer:.657+.365*k*k+.13*k};
});

// The three lines follow ground scars, never a free-standing guide above
// the player's ankle. Their inboard ends are under the same rope cover.
const stems=[
 [[2.07,5.91],[2.69,3.15],[3.27,-.19],[3.81,-3.29]],
 [[1.12,6.25],[-1.74,5.61],[-3.71,5.03]],
 [[2.62,6.17],[4.21,5.51]],
];
export const runs=ferrules.map(({stone,key},k)=>[...stems[k],stone.slice(0,2),key]);
const spans=runs.map(path=>{
 let t=0;
 const steps=path.map(([x,z],i)=>i?(t+=Math.hypot(x-path[i-1][0],z-path[i-1][1])):0);
 return steps.map(v=>v/t);
});
export function lineAt(i,phase){
 const u=unit(phase),d=spans[i],p=runs[i];
 let k=1;while(k<d.length-1&&d[k]<u)k++;
 const f=(u-d[k-1])/(d[k]-d[k-1]);
 return p[k].map((n,j)=>n*f+p[k-1][j]*(1-f));
}
function runner(k,t){
 const [x,z]=lineAt(k,t),lo=lineAt(k,t-.015),hi=lineAt(k,t+.015);
 return [x,z,Math.atan2(hi[0]-lo[0],hi[1]-lo[1])];
}

export function ferryPull(s,reduced=false){
 const f=reverseFrame(s);
 if(!f)return null;
 const {ready,active,owned,travel,pledge,pull,echo}=f;
 const worked=finished(s,pendulaRoom);
 const live=ready&&travel!=null;
 const i=live?Math.floor(travel):-1;
 const test=i>=0&&i<3;
 const score=worked?pledge:0;
 const age=pull?.age??0;
 // During the demo a pawl rises, the rope takes the strain, and only
 // then does the remote lamp sound. No preview can bring the skiff in.
 const heading=live?Math.floor(travel+.285):-1;
 const reaching=heading>=0&&heading<3;
 const advance=live?unit((travel+.285-heading)/.285):0;
 const strike=live&&test?travel-i:0;
 const catchUp=pull?ease((age-.051)/.429):1;
 const paid=pull&&!reduced?pull.prior+(score-pull.prior)*catchUp:score;
 const hold=live&&test?sin(PI*unit(strike/.723)):0;
 const rock=pull?sin(PI*unit(age/.443))*(pull.ok?1:-.48):hold*.52;
 const tension=reduced?0:rock;
 const wake=reduced?0:sin(s.now*1.438)*.018;
 const skiff=[-17.10+paid*.156+.071*tension,ebbEstuarySurface+wake+.037*tension,
  3.38-paid*.048-.021*tension];
 const tie=bowTie.map((n,j)=>skiff[j]+(j===0?n*cos(towHeading):j===2?bowTie[0]*sin(towHeading):n));
 let turn=-paid*.694;
 if(live){
  const fade=1-ease((travel-2.59)/.41);
  const a=reduced?(test?(i+1)*-.421:0):f.angle;
  turn+=reduced?a:a*fade;
 }else turn-=.137*tension;
 const contacts=ferrules.map(({position},k)=>{
  const taut=worked&&position<score,shown=position<f.exposure;
  const called=active===k||echo===k;
  const thrown=pull?.k===k&&age<.37;
  const load=thrown?sin(PI*age/.37)*(pull.ok?1:-1):called?1:0;
  const run=reaching&&reverseOrder[heading]===k&&advance<1;
  // A wrong answer falls back to the hub, then travels out along the
  // true next line. Its arrival coincides with the quiet answering note.
  const duration=pull?.ok ? .45 : .196;
  const send=pull?.k===k&&age<duration;
  const reply=pull?.next===k&&!pull.ok&&age>=duration&&age<returnTime;
  const step=run?advance:send?1-age/duration:reply?(age-duration)/(returnTime-duration):null;
  return {called,taut,shown,load:reduced?0:load,light:called||taut||thrown&&pull.ok,
   pulse:!reduced&&step!==null?runner(k,step):null};
 });
 return {worked,ready,contacts,paid,turn,tension,skiff,tie,owned,live};
}

export function ferryLights(s){
 if(s.id!==pendulaRoom||s.fight)return [];
 const f=reverseFrame(s);
 if(!f?.ready)return [];
 const lights=[];
 for(const p of reverseMarks){
  const live=f.active===p.k||f.echo===p.k;
  const held=f.lit.includes(p.k);
  if(live||held)lights.push({x:p.x,y:p.y,z:.461,w:(p.k?1:-1)*(live?2.31:f.owned?.373:1.12)});
 }
 if(!f.owned)lights.push({x:reverseMount.x,y:reverseMount.y,z:.61,w:f.travel!=null?1.84:1.16});
 // The awning throws warm light only into the mooring. Keep all nine
 // nearby light slots available to the puzzle and approach from afar.
 const berth=unit((home.x-7.4-s.p.x)/4.8);
 if(berth){
  const {skiff:[x,h,z]}=ferryPull(s,true);
  lights.push({x:home.x+x+bowLamp[0]*cos(towHeading),y:home.y+z+bowLamp[0]*sin(towHeading),
   z:h+bowLamp[1],w:1.378*berth});
 }
 return lights;
}
