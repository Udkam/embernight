// The path faces +Z in both studies. Each unglazed foot enters the
// damp bank below the sill at y=0.
const {sin,cos,PI,hypot}=Math;
const tau=2*PI;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const offset=(p,d,w)=>p.map((v,i)=>v+d[i]*w);
const delta=(p,q)=>p.map((v,i)=>v-q[i]);
const unit=p=>p.map(v=>v/hypot(...p));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];

// A continuous throwing profile, from the buried foot up and over the
// rolled lip, then back down to the contact line of the bath. Each row
// is height / radius / slip colour.
const blue=[
 [-.274,.324],[.031,.376,'7c5642'],[.076,.395,'805848'],[.116,.388,'725148'],
 [.212,.464,'364f63'],[.372,.547,'31547a'],[.534,.589,'31558c'],[.652,.596,'31558c'],
 [.781,.575,'31578a'],[.891,.515,'335c80'],[.943,.488,'345d7b'],[.974,.503,'356478'],
 [.994,.536,'3c6d79'],[1.021,.55,'41757c'],[1.053,.545,'488383'],[1.075,.522,'598b87'],
 [1.081,.495,'759987'],[1.068,.466,'638c82'],[1.037,.448,'3d6d77'],[.921,.439,'274860']
];
const red=[
 [-.277,.421],[.024,.459,'82513d'],[.051,.477,'925842'],[.083,.476,'935841'],
 [.104,.465,'874d39'],[.127,.494,'994e38'],[.186,.557,'a44732'],[.263,.619,'a74632'],
 [.358,.674,'aa4934'],[.444,.702,'ac4b35'],[.514,.708,'ae4d36'],[.578,.698,'b04e37'],
 [.635,.683,'ab4933'],[.655,.687,'a54632'],[.675,.713,'a74832'],[.691,.731,'ae4d36'],
 [.717,.738,'b15139'],[.744,.731,'b45640'],[.764,.712,'ba6042'],[.772,.685,'be6949'],
 [.765,.65,'ba6243'],[.744,.624,'ae4e37'],[.708,.612,'983f30'],[.653,.606,'7d392e']
];

function bath(draw,[x,z],azure){
 const profile=azure?blue:red,n=azure?38:56;
 const crest=azure?1.081:.772;
 const level=azure?.912:.644,fill=azure?'244673':'882f25';
 const turn=(a,r,h)=>[x+r*cos(a),h,z+r*sin(a)];
 // Long, shallow undulations from the wheel, with just two worn patches
 // on the sunward rim. Let the highlights follow the clay uninterrupted.
 const columns=Array.from({length:n},(_,i)=>{
  const a=tau*i/n;
  const wear=(.5+.5*cos(a-1.86))**127+.64*(.5+.5*cos(a-.48))**92;
  const swell=.0023*sin(3*a)+.0013*cos(5*a-.83);
  const lift=.0022*sin(3*a+.47)+.0016*cos(6*a);
  const ring=profile.map(([h,r])=>{
   const lip=Math.max(0,1-(crest-h)/.104);
   return turn(a,r*(1+swell)-.003*lip*wear,h+lip*(lift-.009*wear));
  });
  return {ring,wear,shade:.978+.021*sin(a*2+.2),wet:turn(a,azure?.421:.581,level)};
 });
 const core=[x,level,z];
 for(let i=0;i<n;i++){
  const a=columns[i],b=columns[(i+1)%n],u=a.ring,v=b.ring;
  for(let j=1;j<u.length;j++){
   const exposed=Math.max(0,1-(crest-profile[j][0])/.042);
   const abrasion=exposed*(a.wear+b.wear)*.5;
   const tone=abrasion>.57?(azure?'a1ac94':'ce865f'):
    abrasion>.26?(azure?'86a398':'c57552'):profile[j][2];
   draw([u[j-1],u[j],v[j],v[j-1]],tone,a.shade+.046*abrasion,1);
  }
  // A nine-millimetre meniscus meets the exact last ring of the pot.
  // Split the normals here, so the flat liquid cannot round the wall.
  draw([u.at(-1),a.wet,b.wet,v.at(-1)],azure?'2c516e':'81342a',1,2);
  draw([core,b.wet,a.wet],fill,1,2);
 }
}

// A bent handle or a steamed jaw is swept as one continuous piece.
// Its rectangular or elliptical section follows the change of direction.
function bent(draw,stations,axis,section,colours,cap){
 const loops=stations.map(([x,y,z,w,h],i)=>{
  const a=stations[Math.max(0,i-1)],b=stations[Math.min(i+1,stations.length-1)];
  const tangent=unit(delta(b.slice(0,3),a));
  const up=unit(cross(tangent,axis)),side=cross(up,tangent);
  return section.map(([u,v])=>offset(offset([x,y,z],side,u*w),up,v*h));
 });
 for(let k=1;k<loops.length;k++){
  const a=loops[k-1],b=loops[k];
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   draw([a[i],a[j],b[j],b[i]],colours[i],.98+.019*cos(k*.57+i));
  }
 }
 draw(loops[0].slice().reverse(),cap);
 draw(loops.at(-1),cap);
}

const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
const oval=n=>Array.from({length:n},(_,i)=>[cos(i*tau/n),sin(i*tau/n)]);

function ear(draw,[x,z],azure){
 const sign=azure?-1:1;
 const at=(r,h,t,w)=>[x+sign*r,h,z+t,w,w*.86];
 // A broad pad at each attachment thins to a round finger loop.
 const shape=azure?[
  at(.491,.818,.062,.069),at(.586,.845,.073,.061),at(.657,.834,.082,.051),
  at(.711,.781,.085,.047),at(.726,.69,.093,.046),at(.705,.605,.098,.047),
  at(.646,.541,.106,.054),at(.549,.509,.112,.073)
 ]:[
  at(.662,.55,.026,.067),at(.733,.584,.033,.065),at(.794,.577,.041,.056),
  at(.83,.548,.053,.048),at(.846,.506,.063,.045),at(.846,.451,.078,.044),
  at(.829,.397,.091,.045),at(.801,.36,.103,.046),at(.743,.33,.117,.051),
  at(.629,.314,.129,.068)
 ];
 const colour=azure?'335a7d':'a84632',n=azure?10:12;
 bent(draw,shape,[0,0,1],oval(n),Array(n).fill(colour),colour);
}

// The width vector rotates as the gathered cloth leaves the bath.
// Outside the rolled rim the same pleats open and drop under gravity.
function silk(draw){
 // X, height, Z, half-width, twist, depth of folds.
 const path=[
  [-.095,.865,-.158,.229,.18,.052],[-.123,.998,-.081,.146,-.42,.041],
  [-.109,1.185,.009,.078,-1.26,.034],[-.065,1.302,.078,.069,-.82,.017],
  [-.014,1.352,.134,.089,.018,.016],[.023,1.27,.186,.123,.71,.034],
  [.026,1.125,.248,.157,.24,.034],[.021,1.082,.315,.177,.063,.026],
  [.034,1.003,.403,.188,-.11,.035],[.043,.847,.459,.215,-.19,.041],
  [.059,.669,.472,.235,-.067,.057],[.105,.425,.42,.274,.17,.058],
  [.133,.302,.39,.282,.198,.062],[.147,.273,.394,.29,.22,.062],
  [.15,.201,.414,.303,.17,.058]
 ];
 const pleats=[[-1,0],[-.89,.25],[-.605,.93],[-.362,-.61],[-.12,.32],
  [.067,.91],[.342,-.84],[.596,.52],[.885,-.07],[1,.28]];
 const rows=path.map(([x,y,z,w,turn,depth],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
  const t=unit(delta(b.slice(0,3),a));
  const n=unit(cross(t,[1,0,0])),u=cross(n,t);
  const across=offset(u.map(v=>v*cos(turn)),n,sin(turn)),front=cross(t,across);
  return pleats.map(([s,r],k)=>{
   const flutter=.16*sin(1.56*k+i*.77),fall=i<11?0:.065*s+.024*sin(k*2.16);
   return offset(offset([x,y+fall,z],across,w*s),front,(r+flutter)*depth);
  });
 });
 const dye=['ecdec0','477fad','31558c','446fa0','6398b1','2d5784','295076','507fa0','c4c4a2'];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let k=0;k<a.length-1;k++){
   const colour=i===13?'d1bc8d':i===14&&k!==1&&k!==7?'488383':dye[k];
   draw([a[k],b[k],b[k+1],a[k+1]],colour,i<3?.7:i<7?.91:1);
  }
 }
 // The same two leaves and seed as on the drying line. Each half of
 // the resist print follows the folded cloth, including the recesses.
 const reserve=(k,s,t)=>{
  const i=Math.floor(t),v=t-i,a=rows[i],b=rows[i+1];
  const p=s<v?offset(mix(a[k],b[k],v),delta(b[k+1],b[k]),s):
   offset(mix(a[k],a[k+1],s),delta(b[k+1],a[k+1]),v);
  p[2]+=.006;
  return p;
 };
 for(const [k,l,r,top,tip] of [[1,.72,1,9.51,9.58],[2,0,1,9.58,9.879],[3,0,.89,9.879,10.29],
  [5,.18,1,10.29,9.857],[6,0,1,9.857,9.607],[7,0,.23,9.607,9.562]]){
  const section=[reserve(k,l,top)];
  if(k!==1&&k!==5)section.push(reserve(k,l,top+.34));
  if(k!==3&&k!==7)section.push(reserve(k,r,tip+.34));
  section.push(reserve(k,r,tip));
  draw(section,k===2||k===5?'ecdec0':'cbbf9d');
 }
 draw([reserve(4,.51,10.21),reserve(4,.061,10.61),reserve(4,.56,10.91),reserve(4,.938,10.56)],'e8d5af');
 const hem=rows.at(-1);
 for(const k of [0,1,3,4,5,7,8]){
  const p=hem[k],q=mix(p,hem[k+1],.56);
  const tip=[.021,-.051-.044*sin(k*4.77)**2,.014];
  draw([p,offset(p,tip,1),offset(q,tip,.71),q],k%3?'7badaa':'d5ccac');
 }
}

// Two bowed bamboo jaws meet over the cloth and bear on the far rim.
function clamp(draw){
 const at=(s,y,v)=>[-.06-.804*s-.595*v,y,.081-.595*s+.804*v];
 const axis=[-.595,0,.804];
 for(const sign of [-1,1]){
  const stations=[[-.087,1.286,.032],[.042,1.311,.052],[.246,1.262,.089],
   [.509,1.156,.096],[.752,1.098,.082],[.977,1.173,.065],[1.188,1.344,.052],
   [1.259,1.377,.041]];
  const curve=stations.map(([s,h,d],j)=>[...at(s,h+.013*sign,sign*d),
   j<2?.032:.043,j<2?.028:.04]);
  bent(draw,curve,axis,square,['865231','67412c','c69659','a46c38'],'e5be81');
 }
 for(const s of [1.064,1.129,1.194]){
  const p=s=>[...at(s,.387+.802*s,0),.113,.065];
  bent(draw,[p(s-.022),p(s+.022)],axis,square,['715133','b88b4f','dec080','b98e57'],'725638');
 }
}

// A single carved piece. The wet blade has a broad oval cross-section;
// its flattened edges gradually become the round grip. The thickened
// heel of the blade rests on the back rim. There are no separate wraps.
function paddle(draw,[x,z]){
 const axis=[.529,0,.849];
 const section=(s,y,w,d)=>[x+.849*s,y,z-.529*s,w,d];
 const wood=[
  section(-.271,.56,.072,.023),section(-.216,.578,.133,.032),
  section(-.092,.609,.158,.036),section(.103,.658,.152,.039),
  section(.229,.682,.129,.044),section(.35,.703,.091,.047),
  section(.469,.724,.061,.048),section(.598,.766,.054,.045),
  section(.684,.81,.053,.044),section(.75,.886,.048,.044),
  section(.806,1.034,.046,.043),section(.845,1.139,.062,.05),
  section(.878,1.197,.075,.056),section(.913,1.235,.059,.044),
  section(.935,1.248,.031,.023)
 ];
 bent(draw,wood,axis,oval(12),['965c33','8e562e','87502e','824c2b',
  '805030','8e542e','975d34','a06538','a76d3c','ab7041','aa6e3e','9f6539'],'bb8452');
}

export function buildVats(face,{x,y,z,yaw=0,scale=1,variant}){
 const c=cos(yaw)*scale,s=sin(yaw)*scale;
 const world=([u,h,v])=>[x+c*u-s*v,y+scale*h,z+s*u+c*v];
 // 0 is ordinary joinery, 1 fired clay and 2 the dye. Keep the ear
 // separate from the turned surface at the two attachment pads.
 const draw=(points,hex,shade=1,porcelain=0)=>{
  const row=points.map(world);
  for(let i=2;i<row.length;i++)face([row[0],row[i-1],row[i]],hex,shade,porcelain);
 };
 const azure=variant==='azure';
 if(!azure&&variant!=='cinnabar')return;
 const centre=azure?[-.18,-.19]:[.29,-.26];
 bath(draw,centre,azure);
 ear(draw,centre,azure);
 if(azure){
  silk(draw);
  clamp(draw);
 }else paddle(draw,centre);
}
