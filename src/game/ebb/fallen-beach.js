import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {creeks,finished,islands} from './delta.js';
import {carpentry,interp,stain} from './festival-joinery.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {sandMaterial,lampFoot} from './fallen-sand.js';
import {fallenShell,lampRocks,lampShade,lampNote} from './fallen-lantern.js';

const {hypot,cos,sin,min,max,ceil}=Math;
const ease=t=>{const x=min(1,max(0,t));return x*x*(3-2*x);};

// The last reach is a fan of washed grit. Its first course shares the
// exact cross section of the stone ford out of Sounding. All cut banks
// start on the far side of the original dry travelling width.
export function mountSandLanding(link,batch,light){
 const [[u,v],[x,y],[p,q]]=link.points;
 const length=hypot(q-y,p-x),dx=(p-x)/length,dy=(q-y)/length;
 const approach=hypot(y-v,x-u),a=(x-u)/approach,b=(y-v)/approach;
 const radius=link.width*.5,bed=batch(),{face}=carpentry(bed);
 const steps=ceil(length/.593);
 for(const side of [-1,1]){
  let prev;
  for(let i=0;i<=steps;i++){
   const d=length*i/steps;
   const toe=ease(d/2.29),silt=ease((d-.74)/4.67),dip=ease((d-4.54)/4.96);
   const nx=b+(dy-b)*toe,ny=a+(dx-a)*toe;
   const at=(r,h)=>[x+dx*d-side*r*nx,h-.023-.038*dip,y+dy*d+side*r*ny];
   const seam=.17*sin(1.26*d+side*1.19)+.196*cos(.75*d-.39);
   const wash=radius-.839+.74*seam,bar=1.472+.416*side+2.163*silt+.66*seam;
   // At the join use the same two facets as the last face of the
   // exposed stair. A full-width sandbar there would hang over the sea.
   const flank=(r0,h0,r1,h1)=>at(radius+r0+toe*(r1-r0),h0+toe*(h1-h0));
   const row=[at(0,0),at(wash-.71,0),at(wash-.36,-.017*toe),at(wash,-.038*toe),
    at(wash+.275,-.008*toe),at(radius,0),flank(.042,-.154,.131,-.062),
    flank(.201,-.681,.334+.122*seam,-.306),flank(.289,-.983,.54*bar,-.591+.214*seam),
    flank(.438,-1.184,bar,sea+.064+.14*seam),flank(.678,-2.14,bar+.89,sea-.56)];
   if(prev){
    const colors=['786347','826a4d','5a4f40','52473e','81694b','5c503f','4b4438','4c473d','403c34','2c3839'];
    for(const [j,c] of colors.entries()){
     const shade=.93+.086*cos(d*.86+j*.387)+.155*seam;
     face([prev[j],row[j],row[j+1],prev[j+1]],c,0,shade);
    }
   }
   prev=row;
  }
 }
 const mat=sandMaterial(islands.Dust,light);
 mat.uniforms.starFord.value.set(x,y,dx,dy);
 const mesh=bed.bake(mat);mesh.name='StarSandLanding';return mesh;
}

// Continue the sediment into the shoal. The exposed lip follows the
// original survey, and is cut away where the three real roads emerge.
function shoal(o,b){
 const roads=creeks[o.id].map(({path:{points,width}})=>{
  const [[x,y],[u,v]]=points,d=hypot(u-x,v-y);
  return {x:x-o.x,z:y-o.y,ux:(u-x)/d,uz:(v-y)/d,r:width*.5};
 });
 const {face}=carpentry(b);
 function row([x,z]){
  const ri=1/hypot(x,z),u=x*ri,v=z*ri;
  const wave=.473*sin(1.026*x+.862*z)+.352*cos(1.916*x-.846*z)+.173*cos(3.122*z);
  const broken=.66+.248*sin(.687*x+.533*z)+.086*wave;
  // Sandbars collect behind the broken shade, while the western
  // cartway and the southern fall retain their own waterline.
  const bank=ease((-u-.253)*1.82)*ease((-v-.046)*3.31);
  const tail=ease((v-.827)*7.229);
  const cut=ease((u-.492)*2.617)*ease((.182-v)*4.713);
  const depth=3.39+2.584*broken+bank*4.238+tail*2.118-cut*1.84;
  const clearance=min(...roads.map(({x:a,z:c,ux,uz,r})=>{
   const dx=x-a,dz=z-c,t=max(0,dx*ux+dz*uz);
   return hypot(dx-ux*t,dz-uz*t)-r;
  }));
  const open=ease((clearance-.457)/.629);
  const at=(d,h)=>[x+u*d,h,z+v*d];
  // A hard first bevel leaves a black contour, even with one material.
  // Ease into shallow erosion instead. Only the bridge mouths drop early
  // enough to reveal the road surfaces that sit below the survey.
  const run=.728+.269*wave+.126*sin(x*2.011-z*.862);
  const level=(t,h)=>at(t*run,.008+h*open-.164*(1-open));
  const reach=min(run*1.62,depth*.514);
  const shore=(t,h)=>at(reach+(depth-reach)*t,h);
  return [at(0,.008),at(.125*run,.008-.006*open-.121*(1-open)),level(.32,-.047),
   level(.64,-.17),level(.986,-.313+.034*wave),
   at(reach,-.449+.103*wave),shore(.29,-.538+.199*wave+.119*bank),
   shore(.539,-.717+.142*wave-.389*bank),shore(.768,-.914+.225*wave-.283*bank),
   at(depth,-1.226+.139*wave),at(depth+.95,sea-.694)];
 }
 b.cap(o.edge,.008,stain('735f4d'));
 for(const [i,left] of o.edge.entries()){
  const right=o.edge[(i+1)%o.edge.length],n=ceil(hypot(left[0]-right[0],left[1]-right[1])/.449);
  let prev=row(left);
  for(let j=1;j<=n;j++){
   const next=row(interp(left,right,j/n));
   for(let k=1;k<next.length;k++){
    face([prev[k-1],prev[k],next[k],next[k-1]],k===1?'ad936a':k<4?'574a3e':'43433e');
   }
   prev=next;
  }
 }
}

export function mountFallenBeach(o,batch,light,note){
 const group=new Group(),sand=sandMaterial(o,light),metal=light.material();
 metal.uniforms.printGain={value:0};
 group.position.set(o.x,0,o.y);
 const solid=(name,draw,mat=metal)=>{
  const b=batch();draw(b);
  const mesh=b.bake(mat);mesh.name=name;group.add(mesh);return mesh;
 };
 solid('StarSand',b=>shoal(o,b),sand).layers.set(paintOnlyLayer);
 solid('DrownedShade',fallenShell);
 solid('LampBallast',b=>lampRocks(b,o));
 const glass=solid('PinholeLamp',lampShade),leaf=solid('StarSlitNote',b=>lampNote(b,o,note));
 const [x,z]=o.props[0],lamp={x:o.x+x,y:o.y+z,z:.957,w:0};
 glass.position.set(x,.846,z);
 const {starShore:clock,starLens:lens}=sand.uniforms;
 return {group,lamps:[lamp],draw(s,t,frame={}){
  const target=lampFoot(o,s);
  const quiet=finished(s,o.id)&&!(s.id===o.id&&s.fight);
  leaf.visible=!!(quiet&&!s.tide.arc.readings.includes(o.id));
  lamp.w=quiet?.74:.117;
  clock.value.z=frame.reduced?0:t;
  clock.value.w=target?.alpha??0;
  if(target)lens.value.set(x,z,target.x,target.z);
  glass.rotation.set(target?.tilt??.287,target?.yaw??-.251,-.197,'YXZ');
 }};
}
