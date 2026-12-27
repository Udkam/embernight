import {carpentry,interp} from './festival-joinery.js';
import {ease,scrollDip} from './spring-scroll-sheet.js';
import {penAngle} from './strokes.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {DynamicDrawUsage} from '../../vendor/three.min.js';

const {PI,min,max,abs,sin,cos,ceil,hypot}=Math;

// A stack has a wet, sagging underside, several thin leaves, and a
// basalt foot. The western waterline is surveyed by a real passing boat.
// Pull that foot inwards. Never grow a ledge into its navigation channel.
function bindings(o,face){
 const cuts=[];
 for(const [i,a] of o.edge.entries()){
  const b=o.edge[(i+1)%o.edge.length],count=ceil(hypot(b[0]-a[0],b[1]-a[1])/.84);
  for(let j=0;j<count;j++)cuts.push(interp(a,b,(j+.14*sin(j*.84+i)*!!j)/count));
 }
 const rim=cuts.map(([x,z],j)=>{
  const n=cuts.length,p=cuts[(j+n-1)%n],q=cuts[(j+1)%n];
  const dx=q[1]-p[1],dz=p[0]-q[0],l=hypot(dx,dz);
  const point=(u,y)=>[x+u*dx/l,y,z+u*dz/l];
  const west=ease(-13,-16,x);
  const nick=.037*sin(2.43*j)+.021*cos(.83*j);
  const drape=.171+.083*cos(.404*j)+.028*cos(1.78*j);
  const sag=.074*cos(.638*j)+.053*sin(.451*j)+.283*ease(3,11,z)*ease(4,10,abs(x+4));
  const ledge=.25+.13*cos(.337*j)+.067*sin(1.853*j)-west*.58;
  return [point(0,.005),point(.061+nick,-.031),point(.055,-.079-nick*.47),
   point(.014+nick,-drape),point(.193+nick+sag,-drape-.052),point(.146+sag,-drape-.113),
   point(.081+sag,-.556+nick-.63*sag),point(ledge,-.784+nick),point(ledge+.076,sea+.134+nick),
   point(ledge-.02,sea-.48)];
 });
 const shades=['bfaf91','86796b','534c43','b3976e','665d4b','30454a','58716a','425952','264347'];
 for(const [i,a] of rim.entries()){
  const b=rim[(i+1)%rim.length];
  for(const [j,c] of shades.entries())
   face([a[j],a[j+1],b[j+1],b[j]],c,0,.897+.102*sin(j*3.1+i*.72));
 }
}

// The four immovable sockets belong to the fight, but each carries a
// different fold of the same painting. Dimensions across the sheet are
// fractions of its own socket. Height is always in metres.
const azimuth=[.19,-.54,-.38,.32],heights=[2.91,1.19,2.14,2.64];
function screen(face,[x,z,r],index){
 const a=azimuth[index],c=cos(a),s=sin(a),h=heights[index];
 const at=(u,y,v)=>[x+r*(c*u-s*v),y,z+r*(s*u+c*v)];
 // Two low folds run across each socket. Their shoulders shear past
 // each other and end under the sheet, never enclosing a circular ledge.
 const pigments=['354d53','435e5c','617469','3e5557','345155','4b6663','6c7c6e','486264','384d54'];
 const seed=1.937*index;
 let last;
 for(let j=0;j<=18;j++){
  const u=.986*(j/9-1),span=Math.sqrt(1-u*u);
  const rough=.42*cos(3.71*j+seed)+.58*sin(1.33*j-seed);
  const kink=.21*sin(3.74*u+seed)+.059*rough;
  const rear=span*(.218+.095*cos(4.72*u-seed)+.048*rough);
  const front=span*(.181+.097*sin(5.73*u+seed)+.035*rough);
  const p=(v,y)=>at(u,y-.058*(1-span),span*(v+kink*(1-abs(v))));
  const row=[p(-.972,-.073),p(-.82+.104*rough,.024),p(-.52,rear*.74),p(-.33,rear),
   p(-.23,rear*.87),p(.008,.082+.139*span),p(.193,front),p(.354,front*.89),
   p(.682+.151*rough,front*.31),p(.982,-.048)];
  if(last)for(const [k,col] of pigments.entries())
   face([last[k],row[k],row[k+1],last[k+1]],col,0,.867+.109*rough+.087*cos(k+1.08*j));
  last=row;
 }
 if(index===0)fan(face,at,h);
 if(index===2)roll(face,at,h);
 if(index===1||index===3)concertina(face,at,h,index===3);
}

// The north-west bank opens into an arc. The jade sierra runs through
// the pleats; its two low passes do not break the outer paper edge.
function fan(face,at,h){
 const line=[.58,.64,.59,.47,.52,.69,.81,.77,.84,.61,.57,.4,.47,.39,.51,.65,.71,.63,.45,.57,.45];
 let last;
 for(const [j,m] of line.entries()){
  const a=1.18*(j/10-1),bend=j%2?-.126:.108;
  const tip=.722+.28*cos(a*1.38),ridge=m*.85;
  const point=(d,back=0)=>at(.984*d*sin(a),.145+(h-.145)*d*tip,
    -.062+d*(bend-.21*cos(a))+.086*sin(a)+back);
  const row=[point(0),point(.147),point(.258),point(ridge-.032),point(ridge),
   point(ridge+.137),point(.918),point(.951),point(.989),point(1),point(1,-.034),point(.943,-.063)];
  const tones=['454f4c','826444','28474e','577c71','8a9b80','a4b39a','ccc4a2','59746c','cebb95','8a7358','53675c'];
  if(last)for(let k=0;k<tones.length;k++){
   const rib=j===1||j===line.length-1;
   const col=rib&&k<9?'a48257':j===15&&k===5?'ad5443':tones[k];
   face([last[k],row[k],row[k+1],last[k+1]],col,0,(j%2?.79:1.08)+.053*cos(j*.57));
  }
  last=row;
 }
}

// The south-east sheet lifts over then curls towards the eye. The rim
// turns back under itself, leaving the pale reverse visible at the ends.
function roll(face,at,h){
 const band=[[-.11,0],[-.16,.134],[-.27,.31],[-.366,.56],[-.343,.607],
  [-.42,.836],[-.344,.946],[-.14,1],[.084,.984],[.231,.902],[.25,.79],
  [.158,.727],[-.016,.71],[-.13,.788],[-.10,.845],[.012,.861],[.058,.803]];
 const inks=['233b46','37565f','46665c','667f72','98a788','d1c7a8','cebb95','aa9465',
  '4c6459','cebb95','ad996e','695345','333f40','5f685b','a49470','4c4f46'];
 let last;
 for(let i=0;i<=16;i++){
  const t=i/8-1,crease=.071*sin(4.53*t)-.041*cos(6.17*t);
  const row=band.map(([d,y],k)=>{
   const sway=1-.29*t*t+.105*t;
   const edge=k<4?.069*sin(3.84*t+.71*k):0;
   const u=.784*t+.123*(y-.48)+.026*crease;
   return at(u,.051+h*(sway*y+edge),d+.13*t*t+crease);
  });
  if(last)for(const [k,ink] of inks.entries()){
   const col=i===1||i===16?k>7?'987349':'cebb95':i===4&&k===3?'ad5443':ink;
   face([last[k],row[k],row[k+1],last[k+1]],col,0,.974+.122*sin(t*5.1));
  }
  last=row;
 }
}

// Two remaining folds echo each other at different scales. One is a
// low offset saddle. The other is a standing cut with a torn shoulder.
function concertina(face,at,h,tall){
 const profile=tall?[[-.91,.08,.37],[-.63,-.28,.49],[-.57,-.21,.89],[-.28,.15,.97],[-.19,.17,.91],
  [.06,-.23,.56],[.16,-.25,.66],[.37,.194,.55],[.58,.17,.34],[.69,-.38,.41],[.89,-.24,.22]]:
  [[-.91,.08,.27],[-.65,-.27,.36],[-.46,-.18,.32],[-.19,.19,.43],[.16,.25,.92],
   [.34,-.19,.94],[.49,-.33,.61],[.63,.04,.67],[.72,.18,.46],[.91,.14,.27]];
 for(let leaf=0;leaf<2;leaf++){
  let last;
  for(const [k,[a,b,l]] of profile.entries()){
   const u=leaf?-.69*a+.043:a,w=leaf?.57:.99;
   const v=leaf?.596+.36*b:b;
   const p=(y,d)=>at(u-.06*y,h*w*l*y+.046,v+d*(1-u*u));
   const row=[p(0,.184),p(.33,.12),p(.59,.08),p(.83,.062),p(.966,.03),p(1,-.021),p(.957,-.128),p(0,-.316)];
   if(last)for(const [j,col] of ['253f48','476366','527974','8f9e80','cebb95','8b8063','3c5451'].entries())
    face([last[j],row[j],row[j+1],last[j+1]],col,0,k%3===1?.72:.973);
   last=row;
  }
 }
}

// The back lip turns away from the fight. Unequal shoulders, a low saddle,
// one steep cut and a gap between the profiles leave the valley open.
// Each knot is [lateral position, depth, height, breadth] in local metres.
const profiles=[
 [[-25,-22,-.91,1],[-22,-22,2.94,2.4],[-19,-22.4,4.68,2.1],[-16,-22.8,3.81,2.5],
  [-12,-25.3,5.69,2.7],[-10.9,-25,6.48,2.9],[-7.2,-26.9,4.9,3.3],[-5.9,-26,5.34,2.7],
  [-4.6,-25,2.5,2.5],[-.42,-24.3,1.94,1.2],[2.52,-22.8,.73,1.47],[6.92,-23.6,3.48,2.8],
  [8,-23.4,3.26,1.97],[10.5,-25.2,5.47,2.45],[14.9,-23.1,4.08,2.77],[18,-22.8,4.76,3.2],
  [21,-22.6,1.67,2.1],[25,-23.9,-1.21,.8]],
 [[-23.4,-15,-1.28,.91],[-21,-14.8,2.21,1.46],[-20.1,-14.9,2.86,1.66],[-18,-16.2,4.24,2.24],
  [-16.83,-17.3,3.26,2.35],[-15.43,-17.44,5.97,2.01],[-14.53,-18.12,6.09,2.04],
  [-12.06,-19.04,2.41,2.13],[-11.7,-19.1,1.56,1.81],[-9.45,-20.3,2.98,2.11],
  [-8.41,-20.32,2.51,2.4],[-6.37,-19.8,.41,1.78],[-4.3,-19.68,-1.19,1.36]],
 [[-1.27,-19.72,-1.37,.68],[1.21,-19.04,.41,1.21],[4.87,-19.78,1.12,1.85],
  [6.59,-20.06,2.89,1.97],[8.09,-19.31,2.51,1.91],[10.04,-18.73,4.14,2.27],
  [10.67,-18.7,4.51,2.22],[12.12,-18.6,3.21,2.64],[13.57,-18.18,1.71,2.09],
  [16.36,-16.94,2.3,2.36],[18.43,-16.78,.87,2.08],[21.32,-13.84,1.27,1.44],[24,-12,-1.33,.43]]
];
function ridge(face,profile,index){
 const pigments=['244347','435e59','526d64','6c8568','486d6a','628480','4a6865',
  '5e7c77','7c967e','91a289','3a5a5f','314b54'];
 let last;
 for(let j=1;j<profile.length;j++){
  const a=profile[j-1],b=profile[j],n=ceil(hypot(a[0]-b[0],a[1]-b[1])/.61);
  for(let i=j===1?0:1;i<=n;i++){
   const t=i/n,[x,z,high,w]=interp(a,b,t);
   const pressure=.27*sin(x*2.26-index)+.13*cos(5.29*x+z*.75);
   const height=high+pressure*sin(t*PI),dip=.063*sin(x*2.43);
   const at=(d,l,cut=0)=>[x+cut,sea-.49+(height-sea+.49)*l,z+w*d+pressure*.21];
   const row=[at(.984,0),at(.911,.137),at(.817,.264+dip),at(.65,.318+dip),
    at(.486,.346+dip),at(.437,.552),at(.34,.617+dip),at(.29,.684),
    at(.087,.92),at(.039,.979),at(-.143,1),at(-.66,.52),at(-1.2,0)];
   if(last)for(const [k,c] of pigments.entries())
    face([last[k],row[k],row[k+1],last[k+1]],c,0,.947+.114*pressure+.073*sin(x*3.01+k));
   last=row;
  }
 }
}

// A single sheet curls back over itself. The undercut stays outside the
// playable bank and the flat ends are buried into the cliff on either side.
function curl(face){
 const rows=[[-19.94,-13.72,.016],[-17.5,-14.68,1.32],[-16,-14.79,1.87],[-13.4,-15.53,.718],
  [-10,-16.13,.37],[-8.84,-16.38,1.07],[-6.9,-16.89,1.34],[-4.77,-17.34,.26],
  [-1.71,-17.87,.018],[1.35,-18.19,.078],[2.59,-17.56,.11],[5.56,-16.74,.86],
  [8.92,-16.38,.19],[11.46,-16.29,.64],[14.45,-15.74,1.46],[16.87,-14.46,1.39],
  [18.79,-13.93,.72],[20.96,-12.73,.028]];
 const shades=['263f45','354c4d','587571','827964','c9b896','846e50','655637','493e3b','30464b'];
 let last;
 for(let j=1;j<rows.length;j++){
  for(let i=j===1?0:1;i<=4;i++){
   const [x,z,h]=interp(rows[j-1],rows[j],i/4);
   const q=h*(.963+.066*cos(2.32*x));
   const at=(d,t)=>[x,t*q-.31*ease(.48,.031,q),z-d*(.472+.544*q)];
   const row=[[x,sea-.32,z],at(.03,.08),at(.45,.31),at(.51,.72),at(.64,.977),
    at(.85,1),at(.931,.868),at(.916,.556),at(.762,.489),at(.697,.694)];
   if(last)for(const [k,c] of shades.entries())
    face([last[k],row[k],row[k+1],last[k+1]],c,0,.91+.063*cos(.763*x)+.058*sin(3.26*x+k));
   last=row;
  }
 }
}

// Raised Chinese ink on the two return folds. Start just under the
// supporting plane of each shore. The easterly fold runs down to sea
// before either road and the old weir channel is left entirely open.
function shoulders(face,o){
 const colours=['1c3842','293c41','497169','38524e','4c6967','536568','7f947f','abac88','334845'];
 for(const [side,heights,start=0,end=1] of [
  // The west return ends north of the folded lights. On the east the
  // last exposed toe is well above the road to the kite yard.
  [17,[-1.36,-.91,.46,.61,1.48,1.87,1.22,.47,.69,1.89,2.24,2.39,2.14],.43,1],
  [0,[2.14,2.31,2.22,2.64,3.51,3.38,2.92,1.83,1.61]],
  [1,[1.61,2.3,2.82,2.53,3.77,3.15,2.2,1.64,.82]],
  [2,[.82,.68,.83,1.96,2.37,1.32,1.18,.42,-1.21]],
  [5,[-1.35,.31,.96,.91,1.54,1.01,1.96,1.47,-.93]],
  [6,[-.93,1.91,2.32,3.08,3.96,3.61,1.67,.86,.73]],
  [7,[.73,.83,1.21,1.54,1.96,2.29,2.06,1.87,1.38]],
  [8,[1.38,2.35,2.81,2.32,1.28,1.53,.92,.42,.17,-1.33],0,.626]
 ]){
  const a=o.edge[side],b=o.edge[(side+1)%o.edge.length],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);
  const n=heights.length-1;
  let last;
  for(const [i,h] of heights.entries()){
   const [x,z]=interp(a,b,start+(end-start)*(i+.18*sin(i*2.16)*sin(i*PI/n))/n);
   const span=.814+.37*h+.12*cos(1.92*i+side);
   const line=(d,t)=>{
    const run=d*span+.042;
    return [x+dz/l*run,sea-.26+(h-sea+.26)*t,z-dx/l*run];
   };
   const lip=.163+.118*cos(i*2.921+side);
   const row=[line(.04,0),line(.018,.20),line(.23,.371),line(.36,.37+lip*.37),
    line(.49,.54),line(.531,.757),line(.72,.92-lip*.61),line(.83,.991),
    line(.96,1),line(1.35,0)];
   if(i===0||i===n)face(row,'2d434b');
   if(last)for(const [j,c] of colours.entries())
    face([last[j],row[j],row[j+1],last[j+1]],c,0,.834+.204*cos(i*1.41+side));
   last=row;
  }
 }
}

// An arriving stroke can lift the nearest paper lip only if the nib
// actually touches its socket. A signed or natural opening exerts no pull.
function pull(o,x,z,marks){
 let force=0;
 for(const mark of marks){
  const a=penAngle(mark),dx=o.x+x-mark.x,dz=o.y+z-mark.y;
  const u=dx*cos(a)+dz*sin(a),v=dz*cos(a)-dx*sin(a);
  const travel=mark.reach*mark.t/mark.wind*1.483-u;
  if(travel>0&&travel<4.8)
   force=max(force,-scrollDip(mark,u,v)*ease(4.8,.96,travel));
 }
 return force;
}

export function foldScreens(o,batch,stone){
 const page=batch(),{face}=carpentry(page);
 for(const [i,seat] of o.props.entries())screen(face,seat,i);
 const mesh=page.bake(stone),g=mesh.geometry,p=g.attributes.position,base=p.array.slice();
 mesh.name='ScrollScreens';
 p.setUsage(DynamicDrawUsage);
 g.attributes.normal.setUsage(DynamicDrawUsage);
 g.computeBoundingSphere();g.boundingSphere.radius+=2;
 // Each point follows a hinge from its folded position to the cut
 // edge. The foot stays pinned. All three poses fit the original disc.
 const hinge=new Float32Array(p.count),flat=new Float32Array(base.length);
 let start=0;
 const leaves=o.props.map(([x,z,r],i)=>{
  const from=start,a=azimuth[i],c=cos(a),s=sin(a);
  while(start<p.count&&(p.getX(start)-x)**2+(p.getZ(start)-z)**2<=r*r){
   const j=3*start,dx=base[j]-x,dz=base[j+2]-z;
   const u=(c*dx+s*dz)/r,v=(c*dz-s*dx)/r,y=base[j+1];
   const weight=ease(.212,heights[i]*.93,y);
   const tight=i===0?.46:i===2?.87:.67;
   const along=u*(1-weight*(1-tight))+.13*weight*(i===2?-1:1);
   const across=v*(1-.54*weight)-weight*(i===0?.54:.45);
   flat[j]=x+r*(c*along-s*across);
   flat[j+1]=y-max(0,y-.21)*[.821,.746,.771,.824][i];
   flat[j+2]=z+r*(s*along+c*across);
   hinge[start++]=weight;
  }
  return {x,z,r,from,to:start,sign:i%2?-1:1};
 });
 function draw(q){
  let changed=false;
  for(const [i,leaf] of leaves.entries()){
   const {x,z,from,to,sign}=leaf;
   const page=ease(-5,5,45*q.turn-22-x+.39*z);
   const start=[0,.106,.259,.171][i];
   const open=ease(start,start+.682,q.unfurl);
   const beat=q.quiet?0:sin(PI*open);
   const pulse=q.quiet?0:sin(PI*page)+pull(o,x,z,q.strokes);
   const angle=sign*(.23*beat-.45*page+.194*pulse);
   const lift=[.247,-.143,-.08,.222][i]*page+.202*pulse+.126*beat;
   if(leaf.lift===lift&&leaf.angle===angle&&leaf.open===open)continue;
   leaf.lift=lift;leaf.angle=angle;leaf.open=open;
   const c=cos(angle),s=sin(angle);
   for(let k=from;k<to;k++){
    const j=3*k,w=hinge[k],u=base[j]-x,v=base[j+2]-z;
    const turnX=base[j]+w*(c*u-s*v-u),turnZ=base[j+2]+w*(s*u+c*v-v);
    // Unroll the upper edge last. In the fan the ribs spread before
    // the crown rises. Reduced motion goes straight to the stable pose.
    const spread=i===0?open+.184*beat:open-.194*beat*w;
    p.array[j]=flat[j]+(turnX-flat[j])*spread;
    p.array[j+1]=flat[j+1]+(base[j+1]-flat[j+1])*open+max(0,base[j+1]-.269)*lift;
    p.array[j+2]=flat[j+2]+(turnZ-flat[j+2])*spread;
   }
   changed=true;
  }
  if(changed){
   p.needsUpdate=true;
   g.computeVertexNormals();
  }
 }
 return {mesh,draw};
}

// In the free scroll the surrounding leaves keep going. Only while the
// brush is out, turn up a seam on the *outside* of the real combat edge.
// Keep the near seam low enough for a backstep against the south lip.
export function courtCrease(o,batch,stone){
 const b=batch(),{face}=carpentry(b);
 const colours=['1f3742','385659','677b6b','3d5a61','5a756f','afa889','617570','344f59','274651'];
 let last;
 for(let i=0;i<o.edge.length;i++){
  const a=o.edge[i],d=o.edge[(i+1)%o.edge.length],n=ceil(hypot(a[0]-d[0],a[1]-d[1])/.52);
  for(let j=0;j<n+Number(i===o.edge.length-1);j++){
   const [x,z]=interp(a,d,j/n),l=hypot(x,z);
   const cliff=ease(9,-12,z),split=.47*cos(x*1.07+z*.44)+.38*sin(z*1.44-x*.63);
   const high=.32+.13*split+cliff*(1.53+.371*sin(.529*x-.302*z)+.62*split);
   const at=(v,h)=>[x+x/l*v,.004+h*high,z+z/l*v];
   const row=[at(0,0),at(.11,.081),at(.256,.247),at(.49,.279),
    at(.61,.641+.104*split),at(.82,.962),at(.94,1),at(1.24,.932),at(1.79,.441),at(2.13,-.12)];
   if(last)for(const [k,c] of colours.entries())
    face([last[k],row[k],row[k+1],last[k+1]],c,0,.89+.11*split);
   last=row;
  }
 }
 const mesh=b.bake(stone);
 mesh.name='ScrollInkDam';
 return mesh;
}

export function scrollFolds(o,batch,stone){
 const bank=batch(),ridgeBook=batch(),edges=carpentry(bank),peaks=carpentry(ridgeBook);
 bindings(o,edges.face);
 const screens=foldScreens(o,batch,stone);
 for(const [i,profile] of profiles.entries())ridge(peaks.face,profile,i);
 curl(peaks.face);shoulders(peaks.face,o);
 const foot=bank.bake(stone),ridgeMesh=ridgeBook.bake(stone);
 foot.name='ScrollBindings';ridgeMesh.name='ScrollPleats';
 const g=ridgeMesh.geometry,p=g.attributes.position,base=p.array.slice();
 p.setUsage(DynamicDrawUsage);
 g.computeBoundingSphere();g.boundingSphere.radius+=5;
 let prior=null;
 function draw(q){
  screens.draw(q);
  const {open,turn,quiet,pleat}=q;
  if(prior&&prior.open===open&&prior.turn===turn&&prior.quiet===quiet&&prior.pleat===pleat)return;
  prior={open,turn,quiet,pleat};
  for(let j=0;j<base.length;j+=3){
   const x=base[j],y=base[j+1],z=base[j+2];
   const back=ease(16,23,-z),page=ease(-5,5,45*turn-22-x);
   const roll=quiet?0:sin(PI*page);
   const lift=ease(-.82,.85,y);
   const settle=1-.28*(1-open)+(.14-.27*back)*page+.08*pleat+.419*roll;
   p.array[j+1]=y+lift*(y*(settle-1)+.54*roll);
   p.array[j+2]=z-back*(1.78*page+.36*roll+.61*open);
  }
  p.needsUpdate=true;
 }
 return {foot,ridgeMesh,screenMesh:screens.mesh,draw};
}
