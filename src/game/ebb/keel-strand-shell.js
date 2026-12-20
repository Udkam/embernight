import {carpentry,interp,stain} from './festival-joinery.js';
const {sin,cos,PI}=Math;
import {ebbEstuarySurface} from './depth.js';

// Each section starts at the old lip and leans out into the sea. The
// north slot is water even at high tide. It is not an exit to the mill.
function bow(b){
 const {face,beam}=carpentry(b);
 const sections=[
  // X,Z, out X/Z, height and depth of the rolled shell.
  [275.44,87.62,.02,-1,.231,.468],
  [276.83,87.61,.08,-1,.936,.669],
  [277.39,87.594,.124,-1,1.562,.681],
  [278.2,87.576,.267,-.944,1.22,.679],
  [278.513,87.566,.336,-.941,2.137,.746],
  [279.31,87.969,.421,-.898,2.799,1.17],
  [280.81,88.719,.443,-.875,3.39,2.152],
  [282.07,89.361,.464,-.879,3.838,2.68],
  [283.23,89.95,.589,-.821,4.589,2.992],
  [283.656,90.177,.717,-.687,5.456,3.047],
  [283.91,91.047,.867,-.52,5.64,2.8],
  [284.027,91.49,.914,-.426,4.661,2.539],
  [284.441,92.965,.959,-.283,3.031,2.196],
  [284.777,94.162,.989,-.21,1.537,1.642],
  [285.013,95.003,.989,-.174,1.288,1.161],
  [285.342,96.168,.998,-.034,.241,.549]
 ];
 const skins=['353934','5b432d','36291f','753b23','96542b','56352a','976939',
  '402b21','2e2921','7d4c26','af8450','583c26','352921','211f1c','4c3826','49362b'];
 const ribs=sections.map(([x,z,u,v,h,w],i)=>{
  const at=(t,y)=>[x+u*t*w,h*y,z+v*t*w];
  const inner=at(.006,.007);inner[1]=ebbEstuarySurface-.726;
  const outer=at(1.069,.01);outer[1]=inner[1];
  const points=[inner,at(.011,.056),at(.063,.258),at(.077,.278),
   at(.13,.384),at(.151,.408),at(.172,.437),at(.18,.512),
   at(.219,.635),at(.228,.729),at(.235,.76),at(.269,.813),
   at(.421,.794),at(.667,.716),at(.908,.826),at(1.104,.758),outer];
  const broken=i<4||i>12;
  const crest=[at(.162,.779),at(.209,.867),at(.456,broken?.918:.986),
   at(.757,.938),at(1.052,.892),at(1.12,.788),at(1.046,.715)];
  return {at,points,crest};
 });
 for(let i=1;i<ribs.length;i++){
  const a=ribs[i-1],d=ribs[i];
  for(const [j,c] of skins.entries())face([a.points[j],a.points[j+1],d.points[j+1],d.points[j]],c,0,.918+.038*(i%3));
  for(const [j,c] of ['576166','859595','c3c6b8','a9b7b2','92a5a0','61767a'].entries()){
   face([a.crest[j],d.crest[j],d.crest[j+1],a.crest[j+1]],c);
  }
  // Snow packs inside the empty boat, its blue-grey shadow making
  // the lip distinct from a traversable ledge.
  face([a.crest[0],d.crest[0],d.points[9],a.points[9]],'473932');
  face([a.crest[6],d.crest[6],d.points[14],a.points[14]],'455355');
  if(i===1||i===ribs.length-1){
   const q=i===1?a:d;
   face(q.points,'47382a');face(q.crest,'8b9997');
  }
 }
 // Leather bands holding the rolling lapstrakes to the prow.
 for(const [l,r,twist] of [[6,7,false],[9,10,true]]){
  let old;
  for(const [t,h,y,spread] of [[.957,.951,.99,.78],[.68,1.002,1.002,.916],
   [.411,1.023,1.014,.841],[.142,.887,.873,.784],[.149,.825,.815,.892],
   [.154,.72,.746,.813],[.128,.593,.586,.812],[.057,.402,.47,.774],
   [.001,.256,.27,.522],[-.003,.162,.218,.391]]){
   if(h<.41)break;
   const end=interp(ribs[l].at(t,h),ribs[r].at(t,y),spread);
   const from=interp(ribs[l].at(t,h),end,twist?.269:.416);
   const mid=interp(from,end,.397);mid[2]+=.042;
   if(old){
    face([old[0],old[1],mid,from],twist?'594631':'503f30');
    face([old[1],old[2],end,mid],twist?'775f40':'685039');
    beam(old[0],from,.032,.024,'89774f');
   }
   old=[from,mid,end];
  }
 }
}

// The dark back of the carcass rises out of the ice only beyond the
// old bank. Its downward sweep divides the tally quay from this room.
// Outward widths narrow above the real gap, including under the fin.
function back(b){
 const {face}=carpentry(b);
 const back=[
  [262.82,98.38,-.442,-.11,.041],
  [262.91,97.62,-1.814,-.34,.223],
  [263.04,96.393,-3.227,-.631,.674],
  [263.186,95.045,-4.698,-.939,1.438],
  [263.341,93.627,-5.318,-1.426,2.302],
  [263.601,91.336,-5.227,-2.01,2.961],
  [264.331,90.742,-4.911,-2.31,3.467],
  [265.214,90.011,-3.8,-2.134,3.643],
  [266.419,89.031,-2.086,-1.786,3.821],
  [267.783,87.94,-1.211,-.807,3.72],
  [269.318,87.884,-.363,-.879,3.331],
  [270.994,87.829,.071,-.802,2.681],
  [272.239,87.782,.132,-.684,1.844],
  [273.373,87.744,.27,-.597,1.315],
  [274.355,87.712,.291,-.599,.961],
  [275.379,87.676,.44,-.592,.746],
  [276.883,87.61,.333,-.593,.157]
 ];
 const row=back.map(([x,z,u,v,h],i)=>{
  const p=(d,f)=>[x+u*d,f*h,z+v*d];
  const wear=.046*sin(2.311*i),drift=.044*cos(1.772*i);
  const l=p(.001,0),r=p(1.019,0);
  l[1]=r[1]=ebbEstuarySurface-.927;
  const a=p(.012,.071);a[1]=-.144;
  const jaw=p(.054,.117);jaw[1]-=.114;
  const band=p(.223,.412+wear);
  return [l,a,jaw,p(.079,.186),p(.093,.221),p(.136,.304),band,
   p(.266,.443+wear),p(.31,.526+wear),p(.304,.648+drift),
   p(.354,.771+drift),p(.476,.86+wear),p(.619,.977+drift),p(.741,1.013+wear),
   p(.874,.93+wear),p(.918,.839+wear),p(1.062,.597),r];
 });
 const bands=['384442','524d3e','634e36','867257','a59570','b5aa88','8b7850',
  '655b41','383f39','304244','394f50','617577','aebfb7','c6cdc1','9eafa5','536c6c','3c4b49'];
 for(let i=1;i<row.length;i++){
  const a=row[i-1],d=row[i];
  for(const [j,c] of bands.entries()){
   const color=i===3&&j===10?'243739':i===4&&j===7?'8a805f':c;
   face([a[j],a[j+1],d[j+1],d[j]],color,0,.949+.062*sin(.716*i+.214*j));
  }
 }
 for(const q of [row[0],row.at(-1)])face(q,'3f4d49');
 vertebrae(b,back,row);
 // A single rolled fin. Its outer edge bends back into the snow.
 const arm=[
  [row[6][13],row[8][11],row[10][10],row[11][12]],
  [[262.11,3.412,89.114],[264.411,3.632,88.547],[268.57,3.389,87.84],[270.453,2.988,87.307]],
  [[261.416,4.031,88.541],[263.189,4.289,87.955],[266.132,4.243,87.554],[267.527,4.048,87.358]],
  [[260.988,4.712,88.261],[262.349,4.697,87.551],[263.51,4.764,87.347],[264.411,4.731,87.231]],
  [[260.261,4.761,87.933],[260.4,4.893,87.619],[260.696,4.993,87.477],[261.189,4.969,87.411]]
 ];
 for(let i=1;i<arm.length;i++){
  const a=arm[i-1],d=arm[i];
  for(const [j,c] of ['374649','4b605d','586966','353e40'].entries()){
   const k=(j+1)%4;
   face([a[j],a[k],d[k],d[j]],i===4&&j<3?'9aada6':c);
  }
 }
 face(arm.at(-1),'b6bdb0');
}

// Overlapping split lamellae exposed inside the upturned shoulder.
// Each starts behind the dark hide and curls towards its own point on
// the old bank. They can throw shadows without bridging the north slot.
function vertebrae(b,bank,row){
 const {face}=carpentry(b);
 function sample(i,k){
  const j=Math.floor(i),t=i-j;
  const p=interp(row[j][k],row[j+1][k],t);
  const [x,z]=interp(bank[j],bank[j+1],t);
  return {p,x,z};
 }
 for(const [l,r,lean,col] of [[3.6,7.38,.39,'816347'],[6.969,9.624,.431,'9e805c'],
   [9.617,11.346,-.217,'967b55'],[11.15,14.72,-.531,'7e6c51']]){
  let prev;
  for(const t of [0,.073,.226,.511,.766,.918,1]){
   const s=sin(PI*t);
   const across=[2,3,5,6,7,8,9,10].map((k,j)=>{
    const arc=sin(PI*j/7),u=arc*(.16+.671*s);
    const i=l+(r-l)*t+lean*(j/7-.5)+.153*arc*s;
    const {p,x,z}=sample(i,k);
    const shell=.04+u*.723;
    const y=p[1]+(.071+.16*s)*arc-.072*cos(PI*j/3+t*5.32);
    return [p[0]+(x-p[0])*shell,y,p[2]+(z-p[2])*shell];
   });
   if(prev)for(const [j,c] of ['504131','917253',col,'b59e79','887759','564b39','3d4740'].entries()){
    face([prev[j],across[j],across[j+1],prev[j+1]],c,0,.712+.416*s);
   }
   prev=across;
  }
 }
}

// Pitched flat reefs, down to a broken shelf visible below the water.
// Keep both ends low on the approach to the real southern ramp.
function reef(b){
 const {face}=carpentry(b);
 const banks=[
  [[263.44,104.597,-.78,.198,.083],[263.64,105.324,-1.98,.434,.187],
   [263.927,106.345,-3.478,1.104,.228],[264.344,107.823,-2.776,2.111,.394],
   [265.287,108.306,-2.397,2.638,.271],[266.156,108.754,-1.111,2.247,.184],
   [267.42,109.385,-.757,1.982,.077],[268.833,110.088,-.416,.816,-.112]],
  [[278.647,110.11,.128,.537,.004],[280.217,110.06,.537,1.869,.067],
   [281.47,109.039,1.091,2.629,.178],[282.458,108.239,2.291,2.821,.383],
   [284.4,106.663,2.847,1.137,.497],[284.489,105.911,2.319,.469,.426],
   [284.632,104.511,2.711,-.02,.203],[284.78,103.36,1.171,-.012,-.032],
   [284.807,102.986,.435,-.012,-.084]]
 ];
 for(const bank of banks){
  let prev;
  for(const [i,[x,z,u,v,h]] of bank.entries()){
   const at=(t,y)=>[x+u*t,y,z+v*t];
   const cliff=.132*cos(i*1.183);
   const row=[at(-.014,-.012),at(.142,h*.813),at(.317,h),at(.484,h*.92-.086),
    at(.627,h*.54-.399+cliff),at(.734,h*.51-.432+cliff),at(.712,h*.342-.649),
    at(.861,h*.281-.713),at(.921,-.891+cliff),at(1.07,-.992),at(1.387,-1.926)];
   const colors=['524433','756348','797259','5e5b47','9e9074','5d503e','534d3d','3b453e','657269','3d433e'];
   if(prev)for(const [j,c] of colors.entries())face([prev[j],row[j],row[j+1],prev[j+1]],c,0,.836+.112*(i%3));
   if(!i||i===bank.length-1)face([...row,at(-.002,-1.981)],'41433b');
   prev=row;
  }
 }
}

export function strandShell(o,floor,shell){
 const lip=o.edge.map(([x,z])=>[o.x+x,o.y+z]);
 floor.cap(lip,.002,stain('72503a'));
 for(const [i,p] of lip.entries())shell.side(p,lip[(i+1)%lip.length],ebbEstuarySurface-1.074,.002,stain('483a2a'));
 bow(shell);
 back(shell);reef(shell);
}
