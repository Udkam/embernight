import {Vector3} from '../../vendor/three.min.js';
import {carving,curve,gold,tau,skin} from './pruner-carving.js';

const {sin,cos,PI,abs}=Math;
const bark=[0x27130d,0x714024,0x9b4720,0x522519,0x2b130e,0xb77234];
const heartwood=[0x63341d,0xa45323,0xe69a47,0x744226,0x371913];
const sepals=[0x3d3118,0x685322,0xa57d3b,0x47301d,0x7c4927];
const ivory=[0xffe8c6,0xffcab1,0xfff3db,0xffe1b5,0xffdcac,0xffcdaf];
const rose=[0x9e293e,0xdb4957,0xbd3840,0xff9879,0xde5155,0xc83b47];

// Petal cups face partly forward and partly upwards. Translucency is held
// separately from the solid pistil, stem, and the ten individual filaments.
export function blossom(wood,tissue,p,r,angle,closed=false){
 const [x,y,z]=p,c=cos(angle),s=sin(angle);
 const axis=closed?.65:.73+.074*sin(3*angle);
 const a=cos(axis),b=sin(axis);
 const at=(u,h,v)=>[x+r*(c*u+s*(b*h+a*v)),y+r*(a*h-b*v),z+r*(-s*u+c*(b*h+a*v))];
 const rings=closed?1:2;
 for(let layer=0;layer<rings;layer++){
  const n=closed?5:layer?4:5;
  for(let k=0;k<n;k++){
   const az=k*tau/n+.68*layer+.39*angle;
   const turn=cos(az),tilt=sin(az),d=.911+.13*cos(5.41*k+angle);
   const curl=closed?1.11:(layer?.93:.53)+.086*sin(k*2.45);
   tissue.fabric(closed?7:10,7,(t,v,i,j)=>{
    const w=2*v-1,f=sin(PI*t)**.67;
    const flair=(closed?.264:layer?.369:.494)*f*(.771+.453*t)+.008;
    const side=w*flair+.059*sin(PI*t)*sin(2*k);
    const along=.045+t*d*(closed?.12:layer?.699:1.04)+(closed?.254:0)*f;
    const h=(layer?.14:.012)+curl*t**1.43+.067*sin(PI*t*1.7)+f*(.16*w*w+.073*w*sin(3*k));
    const vein=rose[(j+2*k)%6],tint=ivory[(j+k)%6];
    const color=j===0||j===7?0xffdb97:t<.3?vein:t<.4?0xff9470:t<.55?0xf9b995:tint;
    const value=(.53+.46*t+.076*abs(w))*(1+.085*sin(17*v+4*t));
    return [...at(along*turn-side*tilt,h,along*tilt+side*turn),color,value,.45,.054,.966-.19*t];
   });
  }
 }
 wood.stem([[...at(0,-.14,0),.061*r],[...at(0,.032,0),.197*r],[...at(0,.123,0),.143*r]],sepals,8);
 if(closed)return;
 wood.stem([[...p,.124*r],[...at(0,.195,0),.181*r],[...at(0,.32,0),.11*r]],gold,8,.29,.16);
 for(let i=0;i<10;i++){
  const az=i*tau/10,h=.414+.103*sin(4.12*i),u=cos(az),v=sin(az);
  const pole=(k,l,w)=>[...at(u*k,l,v*k),r*w];
  wood.stem([pole(.073,.054,.022),pole(.147,.243,.016),pole(.214,h-.074,.017),
   pole(.221,h-.048,.051),pole(.237,h,.037),pole(.231,h+.009,.015)],gold,5,.32,.203);
 }
}

// Five samples across a fissure, exposed lip and old bark. The radial
// profile winds around the tree, swelling at the knots. Recessed cuts
// and highlights share topology instead of floating above a tube.
const strata=[.0,.164,.252,.49,.767],relief=[.706,1.118,1.21,1.033,.884];
const heart=[0x30120b,0x9c411d,0xffb74e,0x924222,0x532113];
const rind=[0x130c08,0x461b14,0xbb632d,0x76361a,0x371510];
function stock(b,path,sides=10,detail=true,giltFrom=Infinity,weathered=false){
 const core=curve(path,detail?4:3);
 if(!detail){b.stem(core,bark,sides,.74,0,1.31);return;}
 const flutes=sides===13?7:5;
 const tangent=new Vector3(),up=new Vector3(-.31,.44,.83),side=new Vector3();
 b.fabric(core.length+1,flutes*strata.length,(_,u,row,j)=>{
  const i=Math.max(0,Math.min(row-1,core.length-1));
  const [x,y,z,r]=core[i],k=j%strata.length,rib=Math.floor(j/strata.length);
  if(!j){
   const prev=core[Math.max(i-1,0)],next=core[Math.min(i+1,core.length-1)];
   tangent.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
   side.crossVectors(tangent,up).normalize();
   up.crossVectors(side,tangent).normalize();
  }
  const phase=4.762*rib+.304*i;
  const sweep=.145*i+.371*sin(.301*i+.46)+.078*sin(.592*i+rib);
  const a=tau*(rib+strata[k])/flutes+sweep;
  const knot=1+.149*sin(phase)+.096*cos(.951*i-rib);
  // Finish the fork and ferrule on the very same rings, without a
  // separate metal shell that the raised grain could poke through.
  const metal=y>=giltFrom||y< -1.095;
  const profile=metal?1.08+.21*(relief[k]-1):relief[k]*knot;
  const radius=r*(row===0||row>core.length?.011:profile);
  const h=radius*cos(a),w=radius*sin(a);
  const bright=sin(phase*.83)+sin(1.7*rib)>.39;
  const dye=metal?gold[k]:bright?heart[k]:rind[k];
  const light=weathered?.666+.145*sin(3*phase)+.083*sin(i*2.33+rib):
   .87+.218*sin(3*phase)+.156*sin(i*2.33+rib);
  return [x+h*up.x+w*side.x,y+h*up.y+w*side.y,z+h*up.z+w*side.z,
   dye,metal?1:light,metal?.29:k===2?.517:.826];
 },true);
}

// Knots interrupt long grain lines. The broken branch stubs expose a
// lighter ring of sapwood around a recessed, darker centre.
function scar(b,[x,y,z],s,r,h,face){
 const wood=[0x462116,0x61321c,0xad5625,0xffac48,0x974821,0x31150b];
 const bore=[1,1.11,.91,.858,.569,.054];
 const rise=[0,.288,.839,.996,1,.879];
 b.fabric(5,12,(t,u,i)=>{
  const a=u*tau,ax=cos(a),ay=sin(a),f=1+.139*cos(3*a+.9)+.069*sin(5*a);
  const ring=bore[i]*r*f,reach=rise[i]*h;
  return [x+ring*ax+s*.39*reach,y+ring*ay+.53*reach,
   z+face*(reach-.29*ring*(s*ax+ay)),wood[i],.82+.18*sin(a),.674];
 },true);
}

// The main arch drops behind the nape in the rear three-quarter view.
// Keep the tied root and all terminal flower sockets outside this bend.
function bendArch(geometry){
 const p=geometry.attributes.position,cap=n=>Math.max(0,Math.min(1,n));
 const ease=t=>{const q=cap(t);return q*q*(3-2*q);};
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  const bend=ease((y-.092)/.231)*ease((.557-y)/.091)*ease((.287-abs(x))/.127);
  if(bend>0)p.setXYZ(i,x,y-.052*bend,p.getZ(i)-.103*bend);
 }
 geometry.computeVertexNormals();
 geometry.computeBoundingSphere();
}

export function crown(spring=false){
 const b=carving(),petals=carving();
 const trunk=[0,-.135,-.005,.046],fork=[-.021,.129,-.068,.045];
 const spur=[-.219,.35,-.104,.032],nest=[.308,.202,-.125,.031];
 function twig(path,r,turn,bud=false){
  // Keep each flower socket in place for the reflected canopy. Only
  // thicken the bare boughs between the shoulder and the finest twigs.
  const wood=spring?path.map(([x,y,z,r])=>[x,y,z,r*(1.066+.171*Math.min(1,r/.029))]):path;
  stock(b,wood,bud?6:10,!bud,Infinity,spring);
  const end=path.at(-1);
  blossom(b,petals,end.slice(0,3),r,turn,bud);
 }
 // Irregular arch, five open flowers. Smaller buds grow on their own
 // heel spurs, rather than repeating the same blossom at half scale.
 twig([trunk,[-.056,.037,-.048,.059],fork,[-.172,.229,-.101,.038],spur,
  [-.181,.451,-.116,.025],[-.097,.49,-.143,.028],[.034,.504,-.134,.023],
  [.068,.544,-.142,.019],[.144,.59,-.121,.022],[.131,.642,-.113,.014],
  [.142,.714,-.084,.012]],.218,.057);
 twig([[...spur.slice(0,3),.018],[-.304,.358,-.105,.023],[-.375,.382,-.08,.026],[-.431,.472,-.107,.018],
  [-.416,.517,-.106,.014],[-.439,.582,-.08,.01]],.176,-.37);
 twig([fork,[-.162,.144,-.044,.033],[-.282,.211,-.023,.027],[-.342,.237,-.009,.024],
  [-.389,.221,-.034,.019],[-.472,.254,-.054,.016],[-.552,.25,-.039,.014],
  [-.616,.279,-.026,.01]],.151,-.51);
 twig([fork,[.118,.107,-.058,.036],[.234,.138,-.104,.029],nest,
  [.392,.196,-.142,.021],[.445,.181,-.119,.018],[.512,.206,-.091,.016],
  [.531,.266,-.061,.015],[.578,.303,-.05,.01]],.136,.45);
 twig([nest,[.374,.294,-.192,.021],[.394,.383,-.165,.018],[.356,.446,-.138,.013],
  [.345,.51,-.131,.009]],.114,.39);
 twig([[.394,.383,-.165,.015],[.471,.412,-.181,.014],[.51,.492,-.146,.009],
  [.56,.548,-.123,.006]],.104,.88,true);
 twig([[-.375,.382,-.08,.015],[-.455,.391,-.062,.011],[-.537,.45,-.094,.008],
  [-.601,.477,-.112,.005]],.067,-1.14,true);
 twig([[-.097,.49,-.143,.014],[-.085,.538,-.113,.011],[-.109,.588,-.097,.007],
  [-.096,.621,-.094,.005]],.056,-.4,true);
 twig([[-.342,.237,-.009,.014],[-.377,.274,.006,.01],[-.367,.304,.023,.006]],
  .047,.614,true);
 twig([[.445,.181,-.119,.011],[.422,.214,-.087,.009],[.446,.252,-.065,.005]],
  .046,-.35,true);
 for(const [x,y,z,s] of [[-.172,.229,-.101,-1],[-.181,.451,-.116,-1],
  [.234,.138,-.104,1],[.531,.266,-.061,-1],[.068,.544,-.142,-1],
  [-.472,.254,-.054,-1],[.374,.294,-.192,1],[-.431,.472,-.107,1]]){
  b.stem([[x,y,z,.014],[x+s*.022,y+.021,z+.013,.009],[x+s*.035,y+.067,z+.008,.001]],heartwood,6);
 }
 scar(b,fork,1,.041,.056,-1);
 scar(b,spur,-1,.026,.042,1);
 scar(b,nest,1,.023,.033,-1);
 scar(b,[-.297,.216,-.022],1,.021,.034,1);
 scar(b,[.024,.502,-.143],-1,.016,.027,1);
 scar(b,[.371,.298,-.181],1,.016,.027,1);
 const stockMesh=b.finish();
 if(spring)bendArch(stockMesh);
 return {stock:stockMesh,petals:petals.finish()};
}

const copper=[0x6b3325,0x965336,0xc88952,0xe6c185,0x89543b];
const timber=[0x442424,0x754031,0xb16f4c,0x884b35,0x50312b];
const ivoryGrip=[0xc08864,0xdba877,0xf2cf96,0xf1cd9c,0xd6976a,0xa4624c];

// Forged cheeks flare at the fork. Cut the blade bevel in the same
// rings as the grip so no shell can separate from the moving weapon.
// Columns are X, Y, Z, half breadth and half thickness.
function forge(b,path,flutes,right){
 const core=curve(path,4),tip=core.length;
 const along=new Vector3(),edge=new Vector3(),face=new Vector3();
 b.fabric(tip+1,flutes*5,(_,u,row,j)=>{
  const i=Math.min(tip-1,Math.max(0,row-1));
  const [x,y,z,width,thickness]=core[i];
  if(!j){
   const a=core[Math.max(0,i-1)],d=core[Math.min(tip-1,i+1)];
   along.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]).normalize();
   edge.set(along.y,-along.x,0).normalize();
   face.crossVectors(along,edge).normalize();
  }
  const k=j%5,blade=y>.953,ferrule=y< -1.095;
  const collar=ferrule||y>.776&&!blade||y<-.541&&y>-.703;
  const angle=u*tau,side=cos(angle),rim=side*(right?-1:1);
  const grain=1+.083*sin(i*.531+j*.673)+.59*(relief[k]-1);
  const scale=!row||row>tip?.003:blade?1:collar?1+.031*k:grain;
  const l=width*side*scale,w=thickness*sin(angle)*scale*(blade?1+.419*rim:1);
  const dye=blade?(rim>.81?0xe1d6ab:rim>.61?0xbecabc:rim>.33?0x76978d:
   rim>-.53?0x4e7773:rim>-.81?0x315556:0xbc854c):collar?copper[k]:timber[k];
  const value=blade?.91+.066*sin(i*.56):.89+.135*sin(.83*i+2*u)+.077*sin(1.124*j);
  return [x+l*edge.x+w*face.x,y+l*edge.y+w*face.y,z+l*edge.z+w*face.z,
   dye,value,blade?.32:collar?.46:.76,blade&&rim>.91?.157:0];
 },true);
}
function springPole(){
 const b=carving();
 forge(b,[
  [.72,-1.159,.596,.021,.021],[.723,-1.018,.599,.036,.032],[.708,-.861,.599,.041,.038],
  [.729,-.698,.582,.04,.039],[.722,-.582,.591,.045,.042],[.732,-.462,.587,.04,.039],
  [.724,-.313,.59,.041,.039],[.717,-.036,.597,.04,.039],[.726,.115,.59,.04,.039],
  [.723,.332,.591,.041,.04],[.711,.508,.582,.043,.041],[.752,.626,.595,.051,.047],
  [.735,.733,.569,.041,.041],[.757,.842,.576,.054,.049],[.716,.921,.562,.062,.05],
  [.633,1.062,.564,.073,.044],[.607,1.194,.592,.085,.043],[.627,1.304,.578,.068,.032],
  [.662,1.405,.571,.037,.021],[.697,1.461,.57,.002,.002]
 ],7,false);
 forge(b,[[.717,.915,.561,.045,.041],[.803,.98,.54,.051,.037],[.874,1.083,.556,.048,.029],
  [.909,1.185,.555,.035,.021],[.906,1.269,.534,.002,.002]],5,true);
 scar(b,[.716,.921,.562],1,.048,.071,1);
 scar(b,[.721,-.59,.591],-1,.024,.049,1);
 scar(b,[.752,.626,.595],1,.032,.067,-1);
 return b.finish();
}

export function pole(spring=false){
 if(spring)return springPole();
 const b=carving();
 // The centre of the grip rides a straight section. Both old end sockets
 // and the fork remain in the original right arm coordinates.
 stock(b,[[.72,-1.159,.596,.022],[.723,-1.018,.599,.029],[.708,-.861,.599,.033],
  [.729,-.698,.582,.03],[.722,-.582,.591,.035],[.732,-.462,.587,.032],
  [.724,-.313,.59,.031],[.717,-.036,.597,.031],[.726,.115,.59,.03],
  [.723,.332,.591,.033],[.711,.508,.582,.034],[.752,.626,.595,.042],
  [.735,.733,.569,.031],[.757,.842,.576,.034],[.716,.921,.562,.039],
  [.666,1.062,.564,.031],[.641,1.194,.592,.028],[.661,1.304,.578,.021],
  [.681,1.405,.571,.013],[.697,1.461,.57,.003]],13,true,1.3);
 stock(b,[[.717,.915,.561,.031],[.803,.98,.54,.029],[.878,1.083,.556,.023],
  [.888,1.185,.555,.019],[.906,1.269,.534,.002]],10,true,1.178);
 scar(b,[.716,.921,.562],1,.029,.051,1);
 scar(b,[.721,-.59,.591],-1,.018,.041,1);
 scar(b,[.752,.626,.595],1,.026,.051,-1);
 return b.finish();
}

export function grasp(spring=false){
 const b=carving(),dye=spring?ivoryGrip:skin,r=spring?1.24:1;
 b.stem(curve([[.613,-.327,.532,.041*r],[.652,-.314,.556,.057*r],[.691,-.315,.565,.072*r],
  [.754,-.319,.574,.061*r],[.771,-.316,.579,.044*r]]),dye,10,.54);
 for(let j=0;j<4;j++){
  const y=spring?-.377+.041*j:-.366+.0331*j,d=.015*sin(.987*j),p=spring?.015:0;
  b.stem(curve([[.765+p,y,.578,.016*r],[.762+p,y+.004,.609+p,.019*r],[.739,y+d,.631+p,.02*r],
   [.706,y+d,.634+p,.017*r],[.682-p,y+d-.008,.611+p,.014*r],[.678-p,y+d-.011,.604,.009*r]],2),dye,7,.47);
 }
 const lift=spring?.019:0;
 b.stem(curve([[.652,-.319,.571,.024*r],[.677,-.26+lift,.584,.027*r],[.704,-.242+lift,.608+lift,.024*r],
  [.732,-.257+lift,.629+lift,.018*r],[.729,-.266+lift,.633+lift,.008*r]]),dye,8,.44);
 return b.finish();
}

export function offering(spring=false){
 const b=carving(),petals=carving(),dye=spring?ivoryGrip:skin,r=spring?1.23:1;
 b.stem(curve([[-.554,-.263,.462,.041*r],[-.618,-.275,.516,.053*r],[-.685,-.273,.574,.06*r],
  [-.756,-.274,.601,.047*r],[-.778,-.271,.624,.035*r]]),dye,11,.51);
 for(let j=0;j<4;j++){
  const d=(j-1.5)*.028*r,l=.041*sin(j*1.13);
  b.stem(curve([[-.718-d,-.274,.59-d,.018*r],[-.752-d,-.267,.633-d,.016*r],
   [-.799-l,-.235,.648-d,.017*r],[-.828-l,-.197,.641-d,.013*r],
   [-.828-l,-.188,.641-d,.006*r]],2),dye,6,.53);
 }
 b.stem(curve([[-.651,-.271,.557,.024*r],[-.686,-.247,.612,.026*r],
  [-.711,-.201,.648,.02*r],[-.752,-.196,.663,.011*r]]),dye,7,.55);
 // A curled leaf and a long calyx lie on the old flower-tip locator.
 b.stem(curve([[-.726,-.239,.618,.022],[-.805,-.207,.603,.037],
  [-.892,-.178,.628,.024],[-.951,-.14,.627,.003]]),jadeCalyx,7);
 blossom(b,petals,[-.783,-.214,.606],.159,-.411);
 return {palm:b.finish(),petals:petals.finish()};
}
const jadeCalyx=[0x323618,0x51502a,0xb48946,0xb1a257,0x384224];
