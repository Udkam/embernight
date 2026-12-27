import {carpentry} from './festival-joinery.js';
import {islands} from './delta.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,abs,min,max,hypot}=Math;
const mix=(a,b,t)=>a+(b-a)*t;

// The points locate the worn shoulders, not the centres of the rocks.
// Their long axes and exposed height follow the edge of the foot survey.
// Leave the middle of the south shore to the three pigment terraces.
const bars=[
 // Short slumped bank to the west, taller splitting crest under the reeds.
 [237.61,-83.58,2.32,1.27,.14],[239.25,-80.9,3.54,1.05,.04],
 [241.5,-78.95,1.83,1.62,.16],[244.26,-75.45,3.84,.88,.06],
 [239.75,-86.42,2.33,1.57,.21],[241.81,-83.94,3.55,1.03,.09],
 [244.25,-82.13,2.16,1.13,.23],[245.17,-81.48,1.18,.63,.05],
 // Let the potters' ledge end in open water. Keep the runoff west of
 // the road visible between the low lip and the lip of the new sill.
 [275.91,-80.55,2.97,1.22,.12],[276.19,-83.5,2.67,1.58,.05],
 [276.3,-85.47,1.87,.85,.21],[272.43,-84.98,1.86,.58,.07],
 [272.04,-82.09,1.72,.69,.13],[270.84,-81.44,1.52,.48,.04]
];
const spurs=[
 [211.34,-128.4,2.16,1.32,.17],[208.38,-127.61,3.01,1.04,.08],
 [204.36,-127.3,3.29,1.64,.21],[199.05,-127.57,2.86,1.28,.04],
 [195.27,-128.08,3.49,1.4,.31],[192.86,-130.5,2.67,1.96,.13],
 [211.24,-124.01,2.08,1.11,.07],[208.65,-123.31,2.04,1.24,.19],
 [204.87,-123.15,3.82,1.43,.07],[200.11,-123.52,2.39,1.85,.15],
 [195.6,-123.9,3.14,1.08,.06],[192,-124.8,2.18,1.68,.21],
 [188.19,-128.65,3.57,1.19,.08],[185.34,-134,2.84,1.48,.11],
 [196.71,-135.98,2.58,1.5,.17],[202.16,-137.91,3.14,1.15,.07],
 [209.34,-144.97,1.62,1.12,.14],[211.35,-146.08,3.61,1.72,.23],
 [215.41,-145.91,2.29,1.81,.03],[219.23,-145.02,2.31,1.16,.12],
 [221.8,-142.34,2.52,1.66,.06],[220.65,-138.34,2.68,.94,.21],
 [210.23,-152.4,2.78,1.96,.19],[213.84,-150.55,2.62,1.72,.08],
 [217.55,-150.12,4.06,1.44,.19],[222.28,-148.56,3.28,1.88,.27],
 [225.65,-144.35,3.54,1.58,.12],[225.83,-140.97,2.29,1.06,.24],
 [225.2,-137.65,2.05,1.01,.06]
];

// A piece of the landing can be inside the old island and outside the
// field. Cut back to the clay at the mouth as well as to the trail.
function banks(field){
 const rims=[...new Set([field.street,field.end])].map(id=>{
  const o=islands[id];
  return o.edge.map(([x,z],i)=>{
   const [u,v]=o.edge[(i+1)%o.edge.length],d=hypot(u-x,v-z);
   return [o.x+x,o.y+z,(u-x)/d,(v-z)/d];
  });
 });
 return (x,z)=>{
  let gap=Infinity;
  for(const rim of rims){
   let outside=-Infinity;
   for(const [a,b,u,v] of rim)outside=max(outside,(x-a)*v-(z-b)*u);
   gap=min(gap,outside);
  }
  return gap;
 };
}

// Colour follows the fracture, so adjoining cuts do not share a single
// pale stripe. The last two layers straddle the estuary waterline.
const stone=[
 ['514d58','777681','97939a','766a7d','433951','564b64','797080','474259','384052','38505a','253745'],
 ['49535a','696f74','878a87','636771','393e50','4c5362','6c757a','434754','3c4453','3f5e60','283e47'],
 ['4c5257','677578','899587','666c75','423e52','4b4e60','717378','4f495d','3e4454','426461','2c424a']
];

// A few pockets of soft moss and a bent fern on the sheltered side of
// the split. Place their roots on the actual lip, outside the foot survey.
function growth(face,[x,h,z],nx,nz,k,size){
 const at=(u,y,v)=>[x+size*(u*nz+v*nx),h+size*y,z+size*(v*nz-u*nx)];
 for(let i=0;i<8;i++){
  const t=i*2.4+k,u=.31*cos(t),v=.095*sin(t);
  const w=.064+.023*sin(7*t),y=.079+.076*cos(2*t);
  const foot=at(u,-.051,v),tip=at(u+.083*cos(t),y,v+.044);
  face([foot,at(u-w,.016,v+.016),tip,at(u+w,.026,v-.043)],i%3?'586c61':'75647a');
  if(i%2)face([foot,at(u+.021,.04,v+.04),at(u-.061,y+.068,v+.115)],'92947b');
 }
 if(size<.63)return;
 for(const sign of [-1,1]){
  const span=sign<0?.62:1;
  const leaf=(t,v)=>at(sign*(.094*t+.293*t*t)-v*.59,
   span*(1.35*t-.964*t*t)-v*v*2,.36*t+v*sign);
  for(let i=0;i<6;i++){
   const t=i/6,b=t+1/6;
   face([leaf(t,-.012),leaf(b,-.009),leaf(b,.01),leaf(t,.012)],'718363');
   if(!i)continue;
   for(const side of [-1,1]){
    const start=t+.033*side,w=side*span*(.154-.107*t);
    const a=leaf(start,0),mid=leaf(start+.043,w*.61),tip=leaf(start+.16,w);
    face([a,mid,tip,leaf(start+.083,0)],side===sign?'6e9378':'467061');
   }
  }
  face([leaf(.94,-.035),leaf(1.13,.006),leaf(.96,.04)],'899b75');
 }
}

// Each split has its own strike. Follow the surveyed contour with a
// parallel rake, then offset the lower beds along it. The exposed thin
// upper flake, inset shadow and submerged toe taper at different rates.
function shelf(face,field,clear,k,[x,z,length,width,rise]){
 const edge=(a,b)=>field.sample(a,b).edge;
 const u=edge(x-.22,z)-edge(x+.22,z),v=edge(x,z-.22)-edge(x,z+.22);
 const d=hypot(u,v)||1,nx=u/d,nz=v/d,rows=[];
 const seed=x*2.79-z*.64,slip=.54*sin(seed),n=4+Math.ceil(length*1.41);
 for(let i=0;i<=n;i++){
  const t=2*(i+(i&&i<n?.26*sin(i*2.51+seed):0))/n-1;
  const a=x+t*length*nz,b=z-t*length*nx;
  let start=0;
  for(let j=0;j<4;j++)start+=edge(a+start*nx,b+start*nz);
  const origin=field.sample(a+start*nx,b+start*nz);
  if(abs(origin.edge)>.09)continue;
  const h=origin.floor,phase=seed+t*5.1;
  const grain=.087*cos(phase*2.42)+.14*sin(phase);
  const span=1-t*t,cut=span*(.82+grain)+.14;
  const lip=width*cut*(.76+.19*cos(phase*.68));
  const lower=width*(.27+span*(.86+.135*cos(phase)-grain*.46));
  const crest=h-.052+span*(rise*(.68+.32*sin(phase))+.22*grain)-.168*t*t;
  const flake=crest-.058-.05*(1+sin(seed+t*3.42));
  const notch=mix(flake,water,.14+.08*sin(phase*.81));
  const dip=mix(notch,water,.35+.14*cos(phase));
  const point=(radius,height,shear=0)=>{
   const along=slip*shear;
   const px=a+nx*(start+radius)+nz*along,pz=b+nz*(start+radius)-nx*along;
   const q=field.sample(px,pz);
   // Keep both the landing's clay and the incline clear. The buried
   // inner edge lets the existing contour skin remain the walking face.
   const top=min(q.floor-.035+.64*max(0,-q.edge-.13),-.086+1.05*max(0,clear(px,pz)-.23));
   return [px,min(top,height),pz];
  };
  rows.push([point(-.066,h-.136),point(.12*cut,h-.034-.039*t*t),
   point(.63*lip,crest-.014+.15*grain,.13),point(lip,crest,.17),
   point(lip*(1.042+.11*grain),flake,.16),point(lip*.71,flake-.051,.14),
   point(.69*lower,notch,.48),point(lower,notch-.053+.17*grain,.55),
   point(.93*lower,dip,.69),point(1.12*lower,water+.26+.29*grain,.88),
   point(1.38*lower,water+.037+.52*grain,1),point(1.53*lower,water-.25,1.1)]);
 }
 if(rows.length<2)return;
 const hues=stone[k%3];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=0;j<hues.length;j++){
   const grain=cos(seed+1.37*i-.72*j);
   const shade=.93+.076*grain+.081*sin(j*.89+seed*.47);
   const tint=j===1&&grain>.48?'667366':j===2&&grain<-.42?'73667e':hues[j];
   face([a[j],b[j],b[j+1],a[j+1]],tint,0,shade);
  }
 }
 for(const row of [rows[0],rows.at(-1)]){
  const foot=[row[0][0],water-.28,row[0][2]];
  for(let j=1;j<row.length;j++)face([foot,row[j-1],row[j]],hues[8],0,.82);
 }
 const root=rows[Math.floor(rows.length*(.49+.165*sin(seed)))][3];
 if(k%4!==1&&edge(root[0],root[2])<-.43&&clear(root[0],root[2])>.61)
  growth(face,root,nx,nz,seed,.614+.313*sin(seed*.97));
}

export function buildFieldBanks(b,field){
 const {face}=carpentry(b),clear=banks(field);
 const table=field.id==='WindField'?spurs:bars;
 table.forEach((spec,i)=>shelf(face,field,clear,i,spec));
}
