import {carpentry,frame} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';

const {sin,cos,PI,max}=Math;
const tau=2*PI;
export const scratchCount=37;

// A long bed of pitched bronze has been set *across* the inlet. The
// pressure shoe runs on the lips of the tank, driven by a weighted draw
// rope. Only the bronze stock and the short turns of the rope are bright.
export const lapHeading=-.286;
const bench=frame(6.834,0,-16.869,lapHeading);
export function grindBlank(b,slurry,press,race,spray){
 const {face,beam,cord}=carpentry(b),metal=carpentry(slurry),at=bench;
 const slide=carpentry(press),water=carpentry(race);
 // A sloping bedrock outcrop contains the inflow. Leave a real cleft
 // through it where the wooden feed race comes over the top.
 const scarp=(x,m)=>{
  const p=Math.max(0,1-((x-3.9)/6.35)**2);
  const h=(1.631+2.526*p+.493*sin(1.426*x)+.257*cos(x*3.053))*m;
  const z=-3.116-.532*cos(.838*x)-.155*sin(2.618*x);
  return [at(x,-1.811,z+1.681),at(x-.113,.229*h,z+.906),
   at(x,.577*h,z+.536),at(x-.181,h-.289,z),at(x,h,z-.411),
   at(x+.198,h*.925,z-1.921),at(x,-1.692,z-3.114)];
 };
 for(const xs of [[-6.184,-5.617,-4.447,-3.238,-2.91,-1.237,-.684,.137,1.766,2.316],
                  [3.761,4.439,5.37,6.018,7.415,7.668,8.327]]){
  const pts=xs.map((x,i)=>scarp(x,i===0&&x<0||i===xs.length-1&&x>6?.13:1));
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],d=pts[i];
   for(const [j,c]of ['353e38','55493a','55473a','6e5c41','544738','343630'].entries())
    face([a[j],a[j+1],d[j+1],d[j]],c,0,.797+.18*sin(i*.422+j));
  }
  for(const k of [0,pts.length-1]){
   const p=pts[k];
   for(let j=2;j<p.length;j++)face([p[0],p[j-1],p[j]],'383630');
  }
 }
 // Broad stone channel, mortised skids. The front wall breaks for
 // the overflow; the wet lip below is pitched to the river.
 beam(at(-5.574,-.767,0),at(6.024,-.767,0),4.56,1.984,'43392e');
 const waterline=x=>{
  const open=max(0,1-((x-3.035)/1.239)**2);
  const swell=.173*sin(x*1.774)+.238*cos(x*.866);
  const v=2.654+.099*x+swell-.272*open;
  return [at(x,.212,2.141),at(x,-.138+.433*swell-.82*open,v),
   at(x-.042,-.247+.618*swell-.933*open,v+.295),
   at(x+.043,-.654+.429*swell-.561*open,v+.841),
   at(x,-1.218,v+1.432+.164*sin(x*1.391)),at(x,-1.983,v+2.501)];
 };
 let prev=waterline(-5.568);
 for(const x of [-4.665,-4.178,-3.071,-2.811,-1.764,-.117,.745,1.286,1.847,2.431,2.881,3.468,3.861,4.538,5.55,6.014]){
  const next=waterline(x);
  for(const [i,col] of ['534536','615745','48433a','383731','343831'].entries())
   face([prev[i],prev[i+1],next[i+1],next[i]],col,0,.731+.136*sin(x*3.16+i*.48));
  prev=next;
 }
 for(const z of [-1,1]){
  const v=z*2.036;
  if(z<0)beam(at(-5.632,.574,v),at(5.892,.574,v),.457,.786,'55402b');
  else{
   beam(at(-5.632,.574,v),at(2.381,.574,v),.457,.786,'55402b');
   beam(at(3.676,.574,v),at(5.892,.574,v),.457,.786,'55402b');
   beam(at(2.347,.316,v),at(3.698,.316,v),.457,.262,'44372a');
  }
  beam(at(-5.633,1.016,v),at(5.874,1.016,v),.264,.136,'a37c52');
  beam(at(-5.678,.402,v+.239*z),at(5.961,.402,v+.239*z),.083,.171,'382d25');
  for(const u of [-4.928,-3.812,.563,1.179,4.741]){
   beam(at(u,.009,v+.231*z),at(u,.882,v+.231*z),.161,.193,'423328');
   beam(at(u,.868,v+.221*z),at(u,.948,v+.221*z),.192,.244,'896745');
  }
 }
 for(const x of [-5.273,5.529])beam(at(x,.357,-2.31),at(x,.365,2.272),.661,.731,'6b573f');
 // Wrought blanks are still one long uneven plate in the cooling
 // trough. The curled edge on the left is raised on a wedge of pitch.
 const sheet=(x,v)=>{
  const lift=.421*max(0,(-2.812-x)*.52)**2;
  return at(x,.654+.038*v*v-.019*x+lift,v*(1.671-.048*cos(2.173*x)));
 };
 for(let i=0;i<22;i++){
  const a=-4.926+i*.452,d=a+.452;
  for(const y of [-1,1]){
   const p=sheet(a,y),q=sheet(d,y);
   metal.face([sheet(a,0),sheet(d,0),q,p],'b6874f');
   face([p,q,at(d,.215,y*1.651),at(a,.215,y*1.651)],'624322');
  }
 }
 for(const x of [-4.926,5.018]){
  const a=sheet(x,0);
  for(const y of [-1,1])face([sheet(x,y),a,at(x,.218,0),at(x,.217,y*1.673)],'73512f');
 }
 // Twin oak cheeks capture the runners. The wedge drives a stone
 // platen down on the stock, leaving a visible band of old wet felt.
 const ax=-1.633;
 for(const z of [-1,1]){
  const v=z*2.032;
  slide.beam(at(ax-.86,1.216,v),at(ax+.87,1.216,v),.489,.247,'684933');
  slide.beam(at(ax,1.24,v),at(ax,1.597,z*1.328),.984,.377,'4f3425');
  slide.beam(at(ax-.65,1.249,v+.227*z),at(ax+.65,1.249,v+.227*z),.133,.224,'b98a4b');
 }
 slide.beam(at(ax,.809,-1.51),at(ax,.809,1.51),1.672,.249,'72452a');
 slide.beam(at(ax,1.216,-1.48),at(ax,1.216,1.48),1.77,.664,'7c7258');
 slide.beam(at(ax,1.838,-2.374),at(ax,1.838,2.391),.746,.653,'513327');
 for(const x of [ax-.547,ax+.547]){
  slide.beam(at(x,1.707,-1.351),at(x,1.695,1.367),.487,.27,'936333');
  for(const z of [-1.041,1.011]){
   slide.beam(at(x,.857,z),at(x,1.879,z),.121,.156,'3e3226');
   slide.beam(at(x,1.812,z),at(ax,2.213,z),.164,.144,'a17a49');
  }
 }
 slide.beam(at(ax,2.199,-.42),at(ax,2.361,.574),.647,.205,'b78644');
 // Two sliding drawbars travel with the head under the weighted fork.
 for(const z of [-.598,.598]){
  slide.beam(at(ax,2.271,z),at(-5.404,2.271,z),.227,.181,'684330');
  beam(at(-4.748,2.328,z),at(-4.748,2.956,z),.296,.269,'3c3026');
 }
 beam(at(-5.346,.186,-2.019),at(-4.773,3.223,-1.161),.61,.536,'613f28');
 beam(at(-5.681,.067,1.938),at(-4.773,3.219,1.162),.548,.451,'523323');
 beam(at(-4.761,3.042,-1.672),at(-4.761,3.042,1.623),.442,.427,'815334');
 for(const z of [-.598,.598]){
  beam(at(-5.916,3.832,z),at(-3.891,2.562,z),.223,.29,'976136');
  cord(at(-5.786,3.749,z),at(-5.915,.412,z),.107,.113,'493427',4);
  beam(at(-4.723,2.883,z),at(-4.744,3.342,z),.334,.307,'9f7949');
 }
 // Wood flume shoulder and tongue, curved fall into the wet metal.
 const lip=(x,k,y=0)=>at(x,2.457-.33*k+y,-3.943+2.676*k);
 for(const x of [2.382,3.673]){
  beam(lip(x,0),lip(x,1),.158,.591,'5b4331');
  beam(lip(x,0,.289),lip(x,1,.289),.187,.083,'aa8152');
 }
 beam(lip(3.028,0,-.207),lip(3.028,1,-.207),1.326,.192,'56402e');
 // Behind the trough, a higher spring runs out under a tilted seam
 // in the rock. Both the wet bed and its low lintel go into the scarp.
 const spring=(x,t,h=0)=>at(x+.143*t*t,2.514+.283*t*t+h,-3.943-1.842*t);
 beam(spring(3.029,0,-.202),spring(3.029,1.11,-.251),1.611,.364,'423b32');
 beam(spring(2.273,.644,.469),spring(3.948,.626,.633),1.146,.436,'4e4839');
 for(const [x,n]of [[2.435,-1],[3.661,1]]){
  beam(spring(x,0,.014),spring(x,.909,.337),.212,.477,'63533c');
  face([spring(x,0,-.127),spring(x,.83,-.347),spring(x+n*.824,.92,1.036),
   spring(x+n*.451,.28,.607)],'464336');
 }
 face([spring(2.322,1,-2.24),spring(3.812,1,-2.24),spring(3.812,1,.692),spring(2.322,1,.692)],'252c27');
 for(const t of [0,.29,.58]){
  water.face([spring(2.516,t),spring(3.54,t),spring(3.54,t+.29),spring(2.516,t+.29)],'405557');
 }
 for(let j=0;j<9;j++){
  const u=j/9,v=(j+1)/9;
  const pour=(k,t)=>{
   const x=2.516+1.024*k;
   if(t<0)return lip(x,t+1,.057);
   return at(x+.121*t*cos(4.52*k),2.184-1.741*t*t,-1.267+.941*t+.088*k*t);
  };
  const froth=(k,t)=>at(3.029+(k-.5)*(1.122+.181*t)+.087*sin(k*9.429)*t,
   .494-1.741*t*t,2.242+.907*t+.083*cos(k*14.24)*t);
  water.face([at(2.47+u*1.12,.649,1.529),at(2.47+v*1.12,.649,1.529),froth(v,0),froth(u,0)],'53826f');
  for(let i=-1;i<6;i++){
   const a=i<0?-1:i/6,z=(i+1)/6;
   if(i>=0)water.face([froth(u,a),froth(v,a),froth(v,z),froth(u,z)],'3f645c');
   water.face([pour(u,a),pour(v,a),pour(v,z),pour(u,z)],'548676');
  }
 }
 // The outflow meets the estuary, independent of the upper tank.
 const v0=2.242+.907*Math.sqrt((.494-ebbEstuarySurface)/1.741);
 const fan=(u,t)=>at(3.029+(1.083+.461*t)*u+.224*t,ebbEstuarySurface+.029,
   v0-.316+2.117*t-.214*u*u);
 for(let j=0;j<5;j++)for(let i=0;i<8;i++){
  const a=i*.25-1,d=a+.25,t=j/5,q=(j+1)/5;
  water.face([fan(a,t),fan(d,t),fan(d,q),fan(a,q)],'accebb');
 }
 // Lift a curling, open curtain of spray above the actual impact point.
 const mist=carpentry(spray);
 const drift=(a,t)=>at(3.029+(1.164+.659*t)*a-.456*t*t,.558+2.285*t,
  .236-.61*a*a+.286*t-.479*t*t);
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
  const a=i*.25-1,c=a+.25,t=j/6,k=(j+1)/6;
  mist.face([drift(a,t),drift(c,t),drift(c,k),drift(a,k)],'acc4bb');
 }
}

export function glassCradle(b){
 const {beam,face,lathe}=carpentry(b);
 const at=frame(0,0,0);
 lathe(at,[[-.098,.752],[.148,.753,'473e32'],[.275,.685,'65513a'],[.336,.594,'85704b']],11);
 // Scissor pins meet the retained yoke at its original optical height.
 for(const side of [-1,1]){
  const k=side*.391,z=side*.129;
  beam(at(k,.318,-.377),at(k+.047,1.94,.1),.206,.193,'66432a');
  beam(at(k,.318,.395),at(k,1.633,-.15),.214,.178,'845832');
  beam(at(k-.134*side,.325,.193),at(.083*side,1.517,-.029),.157,.133,'573d28');
  beam(at(k,1.509,-.214),at(k,1.519,.097),.324,.122,'b18954');
  for(let j=0;j<7;j++){
   const t=j/7,theta=-1.29+t*2.264;
   const tooth=(a,r)=>at(.48*side,1.691+r*sin(a),z+r*cos(a));
   face([tooth(theta,.262),tooth(theta+.279,.267),tooth(theta+.279,.351),tooth(theta,.35)],
    j%3?'986b39':'704e2b');
  }
 }
 beam(at(-.537,1.906,-.102),at(.537,1.906,-.102),.337,.176,'51402f');
 beam(at(-.466,.731,-.288),at(.463,.731,-.288),.172,.146,'624528');
}

// The smaller mirror lies on a waist-high workstone exactly within the
// second old socket. A strip of folded paper hides the newest scratches.
export function markedMirror(b,sheet){
 const {face,beam,lathe}=carpentry(b),paper=carpentry(sheet);
 const disk=frame(-6,0,4,.215);
 lathe(disk,[[-.047,.77],[.138,.774,'423b32'],[.274,.692,'67523c']],9);
 beam(disk(-.574,.35,-.27),disk(.511,.35,-.27),.445,.234,'71513a');
 beam(disk(-.483,.303,.315),disk(.493,.303,.315),.286,.153,'523b26');
 beam(disk(-.368,.307,-.265),disk(-.368,1.127,-.211),.167,.163,'664429');
 const at=(u,v,d=0)=>disk(u,.87+.782*v+d*.623,.14-.623*v+d*.782);
 const p=(a,r,h)=>at(.699*r*cos(a),.699*r*sin(a),h);
 for(let i=0;i<48;i++){
  const a=i*tau/48,z=(i+1)*tau/48;
  face([p(a,0,.017),p(a,.896,.041),p(z,.896,.041)],'8e7047',0,.882+.074*cos(a*4.652));
  face([p(a,.896,.041),p(a,.98,.064),p(z,.98,.064),p(z,.896,.041)],'ad8b4f');
  face([p(a,.98,.064),p(a,.986,-.067),p(z,.986,-.067),p(z,.98,.064)],'5b4128');
 }
 for(let i=0;i<scratchCount;i++){
  const a=(i+.741)*tau/scratchCount,r=i%5===1?.574:.681+.048*sin(2.416*i);
  face([p(a,r,.054),p(a+.036,r,.054),p(a+.027,.875,.057),p(a-.017,.875,.057)],'352c22');
 }
 lathe((x,h,y)=>at(x,y,h),[[.012,.122],[.122,.104,'604428'],[.149,.066,'957147']],8);
 // The actual approach is from the south-east. Fold the note over
 // the far lip so the reader's blade does not hide it on a phone.
 const card=(u,v,h=0)=>at(u-.166*v,v+.057,.184+.12*v*v+.323*max(0,-.19-v)+h);
 for(let k=0;k<5;k++){
  const a=-.364+k*.17,z=a+.17;
  paper.face([card(-.586,a),card(-.089,a),card(-.089,z),card(-.586,z)],
   k===0?'bd965b':'ecd29a',.116,.928+.103*cos(1.547*k));
  if(k===0||k===4)continue;
  const e=k===2?-.232:-.167;
  paper.face([card(-.477,a,.012),card(e,a,.012),card(e,a+.049,.012),card(-.477,a+.037,.012)],'563729');
 }
 paper.face([card(-.257,-.29,.011),card(-.15,-.29,.011),card(-.15,-.179,.011),card(-.257,-.179,.011)],'7e4529');
 beam(at(-.4,.475,.037),at(-.447,.424,.238),.078,.079,'72512c');
}
