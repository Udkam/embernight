import {Vector3} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';
import {mark} from './morning-vale-relief.js';
import {ebbEstuarySurface} from './depth.js';

const {sin,cos,PI,hypot}=Math;
const bed=ebbEstuarySurface-.21;

// Surveyed in X / up / Z. The wet toe and the tilted shoulder of each
// course have different outlines. A lip breaks outward across the grain,
// leaving a dark, recessed seam immediately below the fracture.
function stone(b,centre,rim,seed,base=bed){
 const {face}=carpentry(b),[cx,cy,cz]=centre;
 const cap=mark(b,centre,1,.063*sin(seed),1,.11*cos(seed));
 const sections=cy-base>1.9?[[0,0,.12],[.24,.37,.19],[.47,.48,.09],[.53,.73,.38],[.84,.91,.24],[.96,1,.46],[1,1,.83]]:
  [[0,0,.12],[.48,.37,.16],[.84,.89,.38],[1,1,.82]];
 const rows=rim.map(([x,y,z,tx,tz],i)=>{
  const u=x-cx,v=z-cz,l=hypot(u,v),nx=u/l,nz=v/l;
  const h=sin(i*2.74+seed),lip=.051+.064*h*h;
  return sections.map(([height,step,slope],j)=>{
   const r=height===0?0:height===1?-.043:lip*(j===2?-.78:j%2?.95:.27);
   const f=height+.12*h*height*(1-height);
   return mark(b,[tx+(x-tx)*step+r*nx,base+(y-base)*f,tz+(z-tz)*step+r*nz],
    1,nx*(1-.8*slope),slope+.051*h,nz*(1-.8*slope));
  });
 });
 for(let i=0;i<rows.length;i++){
  const a=rows[i],c=rows[(i+1)%rows.length];
  for(let j=1;j<a.length;j++){
   face([a[j-1],c[j-1],c[j],a[j]],['183b44','294b50','30605a','305656','40826c','769759'][j-1],0,.95+.05*sin(seed+i));
  }
  face([a.at(-1),c.at(-1),cap],i%3?'4f7256':'698b5d');
  if(base>bed)face([a[0],c[0],[cx,base,cz]],'252c32');
  if((seed+i)%3===0||cy-base<1.8)continue;
  // Hairline fissures change width along the exposed face.
  const scar=(j,d)=>{
   const p=interp(a[j],c[j],.44+.18*sin(seed+i*3+j*.83)+d);
   p[0]+=.018*(p[0]-cx);p[2]+=.018*(p[2]-cz);return p;
  };
  for(let j=2;j<a.length-1;j++){
   const w=.015+.037*sin(seed+j)**2;
   face([scar(j,0),scar(j,w),scar(j+1,w*.71),scar(j+1,0)],j===3?'657342':'172d31');
  }
 }
}

// Keep the growth rings turning with the centreline of the root. The
// cambium follows one raised flute and sinks into the underside at a bend.
function buttress(b,points,n=7){
 const {face}=carpentry(b),path=points.map(p=>new Vector3().fromArray(p));
 const colours=['805636','614331','3d2b26','4b362d','70513e','795036','8b6345'];
 let prev,up=new Vector3(0,1,0);
 for(let j=0;j<points.length;j++){
  const tangent=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize();
  const side=new Vector3().crossVectors(tangent,up).normalize();
  up=new Vector3().crossVectors(side,tangent).normalize();
  const radius=points[j][3];
  const ring=Array.from({length:n},(_,i)=>{
   const angle=2*PI*i/n+.22*j+.18*sin(.93*j);
   const r=radius*(1+.14*sin(3*angle+j*.26)+.057*cos(j*2.1-i));
   return path[j].clone().addScaledVector(up,r*cos(angle)).addScaledVector(side,.85*r*sin(angle)).toArray();
  });
  if(prev)for(let i=0;i<n;i++){
   const q=(i+1)%n;
   face([prev[i],prev[q],ring[q],ring[i]],colours[i],0,1+.076*cos(i+j));
   if(n<6||i!==0&&i!==n-2)continue;
   const streak=(row,c,s)=>{
    const p=interp(row[i],row[q],s);
    return p.map((v,k)=>v+.021*(v-points[c][k]));
   };
   const t=.26+.15*sin(j*1.14),u=.26+.15*sin((j-1)*1.14);
   face([streak(prev,j-1,u),streak(prev,j-1,u+.088),streak(ring,j,t+.105),streak(ring,j,t)],
    i===0?'503225':'9e724e');
  }
  if(!j||j===points.length-1)face(ring,'5d4434');
  prev=ring;
 }
}

// The tips turn down towards the water. Alternate between the shaded
// blades at the base and a few longer, pale pinnae in the light.
function clump(b,[x,y,z],size,turn,count=8){
 const {face}=carpentry(b);
 for(let i=0;i<count;i++){
  const angle=turn+.37*(i%5-2)+.18*sin(i*4.7);
  const r=size*(.53+.48*sin(2.29*i+turn)**2);
  const h=(i%3===0?.96:.47)*r;
  const p=(t,s)=>{
   const w=.123*r*s;
   return mark(b,[x+r*t*cos(angle)-w*sin(angle),y-.053+h*t*(2.45-2.72*t)+w*.37,
    z+r*t*sin(angle)+w*cos(angle)],2,s,t,turn+i);
  };
  const a=p(0,0),l=p(.3,-.74),m=p(.34,.85),u=p(.66,-.93),v=p(.67,.82),tip=p(1,0);
  const colour=['21564c','458452','74964a','2c7056','558346'][i%5];
  face([a,l,m],colour,0,.76);face([l,u,v,m],colour);face([u,tip,v],colour,0,1.12);
 }
}

function trailing(b,[x,y,z],length,sign){
 const {face}=carpentry(b);
 const at=(t,w=0)=>[x+length*(.24*t*sign+.053*sin(t*6)+w),y-length*t,z+length*(.19*sin(t*2.3)+.07*w)];
 for(let j=0;j<8;j++){
  const t=j/8,s=t+.125,r=(j%2?-1:1)*(.23-.13*t);
  face([at(t),at(t,.018),at(s,.016),at(s)],'778451');
  face([at(t),at(t-.021,r*.58),at(t+.062,r),at(t+.073,r*.27)],j%2?'8ca059':'4d804a');
 }
}

// Leave a saddle under the new ridge. Its west fork starts at 1.50 m
// and the widened crest is 2.50 m. The two high edges are beyond it.
function saddle(b){
 stone(b,[233.35,1.43,-111.5],[
  [229.68,.57,-109.24,229.27,-108.43],[229.76,.93,-111.55,229.49,-112.27],
  [231.78,1.13,-113.37,231.46,-114.16],[235.44,1.02,-113.07,235.96,-113.94],
  [238.53,.91,-111.48,239.21,-111.89],[240.03,.37,-109.52,240.46,-109.23],
  [237.62,.56,-108.26,238.14,-107.64],[235.68,.84,-108.32,235.71,-107.94],
  [232.78,.85,-108.14,232.55,-107.82],[231.18,.72,-107.6,230.65,-107.15]
 ],4);
 // A broken, receding scarp on the far side of the crossing.
 stone(b,[231.52,2.96,-113.58],[
  [229.79,1.27,-112.34,229.32,-111.53],[229.65,1.38,-113.48,229.62,-114.32],
  [231.47,.83,-114.83,231.09,-115.46],[233.2,1.14,-114.75,233.64,-115.19],
  [234.37,1.81,-113.58,235.75,-113.82],[232.81,2.41,-113.27,233.29,-112.23],
  [231.96,2.74,-112.99,231.62,-112.12],[231.32,2.59,-113.34,231.13,-112.45],
  [230.88,2.51,-112.81,230.39,-111.93]
 ],7);
 stone(b,[235.71,1.79,-113.47],[
  [233.36,1.15,-112.98,232.94,-112.26],[234.42,1.44,-114.03,234.27,-114.81],
  [236.18,.93,-114.32,236.69,-114.98],[238.13,.54,-113.36,238.97,-113.86],
  [237.53,1.28,-112.75,238.16,-112.15],[235.92,1.67,-112.94,235.62,-112.27]
 ],3);
 stone(b,[239.16,.92,-107.82],[
  [237.76,.57,-108.1,237.04,-108.04],[238.56,.96,-109.18,238.31,-109.77],
  [239.94,.69,-109.08,240.49,-109.02],[240.16,.57,-107.2,240.44,-106.66],
  [239.66,.46,-106.57,239.75,-106.32],[238.51,.62,-107.16,238.21,-107.26]
 ],9);
 clump(b,[230.94,2.43,-113.11],.65,3.17);
 clump(b,[233.32,1.96,-113.32],.61,.27,6);
 clump(b,[236.26,1.52,-113.37],.58,.56,7);
 clump(b,[239.17,.79,-107.73],.57,.82,6);
}

// A displaced course cantilevers over the old stock. The gap under its
// west end is real. Split roots carry its load and follow the old elbow
// at (231.26,1.54,-105.96); the separate pool keeps its full waterline.
function brokenFace(b){
 stone(b,[230.51,1.45,-106.77],[
  [229.74,.92,-105.67,229.34,-105.37],[229.79,.79,-107.8,229.49,-108.34],
  [229.33,1.2,-108.19,229.34,-109.32],[231.26,1.13,-108.89,231.53,-109.56],
  [232.64,1.28,-108.23,233.04,-108],[231.75,1.07,-107.54,231.83,-107.04],
  [231.06,.61,-105.81,231.13,-105.24],[230.67,.33,-105.12,230.47,-104.54]
 ],1);
 stone(b,[232.29,3.46,-107.98],[
  [230.43,2.37,-107.03,230.6,-106.84],[229.82,2.66,-107.64,230.47,-107.76],
  [230.04,2.16,-108.04,230.3,-108.56],[230.81,2.42,-107.921,231.23,-108.57],
  [232.09,2.23,-108.661,232.31,-108.79],[233.39,2.72,-108.331,233.82,-108.81],
  [234.8,2.18,-108.34,235.03,-108.27],[233.31,2.69,-108.07,233.03,-107.89],
  [232.57,3.14,-107.62,232.31,-107.52],[231.54,2.74,-106.92,231.36,-106.91],
  [231.38,2.13,-107.31,231.28,-107.37]
 ],6,1.13);
 // One detached tooth, tilted into the original bedding.
 stone(b,[229.81,1.93,-107.51],[
  [229.47,.86,-106.25,229.32,-106.05],[229.41,1.71,-107.43,229.45,-107.68],
  [229.53,1.24,-108.44,229.38,-108.73],[230.18,1.33,-108.14,230.3,-108.66],
  [230.12,1.62,-107.16,230.31,-106.9],[229.72,1.16,-106.42,229.85,-106.33]
 ],5);
 buttress(b,[
  [231.26,1.54,-105.96,.56],[230.57,1.25,-105.86,.48],[230.02,1.04,-106.17,.41],
  [229.64,1.25,-106.72,.35],[229.534,1.53,-106.912,.265],[229.546,1.95,-107.16,.226],
  [229.682,2.211,-107.208,.189],[229.77,2.51,-107.34,.178],[229.941,2.652,-107.383,.163],
  [230.16,2.71,-107.62,.141],[230.59,2.63,-107.96,.114],[230.92,2.49,-108.13,.057]
 ]);
 buttress(b,[
  [231.08,1.57,-105.96,.41],[231.26,1.94,-106.41,.34],[231.18,2.38,-106.7,.25],
  [231.55,2.71,-106.91,.19],[231.98,2.92,-107.31,.17],[232.41,3.12,-107.59,.123],
  [232.62,3.26,-107.86,.076],[232.47,3.39,-107.99,.023]
 ],6);
 buttress(b,[
  [230.11,1.09,-106.07,.29],[229.64,.62,-105.91,.229],[229.53,.19,-106.23,.151],
  [229.67,-.11,-106.95,.156],[229.48,-.63,-107.57,.09],[229.38,-1.24,-107.9,.046]
 ],5);
 // The upright fork belongs to WinterWood so the reflection uses its
 // exact silhouette. Keep only the supports that grow into the stone.
 const {beam}=carpentry(b);
 // Old crib timbers pivoting on the fracture, with an exposed tenon.
 beam([230.4,2.78,-107.06],[233.76,1.86,-107.918],.284,.315,'6b4936');
 beam([230.9,2.73,-107.1],[230.53,1.18,-106.61],.197,.236,'4d3529');
 beam([233.65,1.91,-107.888],[234.24,1.66,-107.988],.139,.126,'bc8650');
 clump(b,[230.34,2.47,-107.45],.65,2.31,7);
 clump(b,[229.762,2.529,-107.215],.54,.992,6);
 clump(b,[232.49,3.21,-107.75],.54,3.35,6);
 trailing(b,[229.833,2.56,-107.191],1.04,-1);
 trailing(b,[230.23,2.58,-107.49],.83,1);
}

// Water leaves a narrow notch in the broken bed before reaching the
// separate wooden flume. Match the bottom and water level at its first
// section. All the masonry stays behind the rim of the flowering pool.
function intake(b){
 const {beam,face}=carpentry(b);
 stone(b,[235.25,1.762,-108.18],[
  [234.56,1.59,-108.18,234.48,-108.13],[234.78,1.77,-108.54,234.66,-108.75],
  [235.69,1.68,-108.51,235.87,-108.66],[236.11,1.64,-108.29,236.24,-108.47],
  [236.05,1.58,-107.96,236.07,-107.87],[235.52,1.63,-107.94,235.64,-107.93],
  [234.87,1.53,-108.09,234.71,-108.03]
 ],5,.569);
 beam([235.9,1.681,-108.52],[235.9,1.681,-107.751],.229,.201,'62432e');
 // Tangent and half-widths of feedSluice's first cross-section.
 const run=hypot(1.396,.102),dx=1.396/run,dz=.102/run;
 const at=(u,h,d)=>[235.8-dz*d-dx*u,1.78+h,-108.1+dx*d-dz*u];
 const profile=[[-.379,-.061],[-.366,.561],[-.264,.603],[-.262*.772,.326],
  [.282*.772,.326],[.26,.514],[.336,.486],[.304,-.095]];
 const rows=[0,.48,1.081].map((u,i)=>profile.map(([d,h],k)=>
  at(u,h+(k===3||k===4?.022*i:i*.072*sin(k*2.91+i)),d*(1-.091*i))));
 const tones=['456364','949161','243733','4f8e87','34443c','7a8557','435e53'];
 for(let i=1;i<rows.length;i++)for(let k=0;k<tones.length;k++){
  face([rows[i-1][k],rows[i][k],rows[i][k+1],rows[i-1][k+1]],tones[k]);
 }
 face([rows[0][0],rows[0][1],rows[0][2],rows[0][3]],'414433');
 face([rows[0][4],rows[0][5],rows[0][6],rows[0][7]],'6e734b');
 face([rows[0][0],rows[0][3],rows[0][4],rows[0][7]],'303e34');
 // Shadow of the fissure and a wet glint just inside its mouth.
 face([rows[2][3],rows[2][4],at(1.08,.582,.138),at(1.08,.635,-.184)],'172424');
 face([at(.21,.346,.047),at(.49,.358,.081),at(.69,.372,.094),at(.41,.357,.112)],'809f89');
 clump(b,[235.07,2.287,-108.406],.38,3.45,5);
}

function poolSkirt(b){
 // Short ledges on either side of the existing spill. Leave the two
 // bright falls and the reflected flowering tips their dark gaps.
 stone(b,[230.18,.76,-103.93],[
  [229.63,.63,-103.66,229.3,-103.41],[229.42,.94,-104.43,229.34,-104.88],
  [230.52,.85,-104.68,230.68,-105.06],[231.21,.58,-103.84,231.44,-103.83],
  [231.02,.45,-103.04,231.41,-102.67],[230.29,.29,-102.79,230.34,-102.36]
 ],5);
 stone(b,[232.64,.39,-102.18],[
  [231.65,.24,-102.26,231.14,-102.35],[232.06,.46,-102.96,232.32,-103.29],
  [233.16,.51,-102.07,233.24,-102.12],[234.59,.29,-101.25,234.95,-101.26],
  [234.76,.26,-100.86,235.14,-100.56],[233.61,.16,-101.1,233.63,-100.73],
  [232.25,.09,-101.81,231.98,-101.58]
 ],8);
 stone(b,[239.47,.48,-100.18],[
  [238.76,.23,-99.95,238.51,-99.73],[238.68,.38,-100.55,238.51,-100.66],
  [239.73,.31,-100.58,239.72,-100.83],[240.35,.16,-100.23,240.53,-100.33],
  [240.21,.14,-99.84,240.29,-99.57],[239.52,.27,-99.83,239.38,-99.47]
 ],2);
 for(const [p,r,a] of [[[229.77,.77,-104.11],.73,1.04],[[230.54,.57,-103.46],.65,2.48],
  [[231.03,.33,-103.03],.51,.98],[[232.33,.33,-102.26],.58,1.79],[[233.93,.26,-101.21],.48,.23],
  [[239.36,.45,-100.18],.67,.72],[[239.16,.38,-100.07],.46,2.15]])clump(b,p,r,a);
 trailing(b,[230.49,.51,-103.11],.78,1);
 trailing(b,[239.61,.31,-99.9],.77,-1);
}

export function buildCrag(b){
 saddle(b);brokenFace(b);intake(b);poolSkirt(b);
}

// The path still bends to the old sill. Survey each transverse joint
// once, so a chipped flag and the riser behind share the same edge.
function stoneFlight(b){
 const {face}=carpentry(b);
 // Height, left and right extent, skew of nose, fracture across the slab.
 const bedlines=[
  [.072,.88,.84,.112,-.28],[.242,.89,.78,.17,.37],[.46,1.02,.89,.103,.09],
  [.617,.85,.82,.197,-.46],[.833,.94,1.01,.12,.24],[.984,.83,.86,.074,-.13],
  [1.212,.89,.79,.185,.47],[1.385,.81,.87,.119,-.32],[1.385,.83,.82,-.031,0]
 ];
 const joint=(i,u,h,setback=0)=>[218.194+2.038*i/7+.172*sin(i*.451)+u,
  h,-100.111-2.534*i/7+.094*sin(i*.711)+bedlines[i][3]*u-setback];
 const height=i=>i?bedlines[i-1][0]:-.17;
 // The courses step out below the broken slab, then recede into the
 // wet stone. Only these outer faces take the lichen and vein shader.
 const flank=(i,s)=>{
  const u=s<0?-bedlines[i][1]:bedlines[i][2],h=height(i);
  const reach=i?.106+.219*sin(i*1.382+s*.94)**2:.087;
  const point=(d,y,slope)=>{
   const p=joint(i,u+s*d,y,-d*.298*s);
   return mark(b,p,1,.69*s,slope,.58+.19*sin(i*2.1));
  };
  // The uphill face is buried in the bank below the first course.
  const ledge=[joint(i,u,h),point(reach,h-.051+.079*sin(i*2.73+s),.7)];
  if(s>0)ledge.push(point(.61*reach,h-.289+.067*cos(2.38*i),.09),
   point(1.19*reach,h*.44-.418+.081*sin(i),.38));
  ledge.push(point(.82*reach,bed,.07));
  return ledge;
 };
 const pale=['8b886f','70775f','79785d','676e5e','948465'];
 for(let i=0;i<8;i++){
  const [h,left,right,,split]=bedlines[i],next=bedlines[i+1];
  const width=.024+.044*sin(2.41*i+.5)**2,tail=split+.143*cos(2.71*i);
  // A sloping bite out of the lip opens into a narrower bedding crack.
  const span=[-next[1],tail-.013,tail+.009,next[2]];
  const row=[-left,split-width,split+.023,right].map((u,k)=>{
   const bite=sin(i*2.49+k*1.74)**2;
   return [joint(i,u,height(i)),joint(i,u,h-.038-.061*bite),
    joint(i,u,h-.029*bite,.027+.078*bite),joint(i+1,span[k],h)];
  });
  for(let k=0;k<3;k++){
   const a=row[k],c=row[k+1],tone=.86+.107*cos(2.27*i+k);
   face([a[0],c[0],c[1],a[1]],k===1?'233a38':i%3?'525747':'57645a');
   face([a[1],c[1],c[2],a[2]],k===1?'475337':(i+k)%3?'9e9069':'768061',0,tone);
   face([a[2],c[2],c[3],a[3]],k===1?'344535':pale[(2*i+k)%5],0,tone);
  }
  for(const s of [-1,1]){
   face(row[s<0?0:3],i%2?'494f43':'63604c');
   const a=flank(i,s),c=flank(i+1,s);
   for(let j=1;j<a.length;j++)face([a[j-1],a[j],c[j],c[j-1]],['657249','435750','486b5e','294947'][j-1]);
  }
 }
 const l=flank(0,-1),r=flank(0,1);
 face([l[0],l[1],r[1],r[0]],'364c44');
 face([l[1],r[1],r[2],r[3],r[4],l[2]],'264946');
 // Ferns only take hold at the wet, outward-facing breaks.
 for(const [i,s,reach,turn,count] of [[2,-1,.55,2.34,5],[4,1,.65,.41,7],[6,1,.43,1.15,4]]){
  const a=flank(i,s);
  clump(b,interp(a[0],a[1],.55),reach,turn,count);
 }
}

function westWall(b){
 const {face,beam}=carpentry(b);
 // Posts step down the uphill wall. The diagonal follows the shear in
 // the cliff; its tenon sticks out below the higher of the two ties.
 const wall=(t,h,out=0)=>[222.09+.032*t+out,h,-104.7-t];
 const posts=[[.11,2.91],[1.86,3.35],[4.34,3.58],[6.1,2.63]];
 for(const [i,[t,y]] of posts.entries()){
  beam(wall(t,bed),wall(t,y),.226,.214,'50342a');
  beam(wall(t,y-.27,-.69),wall(t,y-.27,.37),.194,.178,'895437');
  if(!i)continue;
  const [u,h]=posts[i-1];
  beam(wall(t,y-.13),wall(u,h-.13),.174,.161,'74432b');
  beam(wall(t,1.08),wall(u,1.08),.157,.193,'6c442b');
  beam(wall(u-.024,1.07,.1),wall(t+.04,y-.36,.1),.126,.136,'95613c');
  // The pitched timber screen buries its western edge in the stone.
  // Gaps between its boards darken, and widen at the broken far end.
  const surface=(v,w,lift=0)=>wall(u+(t-u)*v,h+(y-h)*v+.07-.416*w+lift,.37-1.61*w);
  for(let k=0;k<6;k++){
   if(i===3&&k===4)continue;
   const a=k/6,c=(k+.987)/6,r=.062*sin(k*2.373+i);
   const l=i===3&&k>1?.28+r:r;
   face([surface(a,l),surface(c,l),surface(c,1),surface(a,1)],['604636','67533b','715039'][(i+k)%3]);
   face([surface(a,l),surface(c,l),surface(c,l,-.114),surface(a,l,-.114)],'482d26');
   if(k%2===0)face([surface(a,l,.008),surface(a+.021,l,.008),surface(a+.021,.88,.008),surface(a,.88,.008)],'967248');
  }
  if(i<3){
   for(let k=0;k<9;k++){
    const v=k/9,w=(k+.889)/9,a=u+(t-u)*v,c=u+(t-u)*w;
    face([wall(a,1.093,-.043),wall(c,1.093,-.043),wall(c,h+(y-h)*w-.172,-.043),
     wall(a,h+(y-h)*v-.172,-.043)],k%2?'452c28':'643f2d');
   }
  }
 }
 // Join the new retaining wall to the undercroft of the raised store.
 beam([218.25,1.13,-102.39],[222.54,1.13,-103.22],.239,.229,'5d3926');
 beam([217.97,-.86,-102.81],[218.4,1.21,-102.39],.206,.186,'482f29');
 beam([222.36,-.91,-103.18],[222.36,1.28,-103.18],.228,.215,'4c3729');
}

export function buildPass(b){
 stoneFlight(b);
 stone(b,[220.54,1.16,-104.4],[
  [217.97,.51,-103.31,217.32,-102.71],[218.64,1.02,-105.78,218.31,-105.91],
  [220.85,1.44,-106.23,220.34,-106.64],[222.41,1.16,-105.24,222.76,-105.42],
  [222.54,.57,-103.59,222.99,-103.49],[222.26,.47,-102.82,222.54,-102.37],
  [221.66,.91,-102.93,221.76,-102.27],[220.47,.86,-103.03,220.79,-102.8],
  [218.65,.73,-102.58,218.2,-102.23]
 ],1);
 stone(b,[220.38,3.41,-107.21],[
  [219.27,1.28,-106.75,218.52,-106.55],[219.51,2.23,-107.68,219.15,-107.81],
  [220.19,2.68,-108.9,219.88,-109.26],[221.16,2.02,-109.66,220.95,-109.91],
  [221.62,2.43,-108.49,222.03,-108.64],[221.54,2.28,-106.41,222.33,-106.38],
  [220.91,2.37,-105.91,221.35,-105.45],[220.08,2.13,-106.13,219.83,-105.49]
 ],2);
 stone(b,[221.62,2.08,-110.26],[
  [221.23,1.42,-108.96,220.36,-108.73],[220.68,1.15,-110.23,220.09,-110.32],
  [221.29,.78,-112.54,221.06,-112.78],[221.79,.46,-112.83,221.95,-113.16],
  [222.17,.95,-111.58,222.58,-111.3],[222.19,1.46,-110.67,222.49,-110.5],
  [221.85,1.51,-109.41,222.34,-109.12]
 ],3);
 westWall(b);
 // The short exposed splinter frames the other side of the cleft. A
 // mass of darker leaves behind it keeps the stair opening warm and clear.
 buttress(b,[
  [220.3,1.24,-109.81,.272],[220.59,2.39,-109.49,.265],[220.57,3.05,-108.67,.177],
  [220.46,3.49,-108.36,.139],[220.63,3.77,-108.1,.083],[220.87,4.17,-108.09,.024]
 ],6);
 buttress(b,[
  [220.59,3.04,-108.65,.142],[220.63,3.32,-109.08,.116],[220.86,3.67,-109.29,.082],
  [220.99,3.83,-109.6,.021]
 ],5);
 clump(b,[220.62,3.24,-107.46],.98,2.29,10);
 clump(b,[221.57,1.78,-110.49],.86,2.61);
 clump(b,[221.7,1.1,-111.44],.71,1.11);
 clump(b,[220.67,2.47,-106.14],.63,1.21);
 clump(b,[222.29,.58,-103.61],.65,1.27);
 clump(b,[218.34,.57,-102.65],.78,2.47);
 clump(b,[218.24,.35,-101.59],.51,2.51);
 trailing(b,[220.11,2.79,-106.62],1.29,-1);
 trailing(b,[222.42,2.93,-105.54],.87,1);
}
