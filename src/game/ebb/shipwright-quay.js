// The mooring was built against three working homes. Their foundations
// retain the same bank as the steam chest. Keep the south apron free for
// the night boat. Local axes use X for east, Z for down river and Y for up.
import * as T from '../../vendor/three.min.js';
import {construction,charcoal,celadon,ink} from './harbour-house.js';
import {frame,stain} from './festival-joinery.js';
import {slipPlinth} from './trial-basin.js';
import {yardFinish} from './shipyard-wash.js';
import {crankLocal} from './drift-layout.js';

const homes=[
 // centre, bearing, wall width/depth, eave, ridge rise, window sill, finish
 [-.441,-14.732,-.091,5.522,4.54,3.981,1.81,.926,charcoal],
 [5.135,-13.689,.246,5.611,5.21,5.94,2.15,2.816,ink],
 [10.841,-10.103,.777,6.863,4.672,4.184,1.54,.941,celadon]
];

// Behind the chandler's shop it is possible to see the side wall from
// the watch-house. Extend the masonry past it and down to the tide stain.
function sillWall(beam,face){
 const line=[[-4.82,-13.51],[-2.92,-11.28],[1.23,-10.63],[5.8,-9.16],[7.91,-8.48],[10.28,-4.37],[15.44,-5.37],[16.54,-11.32],[13.9,-16.61],[6.2,-20.7],[-4.41,-19.1]];
 const joint=(i,h,move)=>{
  const [x,z]=line[i%line.length];
  return [x+(x-5.91)*move,h,z+(z+13)*move];
 };
 for(let i=0;i<line.length;i++){
  let a=joint(i,-2.19,.021),b=joint(i+1,-2.19,.021);
  for(const [h,r,c] of [[-.47,.016,'3d4440'],[-.142,-.003,'484438'],[.162,-.007,'544331'],[.242,-.014,'a1794b']]){
   const d=joint(i,h,r),e=joint(i+1,h,r);
   face([a,b,e,d],c);a=d;b=e;
  }
  face([a,b,[5.91,.241,-13]],'513928');
  beam(a,b,.13,.155,'765838');
 }
}

// Each light lives behind its own lintel, cut paper, sill and drain. Offsets
// for the mullions leave the actual hands, mallet and turning wheel visible.
export function shipHouses(b,glass){
 const {body,bay,beam,face,roof}=construction(b);
 sillWall(beam,face);
 for(const [i,[x,z,a,w,d,h,lift,y,tile]] of homes.entries()){
  const loc=frame(x,0,z,a),v=d*.5;
  const half=w*.5,L=half-.652,H=y+1.916;
  body(loc,w,d,-1.87,h,['724729','5b3223','574332'][i]);
  roof(loc,w,d,h,lift,{wing:i===1?.641:.31,run:i===1?.59:i===2?.434:.553,ridge:i!==2,lift:i===1?.58:.244,swatch:tile});
  const at=(u,t,g)=>loc(u,t,v+g);
  face([at(-L,y,.028),at(-L,H,.028),at(L,H,.028),at(L,y,.028)],'492825');
  glass([at(-L,y,.047),at(L,y,.047),at(L,H,.047),at(-L,H,.047)],i);
  for(const [level,r,c] of [[y-.18,.233,'a2693a'],[y-.037,.061,'d39951'],[H+.083,.194,'473025']]){
   beam(at(-L-.22,level,.116),at(L+.22,level,.116),.362,r,c);
  }
  for(const side of [-1,1]){
   const u=L*side;
   beam(at(u,.21,.093),at(u,h-.17,.093),.167,.19,'42281d');
   beam(at((half-.083)*side,.22,.031),at((half-.083)*side,h,.031),.196,.215,'33211e');
   beam(at(u,y-.679,.126),at(u,y-.214,.454),.143,.086,'63341b');
   const wall=side*(half+.034);
   const slats=Math.floor(d/.418);
   for(let k=0;k<slats;k++){
    const foot=-v+d*(k+.5)/slats;
    beam(loc(wall,.28,foot),loc(wall,h-.357,foot),.088,.105,'41271e');
   }
   beam(loc(wall,.39,v),loc(wall,2.544,-v),.153,.16,'513328');
  }
  for(const fraction of [[.149,.759,.803],[.083,.447,.84,.889],[.317,.637]][i]){
   const r=(2*fraction-1)*L;
   beam(at(r,y,.082),at(r,H,.082),.083,.047,'45251d');
  }
  if(i===1){
   for(const side of [-1,1])bay(loc,side*1.151,v,.389,2.241,2.119,'closed');
   beam(at(-half,2.36,.381),at(half,2.36,.381),.843,.14,'805537');
   for(const dx of [-2.16,.072,2.16])beam(at(dx,1.471,.156),at(dx,2.27,.71),.16,.153,'6c432a');
  }else{
   for(const t of [.43,.65])beam(at(-L,t,.041),at(L,t,.041),.159,.172,'6d3823');
  }
 }
}

// Single draw submission for three recessed panes. The paper is fixed in
// its frame. Only the sources behind it change, with no billboard motion.
// All three shutters have a real lower batten. Each top casing takes
// up a different length of woven reed. It is the workshop that goes
// quiet, never a delay or an extra step in the actual boarding action.
const awnings=[.105,.041,.276];
const lightOn=[.553,.818,.523];
function ease(x){
 const n=Math.max(0,Math.min(1,x));
 return n*n*(3-2*n);
}
// On shore the boatwright is the man from the grain scow. The lantern
// maker works upstairs, the paper worker at the winding wheel.
const shoreHomes=[2,1,4],lit=[.91,1.194,1.06],closed=[.909,.976,.821];
export function nightWindows({stage,open,time,released,aboard}){
 const home=[0,0,0],glow=[...lightOn],drop=[...awnings];
 if(open&&(aboard||released>0&&released<7)){
  for(const [i,bit] of shoreHomes.entries()){
   const free=!!(released&bit);
   home[i]=free?1:0;
   glow[i]=free?lit[i]:lightOn[i]*.48;
   drop[i]=free?0:closed[i];
  }
  return {home,glow,drop};
 }
 if(open)for(let i=0;i<3;i++){
  const wake=time-[1.04,.657,.351][i];
  const peek=ease((wake+.13)/.869);
  home[i]=wake>=0?1:0;
  // Their work lamps pass behind them as they step up to the sill.
  glow[i]=(lightOn[i]+[.21,.076,.348][i]*peek)*(.127+.873*ease(Math.abs(wake)/.272));
  drop[i]*=1-peek;
 }
 if(open&&stage==='fast'){
  drop.splice(0,3,...closed);
  glow.splice(0,3,.488,.667,.395);
 }else if(open&&stage==='still'){
  home.splice(0,3,0,1,0);
  glow.splice(0,3,.287,.687,.321);
  drop.splice(0,3,.624,.113,.512);
 }else if(open&&stage==='lights'){
  glow.splice(0,3,...lit);
 }
 return {home,glow,drop};
}
function riceBlind(group,batch,wood,[x,z,a,w,d,h,rise,y],i){
 const at=frame(x,0,z,a),v=d*.5+.261;
 const width=w*.5-.588;
 const top=y+1.938;
 const roller=batch(),weave=batch();
 const bar=construction(roller),slat=construction(weave);
 bar.beam([-width,0,0],[width,0,0],.131,.121,'443429');
 bar.beam([-width,.031,.061],[width,.031,.061],.022,.028,'cc9a5e');
 for(const u of [-.93,.93]){
  bar.beam([width*u,.078,.078],[width*u,-.137,.091],.067,.082,'a25f32');
 }
 for(let j=0;j<13;j++){
  const t=-1.922*j/13,b=t-1.922/13;
  const c=['885028','8e5b32','94633a'][j%3];
  slat.face([[-width,t,0],[width,t,0],[width,b,.016],[-width,b,.016]],c);
  slat.beam([-width,b,.016],[width,b,.016],.027,.024,'493023');
 }
 for(const u of [-.927,.93]){
  slat.beam([width*u,0,.018],[width*u,-1.92,.023],.04,.049,'433128');
 }
 const shade=weave.bake(wood),rod=roller.bake(wood);
 shade.name='ReedBlind'+i;rod.name='Hem'+i;
 shade.position.set(...at(0,top,v));rod.position.copy(shade.position);
 shade.rotation.y=rod.rotation.y=-a;
 group.add(shade,rod);
 return depth=>{
  shade.visible=depth>.016;
  shade.scale.y=Math.max(.016,depth);
  rod.position.y=top-1.922*depth;
 };
}
const paper={value:null},hasPaper={value:0},comingHome={value:null},ready={value:0};
let pending=false;
export function lightPaper(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 function paint(url,art,flag){
  const img=new Image();
  img.decoding='async';
  img.onload=()=>{
   const canvas=new T.CanvasTexture(img);
   canvas.anisotropy=2;
   art.value=canvas;flag.value=1;
  };
  img.src=url.href;
 }
 paint(new URL('./lamplighters.png',import.meta.url),paper,hasPaper);
 paint(new URL('./haul-home.png',import.meta.url),comingHome,ready);
}
function panes(){
 const position=[],texels=[];
 function inset(quad,i){
  for(const j of [0,1,2,0,2,3]){
   position.push(...quad[j]);
   texels.push(j===0||j===3?0:1,j<2?0:1,i);
  }
 }
 function paneMesh(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(position),3));
  g.setAttribute('folio',new T.BufferAttribute(new Float32Array(texels),3));
  const material=new T.ShaderMaterial({
   uniforms:{paper,hasPaper,comingHome,ready,wickTime:{value:0},flame:{value:lightOn},welcome:{value:[0,0,0]}},
   side:T.DoubleSide,
   vertexShader:`
    attribute vec3 folio;
    varying vec3 pane;
    void main(){
     pane=folio;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 pane;
    uniform float hasPaper,wickTime,ready;
    uniform vec3 flame,welcome;
    uniform sampler2D paper,comingHome;
    void main(){
     vec2 uv=pane.xy;
     float i=floor(.01+pane.z);
     vec2 page=vec2(.012+.976*uv.x,(2.-i+.018+.963*uv.y)/3.);
     vec3 which=i<.5?vec3(1.,0.,0.):i<1.5?vec3(0.,1.,0.):vec3(0.,0.,1.);
     float held=dot(welcome,which)*ready;
     vec3 dye=mix(texture2D(paper,page).rgb,texture2D(comingHome,page).rgb,held);
     vec2 frame=1.-abs(uv*2.-1.);
     float light=smoothstep(0.,.22,min(frame.x*1.93,frame.y));
     float knot=length((uv-vec2(mix(.277,.67,held),.49))*vec2(2.65,1.));
     float heart=1.-smoothstep(.22,.51,knot);
     float core=i==1.?heart*1.21:0.;
     float t=wickTime;
     float tremble=.022*sin(3.17*t+2.46*i)+.014*sin(5.31*t-.98*i);
     vec3 paperLight=mix(vec3(.74,.54,.28),dye,max(hasPaper,held));
     vec3 c=pow(paperLight,vec3(1.53,1.67,1.42))*vec3(.83,.88,.85);
     c+=paperLight*core*vec3(.297,.329,.153);
     c*=.684+.288*light+tremble;
     c*=dot(which,flame);
     gl_FragColor=vec4(c,1.);
    }`
  });
  return new T.Mesh(g,material);
 }
 return {inset,paneMesh};
}

function rebate(b){
 // Mortises at both ends of a narrow service hatch. The crew stand on
 // the solid timbers, the working line lies in the open notch.
 const {beam,face}=construction(b),q=frame(crankLocal.x,0,crankLocal.y,.354);
 for(const [from,to,c,h] of [[-1.4,1.4,'33251b',.009],[-1.256,1.256,'714325',.015]]){
  face([q(from,h,-.692),q(to,h,-.692),q(to,h,.728),q(from,h,.728)],c);
 }
 for(const k of [-1,1]){
  beam(q(k*1.296,.039,-.694),q(k*1.296,.039,.724),.163,.064,'aa7944');
  beam(q(-1.413,.031,k*.682),q(1.413,.031,k*.682),.106,.061,'4f3426');
 }
}

export function mountShipwright(o,group,batch,light){
 lightPaper();
 const row=batch(),deck=batch(),edge=batch(),glass=panes();
 shipHouses(row,glass.inset);
 deck.cap(o.edge,-.009,stain('65513e'));
 slipPlinth(edge,o);rebate(edge);
 const shutters=glass.paneMesh();
 const wood=yardFinish(light);
 const floor=yardFinish(light,'quay');
 for(const [key,mesh] of [['Undertow',deck.bake(floor)],['BankSill',edge.bake(wood)],['Lamplighters',row.bake(wood)],['PaperShadows',shutters]]){
  mesh.name=key;group.add(mesh);
 }
 const shades=homes.map((p,i)=>riceBlind(group,batch,wood,p,i));
 return {wood,draw(s,f,action){
  const t=f.reduced?0:s.now;
  const {home,glow,drop}=nightWindows(action);
  shutters.material.uniforms.wickTime.value=t;
  shutters.material.uniforms.welcome.value=home;
  shutters.material.uniforms.flame.value=glow;
  for(let i=0;i<3;i++)shades[i](drop[i]);
  floor.uniforms.quayHour.value=t;
  floor.uniforms.atHome.value=glow.map((q,i)=>q*(1.-.766*drop[i]));
  floor.uniforms.launched.value=action.pull;
 }};
}
