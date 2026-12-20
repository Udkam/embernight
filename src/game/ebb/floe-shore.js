import {carpentry,frame,interp} from './festival-joinery.js';
const {cos,sin,hypot}=Math;

// A continuous, receding lip. It never rises through a travelling foot or
// any of the five overlapping approaches. The larger blocks below are
// on the lake side of the measured openings, including the closed weir.
export function pressedIce(b,o){
 const {face}=carpentry(b),ends=o.edge;
 const sample=(p,i,t)=>{
  const [x,z]=p,r=hypot(x,z),d=.5+.5*cos(i*2.04+t*4.7);
  const at=(w,y)=>[x+x/r*w,y,z+z/r*w];
  return [at(0,.001),at(.05,-.147-.148*d),at(.736+.767*d,-.64-.191*d),
   at(1.49+1.26*d,-.946-.079*d),at(1.911+1.88*d,-1.653)];
 };
 for(let i=0;i<ends.length;i++){
  const a=ends[i],e=ends[(i+1)%ends.length];
  const n=Math.ceil(hypot(a[0]-e[0],a[1]-e[1])/1.69);
  let last=sample(a,i,0);
  for(let j=1;j<=n;j++){
   const t=j/n,next=j===n?sample(e,(i+1)%ends.length,0):sample(interp(a,e,t),i+j*2.11,t);
   for(let k=0;k<4;k++)face([last[k],next[k],next[k+1],last[k+1]],
    ['778a84','485d60','305057','17343d'][k],0,.915+.077*cos(j*3.24+i));
   last=next;
  }
 }
 const block=(u,v,a,d,h,w,chip=false)=>{
  const at=frame(u,0,v,a);
  const p=[[-1,.12],[-.71,-.79],[.42,-1],[1,-.433],[.892,.31],[.331,.942],[-.434,.817]];
  const lo=p.map(([x,z])=>at(x*d,-1.516,z*w));
  const hi=p.map(([x,z],i)=>at(x*d*.914,h-.197-.08*cos(2.8*i)+.13*z-.081*x,z*w*.93));
  const cap=p.map(([x,z])=>at(x*d*.85,h+.11*z-.084*x,z*w*.83));
  for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length;
   face([lo[i],lo[j],hi[j],hi[i]],i%2?'334d54':'465c61');
   face([hi[i],hi[j],cap[j],cap[i]],i%2?'69848c':'506b73');
  }
  face(cap,chip?'687979':'839998');
  if(!chip)face([cap[6],cap[5],cap[4],interp(cap[3],cap[1],.206),at(-d*.197,h+.081,w*.162)],'8ca4a0');
 };
 // Windward ice ramps against the top of the frozen street.
 block(-4.261,-15.492,-.24,5.173,.953,2.83);
 block(-5.971,-13.826,.217,2.091,.412,1.22);
 block(1.674,-11.793,.417,1.681,.172,1.14,true);
 block(2.565,-14.37,.67,1.434,.557,.853,true);
 block(11.81,-9.493,.471,3.151,.653,1.667);
 block(14.16,-5.695,.14,1.249,.166,1.21,true);
 block(-15.9,.74,-.252,3.09,.711,3.011);
 block(-13.77,3.849,-.34,1.716,.184,1.498,true);
 block(-14.5,7.11,.54,2.292,.593,2.391);
 block(-11.86,9.978,-.306,2.765,.008,1.35);
 block(-7.77,11.719,.336,3.464,-.153,1.26,true);
 block(-4.313,13.324,.22,2.978,-.211,1.386,true);
 block(10.707,10.531,.167,3.128,.062,1.682,true);
}

// A boathouse has slipped down the western edge. Its near eave and
// pulled-off rafter point into the row of houses seen through the lid.
export function strandedRoof(b){
 const at=frame(-16.612,0,2.963,-.296),{beam,face}=carpentry(b);
 const p=(x,h,z)=>at(x,h-x*.337+.127*z,z);
 const roof=(x,z)=>p(x,2.33-.47*Math.abs(z)+.037*(x-1)**2,z);
 for(let j=0;j<14;j++){
  const a=-2.58+j*.428,d=a+.428;
  const lip=j===11?.367:j===12?.879:1;
  face([roof(a,-2.87),roof(d,-2.87),roof(d,0),roof(a,0)],'45535a');
  face([roof(a,0),roof(d,0),roof(d,2.56*lip),roof(a,2.56*lip)],j%4===1?'425659':'35474b');
  beam(roof(a,0),roof(a,2.56*lip),.081,.058,'546367');
  beam(roof(a,-2.87),roof(a,0),.11,.138,'6c7977');
  beam(roof(a,2.56*lip),roof(d,2.56*lip),.146,.19,'715037');
 }
 beam(roof(-2.862,0),roof(3.697,0),.399,.288,'604631');
 for(const x of [-2.274,2.591]){
  face([p(x,-2.145,-2.3),p(x,-2.145,2.224),p(x,1.141,2.224),p(x,2.29,0),p(x,1.247,-2.26)],'384640');
  beam(p(x,-2.297,2.218),p(x,1.263,2.218),.313,.193,'503827');
 }
 face([p(-2.26,-2.16,2.223),p(2.56,-2.16,2.223),p(2.56,1.217,2.223),p(-2.26,1.217,2.223)],'202a2a');
 for(const u of [-1.997,-1.114,1.093,1.878])beam(p(u,-1.961,2.371),p(u,1.276,2.366),.087,.149,'634938');
 beam(p(-2.491,.287,2.412),p(2.833,.287,2.412),.179,.194,'775537');
 beam(p(.09,-.549,2.452),p(2.622,1.237,2.452),.12,.228,'69513c');
 beam(roof(2.689,0),p(3.3,.083,2.384),.185,.227,'896542');
}

// Exactly the two old physical circles. A broken roof and its jammed oar
// have different silhouettes without projecting a shaft through a walk.
export function roofStops(b,o){
 const {face,beam}=carpentry(b);
 for(const [i,[x,z,r]] of o.props.entries()){
  const at=frame(x,0,z,i?.652:-.703);
  const p=(u,h,v)=>at(u*r,h,v*r);
  const edge=[[-.99,0],[-.732,-.583],[-.27,-.91],[.648,-.707],[.997,.032],[.74,.612],[.063,.983],[-.716,.668]];
  const cap=edge.map(([u,v],j)=>p(u,.226+.088*cos(1.96*j)+.079*v,v));
  for(let j=0;j<edge.length;j++){
   const k=(j+1)%edge.length;
   face([p(edge[j][0],-.399,edge[j][1]),p(edge[k][0],-.399,edge[k][1]),cap[k],cap[j]],j%2?'456367':'51676a');
  }
  face(cap,'83918a');
  if(!i){
   for(const sign of [-1,1]){
    face([p(-.756,.58,sign*.508),p(.741,.341,sign*.489),p(.817,.68,0),p(-.813,.958,0)],'543f32');
    beam(p(-.754,.603,sign*.446),p(.696,.344,sign*.449),.121,.131,'aa7443');
   }
   beam(p(-.816,.976,0),p(.837,.729,0),.184,.171,'73908d');
   beam(p(-.664,.778,.192),p(-.716,.32,-.38),.142,.128,'775138');
  }else{
   beam(p(-.7,.413,.516),p(.793,.51,-.248),.223,.22,'694836');
   const shape=[p(-.061,.331,.237),p(.422,.421,.198),p(.159,.803,.059),p(-.69,.997,-.102),p(-.473,.589,.11)];
   face(shape,'a3774e');
   face([shape[2],shape[3],p(-.44,1.104,-.182),p(.188,.924,-.081)],'859084');
   beam(p(.33,.281,-.454),p(.44,.687,.304),.116,.145,'483732');
  }
 }
}
