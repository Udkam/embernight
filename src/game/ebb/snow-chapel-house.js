import {carpentry,frame,stain,interp} from './festival-joinery.js';
import {iceCut} from './snow-chapel-tracks.js';

const {sin,cos,PI,min,abs}=Math;
const soot='202f32',umber='4f3931',cedar='644638',ash='91a6a7';

// A low canted pair of eaves. The forward edge turns up at the hips
// while a changing thickness of snow interrupts the ceramic ribs.
function canopy(b,place,width,rise,depth,wind,broken=false){
 const {face,beam}=carpentry(b);
 const line=(u,v,dh=0)=>{
  const edge=abs(u);
  return place(u*(width*.5-v*.397),rise*(.037*v+.963*v*v)+dh+
   (.543-.41*v)*edge**4+wind*u+.126*sin(4.411*u+.47*v),-depth*v);
 };
 const n=Math.ceil(width/.327);
 for(let i=0;i<n;i++){
  const u=2*i/n-1,w=u+2/n;
  const chip=broken&&u>.23&&u<.59;
  const lip=chip?.56+.071*cos(i*.62):.029*cos(i*1.631);
  const cap=chip?.811:.204+.183*sin(i*.423)+.076*cos(i*3.21);
  for(let j=0;j<4;j++){
   const v=lip+(1-lip)*j/4,z=lip+(1-lip)*(j+1)/4;
   face([line(u,v),line(w,v),line(w,z),line(u,z)],i%3?'3b5259':'485e60');
   beam(line(u,v,.018),line(u,z,.018),.072,.074,'5f7473');
   const a=min(1,Math.max(v,cap)),d=min(1,Math.max(v,cap+.056*cos(i)));
   if(z>a&&z>d)face([line(u,a,.064),line(w,d,.072),line(w,z,.093),line(u,z,.082)],
    i%4?'adbcb9':'a8b6b5');
  }
  beam(line(u,lip,-.134),line(w,lip,-.134),.241,.273,soot);
  beam(line(u,lip,.031),line(w,lip,.031),.181,.093,'748887');
  beam(line(u,1,.134),line(w,1,.134),.253,.336,ash);
 }
}
function foundation(b){
 const {beam}=carpentry(b);
 const foot=[[-5.22,-14.19],[-5.39,-16.88],[-3.17,-20.32],[3.98,-20.64],[5.12,-16.73],[5.07,-14.31]];
 b.cap(foot,.206,stain('46575a'));
 for(const [i,a] of foot.entries())b.side(a,foot[(i+1)%foot.length],-2.24,.206,stain('30454b'));
 // The continuous sill and the benches stay when the high truss is cut
 // away. The old west entrance remains the only way round this wall.
 beam([-4.568,.469,-17.157],[4.618,.423,-17.157],.399,.547,'392f2a');
 beam([-4.618,.772,-17.157],[4.701,.722,-17.157],.438,.094,'627473');
 for(const s of [-1,1]){
  beam([4.57*s,.481,-17.241],[4.671*s,.483,-15.26],.38,.552,'3e3730');
  beam([4.57*s,.78,-17.241],[4.671*s,.77,-15.26],.411,.072,'768985');
  const a=[3.92*s,.618,-14.757],z=[.444*s,.606,-14.74];
  beam(a,z,.694,.156,'624737');
  for(const k of [.21,.86]){
   const p=interp(a,z,k);beam([p[0],.091,p[2]],p,.353,.267,'3b3632');
  }
  beam(interp(a,z,.27),interp(a,z,.69),.713,.17,'7f5b43');
 }
}
export function chapelGable(b){
 const {beam,face,cord}=carpentry(b);
 // A closed truss, with blank paper at its back instead of a false door.
 face([[-4.46,.15,-17.16],[4.42,.15,-17.16],[4.32,5.85,-17.16],[-4.37,6.41,-17.16]],'1e292d');
 for(let i=0;i<13;i++){
  const x=-4.313+i*.67,h0=.2+.095*cos(i),h1=5.71-.218*sin(i*1.42);
  face([[x,h0,-17.024],[x+.657,h0,-17.024],[x+.657,h1,-17.024],[x,h1,-17.024]],
   i>3&&i<9?'493e36':i%3?'3b3430':'53473e');
 }
 for(const h of [.673,1.179,3.721,5.63])beam([-4.64,h+.13,-16.9],[4.59,h-.15,-16.9],.194,.214,umber);
 for(const s of [-1,1]){
  const left=s<0;
  const sill=[4.7*s,.29,-15.39],tenon=[3.38*s,4.86,-16.41],heel=[4.813*s,.34,-17.69];
  beam(sill,tenon,.573,.616,'432f29');
  beam(heel,tenon,.603,.51,soot);
  beam(tenon,[1.49*s,6.194,-16.6],.431,.373,cedar);
  beam([4.77*s,2.29,-15.63],[2.01*s,5.73,-16.694],.359,.31,'493023');
  const wall=[[4.56*s,.429,-15.42],[4.61*s,.429,-17.942],[3.548*s,5.441,-17.748],[3.397*s,5.095,-16.31]];
  face(wall,left?'374242':'4b514d');
  for(let i=0;i<4;i++){
   const a=interp(sill,tenon,.13+.184*i),d=interp(heel,tenon,.13+.184*i);
   beam(a,d,.184,.131,'825942');
  }
  cord([4.674*s,.867,-15.704],[1.748*s,6.13,-16.442],.47,.089,'856d4f',8);
 }
 beam([-4.84,5.994,-16.573],[4.78,6.123,-16.573],.472,.358,umber);
 beam([-3.866,6.32,-16.586],[3.946,6.23,-16.586],.381,.32,'73523c');
 canopy(b,frame(-.147,6.113,-15.931),10.612,1.936,3.311,-.263);
}
// Narrow bays run around the sides of the nave. Their ends are closed
// by folded boards; neither the light nor the floor promises a passage.
function choir(b,place,width,height,depth,split){
 const {beam,face}=carpentry(b),half=width*.5;
 const row=(x,h,z=0)=>place(x,h,z);
 const sill=(h,k,col)=>beam(row(-half,h,k),row(half,h,k),.211,.177,col);
 for(const s of [-1,1]){
  const x=half*s;
  face([row(x,-1.679,.02),row(x,height,0),row(x,height+.69,-depth),row(x,-1.67,-depth)],'334345');
  beam(row(x,-1.616,0),row(x,height,-.19),.218,.255,'4c392e');
 }
 const run=Math.ceil(width/.417);
 for(let i=0;i<run;i++){
  const x=width*i/run-half,z=width*(i+1)/run-half;
  const c=cos(i*.87),lit=c>.39&&i!==2;
  face([row(x,-1.913),row(z,-1.913),row(z,height),row(x,height)],i%3?'443930':'52483b');
  face([row(x+.025,.586,.06),row(z-.023,.586,.06),row(z-.023,height-.267,.06),
   row(x+.025,height-.267,.06)],lit?'88684d':c>-.39?'625548':'28353a',lit?.026:0);
 }
 sill(.11,.061,soot);sill(.531,.08,'634330');
 sill(height-.241,.06,cedar);
 canopy(b,(x,h,z)=>place(x,h+height,z+.272),width+.558,depth*.43,depth,split?.22:-.124,split);
}
export function chapelHouse(b){
 foundation(b);
 // The north-west bench follows the rock turn. Its foot leaves the
 // western landing and the whole of the two outside refuges open.
 choir(b,frame(-15.112,0,-12.06,-.532),6.168,2.288,1.71,true);
 choir(b,frame(16.66,0,-12.38,.49),6.443,2.862,2.387,false);
 choir(b,frame(20.82,0,-3.54,PI*.5),10.32,2.291,2.583,true);
 iceCut(b,[[-19.432,-6.123,.184,.122,-1.32],[-18.323,-8.059,.453,-.526,-1.34],
  [-16.34,-10.48,.672,-.654,-1.182],[-13.94,-12.37,.358,-.68,-1.31],[-11.877,-13.05,.284,-.52,-1.777]]);
 iceCut(b,[[13.759,-13.237,.243,1.039,-2.33],[15.435,-11.99,.674,.731,-2.059],
  [17.555,-10.916,1.107,1.68,-1.89],[19.487,-7.952,.883,1.597,-1.294],[20.14,-4.578,.382,1.355,-.41]]);
 iceCut(b,[[20.24,-1.112,.289,1.369,.663],[20.054,.393,.718,2.873,1.108],
  [19.95,1.48,1.354,4.019,1.205],[19.845,2.602,1.043,3.619,1.601],
  [19.73,3.693,.659,2.683,1.678],[19.232,6.261,.387,1.619,.817],
  [17.18,9.81,.49,1.482,1.115],[15.03,11.39,.258,.734,1.336]]);
 // West of the nave the jamb ends short of the adjoining catch basin.
 iceCut(b,[[-19.5,-.292,.027,.364,-.774],[-19.49,-2.48,.105,.327,-.546],
  [-19.474,-4.46,.126,.354,-.311],[-19.433,-6.335,.239,.314,-.733]]);
 submerged(b);
}
function submerged(b){
 const {beam,face}=carpentry(b);
 // A collapsed gallery hangs from the seaward foundation. Only the
 // weather side has snow on it; the lower course is broken off in water.
 const stations=[
  [-16.97,8.94,-12.21,12.301,1.091,-.231],[-12.236,12.307,-6.67,14.01,1.913,-.041],
  [-6.67,14.01,3.592,14.088,2.369,.092],[8.27,13.686,12.38,12.95,1.137,-.296],
  [12.38,12.95,16.674,9.958,1.651,-.451]
 ];
 for(const [x,z,x1,z1,span,high] of stations){
  const dx=x1-x,dz=z1-z,n=Math.ceil(Math.hypot(dx,dz)/.343);
  const length=Math.hypot(dx,dz);
  const at=(u,v,h=0)=>[x+dx*u-dz/length*(span*v-.017),
   high-.189*u+.097*sin(u*7+x1)-1.317*v+.254*v*v+h,z+dz*u+dx/length*(span*v-.017)];
  face([at(0,0,-1.941),at(1,0,-1.941),at(1,0),at(0,0)],'24363a');
  beam(at(0,0,-.057),at(1,0,-.057),.452,.221,'4c413a');
  beam(at(0,0,.066),at(1,0,.066),.221,.081,'7c8e89');
  for(let i=0;i<n;i++){
   const a=i/n,c=(i+1)/n;
   const lip=.899-.232*cos(i*.41+x)-.103*sin(i*1.47+x);
   if(i%4===0)beam(at(a,0,-.116),at(a,lip+.136,-.095),.207,.193,'3e3932');
   face([at(a,0),at(c,0),at(c,lip),at(a,lip+.089)],i%2?'42555a':'475b5e');
   beam(at(a,0,.014),at(a,lip,.028),.073,.059,'597477');
   const snow=.12+.314*sin(x*.49+i*.359)+.069*cos(i*3.32);
   if(snow>.076)face([at(a,.008,.047),at(c,.008,.052),at(c,snow,.03),at(a,snow+.06,.04)],ash);
  }
 }
}
