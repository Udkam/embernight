import {carpentry,frame,interp} from './festival-joinery.js';

const {sin,cos}=Math;

// The old obelisks are solid for the entire encounter. Carry the printed
// mountains up into three inkstones on their original footprints. The
// front of each has worn low under the hand. The back retains the cut.
const ledge=[
 [-.91,-.119,.67],[-.639,-.578,.78],[-.296,-.681,.72],[.041,-.829,.99],
 [.493,-.746,.92],[.653,-.431,.588],[.837,-.371,.62],[.953,.031,.419],
 [.734,.342,.397],[.705,.507,.29],[.294,.682,.31],[-.225,.816,.187],
 [-.487,.698,.204],[-.68,.652,.33],[-.806,.391,.409],[-.929,.314,.473]
];
const fold=[
 [-.906,-.178,.31],[-.726,-.552,.48],[-.597,-.641,.62],[-.19,-.867,.764],
 [.112,-.809,.649],[.261,-.748,.776],[.596,-.692,.99],[.748,-.389,.931],
 [.933,-.162,.68],[.785,.371,.629],[.559,.596,.412],[.314,.568,.321],
 [.164,.778,.319],[-.35,.793,.343],[-.607,.547,.233],[-.798,.309,.195]
];
const cleft=[
 [-.943,.117,.697],[-.79,-.421,.86],[-.591,-.668,.99],[-.316,-.779,.932],
 [-.225,-.614,.613],[.134,-.681,.58],[.332,-.592,.611],[.659,-.637,.813],
 [.837,-.379,.43],[.96,-.178,.309],[.848,.308,.312],[.517,.584,.367],
 [.111,.724,.411],[-.381,.759,.303],[-.591,.505,.359],[-.838,.462,.409]
];

function inkstone({face},at,outline,height,red){
 const row=[],n=outline.length;
 for(let i=0;i<n;i++){
  const a=outline[i],b=outline[(i+1)%n];
  for(const t of [0,.36,.825]){
   const [u,v,h]=interp(a,b,t);
   const fault=t===0?1:1+.028*sin(4*i+t*9);
   row.push([u*fault,v*fault,h+.028*cos(8*i+7*t)]);
  }
 }
 let last;
 function course(make,tone,grain=false){
  const ring=row.map(([u,v,h],i)=>make(u,v,h,i));
  if(last)for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length;
   const shade=.918+.058*sin(i*1.61)+.039*cos(i*2.2);
   face([last[i],ring[i],ring[j],last[j]],tone,0,shade);
   if(grain&&i%17>2&&i%17<13){
    const seam=(a,k)=>{
     const p=interp(last[a],ring[a],.42+.113*sin(a*.611)+.122*k);
     p[0]+=.002*row[a][0];p[1]+=.002;p[2]+=.002*row[a][1];
     return p;
    };
    face([seam(i,0),seam(j,0),seam(j,1),seam(i,1)],i<23?'67716a':'435553',0,.861);
   }
  }
  last=ring;
 }
 const slab=(q,base,scale,c,grain=false)=>course((u,v,h,i)=>{
  const r=q+.017*sin(i*.414+base*7);
  return at(u*r+.13*(1-q),base+scale*h*height,v*r-(1-q)*.24);
 },c,grain);
 slab(.796,-.041,0);
 slab(.979,.039,.062,'1a3031');
 slab(.992,.067,.122,'243638');
 slab(.958,.074,.182,'3a5050');
 slab(.849,.084,.221,'2a4043');
 slab(.894,.09,.301,'3f5555');
 slab(.817,.073,.682,'263f42',true);
 slab(.769,.069,.739,'354a49');
 slab(.701,.071,.798,'526059');
 if(red){
  const seat=(u,v,h,i,q)=>at(.094+u*q,.117+height*(.371+.117*q*h+.023*sin(i*.93)),.133+v*q);
  course((u,v,h,i)=>seat(u,v,h,i,.466),'415858');
  // A thumb-width dab of dark paste sits in the recessed, polished well.
  // Its irregular spread breaks the bright circular pickup silhouette.
  course((u,v,h,i)=>seat(u,v,h,i,.427),'2a4041');
  course((u,v)=>at(.094+.411*u,.214,.127+.39*v),'192d2e');
  course((u,v,h,i)=>at(.081+.314*u,.211+.013*sin(i*.375),.12+.28*v),'453530');
  course((u,v,h,i)=>at(.134+.241*u,.235+.017*cos(i*.77),.093+.171*v),'752e27');
  course((u,v,h,i)=>at(.124+.157*u,.243+.014*cos(i*.77),.085+.121*v),'904233');
 }else{
  // A solid single brow and a cleft double ridge. Follow the strata
  // towards the off-centre summit instead of cutting two more wells.
  const split=outline===cleft;
  const back=(u,v,h,i,q)=>{
   const rise=split?.63-.23*u-.187*Math.exp(-19*(u+.16)**2):.463+.199*u;
   const y=.075+height*(.31*h*q+rise*(1-.47*q)-.16*v*q+.021*sin(i*1.55)*q);
   return at((split?-.16:.191)+u*q,y,(split?-.191:-.234)+v*q*.763);
  };
  for(const [r,c] of [[.556,'364d4e'],[.482,'475857'],[.436,'5e665b'],[.17,'405151']])
   course((u,v,h,i)=>back(u,v,h,i,r),c);
  for(let i=0;i<last.length;i++)face([back(.02,0,0,i,0),last[i],last[(i+1)%last.length]],'52615c');
  return;
 }
 const center=at(.126,.236,.08);
 for(let i=0;i<last.length;i++)face([last[i],last[(i+1)%last.length],center],'86352c');
}

// Work in the actual GLB's frame. The suspended stamp reaches .383 at
// the bottom of its travel, leaving a narrow slot over the paper bed.
// There is no new lever or moving part here: the original block, spindle
// and pointer retain their authored travel and animation.
function casePress(kit,source){
 const {face,beam,lathe}=kit;
 const {position:p,scale,rotation}=source;
 const root=frame(p.x,p.y,p.z,-rotation.y);
 const at=(x,y,z)=>root(x*scale.x,y*scale.y,z*scale.z);
 const strut=(a,d,w,h,c)=>beam(at(...a),at(...d),w*scale.x,h*scale.y,c);
 for(const side of [-1,1]){
  const x=side<0?-.623:.613;
  // Cast shoes, scarfed uprights and a diagonal heel are one assembly.
  const pillar=[[.323,.169,.152,1,-.129],[.367,.172,.162,1,-.129,'2c3438'],
   [.411,.16,.154,1,-.127,'646059'],[.567,.137,.143,.957,-.157,'3b4542'],
   [.603,.158,.144,.949,-.162,'654930'],[.642,.146,.137,.932,-.169,'aa8754'],
   [.666,.137,.135,.93,-.173,'563f2c'],[1.091,.122,.129,.876,-.196,'513a2c'],
   [1.387,.113,.117,.945,-.169,'60432f'],[1.525,.138,.145,.946,-.149,'604133'],
   [1.569,.141,.145,.946,-.149,'866345'],[1.666,.135,.135,.926,-.124,'3c3b36'],
   [1.771,.106,.113,.922,-.09,'6c4b34']];
  let last;
  for(const [h,w,d,u,v,tone] of pillar){
   const cut=.029;
   const row=[[-w+cut,-d],[w-cut,-d],[w,-d+cut],[w,d-cut],[w-cut,d],[-w+cut,d],[-w,d-cut],[-w,-d+cut]]
    .map(([a,b])=>at(x*u+a,h,v+b));
   if(last)for(let i=0;i<8;i++){
    const j=(i+1)%8;
    face([last[i],last[j],row[j],row[i]],tone,0,[.62,.86,.74,1,.948,.733,.811,.684][i]);
   }
   last=row;
  }
  face(last,'42342a');
  strut([x,.349,.537],[x*.94,.565,-.127],.126,.117,'543d30');
  strut([x,.345,.511],[x*.91,.736,-.123],.081,.083,'694835');
  strut([x*1.193,.348,-.171],[x*1.083,.551,-.167],.079,.072,'866446');
  strut([x,.366,.544],[x,.428,.544],.149,.141,'3b4442');
  // Upright face and small brass pins, clear of the wind indicator.
  for(const y of [.48,1.59]){
   lathe((a,h,d)=>at(x*.961+a,y+d,h),[[-.068,.048],[.021,.057,'594732'],
    [.039,.049,'906c43'],[.044,.033,'ba965e']],10);
  }
 }
 strut([-.73,1.479,-.298],[.732,1.479,-.298],.097,.129,'4c3a30');
 strut([-.635,1.415,-.292],[.651,1.415,-.292],.128,.043,'976e44');
 for(const d of [-1,1]){
  strut([d*.635,1.125,-.204],[d*.316,1.467,-.273],.089,.087,'654b39');
  strut([d*.46,1.492,-.222],[d*.768,1.492,-.222],.109,.195,'4d4537');
 }
 // A slotted plank receives the original sliding seal. The damp edge
 // curls over the front of the old basalt bed without covering its foot.
 strut([-.478,.344,.103],[.456,.344,.103],.984,.022,'49362d');
 const strip=[[-.921,.358,-.304],[-.691,.359,-.093],[.023,.36,.374],[.23,.362,.611],
  [.297,.36,.691],[.385,.346,.751],[.458,.308,.792],[.622,.21,.823],[.911,.136,.852],[1,.096,.894]];
 const paper=(j,u)=>{
  const [f,y,z]=strip[j],k=Math.max(0,f)**3;
  return at(.348*u+.031*f+.074*k,y+.021*cos(3.1*u)*k,z+.027*k*sin(4.1*u)+.019*u*f);
 };
 for(let j=1;j<strip.length;j++)for(let i=0;i<12;i++){
  const a=i/6-1,b=a+1/6;
  face([paper(j-1,a),paper(j-1,b),paper(j,b),paper(j,a)],j>5?'908875':'b4ab8c',0,.948+.056*cos(i*1.63+j*.27));
 }
}

export function buildImplements(b,o,press){
 const kit=carpentry(b);
 if(press)casePress(kit,press);
 for(const [x,z,r] of o.props){
  if(x===0)continue; // The original press retains its moving block.
  const sw=x<0&&z>0,ne=x>0;
  const shape=sw?ledge:ne?cleft:fold;
  const turn=frame(x,0,z,sw?-.314:ne?-.236:.437);
  const point=(u,h,v)=>turn(u*r,h,v*r);
  inkstone(kit,point,shape,sw?.654:ne?.752:.632,sw);
 }
}
