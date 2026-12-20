import {interp} from '../ebb/festival-joinery.js';
import {limb,young} from './grove-arbor.js';
import {wheelPin} from './press-house.js';

const {sin,cos,PI}=Math;
const stone=['384441','435149','333d3a','394847','3e514d','45554e'];
// Follow the measured boundary of a sloping walk instead of guessing
// the seam from its centreline. The inner edge is buried in that walk;
// the outer slope disappears under the adjacent rock, never a second
// elevation for the character to stand on.
export function joinShore(face,project,inside,outside,from,to,climb){
 const sign=Math.sign(outside-inside),steps=Math.ceil((to-from)/.081);
 let before;
 for(let i=0;i<=steps;i++){
  const z=from+(to-from)*i/steps;
  let a=inside,d=outside;
  for(let n=0;n<12;n++){
   const x=(a+d)/2;
   if(project(x,z).edge>0)a=x;else d=x;
  }
  const phase=.74+.167*cos(2.146*z)+.061*sin(4.671*z);
  const lift=Math.min(1,.22*i,.18*(steps-i));
  const at=(t,rise,tail=false)=>{
   const x=a+t*sign,q=project(x,z),floor=project(a,z).floor;
   const target=climb?floor+rise:Math.min(q.floor,floor)+rise;
   const crown=q.toInk<.199?Math.min(.034,target):target;
   return [x,tail?-1.673:crown*lift-.14*(1-lift),z];
  };
  const row=[at(-.211,-.089),at(-.048,-.038),at(.071,.04),
   at(.267,climb?.185*phase:-.112*phase),at(.918*phase,climb?.428*phase:-.471*phase),at(.981*phase,0,true)];
  const colour=['47463b','545641','534d37','394436','2e3c38'];
  if(before)for(let k=0;k<row.length-1;k++)
   face([before[k],before[k+1],row[k+1],row[k]],colour[k],0,.888+.119*sin(z*2.216+k));
  before=row;
 }
}
// The fracture changes direction at each shelf. The lower bedding is
// inset and darker under the lip; no uniform strip around the walk.
export function escarpment(face,ring,top='607055',base=-4.79){
 const centre=ring.reduce((o,p)=>o.map((n,i)=>n+p[i]/ring.length),[0,0,0]);
 const ribs=ring.map((p,i)=>{
  const f=.091+.041*sin(2.82*i+p[0]);
  const at=(t,h)=>{const q=interp(p,centre,t);q[1]=h;return q;};
  const ht=p[1];
  return [at(.13,base),at(f,ht-.842),at(.16,ht-.314-f),at(.018,ht-.245),
   at(0,ht-.127),at(f,ht),at(.376,ht+.039)];
 });
 for(let i=0;i<ribs.length;i++){
  const a=ribs[i],b=ribs[(i+1)%ribs.length];
  for(let k=0;k<6;k++){
   const c=k===5?top:k===4?i%3?'68765d':'758067':k<2?'253538':stone[(i+2*k)%6];
   face([a[k],a[k+1],b[k+1],b[k]],c,0,.873+.125*sin(i*1.31));
  }
  face([a[6],centre,b[6]],top,0,.949+.089*cos(i*2.431));
 }
}

// Sedge fans grow out of a submerged joint, following the downstream
// lean. The folded blades turn a cool face to the moon and a dry edge to
// the invitation lamp; there is no night-time emission on these leaves.
export function sedge(face,[x,h,y],height,spread,a,seed){
 const count=7+Math.floor(4*seed),c=cos(a),s=sin(a);
 for(let i=0;i<count;i++){
  const t=i/count*PI*2+seed,d=.36+.626*(.5+.5*sin(i*7.836+seed));
  const length=height*d,dx=cos(t)*spread,dy=sin(t)*spread*.721;
  const width=height*(.098+.031*cos(t*1.76));
  const at=(u,v,w)=>[x+dx*(.17+u*.59)+.21*c*u+width*sin(t)*v,
   h+length*w,y+dy*(.17+u*.59)+.21*s*u-width*cos(t)*v];
  const o=at(0,0,-.31),l=at(.269,-1,.45),r=at(.269,1,.45),m=at(.381,0,.486);
  const u=at(.614,-.664,.755),v=at(.614,.556,.755),ridge=at(.68,0,.817);
  const tip=at(1.217,-.371,.844+.245*sin(t+.8));
  const dry=cos(2.371*i+seed)>.606;
  face([o,l,m],dry?'716537':'384c30');face([o,m,r],dry?'51462b':'243d2c');
  face([l,u,ridge,m],dry?'8e7d43':'61733d');face([r,m,ridge,v],dry?'6f5e34':'3a4f32');
  face([u,tip,ridge],dry?'b19a4d':'8c9d57');face([v,ridge,tip],dry?'897342':'526343');
 }
}

// Silt collects between the taper of the old riverbed and the last
// bend of the new bank. The shelf begins under both, receding by
// degrees into a still pool. Its outer faces disappear below the river.
function backwater(face){
 const seam=[
  [-62.841,26.723,5.968],[-61.228,25.54,8.912],[-60.479,25.21,8.983],
  [-59.442,24.91,9.229],[-58.368,25.122,8.521],[-57.833,25.527,9.186],
  [-57.061,25.94,8.747],[-55.719,26.412,8.907],[-54.124,26.698,9.226],
  [-53.28,26.773,7.826],[-51.496,26.695,8.146],[-50.479,26.76,8.592],
  [-49.025,26.451,7.612],[-47.56,26.315,6.781],[-45.142,26.037,5.965]];
 const bends=[];
 for(let i=1;i<seam.length;i++){
  const a=seam[i-1],b=seam[i],count=Math.ceil((b[0]-a[0])/.349);
  for(let j=+(i!==1);j<=count;j++)bends.push(interp(a,b,j/count));
 }
 let previous;
 for(const [x,z,width] of bends){
  const ripple=.178*sin(x*1.83)+.376*sin(x*1.117+.66);
  const at=(t,h)=>[x+.31*sin(3.1*t)*ripple,h,z+width*t];
  // An exposed shelf of peat overlaps the old straight bank by a few
  // centimetres and dissolves back into the flooded mud on each side.
  const crest=Math.min(1,Math.max(0,4.37-Math.abs(x+53.529)));
  const run=z+(1.15+.169*ripple)*(1-crest)+crest*(27.802+.031*Math.min(0,x+54.9)+.312*Math.max(0,x+50.8)+.169*ripple-z);
  const lip=(w,h)=>[x,h*crest-.156*(1-crest),run+w];
  const q=[at(0,-.078),lip(-.517+.142*sin(x*3.46),-.124),lip(-.189+.161*sin(x*2.681),.034),
   lip(.038,.067+.066*ripple),lip(.224+.119*sin(x*3.47),-.043),lip(.439+.13*sin(x*2.417),-.169),
   at(.312,-.263+.083*ripple),at(.415,-.397+.142*ripple),at(.532,-.618+.167*ripple),
   at(.658,-1.277+.214*ripple),at(.826,-2.546+.684*ripple),at(.921,-3.636+.294*ripple),at(1,-4.863)];
  if(previous)for(let i=1;i<q.length;i++)
   face([previous[i-1],previous[i],q[i],q[i-1]],i<4?'574935':i===4?'424336':'213532');
  previous=q;
 }
 // Half-buried roots run out of the exposed peat under the shallows.
 // The snag at the west end guards the drop, clear of both paths.
 limb(face,[[-58.812,-.279,26.417,.158],[-58.093,.053,26.96,.21],[-57.99,.218,27.712,.301],
  [-57.742,.124,28.481,.237],[-56.663,-.085,29.119,.203],[-56.319,-.173,29.754,.157],
  [-55.729,-.251,30.203,.091],[-54.649,-.514,30.086,.018]]);
 limb(face,[[-58.135,.176,27.681,.155],[-57.669,.313,27.729,.119],[-56.972,.143,27.658,.103],
  [-56.411,-.056,28.446,.076],[-55.261,-.351,28.762,.031]],young);
 limb(face,[[-57.991,.176,27.924,.196],[-58.266,.034,28.852,.171],[-58.231,-.191,29.711,.106],
  [-58.751,-.457,30.273,.039]],young);
 sedge(face,[-58.002,.173,27.367],1.184,.736,.721,.61);
 sedge(face,[-57.773,.117,27.779],.738,.716,2.157,.218);
 sedge(face,[-56.777,-.092,28.263],.966,.691,1.569,.831);
 sedge(face,[-56.334,-.155,28.498],.612,.583,2.361,.676);
 sedge(face,[-51.011,-.191,28.661],.714,.834,2.337,.432);
}

// The sluice behind the crest is a cut in the same bedrock as the
// cedar. The low notch frames the existing wheel and leaves its axle
// and conduit untouched. Avoid any flat upper shelf above the bank.
function millCut(face,beam){
 // A pair of mortised knees carries the outboard end of the existing
 // axle. They join the bank in front of the rotating blades, not the
 // broad empty channel seen through them. The loft keeps its own axle.
 const [x,h,z]=wheelPin;
 beam([x-.704,h-.164,z+1.102],[x+.686,h-.164,z+1.102],.615,.673,'593925');
 beam([x,h,z+.752],[x,h,z+1.548],.543,.557,'755030');
 beam([x,h,z+1.358],[x,h,z+1.539],.674,.692,'88643a');
 beam([x-2.146,-.32,z+4.249],[x-.243,h-.17,z+1.212],.424,.507,'483327');
 beam([x+1.783,-.132,z+4.013],[x+.237,h-.17,z+1.212],.48,.507,'523725');
 // This tilted fin of shale is between the *outside* of the press
 // foundation and the orchard. Both tops remain fully traversable.
 escarpment(face,[[-56.473,-.142,7.493],[-53.89,-.168,7.136],[-51.091,-.138,7.967],
  [-50.783,-.137,10.577],[-52.881,-.081,10.81],[-56.702,-.13,10.777]],'3e4b3f');
 escarpment(face,[[-56.132,.386,8.731],[-54.419,.588,8.181],[-53.817,.551,8.251],
  [-53.007,.299,8.38],[-52.42,.156,8.857],[-51.698,.145,9.046],
  [-51.494,.097,9.676],[-51.868,.031,10.14],[-52.316,.044,9.817],
  [-52.749,.116,9.643],[-53.51,.19,9.48],[-54.694,.152,9.678],[-55.714,.17,9.836]],'414c37');
 escarpment(face,[[-57.715,-.461,5.674],[-56.036,-.419,5.414],[-54.116,-.248,6.731],
  [-53.978,-.119,8.735],[-55.243,-.266,8.992],[-56.263,-.341,7.183]],'2c3f39');
 limb(face,[[-55.673,.252,8.968,.214],[-54.477,.534,8.767,.22],[-53.381,.486,8.922,.174],
  [-52.74,.25,9.509,.131],[-51.852,-.096,10.36,.039]],young);
 sedge(face,[-54.129,.444,8.876],.713,.616,2.181,.792);
 sedge(face,[-54.92,.396,8.997],.843,.831,2.586,.683);
 escarpment(face,[[-66.581,.812,10.159],[-63.706,1.675,7.951],[-62.438,1.137,7.467],
  [-60.891,.481,6.455],[-59.462,.104,6.291],[-57.46,.038,6.836],[-55.492,.497,7.985],
  [-54.732,.21,9.063],[-56.914,.067,10.013],[-59.348,.547,11.185],
  [-60.062,.391,12.677],[-61.879,.561,13.941],[-64.319,.864,14.527]],'394639');
 escarpment(face,[[-64.871,1.458,10.617],[-63.503,1.968,9.628],[-62.648,1.304,8.615],
  [-61.553,.948,9.133],[-60.793,.762,10.727],[-61.811,1.492,11.589],[-63.499,1.087,12.686]],'4c593f');
 limb(face,[[-63.718,1.013,13.589,.526],[-62.884,1.261,12.814,.415],
  [-62.247,1.28,11.624,.348],[-60.813,.851,11.398,.243],[-60.264,.642,10.187,.152],
  [-59.139,.267,9.545,.077],[-58.744,.076,8.847,.025]]);
 sedge(face,[-60.841,.529,11.364],.934,.864,2.116,.534);
 sedge(face,[-60.625,.513,11.293],.741,.888,1.313,.734);
 sedge(face,[-56.413,.148,8.81],1.137,.926,2.141,.316);
}

export function buildRootSpill(face,beam){
 millCut(face,beam);
 backwater(face);
 // Joined footings under the cedar across the western inlet. The wide
 // root overlaps the sunlit ledge and tapers onto the standing surface.
 escarpment(face,[[-65.216,.356,14.56],[-63.032,.871,13.413],[-61.143,.467,13.715],
  [-61.492,.813,14.916],[-62.144,.843,15.281],[-63.406,.682,15.411]],'545e4a');
 escarpment(face,[[-64.685,.134,15.341],[-63.706,.49,14.936],[-62.299,.684,15.179],
  [-61.935,.316,16.147],[-62.35,.092,16.714],[-63.761,.128,16.059]],'3b4b43');
 escarpment(face,[[-62.612,-.073,16.316],[-61.858,.063,15.987],[-61.638,.012,17.627],
  [-62.16,-.084,17.768],[-62.918,-.227,16.873]],'343e3c');
 sedge(face,[-62.793,.548,14.357],.977,.714,2.395,.283);
 sedge(face,[-63.17,.273,15.611],.914,.923,1.741,.651);
 sedge(face,[-62.139,.008,16.525],.518,.467,2.917,.857);
}
