import {carpentry,interp} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';

const {cos,sin,PI,hypot}=Math;

// Inlaid carp on the cool stone road, following the two directions of
// the current. The fluted brass elsewhere belongs only to the high walk.
function fish(face,at,d,k,scale,side,body,fin){
 const p=(x,y,h=.022)=>at(d+x*scale*side,k+y*scale*side,h);
 const stroke=(points,tone,h)=>face(points.map(([x,y])=>p(x,y,h)),tone);
 stroke([[-.78,0],[-1.23,-.41],[-1.07,-.032],[-1.41,.25],[-.93,.17]],fin,.017);
 stroke([[-.52,.06],[-.28,.48],[.44,.4],[.63,.11]],fin,.018);
 stroke([[-.49,-.034],[-.15,-.373],[.21,-.44],[.41,-.13]],fin,.018);
 stroke([[-.98,.1],[-.17,-.272],[.352,-.25],[.835,-.097],[.93,.025],
  [.71,.183],[.11,.315],[-.46,.223]],body,.021);
 stroke([[-.88,.075],[.18,-.014],[.75,.166],[.07,.30],[-.46,.211]],'b05b26',.024);
 stroke([[.32,-.22],[.50,.005],[.351,.27],[.23,.28],[.433,.01]],'55302a',.026);
 stroke([[.58,-.051],[.67,-.094],[.757,-.018],[.695,.056],[.597,.039]],'291e26',.029);
 for(let i=0;i<3;i++){
  const x=i*.198-.382;
  stroke([[x,-.09],[x+.049,-.074],[x+.135,.043],[x+.015,.186],[x-.022,.15],[x+.061,.049]],'f3b560',.027);
 }
}

export function carvedTreads(b,o,at){
 const {beam,face}=carpentry(b);
 const tile=(d,e,k,t,tone,h=.005)=>face([at(d,k,h),at(e,k,h),at(e,t,h),at(d,t,h)],tone);
 const stones=['3a5158','324d53','33424d','394850','34444f'];
 for(let row=0;row<6;row++){
  const k=-2.16+row*.72;
  for(let i=-1;i<8;i++){
   const d=6.76+1.472*i+(row%2?.71:0),e=Math.min(d+1.438,17.76);
   if(e<=6.8||d>17.7)continue;
   tile(Math.max(6.8,d),e,k,k+.697,stones[(i+6+row*3)%stones.length]);
   if(i>=0&&e-d>.41)tile(d+.021,e,k+.673,k+.687,'725a43',.008);
  }
 }
 for(const side of [-1,1]){
  tile(6.92,17.81,side*1.70,side*1.94,'452c29',.009);
  tile(6.92,17.81,side*1.75,side*1.85,'aa6230',.011);
 }
 for(const d of [7.17,17.55]){
  tile(d-.109,d+.12,-2.29,2.29,'99532d',.012);
  tile(d-.08,d-.036,-2.29,2.29,'c69751',.015);
 }
 fish(face,at,12.97,.424,1.35,1,'e59949','a55532');
 fish(face,at,11.67,-.61,.894,-1,'aabfa0','718970');
 for(const [d,k,r] of [[14.94,.26,.44],[15.42,.57,.23],[10.18,-.72,.345]]){
  for(let j=0;j<14;j++){
   const arc=(n,rad)=>at(d+cos(n*.38)*rad*1.33,k+sin(n*.38)*rad*.603,.016);
   face([arc(j,r),arc(j+1,r),arc(j+1,r+.046),arc(j,r+.046)],'7c9c8c');
  }
 }
 // Join mitred boards at the real bends. A shared transverse profile
 // lets boards fan into the two ramps without leaving gaps in the walk.
 const plank=['7b3e25','9d502a','8f4221','803522','a45630'];
 const u=o.balcony;
 const edge=(i,side)=>{
  const p=u[i],a=i===1?p:u[i-1],z=i===u.length-2?p:u[i+1];
  const dx=z[0]-a[0],dy=z[1]-a[1],l=hypot(dx,dy);
  const w=(p[3]-.055)*side;
  return [p[0]-w*dy/l,p[1]+w*dx/l];
 };
 let boards=0;
 for(let i=2;i<=u.length-2;i++){
  const a=u[i-1],z=u[i],n=Math.ceil(hypot(z[0]-a[0],z[1]-a[1])/.487);
  const left=edge(i-1,-1),right=edge(i-1,1),farLeft=edge(i,-1),farRight=edge(i,1);
  for(let j=0;j<n;j++){
   const place=(v,k,h=.011)=>{
    const p=interp(left,farLeft,v),q=interp(right,farRight,v);
    let [x,y]=interp(p,q,k),g=gradeProfile(o,x,y);
    while(g.edge<.033&&Math.abs(k-.5)>.025){
     k+=k<.5?.006:-.006;
     [x,y]=interp(p,q,k);g=gradeProfile(o,x,y);
    }
    return [x,g.floor+h,y];
   };
   const f=j/n,t=(j+.95)/n;
   if(i===2&&t<.54||i===u.length-2&&f>.46)continue;
   const tone=plank[++boards%plank.length];
   for(let m=0;m<9;m++){
    const from=m/9,to=(m+1)/9;
    const board=[place(f,from),place(t,from),place(t,to),place(f,to)];
    if(!board.every(Boolean))continue;
    face(board,tone,0,.92+.043*cos(boards*1.91+m*.72));
    if((m+boards)%4===0){
     const streak=[place(f+.33/n,from,.016),place(f+.36/n,from,.016),
      place(f+.25/n,to,.016),place(f+.24/n,to,.016)];
     if(streak.every(Boolean))face(streak,'cd7942');
    }
   }
   for(const k of [0,.948]){
    const strip=[place(f,k,.022),place(t,k,.022),place(t,k+.052,.022),place(f,k+.052,.022)];
    if(strip.every(Boolean))face(strip,'d28135');
   }
  }
 }
 // Bronze clips and a tied guard timber sit entirely on the water side.
 for(const d of [6.95,10.43,13.79,17.27]){
  beam(at(d,-2.54,.26),at(d,-2.54,.42),.402,.479,'b5682a');
  beam(at(d,-2.54,.408),at(d,-2.54,.445),.27,.34,'643123');
 }
 beam(at(7,-2.53,.33),at(17.25,-2.53,.33),.14,.105,'c8843f');
}

export function windCabinet(b,at,rank){
 const {beam,face}=carpentry(b);
 for(const h of [-.38,.51,1.17,1.51]){
  beam(rank(-1.58,-.14,h),rank(1.58,-.14,h),.194,.159,'652521');
 }
 for(const side of [-1,1]){
  beam(rank(0,-.19,-.36),rank(side*1.53,-.19,1.18),.134,.15,'a4491e');
  beam(rank(side*1.63,-.125,1.43),rank(side*1.63,-.125,2.32),.153,.15,'7c2217');
 }
 for(let i=0;i<6;i++){
  const d=-1.45+i*.489;
  const pane=(x,h)=>rank(d+x,-.347,h);
  face([pane(0,1.625),pane(.42,1.625),pane(.42,1.924),pane(0,1.924)],i%2?'ed7121':'f79035',.58);
  beam(pane(.156,1.63),pane(.156,1.931),.048,.037,'672221');
 }
 beam(at(15.61,9.73,.53),at(15.32,10.78,1.29),.172,.189,'874124');
}
