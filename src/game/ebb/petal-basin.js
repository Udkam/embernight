import {carpentry,stain} from './festival-joinery.js';
import {petalAngle,petalDocks,petalFlow} from './petal-workbench.js';

const {cos,sin,abs}=Math;
const ceramic='53685f',reed='a58053',clay='966347',cut='372e2d';
const leafX=.243,axle=.124;
// One footprint per old lever. The axes are set into the clay so that
// neither a shoe nor a quick reset has to pass through a metre-high leaf.
export function insetBasin(b){
 const {face,beam}=carpentry(b);
 const band=(r,w,y,c)=>b.ring([0,0],r,w,y,stain(c),49);
 band(.964,.952,.013,'40362f');
 band(.883,.866,.015,'a37852');
 band(.758,.733,.017,'3d5050');
 band(.865,.041,.021,'c8a262');
 // Fallen blooms stick in the damp banks and in the clay behind the
 // seven pivots. They remain flatter than the outer face of the basin.
 for(let i=0;i<106;i++){
  const a=i*2.39996,r=6.288+3.348*(.5+.5*sin(i*1.824)),p=cos(a)*r,q=sin(a)*r;
  if(q>4.8&&p>-5.43&&p<3.42||p>4.65&&q>-4.58&&q<6.58)continue;
  const [u,v]=[sin(a*7.74),cos(a*7.74)];
  const at=(x,y,h)=>[p+x*u+y*v,h,q+x*v-y*u];
  const d=.11+.112*cos(i*4.748)**2;
  face([at(-d*.727,0,.017),at(0,d*.56,.021),at(d,0,.019),at(.027,-d*.65,.022)],
   i%4?['925454','ae7964','cd9079'][i%3]:'52604a',0,.778+.211*sin(i*3.84));
  if(i%7===0)face([at(-d*.4,0,.017),at(-d*.641,.134,.031),at(.032,.23,.023),at(.029,.086,.032)],'caa78d');
 }
 for(let k=0;k<7;k++){
  const a=petalAngle(k),x=cos(a),z=sin(a);
  const p=(u,h,v)=>[x*v-z*u,h,z*v+x*u];
  // A shallow curved spout follows the actual trace of this dew drop.
  const at=(t,w,h)=>{
   const q=petalFlow(k,t);
   return [q.x-w*z,h,q.z+w*x];
  };
  for(let i=0;i<15;i++){
   const from=.362+i*.036,to=from+.036;
   const ribbon=(lo,hi,h,c)=>face([at(from,lo,h),at(from,hi,h),at(to,hi,h),at(to,lo,h)],c);
   ribbon(-.151,.151,.016,cut);
   ribbon(-.114,.117,.018,'455654');
   ribbon(-.154,-.118,.02,'b59469');
   ribbon(.041,.092,.021,i%4?'628787':'829584');
  }
  // Hinges and paired tie rods sit under the revolving blinds. Leave a
  // clear dry strip for the approach to the handle and the central reset.
  const shoe=[[-.427,5.631],[-.876,5.278],[-.996,4.632],[-.809,3.844],
    [-.281,3.19],[0,2.992],[.281,3.19],[.809,3.844],[.996,4.632],[.876,5.278],[.427,5.631]];
  for(const [w,h,c] of [[1.047,.023,'6c5240'],[1,.025,'ae8858'],[.947,.027,'47382f'],[.868,.029,'233a3a']]){
   face(shoe.map(([u,v])=>p(u*w,h,4.47+(v-4.47)*w)),c);
  }
  for(const v of [4.27,4.817])beam(p(-.832,.044,v),p(.832,.044,v),.078,.048,ceramic);
  for(const side of [-1,1]){
   beam(p(side*.345,.078,5.655),p(side*.408,.079,5.212),.138,.123,clay);
   beam(p(side*.329,.147,5.628),p(side*.39,.142,5.258),.071,.032,reed);
  }
  const next=petalDocks[(k+1)%7],start=petalDocks[k];
  const end=(pt,r)=>[pt.x*r,.032,pt.y*r];
  const mid=[(next.x+start.x)*.47,.032,(next.y+start.y)*.47];
  for(const pt of [next,start]){
   const join=end(pt,.982);
   beam(join,mid,.138,.018,cut);
   beam([join[0],.046,join[2]],[mid[0],.046,mid[2]],.044,.013,'947352');
  }
 }
}

// The original two-sided leaf is the middle slat. Shorter shutters on
// either side roll around parallel radial axes, like a bamboo blind.
function blade(b,i){
 const {face,beam}=carpentry(b),hand=Math.sign(i),k=abs(i);
 const dark=['406d66','3f5d56','486b5a'],sun=['e8bf76','edcb8f','dbad65'];
 const from=[0,-.026,-.186,-.563][k],to=[0,-2.017,-1.794,-1.453][k];
 const side=u=>[[-.111,from-.121],[-.073,from],[.057,from-.073],[.111,from-.249],
  [.111,to+.234],[.053,to+.101],[-.103,to],[-.111,to+.353]].map(([x,z])=>[x*hand,u,z]);
 const a=side(.014),d=side(-.014);
 face(a,sun[k-1],.06);face(d,dark[k-1]);
 for(let n=0;n<a.length;n++){
  const r=(n+1)%a.length;
  face([a[n],d[n],d[r],a[r]],'644635');
 }
 beam([-.086*hand,.023,from-.218],[.046*hand,.023,to+.122],.021,.012,'f3dc9a');
 beam([.067*hand,-.023,from-.247],[-.051*hand,-.023,to+.154],.023,.012,'729176');
 // On the reverse each tie is cut differently. The short red thread is
 // still on the actual seventh handle, never an extra interaction marker.
 if(k<3)beam([-.069,-.024,from-.454],[.077,-.024,from-.308],.044,.014,'c6ac78');
}

export function splitLeaves(batch,material){
 const stock=[-3,-2,-1,1,2,3].map(i=>{
  const b=batch();blade(b,i);return {i,mesh:b.bake(material)};
 });
 return (root,joint,pin,knot,k)=>{
  const base=joint.parent;
  root.add(joint);
  base.position.y=-.021;
  base.scale.y=.194;
  pin.scale.x=1.44;
  joint.position.set(0,axle,-.985);
  joint.scale.set(.215,.396,1.331);
  if(knot){
   knot.position.y=.024;knot.scale.set(1.868,.312,1.537);
   const thread=batch(),{beam}=carpentry(thread);
   for(const [a,b]of [[[-.052,.53,.117],[.14,.366,.395]],[[.14,.366,.395],[.256,.148,.541]],
    [[.256,.148,.541],[.392,.047,.646]],[[.392,.047,.646],[.562,.043,.517]]])
    beam(a,b,.068,.129,'c84c37',.025);
   knot.add(thread.bake(material));
  }
  const wings=stock.map(({i,mesh})=>{
   const part=mesh.clone();
   part.position.set(i*leafX,axle,0);part.name='FoldedSeed_'+k+'_'+i;
   root.add(part);return part;
  });
  return pose=>{for(const wing of wings)wing.rotation.z=pose.angle;};
 };
}
