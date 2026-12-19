import {carpentry} from '../ebb/festival-joinery.js';
import {limb,young} from './grove-arbor.js';

// The last intact aperture of the flooded reading room. Its original
// disc is retained behind the reveal. Neither hangs from InkFront, the
// camera cutaway that drops below the water when a fight travels north.
export const windowMoon={x:-76.33,h:2.864,z:9.82,scale:.36};
const {PI,sin,cos,abs,max}=Math;
const brick=['3c3930','484036','424036','36362d','303333','494433'];
export function moonWall(b){
 const {face,beam}=carpentry(b),{x,h,z}=windowMoon;
 const wall=(u,v,d)=>[x+u,h+v,z+d-.169*v];
 const arc=(a,r,d)=>wall(r*cos(a),r*sin(a),d);
 const cardinal=a=>1/max(abs(cos(a)),abs(sin(a)));
 const outer=(a,d)=>{
  const u=cos(a)*cardinal(a),v=sin(a)*cardinal(a);
  return wall(3.327*u,2.554*v-.127*abs(u),d);
 };
 for(let i=0;i<40;i++){
  const a=i*PI/20,q=(i+1)*PI/20;
  const course=(r,d,w,t,colour)=>face([arc(a,r,d),arc(q,r,d),arc(q,w,t),arc(a,w,t)],colour);
  // A deep, bevelled reveal. The opening is through the wall, so a
  // branch crossing the warm glass also breaks the light along the rim.
  course(1.673,.352,1.673,.703,'552f1d');
  course(1.673,.703,1.748,.781,'b17c3c');
  course(1.748,.781,1.957,.766,brick[i%6]);
  course(1.957,.766,2.014,.612,'202325');
  face([arc(a,2.014,.612),outer(a,.612),outer(q,.612),arc(q,2.014,.612)],'293031',0,.851+.088*sin(i*.82));
  face([outer(a,.612),outer(a,-.511),outer(q,-.511),outer(q,.612)],'1e2528');
 }
 // The skewed walls turn into two faults at different heights. The
 // coping is interrupted by the broken ends, the watercourse is not.
 const fins=[[-8.162,-.152,1.73],[-6.285,1.417,.702],[-4.866,1.627,.296],
  [-3.31,2.421,0],[0,2.669,0],[3.31,2.418,0],[5.134,2.343,.449],
  [6.692,2.022,.883],[7.761,.495,1.294],[8.866,.211,1.813]];
 const foot=([u,,d],v,w)=>wall(u,v,w+d);
 const cap=([u,v,d],y,w)=>wall(u,v+y,w+d);
 for(let k=1;k<fins.length;k++){
  const a=fins[k-1],d=fins[k];
  if(k!==4&&k!==5){
   face([foot(a,-2.492,.609),foot(d,-2.492,.609),cap(d,0,.609),cap(a,0,.609)],
    '303635',0,.816+.133*sin(k*1.24));
   face([cap(a,0,.609),cap(d,0,.609),cap(d,0,-.62),cap(a,0,-.62)],'252c2b');
  }
  // Pronounced inked sill, then a discoloured plinth that recedes into
  // the water. Keep the courses narrower than the arch's reveal.
  const pair=(y,w)=>[foot(a,y,w),foot(d,y,w)];
  const bed=[[-7.592,.348],[-3.033,1.164],[-2.651,1.018],[-2.617,.767],
   [-2.394,.71],[-2.324,.852],[-2.242,.848],[-2.186,.609]];
  const hue=['182c2d','203639','232f2d','333a32','292b25','796249','463c30'];
  for(let i=1;i<bed.length;i++){
   const [l,r]=pair(...bed[i-1]),[p,q]=pair(...bed[i]);
   face([l,r,q,p],hue[i-1],0,.833+.116*sin(k*2.31+i*.26));
  }
  if(k===9||k===1)continue;
  face([cap(a,-.241,1.007),cap(d,-.241,1.007),cap(d,.186,.817),cap(a,.186,.817)],'282b2a');
  face([cap(a,.186,.817),cap(d,.186,.817),cap(d,.421,-.677),cap(a,.421,-.677)],'3d4342');
  beam(cap(a,-.258,.968),cap(d,-.258,.968),.257,.088,'74563a');
  beam(cap(a,.174,.862),cap(d,.174,.862),.184,.098,'424d45');
 }
 // Lateral blocks buttress the two changes of direction and settle to
 // different depths. The narrow, dark reveal runs behind both feet.
 for(const [u,d,top] of [[-4.541,.177,1.37],[4.284,.222,1.64]]){
  const knee=(q,v,w)=>wall(u+q,v,w+d);
  beam(knee(.019,-5.393,.812),knee(0,top,.599),.491,.527,'242b2b');
  beam(knee(.043,-4.839,1.328),knee(0,-1.682,.697),.871,.652,'323c39');
  beam(knee(-.489,-1.651,.779),knee(.53,-1.651,.779),.748,.146,'575947');
 }
}

// The water in front of the aperture and the basin share a material,
// with one ripple field. Bury the lip at the original combat boundary.
export function windowWater(face){
 const a=[[-83.06,-.316,11.25],[-80.207,-.263,9.853],[-77.315,-.252,9.742],
  [-74.149,-.231,9.711],[-70.946,-.277,10.119],[-68.224,-.341,11.593]];
 const b=a.map(([x],i)=>[x,-.091-.024*sin(i*2.347),14.667]);
 for(let i=1;i<a.length;i++){
  face([a[i-1],b[i-1],b[i],a[i]],'293f41');
  const sink=([x,,z])=>[x,-4.82,z];
  face([a[i-1],a[i],sink(a[i]),sink(a[i-1])],'263031');
  if(i===1||i===a.length-1){
   const j=i===1?0:i;
   face([a[j],b[j],sink(b[j]),sink(a[j])],'19252a');
  }
 }
}

export function windowPine(face){
 // The pine is planted below the joint, with two lateral knees tied
 // back into ledges. Its thin distal arm crosses the upper window.
 limb(face,[[-86.512,-1.276,16.64,1.263],[-86.584,.635,16.899,1.168],
  [-86.127,1.669,16.867,.917],[-85.868,2.932,16.771,.593]]);
 limb(face,[[-86.041,2.571,16.772,.479],[-85.488,1.951,16.794,.431],
  [-85.12,1.284,17.047,.324],[-84.53,.859,16.861,.181],[-83.404,.534,16.626,.033]]);
 limb(face,[[-86.112,2.337,16.836,.373],[-86.943,1.689,17.218,.283],
  [-87.233,.912,17.573,.257],[-87.136,-.413,18.387,.086]],young);
 limb(face,[[-82.53,6.026,16.662,.213],[-81.649,5.733,15.461,.169],[-80.517,5.287,14.097,.141],
  [-79.346,5.015,13.189,.104],[-78.648,4.618,12.533,.091],[-77.668,4.147,12.193,.076],
  [-76.62,4.282,11.834,.056],[-75.422,4.017,11.712,.019]],young);
 limb(face,[[-78.652,4.611,12.536,.087],[-78.328,4.931,12.183,.069],
  [-77.615,5.391,11.873,.052],[-77.168,5.251,11.873,.019]],young);
 limb(face,[[-77.687,4.131,12.209,.067],[-77.446,3.781,12.086,.048],
  [-76.995,3.546,12.069,.031],[-76.766,3.193,12.117,.013]],young);
}
