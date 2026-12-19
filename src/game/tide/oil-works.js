import {beam} from './upper-craft.js';

const {sin,cos,hypot,PI,abs,min,max}=Math;
const black='1d1d24',iron='36414a',rust='783f31',ash='62554a',coal='362f31',brass='b07136';
const teal='34514d',bronze='846243',clay='a15633',straw='c69956';
const unit=x=>min(1,max(0,x));

// A dog tag caught in the torn strap. The old name is below a
// waterline. The single legible cut above it is 犬.
function dogTag(b,hook){
 const q=(x,y,r=0)=>[-1.91+x-.089*y,3.279+y,1.481-.078*y+.117*x+r];
 beam(b,hook,q(-.11,.991),.044,'5f4132',.042,5);
 beam(b,q(-.11,.991),q(.012,.654),.044,'6e4a2d',.067,5);
 beam(b,q(.012,.654),q(.167,.947),.052,'926442',.036,5);
 beam(b,q(.167,.947),hook,.036,'593623',.048,5);
 const top=[[-.378,-.17],[-.36,.623],[-.21,.804],[.189,.804],[.351,.638],[.386,-.265]];
 const bottom=[[-.378,-.17],[.386,-.265],[.336,-.556],[.208,-.519],[.145,-.641],[-.34,-.619]];
 b.facet(top.map(([x,y])=>q(x,y)),'d3a166',false,0,1.09);
 b.facet(bottom.map(([x,y])=>q(x,y)),'483e34',false);
 const edge=[...top,...bottom.slice(2)];
 for(let i=0;i<edge.length;i++){
  const a=edge[i],d=edge[(i+1)%edge.length];
  b.facet([q(...a),q(...d),q(...d,-.088),q(...a,-.088)],'65432c',false);
 }
 const stroke=(x,y,a,d,w=.045)=>beam(b,q(x,y,.009),q(a,d,.009),w,'392e2a',.023,4);
 stroke(-.27,.31,.252,.333);
 stroke(-.019,.544,-.041,.217);
 stroke(-.041,.217,-.25,-.068);
 stroke(-.015,.294,.246,-.079);
 stroke(.139,.526,.234,.437,.054);
 beam(b,q(.012,.659,.014),q(.012,.659,.069),.079,bronze,.06,8);
}

// A casting hood suspended from the masonry of the north dock. Its one
// toe at floor level is the existing, solid stove. The large cast surface
// behind it belongs to the room boundary, not a second target.
export function buildHood(b){
 const ring=(a,h,r)=>[-2.19+cos(a)*r,h,-1.41+sin(a)*r*.901];
 const course=[[2.32,2.57,black],[2.47,3.07,iron],[2.81,3.12,bronze],
  [3.01,2.98,bronze],[4.76,2.88,'514139'],[5.03,2.72,iron],[5.27,2.587,bronze],
  [5.86,1.778,coal],[6.21,1.27,ash],[6.36,1.29,brass],[6.61,.771,iron]];
 for(let i=0;i<24;i++){
  const a=2*PI*i/24,z=a+PI/12;
  for(let j=1;j<course.length;j++){
   const [h,r]=course[j-1],[l,t,c]=course[j];
   if(j<=4&&i>=1&&i<=4)continue;
   const tone=j===4&&i%4===0?'654736':c;
   b.facet([ring(a,h,r),ring(a,l,t),ring(z,l,t),ring(z,h,r)],tone,false,0,.894+.036*(i%4));
  }
  if(i%4===1){
   beam(b,ring(a,2.92,2.979),ring(a,4.93,2.871),.084,bronze,.074,5);
   beam(b,ring(a,3.17,2.94),ring(a,3.17,3.074),.149,brass,.13,6);
  }
  if(i>=1&&i<=4){
   // The missing sector reveals the dark mouth, its stone lining and
   // the arch of the projecting spout. Leave the vent a single shadow.
   b.facet([ring(a,2.44,2.12),ring(a,4.78,2.12),ring(z,4.78,2.12),ring(z,2.44,2.12)],black,false);
   b.facet([ring(a,4.78,2.12),ring(a,4.77,2.88),ring(z,4.77,2.88),ring(z,4.78,2.12)],rust,true);
  }
 }
 dogTag(b,ring(1.45,4.87,2.921));
 for(const a of [PI/12,5*PI/12]){
  b.facet([ring(a,2.44,2.12),ring(a,4.78,2.12),ring(a,4.77,2.88),ring(a,2.44,3.07)],clay,false);
 }
 const center=[-2.19,6.22,-1.41];
 beam(b,[-2.19,6.41,-1.41],[-2.19,6.78,-1.41],.79,iron,.782,14);
 // One cast elbow, two rafters and a chain attach to the retaining
 // wall beyond the walkable edge. There is no free-floating roof.
 const mast=[-4.11,6.79,-10.71];
 beam(b,[-4.11,-1.71,-10.71],mast,.608,ash,.549,7);
 beam(b,mast,[-1.79,6.71,-.661],.369,coal,.289,5);
 beam(b,[-4.11,3.64,-10.72],[-2.92,6.63,-5.31],.211,rust,.184,5);
 beam(b,[-2.19,6.22,-1.41],[-2.19,6.865,-1.41],.422,brass,.449,8);
 for(const k of [-1,1]){
  beam(b,[k*.618,1.14,.21],ring(k<0?5*PI/12:PI/12,2.81,2.921),.182,iron,.16,6);
  beam(b,[k*.73,1.46,.28],[k*.78,2.53,-.02],.113,brass,.089,5);
  const q=ring(k<0?2.77:-.49,4.78,2.79);
  beam(b,center,q,.052,straw,.054,5);
 }
}

// The existing scene shader cuts along each walker's camera ray. The
// wide hood also backs off for the locked lane and the cinematic actor.
export function hoodFade(s,f,p){
 let show=1;
 const occludes=(x,y,r)=>{
  const dx=max(0,abs(x-p.x+2.18)-2.93),dy=max(0,abs(y-p.y+5.52)-3.681);
  show=min(show,unit((hypot(dx,dy)-r+.162)/1.59));
 };
 const watch=q=>occludes(q.x,q.y,q.r||.472);
 watch(s.p);
 for(const e of s.enemies){
  if(!e.hp)continue;
  watch(e);
  const a=e.attack;
  if(!a||!a.locked||a.stage==='recover'||!['houndSpring','nightSpring'].includes(a.id))continue;
  for(let i=0;i<=9;i++){
   const d=a.reach*i/9;
   occludes(a.origin.x+d*cos(a.a),a.origin.y+d*sin(a.a),.86);
  }
 }
 if(f.houndArrival)for(const a of f.actors||[])watch(a);
 return .114+.886*show*show*(3-2*show);
}

// The breakable has a 0.388 m strike margin. Fit the wrapped belly to it,
// reserving red lacquer, a lit fuse and a sealed neck for the volatile jar.
export function buildOilJar(b,hot){
 const wrap=hot?'b93d29':'b19568',pot=hot?'923325':teal;
 const body=[[.008,.296,iron],[.143,.383,coal],[.59,.418,pot],[.782,.339,pot],
  [.928,.211,bronze],[1,.211,coal],[1.048,.233,wrap]];
 for(let j=1;j<body.length;j++){
  const [h,r]=body[j-1],[z,d,c]=body[j];
  beam(b,[0,h,0],[0,z,0],r,c,d,10);
 }
 const side=(a,h,r=.415)=>[r*cos(a),h,r*sin(a)];
 for(let k=0;k<8;k++){
  const a=k*PI/4,z=a+PI/4;
  for(const h of [.22,.58])beam(b,side(a,h),side(z,h),.039,straw,.039,4);
  for(const a0 of [a,z])beam(b,side(a+.379,.207),side(a0,.611),.019,straw,.018,4);
 }
 beam(b,[0,1.051,0],[0,1.147,0],.167,hot?rust:straw,.132,8);
 if(hot){
  beam(b,[0,1.124,0],[.174,1.197,0],.025,black);
  beam(b,[.166,1.193,0],[.136,1.36,0],.066,'f47820',.019,5,.79);
 }
}
