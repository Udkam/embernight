import {carpentry,frame,interp} from './festival-joinery.js';

const {sin,PI}=Math;
// The pupil starts with 我, runs out of ink, then fits 回来 on one leaf.
const hand={
 我:[[.08,.26,.43,.14],[.03,.37,.961,.328],[.303,.214,.322,.891],[.322,.891,.164,.762],[.042,.669,.486,.51],[.561,.017,.653,.67],[.653,.67,.913,.974],[.913,.974,.959,.701],[.481,.844,.843,.447],[.759,.109,.887,.216]],
 回:[[.101,.121,.128,.925],[.1,.123,.864,.083],[.864,.083,.881,.903],[.108,.873,.882,.863],
  [.33,.346,.361,.708],[.341,.352,.677,.327],[.677,.327,.631,.682],[.358,.654,.632,.629]],
 来:[[.081,.231,.841,.194],[.016,.496,.974,.462],[.494,.035,.536,.933],[.17,.293,.307,.404],
  [.786,.261,.682,.406],[.448,.478,.264,.689],[.264,.689,.026,.821],[.556,.484,.753,.699],[.753,.699,.943,.806]]
};
function copyInk(paper,at,i){
 const pen=(glyph,left,top,w,h,pigment='392e24',weight=.045)=>{
  for(const [a,b,x,y]of glyph){
   const l=Math.hypot(x-a,y-b),u=(y-b)/l*weight,v=(a-x)/l*weight;
   const tip=(s,t)=>at(left+s*w,top+t*h,.024);
   paper.face([tip(a-u,b-v),tip(a+u,b+v),tip(x+.62*u,y+.62*v),tip(x-u,y-v)],pigment);
  }
 };
 if(i===0)return pen(hand.我,-.432,.193,.857,.702);
 if(i===3){
  pen(hand.回,-.452,.205,.411,.676);
  pen(hand.来,.032,.183,.406,.65);
 }else if(i===1){
  pen(hand.我,.033,.146,.348,.278,'554332',.053);
  pen(hand.我,.011,.479,.32,.256,'726045');
  pen(hand.回,-.361,.169,.293,.231,'695340',.062);
  pen(hand.回,-.36,.469,.274,.25,'867356',.058);
  pen(hand.回,-.358,.773,.148,.124,'9e482e',.127);
 }else{
  pen(hand.来,-.317,.173,.638,.561,'67503a');
  // Blotting marks and narrow runs sit against the paper, not on the sky.
  pen([[.182,.287,.726,.347],[.332,.37,.822,.272],[.437,.26,.371,.583]],-.551,.084,.91,.943,'4d3a2d',.079);
  pen([[.397,.379,.398,.802],[.501,.407,.533,.969]],-.5,0,1,1,'7f613f',.017);
 }
}
const roof=(u,v,h=0)=>{
 const taper=1-.48*u;
 const hem=(.192*sin(u*PI*5+.17)+.086*sin(u*PI*16.15))*v;
 const x=4.183+11.127*u+1.446*(1.-v)+.738*sin(v*PI);
 const z=-4.717-2.015*u-6.113*(1.-v)*taper-.742*sin(u*PI)+hem;
 const y=3.952+u*.971+sin(u*PI)*.387-.482*v+1.44*taper*sin(PI*(1.-v))+.614*(1.-v)+.38*hem;
 return [x,y+h,z];
};

// Draw the awning back to its outer fork when the original paper goes
// home. The full width of the returned path is then clear, even in a save.
export function pleatedShade(b,folded){
 const {beam,cord}=carpentry(b),paper=carpentry(b);
 const wing=(u,v,h=0)=>folded?roof(.776+.224*u,v,h+.089*sin(u*22*PI)):roof(u,v,h);
 if(!folded){
  const pivot=[7.338,3.563,-5.391];
  beam(pivot,wing(.28,1,-.21),.151,.157,'775327');
  beam(pivot,wing(.28,.463,-.326),.197,.219,'6f4928');
  beam(pivot,wing(.045,1,-.196),.168,.156,'60452e');
 }else{
  for(const v of [.264,.772])cord(wing(.033,v,.079),wing(.971,v,.064),-.043,.075,'624428',7);
 }
 for(const j of [0,.28,.58,.951]){
  const front=wing(j,1,-.211),back=wing(j,0,-.219);
  beam(front,back,.174,.139,'664424');
  for(const k of [.3,.53,.77])beam(interp(front,back,1-k),wing(j,k,-.336),.109,.132,'805633');
 }
 const lengths=[0,.062,.15,.29,.418,.493,.603,.78,.875,.953,1],bolts=lengths.length-1,darts=9;
 for(let j=0;j<bolts;j++){
  const u=lengths[j],v=lengths[j+1];
  const tone=['89754d','ac905e','b09359','b29763','a18456','997849','b09359','a58c60','8e7249','856c42'][j];
  const rim=j===0||j===bolts-1;
  for(let i=0;i<darts;i++){
   const l=i/darts,r=(i+1)/darts;
   const p=wing(u,l),q=wing(u,r);
   const shade=.981-.211*sin(l*PI)+.052*sin((j+.43*i)*1.746);
   const crease=(t,f)=>wing(t,f,-(folded?.162:.045+.06*(v-u))*sin(f*PI));
   const m=(u+v)/2;
   paper.face([p,crease(m,l),crease(m,r),q],tone,.025,shade);
   paper.face([crease(m,l),wing(v,l),wing(v,r),crease(m,r)],tone,.038,shade+.048);
   if(i===0||i===darts-1){
    const a=i?1:0,b=i?.957:.054;
    paper.face([wing(u,a,.018),wing(u,b,.018),wing(v,b,.018),wing(v,a,.018)],'665332');
    beam(wing(u,a,-.117),wing(v,a,-.117),.146,.135,'664727');
   }
   if(i===3||i===6)beam(wing(u,l,-.292),wing(v,l,-.292),.092,.093,'72502b');
   beam(wing(u,l,-.234),wing(u,r,-.234),rim?.134:.081,.101,'916335');
   if(j===bolts-1)beam(wing(v,l,-.233),wing(v,r,-.233),.139,.167,'81532a');
  }
 }
}

// The fork sits in the water beyond both the dry road and return sill.
export function writingWing(b,cloth){
 const {beam,face,cord,lathe}=carpentry(b),paper=carpentry(cloth);
 const anchors=[[14.616,-1.767,-6.661],[16.248,-1.767,-9.813]];
 for(const [i,a]of anchors.entries()){
  const head=roof(.957,i?0:1,-.307),c=interp(a,head,.731);
  const post=frame(...a,-.214);
  lathe(post,[[0,.676],[.724,.592,'333e39'],[1.182,.448,'4d5140'],[1.36,.421,'604c38']],8);
  beam(a,head,.331,.379,'54331e');
  beam(c,roof(.802,i?.061:.952,-.314),.165,.193,'82552c');
  beam(c,roof(.952,.496,-.329),.181,.203,'74522d');
 }
 // Tongue, lashings and a line of varying paper lengths. Keep the
 // homework close to the viewer where its hinged leaf can still be read.
 const rail=[7.165,3.534,-4.862],end=[15.54,3.718,-6.218];
 beam(rail,end,.123,.147,'826038');
 cord([7.34,3.563,-5.39],rail,.083,.054,'ccb383',5);
 cord(roof(.957,1,-.167),end,.063,.066,'c1a46b',5);
 for(const [i,t,width,h,skew]of [[0,.095,1.09,1.206,-.049],[1,.238,1.056,1.286,.004],
   [2,.367,.894,.959,-.025],[3,.579,2.231,1.235,.094]]){
  const p=interp(rail,end,t);
  const at=(a,y,l=0)=>{
   const curl=i===2?Math.max(0,y+a-1.056):i===3?Math.max(0,y-a-1.211):0;
   return [p[0]+a*width+(-.149+skew)*y,p[1]-.031-h*y+skew*a+.57*curl,
    p[2]-.163*a*width+.067+.19*y*y+.029*sin(2.56*a+.77*y+i)+.61*curl+l];
  };
  const c=i%3?'dcc995':'baa474';
  for(let j=0;j<6;j++){
   const a=j/6,z=(j+1)/6;
   for(let k=-3;k<3;k++){
    const l=k/6,r=(k+1)/6;
    paper.face([at(l,a),at(r,a),at(r,z),at(l,z)],c,.022,.802+.058*j);
   }
  }
  for(const k of i===3?[-.347,.337]:[skew])
   beam(at(k-.036,-.137,.014),at(k,.119,.056),.073,.079,'50351f');
  copyInk(paper,at,i);
 }
 // Dark paper screens behind the line, above open water.
 for(let k=0;k<5;k++){
  const strip=(t,z)=>[14.413+1.62*t,z,-6.852-2.88*t];
  const a=k/5,r=a+.191;
  face([strip(a,-.391),strip(a,2.878),strip(r,3.017),strip(r,-.271)],k%2?'3e3025':'4a3628');
 }
}
