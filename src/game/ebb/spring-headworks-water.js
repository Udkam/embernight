import {carpentry,frame,interp} from './festival-joinery.js';
import {mark} from './morning-vale-relief.js';
import {ebbEstuarySurface as water} from './depth.js';

const {cos,sin,PI,hypot}=Math;
const bed=water-.26;

// The original culvert starts on the shoulder of the spring, behind the
// white bough. The last piece has sheared away above the old mill tail.
// This is the lower edge of the free lip, in world X, height, Z.
export const spillLip=Object.freeze([249.02,1.16,-102.41]);
// Take the steeper drop immediately after the intake. From the shoulder
// of the ridge the traveller can see over the rear cheek at the elbow.
const sluice=[
 [235.8,1.78,-108.1],[237.196,1.728,-107.998],[239.728,1.381,-107.692],
 [241.637,1.336,-106.99],[243.138,1.304,-106.232],[245.61,1.281,-105.312],
 [246.941,1.264,-104.706],[248.152,1.221,-103.376],spillLip
];

// The upper bank and the mill tile meet at exactly the same cross section.
// Cut the timber from a hollow log. Both end grain and the dark water in
// the trough show through the open end, even when the spray is disabled.
function runway(b,first,last){
 const {face,beam}=carpentry(b);
 function section(i,x,h){
  const a=sluice[Math.max(0,i-1)],p=sluice[i],c=sluice[Math.min(i+1,sluice.length-1)];
  const dx=c[0]-a[0],dz=c[2]-a[2],d=hypot(dx,dz);
  const span=i<2?.772*x:x;
  return [p[0]-span*dz/d,p[1]+h,p[2]+span*dx/d];
 }
 const cheeks=[[-.438,.577],[-.374,.133],[-.231,0],[.238,0],[.388,.127],
  [.445,.563],[.321,.561],[.278,.218],[-.257,.218],[-.331,.566]];
 const paint=['704329','573222','412a23','533022','845036',
  'ac8151','855135','354341','634832','ae8259'];
 const edge=(i,k)=>{
  const [x,y]=cheeks[k],chop=y>.5?(.044*sin(i*3.1+k)-.028*(i===7)):0;
  return section(i,x,y+chop);
 };
 for(let i=first;i<last;i++){
  for(let k=0;k<10;k++){
   const j=(k+1)%10;
   face([edge(i,k),edge(i,j),edge(i+1,j),edge(i+1,k)],paint[k],0,.96+.065*sin(2.17*i*k));
  }
  face([section(i,-.262,.326),section(i,.282,.326),
   section(i+1,.282,.326),section(i+1,-.262,.326)],'467a74');
  // Growth follows the sawn board. Abrasion goes across the grain at
  // the seat of the iron dog. Never repeat the same streak at a joint.
  const rib=(u,h)=>interp(section(i,.398+.047*h,.128+.448*h),
   section(i+1,.398+.047*h,.128+.448*h),u);
  const h=.28+.12*sin(i*3.07);
  face([rib(.06,h),rib(.519,h+.067),rib(.942,h+.019),rib(.708,h-.034)],'51312a');
  face([rib(.138,.796),rib(.402,.844),rib(.751,.805)],'ce915c');
  if(i===2||i===5){
   // The older lower edge has split off the scarf joint. Expose the
   // dark underside in front of the lighter tree rather than a full rail.
   const peel=(u,y,v=0)=>interp(section(i,.427+v,y),section(i+1,.408+v*2,y),u);
   face([peel(.219,.186),peel(.623,.096,.023),peel(.937,-.181,.075),
    peel(.586,-.042,.029)],'624132');
   face([peel(.219,.186),peel(.623,.096,.023),peel(.754,.105,-.045)],'ac7d45');
   face([peel(.586,-.042,.029),peel(.794,-.046,.17),peel(.688,.06,.037)],'b68c54');
  }
  if(i===first||i===4||i===6||i===7){
   const dog=(s,u,y)=>interp(section(i,s*.462,y),section(i+1,s*.462,y),u);
   for(const s of [-1,1]){
    face([dog(s,.061,.027),dog(s,.16,.027),dog(s,.16,.616),dog(s,.061,.616)],'345052');
    if(s>0){
     face([dog(s,.061,.616),dog(s,.16,.616),dog(-s,.16,.616),dog(-s,.061,.616)],'658678');
     face([dog(1.026,.07,.457),dog(1.026,.149,.457),dog(1.026,.149,.528),dog(1.026,.07,.528)],'b68a46');
    }
   }
  }
 }
 // Cross-sills carry the weight down a pair of splayed, tide-stained
 // uprights. The lean of the last post follows the sinking channel.
 for(const i of [2,5,7]){
  if(i<first||i>=last)continue;
  const post=(u,y)=>section(i,u,y);
  const uprights=i===7?[.248]:[-.353,.353];
  for(const x of uprights){
   const q=post(x,-.156),foot=post(x*1.45,-sluice[i][1]+bed);
   beam(foot,interp(foot,q,.42),.249,.243,'34413a');
   beam(interp(foot,q,.414),q,.224,.225,'63402c');
  }
  beam(post(i===2?-.531:-.707,-.12),post(.734,-.12),.259,.271,'795034');
  const brace=post(.39,-1.137);
  beam(brace,interp(post(.38,-.07),section(i+1,.362,-.064),.644),.142,.143,'805238');
  if(i===7){
   // A short tie locks the last saddle to the rear post of the pavilion.
   // The diagonal below it stays entirely to the west of the spill.
   const rear=frame(244.95,.24,-100.82,.191);
   const joint=rear(2.47,.783,-1.43);
   beam(joint,post(.282,-.162),.145,.181,'654027');
   beam(rear(2.47,.012,-1.43),post(.264,-.211),.123,.131,'7a5436');
   beam(rear(2.47,.647,-1.43),rear(2.47,.86,-1.43),.26,.263,'43564d');
  }
 }
 if(last===sluice.length-1){
  const end=k=>edge(last,k);
  face([end(0),end(1),end(8),end(9)],'b7864e');
  face([end(1),end(2),spillLip,end(8)],'926336');
  face([spillLip,end(3),end(4),end(7)],'bb8349');
  face([end(4),end(5),end(6),end(7)],'d49e60');
  face([end(8),end(7),spillLip],'6d8771');
  face([end(8),section(last,-.262,.326),section(last,.282,.326),end(7)],'6faca2');
 }
}

export function feedSluice(b){runway(b,0,3);}

// Only the sunken left arc remains. Its paired cheeks lean with the
// bearing, with an empty sky between the sawn spokes and the broken rim.
const hub=[252.85,1.8,-100];
function wheelPoint(u,v,w){
 const lift=.9968*v-.0799*w,depth=.0799*v+.9968*w;
 return [hub[0]+.9881*u-.1539*depth,hub[1]+lift,hub[2]+.1539*u+.9881*depth];
}
const polar=(a,r,z)=>wheelPoint(r*cos(a),r*sin(a),z);
const rad=deg=>deg*PI/180;

function felloe(b){
 const {face,beam}=carpentry(b);
 const joints=[137,145,154,162,170,180,188,197,205,214,223,231,240];
 const angles=[joints[0]];
 for(let i=1;i<joints.length;i++)angles.push((joints[i-1]+joints[i])*.5,joints[i]);
 const rim=['53382f','77543e','80593f','754d35','684332','765039','6e4736'];
 for(const side of [-1,1]){
  const z=side*.432;
  const at=(k,r,w=0)=>{
   const off=side===1&&k===0?1.82:0;
   return polar(rad(angles[k]+off),r+.019*sin(k*1.18+side),z+w);
  };
  for(let k=1;k<angles.length;k++){
   const edge=(r,w)=>[at(k-1,r,w),at(k,r,w)];
   const strip=(lo,hi,c,t=1)=>face([lo[0],lo[1],hi[1],hi[0]],c,0,t);
   const course=Math.ceil(k/2),wet=course>8;
   const outer=edge(3.65,.096),inner=edge(3.268,.096),front=edge(3.582,.126);
   const back=edge(3.65,-.109),underside=edge(3.263,-.109);
   strip(back,outer,wet?'3b5042':'76533e');
   strip(underside,inner,'392920');
   strip(underside,back,'482d25');
   strip(inner,front,rim[(course+1)%7],wet?.68:1);
   strip(front,outer,wet?'58634a':'9c784e');
   if(side<0||course>9||k%2)continue;
   const scratch=(t,r)=>interp(at(k-2,r,.151),at(k,r,.151),t);
   face([scratch(.044,3.419),scratch(.651,3.485),scratch(.921,3.438),scratch(.723,3.408)],'512d20');
   if(course%2){
    face([scratch(.854,3.27),scratch(.987,3.27),scratch(.987,3.632),scratch(.854,3.632)],'476159');
    const nail=(t,r)=>interp(at(k-2,r,.161),at(k,r,.161),t);
    face([nail(.906,3.436),nail(.854,3.49),nail(.919,3.536),nail(.984,3.481)],'c59957');
   }
  }
  const chip=polar(rad(side<0?129:135),3.584,z-.029);
  face([at(0,3.65,.098),at(0,3.26,.098),at(0,3.263,-.109),at(0,3.65,-.109)],'a16b46');
  face([at(0,3.65,.096),chip,at(0,3.45,.113)],'cc975b');
  face([at(0,3.65,-.109),chip,at(0,3.65,.096)],'76502f');
 }
 for(const degree of [146,170,189,214]){
  const a=rad(degree);
  for(const z of [-.323,.328]){
   const foot=polar(a,.229,z),tenon=polar(a,3.482,z);
   beam(foot,tenon,degree===170?.207:.156,.184,z<0?'553424':'8c5937');
   if(z<0)continue;
   const split=(r,t)=>wheelPoint(r*cos(a)-t*sin(a),r*sin(a)+t*cos(a),z+.125);
   face([split(.375,-.031),split(2.1,-.066),split(3.207,-.032),split(2.86,.016)],'c08752');
  }
  beam(polar(a,3.395,-.662),polar(a,3.395,.577),.147,.174,'62402d');
 }
 // Wedges severed at different distances from their sockets.
 for(const [a,r]of [[1.89,1.492],[.68,.834],[-.307,1.512]]){
  const splinter=polar(a,r,.286);
  beam(polar(a,.248,.246),splinter,.174,.201,'694533');
  face([polar(a-.071,r,.377),polar(a+.019,r+.247,.361),polar(a+.087,r,.332)],'ba865a');
 }
}

// The scoop is a split length of bamboo lashed to the wheel. Dark inside
// faces and a thick rim distinguish a hollow mouth from a solid paddle.
function bucket(b,angle,size){
 const {face}=carpentry(b),a=rad(angle),co=cos(a),si=sin(a);
 const tube=(u,r,k)=>{
  const v=3.713+u*.192+r*cos(k*PI/4),w=r*sin(k*PI/4);
  return wheelPoint(co*v-u*si,si*v+u*co,w);
 };
 const mouth=-size*.482,heel=size*.518;
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  const ring=(l,r,u,v,c)=>face([tube(l,r,i),tube(l,r,j),tube(u,v,j),tube(u,v,i)],c,0,.91+.072*cos(i*1.2));
  ring(mouth,.294,heel,.245,i%3?'9f814b':'796342');
  ring(mouth,.294,mouth,.217,'e4b36a');
  ring(mouth,.217,mouth+.302,.18,'493626');
  ring(.083,.299,.182,.289,'39453a');
  face([tube(mouth+.302,.18,i),tube(mouth+.302,.18,j),tube(mouth+.302,0,0)],'2b2824');
 }
}

function bearing(b){
 const {beam,face}=carpentry(b);
 // The uprights straddle the shaft. The dry diagonal is tenoned into
 // a short sill, with the old high-water line still on the lower posts.
 for(const w of [-.815,.729]){
  const at=(x,y)=>wheelPoint(x,y,w);
  for(const [x,span]of [[-.26,-1.137],[.22,1.58]]){
   const foot=at(span,-3.161),head=at(x,-.164),tide=interp(foot,head,.41);
   beam(foot,tide,.366,.362,'344844');
   beam(tide,head,.327,.357,'784728');
   const strap=interp(tide,head,.69);
   beam(strap,interp(tide,head,.762),.376,.409,'37504c');
   if(w>0){
    // The wedge, checking and an old tide stain follow the rake of each
    // leg rather than the grain of the horizontal cap above them.
    const leg=(t,d)=>wheelPoint(span+t*(x-span)+d,-3.161+t*2.997,w+.211-.037*t);
    const right=x>0;
    face([leg(.437,-.077),leg(.809,-.044),leg(.682,.006),leg(.637,-.023)],'513325');
    face([leg(.573,.066),leg(.796,.087),leg(.712,.042)],'ad7443');
    face([leg(.345,-.134),leg(.347,.146),leg(right?.56:.498,.103),
     leg(right?.483:.527,-.047),leg(.538,-.142)],'415448');
   }
  }
  beam(at(-.729,-.281),at(.839,-.281),.51,.363,'874b31');
  beam(at(-.593,.095),at(.633,.095),.412,.464,'784024');
  if(w<0)continue;
  const end=at(2.615,-1.463);
  beam(at(.675,-1.176),end,.293,.30,'664232');
  beam(at(1.02,-2.376),at(2.063,-1.419),.165,.183,'825338');
  const sill=(x,y,z=.913)=>wheelPoint(x,-1.078-.147*x+y,z);
  face([sill(1.222,.129),sill(2.231,.069),sill(2.73,.163),sill(1.911,.144)],'a87446');
  face([sill(1.99,-.017),sill(2.621,-.032),sill(2.901,-.129),sill(2.393,-.137)],'84522e');
  face([sill(2.61,.113,.596),sill(3.033,.136,.668),sill(2.567,.003,.833)],'9c6c46');
  beam(sill(2.108,-.192,w),sill(2.157,.193,w),.337,.145,'3c534b');
  for(const x of [-.482,.488])beam(at(x,-.49),at(x,.413),.548,.132,'536760');
 }
 // Concentric bands step into a recessed square drive key. No circular
 // face or evenly spaced running spokes survive above the broken bank.
 const lathe=(z,r,k)=>wheelPoint(r*cos(k*PI/5+.23),r*sin(k*PI/5+.23),z);
 const rings=[[-1.37,.293],[.936,.315,'67432b'],[.976,.401,'4e6559'],
  [1.212,.377,'664432'],[1.271,.307,'a77649'],[1.259,.243,'604332']];
 for(let i=0;i<10;i++){
  const row=j=>[lathe(rings[j][0],rings[j][1],i),lathe(rings[j][0],rings[j][1],i+1)];
  for(let j=1;j<rings.length;j++){
   const [a,c]=row(j-1),[d,e]=row(j);
   face([a,c,e,d],rings[j][2],0,.94+.11*cos(i*2.86));
  }
  face([...row(rings.length-1),wheelPoint(0,0,1.27)],'3c2b23');
 }
 beam(wheelPoint(0,.028,1.251),wheelPoint(.045,-.035,1.424),.217,.243,'9e7244');
 // Dark recessed jaws, a driven pin and the cracks radiating away from
 // the bearing break the outline of the otherwise square plummer block.
 const cheek=(x,y,z=1.013)=>wheelPoint(x,y,z);
 face([cheek(-.721,-.101),cheek(.82,-.096),cheek(.744,-.131),cheek(-.722,-.174)],'372723');
 face([cheek(-.713,-.379),cheek(-.21,-.321),cheek(-.332,-.355),cheek(-.61,-.413)],'ad7144');
 face([cheek(.268,-.262),cheek(.764,-.237),cheek(.501,-.304)],'543426');
 face([cheek(-.472,.331),cheek(.459,.336),cheek(.29,.24),cheek(-.417,.269)],'3a443e');
 beam(cheek(-.522,-.301,.961),cheek(-.578,-.32,1.098),.119,.157,'b98849');
 const stud=(d,h)=>cheek(-.478+d,.207+h,1.039);
 face([stud(-.061,0),stud(0,-.061),stud(.062,0),stud(0,.061)],'937842');
 face([stud(-.062,0),stud(.062,0),cheek(-.478,.253,1.064)],'c89657');
 // Hemp still holds the cracked right cheek to the seat. Each turn
 // climbs the inclined post before disappearing under the axle block.
 for(const [offset,tilt] of [[.518,.239],[.627,.181],[.714,.035]]){
  const turn=(u,v,w)=>wheelPoint(offset+u+tilt*(.31-v),v,w);
  const wrap=[[.239,.491],[.321,.905],[.263,.996],[-.336,.973],[-.486,.866],[-.472,.636]];
  for(let k=1;k<wrap.length;k++){
   const a=wrap[k-1],c=wrap[k];
   face([turn(0,...a),turn(.063,...a),turn(.059,...c),turn(0,...c)],
    ['956441','ae894d','957346','80603e','574332'][k-1]);
  }
 }
}

// A single runner twines over the sunken wheel and hangs free of the
// snapped rim. Fold the two sides of each heart-shaped leaf separately.
function bindweed(b,stem,scale){
 const {face}=carpentry(b);
 for(let i=1;i<stem.length;i++){
  const a=stem[i-1],c=stem[i],p=interp(a,c,.67);
  const edge=([x,y,z],j)=>[x+.027*scale,y+.022*scale,z+.025*sin(j)];
  face([a,c,edge(c,i),edge(a,i-1)],i%3?'76653c':'978652');
  if(i===1||i===4)continue;
  const side=i%2?1:-1,length=scale*(.365+.125*sin(i*2.27));
  const at=(u,v,lift=0)=>mark(b,[
   p[0]+length*(u*side*.668+.513*v),
   p[1]+length*(u*(.234-.967*u)+side*.405*v),
   p[2]+length*(u*.27+lift-.12*Math.abs(v))
  ],2,v*2.2,u,i);
  const tip=at(1,0),fold=at(.43,0,.169);
  for(const s of [-1,1]){
   const lobe=at(.247,s*.457),flank=at(.631,s*.336);
   const dye=s>0?'829446':'466f49';
   face([at(0,0),lobe,fold],dye,0,.78);
   face([fold,lobe,flank,tip],dye);
  }
 }
}

// Each station records the wet toe, the crest and the depth of the shelf.
// The underside slopes back into the bank. Short shelves and a continuous
// broken lip stop the shoreline reading as a line of round boulders.
function ledge(b,stations,side){
 const {face}=carpentry(b);
 const colour=['233e48','334849','344c4e','827557','496359','49644f','5e704d','43534b','2b4347'];
 const rows=stations.map(([x,z,h,d],k)=>{
  const seam=.037*cos(k*2.268)+.029*sin(k*.969);
  const stone=(u,y,lift,offset=0)=>mark(b,[x+offset,y,z-side*u*d],1,
   .266*sin(k*1.609+u),lift,side*(1-.88*lift));
  return [[x,bed,z-.058*d*side],stone(.035,-.782+.058*cos(k*2),.137),
   stone(.084,-.693+seam,.214),stone(.041,-.572+seam,.276,.052),
   stone(.124,.57*(h+.54)-.54,.238,-.073),stone(.092,h-.13,.4),
   stone(.171,h-.012,.89),stone(.518,h+.078*sin(k),.985),
   stone(.831,h-.155,.74),[x,bed,z-side*d]];
 });
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],c=rows[i];
  for(let k=0;k<colour.length;k++){
   face([a[k],a[k+1],c[k+1],c[k]],colour[k],0,.936+.097*sin(i*2.36+.53*k));
  }
  // An old flood line follows the stone discontinuously.
  if(i!==3&&i!==7){
   const at=(p,t)=>{
    const v=interp(p[2],p[3],t);
    v[2]+=.013*side;return v;
   };
   face([at(a,.1),at(c,.268),at(c,.681),at(a,.803)],i%3?'667766':'677457');
  }
 }
 for(const row of [rows[0],rows.at(-1)]){
  const q=interp(row[0],row.at(-1),.5);
  for(let i=1;i<row.length;i++)face([q,row[i-1],row[i]],'3d5553');
 }
 return rows;
}

// Arched leaves are widest at the shoulder and curl independently about
// their midribs. Use the rock finish's own veining at all quality levels.
function sedge(b,base,scale,phase,count){
 const {face}=carpentry(b);
 const leaf=['61835c','426942','436e4c','82965a','375343'];
 for(let k=0;k<count;k++){
  const a=phase+k*2.38,r=scale*(.638+.237*sin(k*2.691+phase));
  const height=.23+.443*sin(.91*a),width=.12+.076*cos(1.82*k+phase);
  const point=(u,v)=>{
   const arch=4*u*(1-u),reach=r*(.097+.94*u*u);
   const p=[base[0]+reach*cos(a)-width*r*v*sin(a),base[1]+r*(u*height+.51*arch+.069*v),
    base[2]+reach*sin(a)+width*r*v*cos(a)];
   return mark(b,p,2,v,u,a);
  };
  const l=point(.43,-.874),q=point(.468,.941),tip=point(1,0);
  face([point(0,0),l,q],leaf[k%5],0,.74);
  face([l,q,tip],leaf[k%5]);
 }
}

function millBank(b){
 const {beam,face}=carpentry(b);
 const bank=ledge(b,[
  [251.84,-100.16,-.187,1.761],[252.12,-99.8,.337,1.643],
  [253.17,-99.69,.641,2.069],[253.82,-99.402,.248,2.677],
  [254.146,-99.617,.432,2.402],[254.83,-99.814,.286,2.942],
  [255.937,-100.002,1.124,2.984],[256.437,-99.979,1.386,3.131],
  [257.36,-100.806,.497,2.668],[258.69,-101.214,.144,2.363],
  [259.333,-102.083,-.131,1.417]
 ],1);
 // The far pier survives only as two leaning piles and a split lintel.
 // The broken upper joint hangs above the water and leaves the diagonal
 // through the notch completely open.
 beam([255.83,.93,-101.163],[256.07,2.136,-101.452],.391,.412,'67452d');
 beam([257.197,.19,-101.553],[256.872,1.942,-101.754],.278,.338,'504235');
 beam([254.754,2.173,-101.183],[257.394,1.851,-101.753],.488,.341,'67422e');
 beam([256.84,1.522,-101.846],[256.915,2.123,-101.681],.563,.176,'526857');
 face([[254.854,2.32,-100.972],[254.083,2.346,-100.855],[254.998,2.145,-100.93]],'c09154');
 face([[254.965,2.019,-100.926],[254.461,1.985,-100.829],[254.748,2.116,-101.037]],'a17752');
 sedge(b,bank[6][6],1.19,1.07,10);
 sedge(b,bank[4][7],.941,.44,8);
 sedge(b,bank[9][6],.766,3.133,6);
 sedge(b,bank[2][7],.712,.318,7);
 bindweed(b,[[256.448,1.21,-100.684],[256.152,1.722,-100.958],[256.253,2.146,-101.148],
  [255.913,2.31,-101.273],[255.554,2.27,-101.082],[255.198,2.182,-100.917],
  [255.063,1.914,-100.791],[255.234,1.638,-100.716],[255.012,1.28,-100.777],
  [254.947,.987,-100.672],[255.036,.841,-100.577]],1.23);
}

export function buildWheel(b){
 runway(b,3,8);
 felloe(b);
 bucket(b,157,1.144);
 bucket(b,204,.936);
 bindweed(b,[[151,3.46,.193],[148,3.75,.38],[145,3.683,.577],[144,3.351,.653],
  [149,3.139,.611],[152,2.92,.614],[157,2.912,.596],[162,2.736,.651],
  [166,2.72,.561],[171,2.746,.533],[176,2.766,.442]].map(([a,r,z])=>polar(rad(a),r,z)),.856);
 bearing(b);
 millBank(b);
}

// Worn chestnut boards sit entirely on the south bank. The deep notch
// between the two abutments frames the existing path, without a lintel
// crossing the player or inviting them to walk out over the water.
function tailgate(b){
 const {face,beam}=carpentry(b);
 const left=[248.904,-.046,-92.542],right=[252.852,.418,-91.832];
 const point=(u,h=0,v=0)=>{
  const p=interp(left,right,u);
  return [p[0]-.177*v,p[1]+h,p[2]+.984*v];
 };
 for(const [t,h] of [[.107,.666],[.781,.907],[.945,.52]]){
  const head=point(t,h,.019),foot=point(t-.043,bed-point(t)[1],-.272);
  const waist=interp(foot,head,.565);
  beam(foot,waist,.374,.34,'2c4947');
  beam(waist,head,.353,.318,'704229');
  beam(point(t-.003,h-.225),point(t,h-.113),.389,.382,'3a5955');
  // End-grain plane, an empty mortise and two broken teeth.
  const cut=(x,z,y=.012)=>point(t+x,h+y,.018+z);
  face([cut(-.036,-.14),cut(.038,-.14),cut(.036,.118),cut(-.037,.118)],'b18453');
  face([cut(-.016,-.054,.024),cut(.021,-.054,.03),cut(.016,.081,.032),cut(-.02,.073,.025)],'302723');
  face([cut(-.019,.104),cut(-.011,.108,.154),cut(.008,.104)],'b47c45');
 }
 const course=(a,c,h,v,colour)=>{
  const layer=(x,y,d)=>point(x,h+y,v+d);
  const broken=layer(c,.021,.09);
  face([layer(a,-.101,.094),layer(c-.069,-.101,.096),broken,layer(a,.112,.094)],colour);
  face([layer(a,.112,.094),broken,layer(c-.056,.045,-.117),layer(a,.104,-.117)],'95643c');
  face([layer(c-.069,-.101,.096),layer(c-.056,.045,-.117),broken],'bd8a4e');
  face([layer(a,.112,-.117),layer(c-.058,.054,-.117),layer(c-.076,-.103,-.117),layer(a,-.103,-.117)],'4b3126');
 };
 course(-.025,.774,-.307,-.089,'472f22');
 course(.018,.63,-.098,-.083,'724127');
 course(-.066,.46,.117,-.098,'895437');
 beam(point(.014,.282,.123),point(.418,.346,.139),.302,.203,'926344');
 beam(point(.416,.348,.134),point(.499,.394,.077),.176,.126,'be905b');
 beam(point(.672,-.084,.282),point(1.025,.731,.112),.211,.173,'6b3d2c');
 beam(point(.721,.473,.232),point(1.166,.273,.312),.271,.212,'714e30');
 // A twisted broken lashing rests against the gate.
 const line=[[249.308,.448,-92.228],[249.91,.007,-92.015],[250.316,-.243,-91.878],
  [250.826,-.371,-91.824],[251.445,-.069,-91.754],[251.978,.681,-91.52]];
 for(let i=1;i<line.length;i++){
  const a=line[i-1],c=line[i],raise=([x,y,z])=>[x,y+.069,z+.031];
  face([a,c,raise(c),raise(a)],i%2?'9d7951':'b49768');
 }
}

export function buildSouthBank(b){
 const near=ledge(b,[
  [246.047,-91.731,-.082,1.144],[247.16,-92.31,.194,1.372],
  [248.094,-92.66,.024,1.694],[248.633,-93.073,-.327,2.085],
  [249.595,-92.931,-.124,1.577],[250.092,-93.094,-.29,1.347],
  [251.32,-92.136,-.477,1.16],[252.463,-92.225,.111,2.768],
  [252.966,-92.501,.315,2.218],[253.7,-92.641,.407,2.879],
  [255.08,-92.989,.119,2.169],[256.91,-92.248,-.109,1.263],
  [257.764,-92.479,-.443,.733]
 ],-1);
 tailgate(b);
 sedge(b,near[2][6],.956,3.1,9);
 sedge(b,near[4][7],.74,1.227,6);
 sedge(b,near[8][7],.573,1.57,7);
 sedge(b,near[9][7],.975,1.72,10);
 sedge(b,near[11][7],.81,.576,7);
 // Leave a strip of open, dark tailwater before the far shoulder rises.
 // Keep the skyline open between the drying line and the broken wheel.
 const fore=ledge(b,[
  [252.973,-90.141,.281,1.077],[254.019,-90.216,.86,2.55],
  [255.283,-90.617,1.19,3.1],[256.012,-89.76,.993,2.881],
  [257.441,-89.291,1.21,3.08],[258.305,-88.86,1.773,3.56],
  [259.773,-88.933,1.737,3.731],[260.563,-88.636,1.04,4.39],
  [261.706,-87.483,1.168,3.97],[264.131,-86.611,.972,3.874],
  [265.799,-86.309,.03,2.698],[267.21,-86.172,-.143,1.479]
 ],-1);
 for(const [i,s,t]of [[0,.8,1.82],[2,1.1,2.156],[4,.82,4.2],[7,.68,1.51]]){
  sedge(b,fore[i][6],s,t,8);
 }
}
