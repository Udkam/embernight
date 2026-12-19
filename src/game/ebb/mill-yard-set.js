import * as T from '../../vendor/three.min.js';
import {carpentry} from './festival-joinery.js';
import {keelHouse,casing,northCoping} from './mill-hull.js';
import {dippingJack} from './mill-drive.js';
import {mountBasin} from './mill-basin.js';
import {mountTallyHouse} from './mill-tail-set.js';
import {eastBastion,gearPit,spillWell,soundBox,measuringAisle} from './mill-yard.js';
import {serviceGate} from './machine-cut.js';
import {sightline} from '../tide/glints.js';

const {abs,cos,sin,PI}=Math;

// Oil-darkened planks fan out from the measuring sill to the forebay.
// Water has pooled in the low curved seams. No transverse grille can
// be read as a staircase into the blind rear wall.
function feedingApron(b){
 const {face}=carpentry(b);
 const path=t=>{
  const y=measuringAisle.north+(23.27-measuringAisle.north)*t;
  const flow=sin(t*PI),flare=Math.max(0,(y-14.31)/8.96);
  const width=1.109+.088*t-.19*flow,center=271.28+.061*t-.34*flow;
  const reach=Math.min(1,flare*4.7)*(.86+.62*sin(PI*flare));
  const at=k=>[center+k*width,.005,y];
  return [at(-1-(1.32+.181*sin(y*.92))*reach),at(-1-.73*reach),
   at(-1),at(-.948),at(-.85),at(-.72),at(-.609+.104*sin(y*.7)),at(-.22),
   at(.223),at(.467+.102*cos(y*1.07)),at(.781),at(.881),at(.954),at(1),
   at(1+.61*reach),at(1+(.935+.168*sin(y*.62))*reach)];
 };
 const ink=['524233','423a2d','765331','bc924e','403a2b','262f29','2b3931',
  '373931','333830','26332c','4c4435','997441','765a35','3c332e','584332'];
 for(let k=0;k<46;k++){
  const a=path(k/46),z=path((k+1)/46);
  for(let j=0;j<ink.length;j++){
   face([a[j],z[j],z[j+1],a[j+1]],ink[j],0,.961+.061*sin(k*.67+j*1.97));
  }
 }
}

function seepage(b){
 const {face}=carpentry(b);
 // Small broken glints run along just the two low seams when the
 // pressure chamber is full. The shoulders stay dry and continuous.
 for(const [x,y,l,w] of [[270.17,14.7,2.17,.082],[270.12,17.16,.51,.092],
  [270.22,18.02,1.29,.151],[270.55,21.32,1.92,.129],[271.62,17.73,2.31,.094],
  [271.77,20.62,.54,.117],[271.91,21.54,1.71,.142]]){
  const point=(t,k)=>[x+.16*t*t+.082*sin(4*t)+w*k,.012,y+t*l];
  for(let j=0;j<8;j++){
   const u=j/8,v=(j+1)/8;
   face([point(u,0),point(u,sin(PI*u)),point(v,sin(PI*v)),point(v,0)],
    j<2?'9b936a':'53786e',.032);
  }
 }
}

function counterBank(b){
 const {beam}=carpentry(b);
 casing(b,eastBastion,[[-1.91],[-.63,'284444'],[.12,'32403b'],[.24,'785739'],
  [.72,'41362e'],[.87,'8b6536']]);
 // Three layers of interleaved oak sleepers arrest the towing cradle.
 for(let j=0;j<4;j++){
  const z=32.71+j*.697;
  beam([287.64,.996,z],[297.74-j*.513,.996,z],.584,.263,j%2?'514239':'3d372e');
 }
 for(const x of [288.62,293.56,296.28])beam([x,1.133,32.46],[x,1.133,35.35],.247,.132,'b2874c');
}

function well(b,outline){
 const {beam,face}=carpentry(b);
 const point=([x,y],h)=>[x,h,y];
 for(let i=0;i<outline.length;i++){
  const a=outline[i],z=outline[(i+1)%outline.length];
  for(const [lo,hi,c] of [[-1.68,-.79,'2a5153'],[-.79,-.41,'34575b'],[-.41,.07,'43312d']]){
   face([point(a,lo),point(a,hi),point(z,hi),point(z,lo)],c);
  }
  beam(point(a,.048),point(z,.048),.18,.197,'9b6641');
 }
}

function mainspring(b){
 const {beam,face}=carpentry(b);
 well(b,gearPit);
 // A single coiled strip of spring metal, fixed by its outer end to
 // the southern cheek of the pit. Thin bright edges catch the light.
 const p=(t,h,r=0)=>{
  const a=PI*(6*t-1),l=.33+2.13*t+r;
  return [258.14+l*cos(a),h,70.97+l*sin(a)];
 };
 for(let i=0;i<142;i++){
  const a=i/142,z=(i+1)/142;
  face([p(a,-.96),p(z,-.96),p(z,.48),p(a,.48)],'72552c');
  face([p(a,.48),p(z,.48),p(z,.48,.184),p(a,.48,.184)],'cea45c');
  face([p(a,.48,.184),p(z,.48,.184),p(z,-.96,.184),p(a,-.96,.184)],'3d3328');
 }
 beam(p(1,.17),[254.89,.17,70.97],.465,.59,'c18143');
 beam([258.14,-1.74,70.97],[258.14,.572,70.97],.506,.54,'d59452');
}

function soundingBoard(b){
 const {beam,face}=carpentry(b);
 well(b,spillWell);
 // A fan of submerged reeds faces the sounding box down the spill.
 for(let i=0;i<7;i++){
  const x=213.52+i*.519;
  const q=[x-.18,-.616,62.93-i*.213];
  beam([x+.371,.076,54.95],q,.194,.134,'c88734');
  beam(q,[q[0],-.61,63.35],.26,.14,'805336');
 }
 casing(b,soundBox,[[-1.86],[-.57,'31474a'],[.32,'44352e'],[.52,'805936']]);
 for(let j=0;j<17;j++){
  const x=212.24+j*.303;
  const at=(k,t)=>[x+k,.54+1.251*t*sin(j*PI/17),77.36+3.23*t];
  face([at(0,0),at(.276,0),at(.276,1),at(0,1)],j%3?'624a2c':'a78242');
  beam(at(.13,1),[x+.13,.55,80.59],.192,.14,'483528');
 }
}

function intake(make){
 make('InvertedKeelHouse',keelHouse);
 make('TowingBank',counterBank);
 make('InspectionCoping',northCoping,false);
 make('SluiceApron',feedingApron,false);
 const wet=make('FeederSeepage',seepage,false);
 const dip=dippingJack(make);
 return (p,t,open,still)=>{
  wet.visible=!open;
  dip(t,open,still);
  return [];
 };
}

function tail(make){
 make('WindingBarrel',mainspring);
 make('SoundingBox',soundingBoard);
 return ()=>[];
}

// Slice the intervening part of the building on a plane through the
// view direction. Leave the solid skirt, the rear truss and the whole
// crest beyond the roof. Cutting a vertical window through the ridge
// instead would put a walking figure right on top of the roof.
const axis=(measuringAisle.west+measuringAisle.east)*.5;
const visiblePath=`
 if(millFoot.w>.5){
  vec3 d=world-millFoot.xyz;
  bool nearFace=dot(d.xz,v.xz)>.053;
  if(d.y>.043&&nearFace){
   vec2 screen=(viewMatrix*vec4(d-vec3(0.,1.012,0.),0.)).xy;
   float reach=length(vec2(screen.x,max(0.,abs(screen.y)-.372)));
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(reach<1.023+.086*noise)discard;
  }
  if(world.y>.39&&world.z>4.51&&world.z<15.52&&(nearFace||millFoot.z<7.42)){
    float hall=(1.-smoothstep(1.176,2.63,abs(millFoot.x-${axis.toFixed(4)})))*
               (1.-smoothstep(11.91,14.48,millFoot.z));
    float back=(1.-smoothstep(7.19,10.98,abs(millFoot.x-270.42)))*
               (1.-smoothstep(6.12,8.81,millFoot.z));
    float openCut=max(hall,back);
    float section=(viewMatrix*vec4(d,0.)).y;
    if(openCut>.01&&section>mix(9.39,-1.57,openCut)-7.47*back)discard;
  }
 }else{${sightline}}
`;
export function mountMillYard(root,batch,light){
 const cells=[[280,23,27,25,intake],[241,42,10,13,mountBasin],[237,70,32,19,tail],
  [267,79,19,12,mountTallyHouse]]
  .map(([x,y,w,h,build])=>({x,y,w,h,build}));
 const foot=new T.Vector4();
 function start(cell){
  const group=new T.Group(),mat=light.material(),mask=light.material();
  mat.uniforms.printGain={value:0};
  mask.uniforms.printGain={value:0};
  mask.uniforms.millFoot={value:foot};
  if(mask.fragmentShader?.includes(sightline))
   mask.fragmentShader='uniform vec4 millFoot;\n'+mask.fragmentShader.replace(sightline,visiblePath);
  group.name='MillYard_'+cell.build.name;
  const make=(name,build,raised=true)=>{
   const b=batch();build(b);
   const part=b.bake(raised?mask:mat);
   part.name=name;group.add(part);return part;
  };
  cell.group=group;cell.draw=cell.build(make);root.add(group);
 }
 return (s,t,f)=>{
  const {x,z,w,depth}=f.center,lamps=[];
  const vent=!!(s.p.openRoutes&serviceGate),quiet=!!(s.fight||s.cut||s.death);
  foot.set(s.p.x,s.p.floor||0,s.p.y,quiet?0:1);
  for(const q of cells){
   const seen=abs(q.x-x)<w*.5+q.w&&abs(q.y-z)<depth+q.h;
   if(!seen){if(q.group)q.group.visible=false;continue;}
   if(!q.group)start(q);
   q.group.visible=true;
   const lights=q.draw(s.p,s.played||0,vent,quiet||f.reduced,s);
   if(!quiet)for(const lamp of lights)if(Math.hypot(lamp.x-s.p.x,lamp.y-s.p.y)<17.8)lamps.push(lamp);
  }
  return lamps;
 };
}
