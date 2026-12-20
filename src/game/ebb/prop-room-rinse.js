import {carpentry,frame,interp} from './festival-joinery.js';
import {steamingPit,pressGrade} from './prop-room-terrace.js';
import {silkFinish} from './wick-screen.js';

const {cos,sin}=Math;

// The bent end stays under water. Steam-softened split bamboo is drawn
// round a former, then kept wet in a bundle until the ribs hold the arc.
function steamChest(b){
 const {face,beam}=carpentry(b);
 const feet=[[400.769,-25.237],[401.855,-21.917]];
 const position=([x,z],h)=>[x,h,z];
 for(const [i,p] of steamingPit.entries()){
  const q=steamingPit[(i+1)%steamingPit.length];
  const a=position(p,.039),d=position(q,.039);
  beam(a,d,.208,.147,'815336');
  beam(position(p,-.477),position(q,-.477),.116,.145,'544637');
  if(i===0||i===3){
   const m=interp(a,d,.47);
   beam([m[0],-1.526,m[2]],m,.146,.282,'412f24');
  }
 }
 for(const [x,z] of feet){
  beam([x-.173,-1.617,z],[x,.336,z],.226,.321,'44261e');
  beam([x-.56,.283,z],[x+.388,.283,z],.309,.211,'855335');
 }
 beam([feet[0][0],.112,feet[0][1]],[feet[1][0],.112,feet[1][1]],.323,.364,'5f3928');
 const at=frame(401.104,0,-23.64,-.274);
 const splint=(j,t)=>{
  const u=j/12;
  return at((u-.5)*1.353+.071*cos(t*3.14),
   .479-.226*t-.871*t*t+sin(j*4.7)*.028-.178*(1-t*t),
   2.471*t+.271*cos(u*4.2)*Math.pow(t,3));
 };
 for(let k=1;k<=23;k++){
  const l=(k-1)/11.5-1,h=k/11.5-1;
  for(let j=0;j<12;j++){
   const shade=j%3===0?'835132':j%2?'a67342':'b58652';
   face([splint(j,l),splint(j+1,l),splint(j+1,h),splint(j,h)],shade);
   if(j%3===1)beam(splint(j,l),splint(j,h),.048,.047,'62422d');
  }
  if(k===8||k===15)beam(splint(0,l),splint(12,l),.168,.178,'4d3528');
 }
}

// Curved raking timbers follow the true retreat of the tide along the
// lower landing. The visible top of each board shares its foot height.
function sill(b,points){
 const {beam,face}=carpentry(b);
 for(let j=1;j<points.length;j++){
  const x=points[j-1],z=points[j],n=Math.ceil(Math.hypot(z[0]-x[0],z[1]-x[1])/.177);
  const at=(t,h)=>{
   const [a,c]=interp(x,z,t);return [a,pressGrade(c,a)+h,c];
  };
  for(let i=0;i<n;i++){
   const a=i/n,d=(i+1)/n;
   beam(at(a,.016),at(d,.016),.196,.139,'866342');
   face([at(a,-.139),at(a,-.443),at(d,-.443),at(d,-.139)],'3d372f');
  }
  if(j===1||j===points.length-1)beam(at(.052,-1.527),at(.795,-.137),.244,.287,'473729');
 }
}

function skirt(b){
 const {face,beam}=carpentry(b);
 const at=frame(403.344,-.628,-6.228,.021);
 const wet=(j,u)=>{
  const t=j/28;return at((t-.5)*3.11,-.061-u*(.504+.119*sin(2.591*t)+.141*cos(8.061*t)),
   .121+.094*sin(j*1.121)*u);
 };
 for(let k=0;k<28;k++){
  for(const [a,d] of [[0,.617],[.617,.697],[.697,1]])face([wet(k,a),wet(k+1,a),wet(k+1,d),wet(k,d)],
   a===.617?'af8450':k<5||k>24?'504139':'724936',silkFinish);
 }
 beam(at(-1.659,.019,-.164),at(1.786,.019,.188),.195,.133,'754834');
}

export function dryRibs(b){
 steamChest(b);
 sill(b,[[406.236,-6.776],[403.764,-6.218],[401.678,-6.565],[399.484,-6.486]]);
 sill(b,[[402.266,-30.61],[405.216,-29.921],[409.45,-31.214],[411.068,-30.787]]);
 skirt(b);
}
