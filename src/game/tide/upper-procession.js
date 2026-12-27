import {clamp,cos,PI,sin} from '../land.js';
import {skiffFloor,skiffNorth,skiffSection,skiffSouth,skiffReady,skiffLatch} from './medicine-skiff.js';
import {timings} from './pressure.js';
import {rigFade,cargoScale,lineDrum} from './loading-quay.js';
import {brokenHold,displacedStones,northSteps} from './wreck-berth.js';
import {dockLights,mountWreckLines} from './wreck-lines.js';
import {bilge,dampStones,foregroundLock,oldCityWall,reedWaterline,spill,sluiceSeat} from './wreck-bank.js';
import {beam,upperPieces} from './upper-craft.js';
import {quayWash,soak} from '../shore-pigment.js';
import {pierChannels} from './pier-watch-stage.js';
import {mountTurningWell} from './turning-well.js';
import {mountSluiceSeat} from './sluice-seat.js';
import {mountHaven} from './haven.js';
import {onLanding} from './harbor-handoff.js';

// Static parts share the existing colour/lighting batch. The two animated
// shutters use their own hinges, with no meshes created in the draw loop.
const dark='252635',oak='593c33',cedar='906043',hemp='c2a076';
const green='28494f',tile='263842',brass='c58a47',paper='dfcd98',lacquer='923632';
const ease=v=>clamp(v)**2*(3-2*clamp(v));

// Crosswise deck boards over the actual lowered walking surface. The two
// ramps have different lengths because the quay on the south is diagonal.
const at=i=>skiffNorth+(skiffSouth-skiffNorth)*i/17;
export function buildMedicineSkiff(b,side){
 const point=(y,k,h=0)=>{
  const {center,half}=skiffSection(y),x=center+k*half;
  return [x,skiffFloor(x,y)+h,y];
 };
 for(let i=0;i<17;i++){
  if(side!==(i<7?-1:i>=10?1:0))continue;
  const y=at(i),z=at(i+1),a=y+.009,d=z-.009;
  for(const k of [-1,1]){
   const outer=point(y,k),next=point(z,k),keel=point(y,k*.79,-.39),end=point(z,k*.79,-.39);
   const rim=[outer,next,end,keel];
   b.facet(k>0?rim:rim.reverse(),green,false,0,.73);
   b.facet([keel,end,point(z,0,-.39),point(y,0,-.39)],i%2?green:tile,false);
   b.facet([point(y,0,-.042),outer,next,point(z,0,-.042)],oak,true);
   for(let j=0;j<3;j++){
    const near=k*j/3,far=k*(j+1)/3;
    b.facet([point(a,near,.018),point(a,far,.018),point(d,far,.018),point(d,near,.018)],
      i%3===0?'936e50':'896147',true,0,1-.044*j);
   }
   b.facet([point(a,k*.76,.025),point(a,k*.838,.025),point(d,k*.838,.025),point(d,k*.76,.025)],
     i===3||i===12?paper:'4e3e38',true);
   if(i>2&&i<13)beam(b,point(y,k,.024),point(z,k,.024),.061,cedar);
  }
 }
 if(side)return;
 // A single sagging handline, with a wicker medicine pannier tied on the
 // outside. Keep the far lip open towards the existing lamp and crank.
 for(const i of [7,10]){
  beam(b,point(at(i),-1,-.38),point(at(i),-1,.99),.089,oak,.074);
  beam(b,point(at(i),-1,.78),point(at(i),-1,.91),.101,hemp);
 }
 let from=point(at(7),-1,.85);
 for(let j=1;j<=8;j++){
  const p=point(at(7+3*j/8),-1,.85-.107*sin(j*PI/8));
  beam(b,from,p,.029,hemp);from=p;
 }
 const x=-6.09,z=42.07;
 beam(b,[x,-.53,z],[x,.222,z],.282,cedar,.33,8);
 for(let j=0;j<4;j++){
  const h=-.44+.19*j;
  beam(b,[x,h,z],[x,h+.044,z],.31+.013*j,hemp,.31+.013*j,8);
 }
 beam(b,[x,.22,z],[x,.43,z],.343,paper,.164,8);
 beam(b,[x,.42,z],[x,.537,z],.137,lacquer,.126,5);
 beam(b,[-5.94,.18,41.77],[-5.94,.644,41.77],.148,'ffb356',.123,6,.77);
 beam(b,[-5.94,.646,41.77],[-5.94,.715,41.77],.161,oak,.122,6);
}

function railPanel(b){
 const {left:x,right:z,y}=skiffLatch;
 const rim=[[x,y-.09],[z,y-.09],[z,y+.09],[x,y+.09]];
 b.cap(rim,.49,brass);
 for(let i=0;i<4;i++){
  b.side(rim[i],rim[(i+1)%4],0,.441,tile);
  b.side(rim[i],rim[(i+1)%4],.44,.49,brass);
 }
}

export function openSkiff(s,reduced){
 if(skiffReady(s))return 1;
 const pressure=s.tide?.pressure;
 if(!pressure?.result||reduced||!s.tide.ledger?.pier)return 0;
 return ease((pressure.tick-timings.land)/(timings.rest-timings.land));
}

function tiltRamp(mesh,k,level){
 const angle=-k*1.28*(1-level),z=at(k<0?7:10),h=skiffFloor(skiffSection(z).center,z);
 mesh.rotation.x=angle;
 mesh.position.set(0,h-h*cos(angle)+z*sin(angle),z-h*sin(angle)-z*cos(angle));
}

// The sentry court is backed by a split floodgate. The pillars and braces
// sit beyond the surveyed northern collision edge, never across the road.
function gateFrame(b){
 for(const side of [-1,1]){
  const x=-43+side*3.53;
  beam(b,[x,-2,-32.59],[x,4.22,-32.59],.423,'422e31',.321,8);
  beam(b,[x,-.49,-32.59],[x,.82,-32.59],.58,'485059',.472,8);
  beam(b,[x,2.24,-32.57],[x-side*1.43,3.83,-32.57],.193,cedar);
  beam(b,[x,2.96,-32.59],[x,3.42,-32.59],.392,brass,.387,8);
  beam(b,[x+side*.63,1.23,-32.39],[x+side*.63,3.85,-32.39],.048,oak);
  const banner=(y,z)=>[x+side*y,z,-32.352-.098*sin(y*4+z)];
  for(let i=0;i<4;i++){
   const left=.19+i*.23,right=left+.229,bottom=1.16-.181*(i%3);
   const cloth=[banner(left,bottom),banner(right,bottom-.076),banner(right,3.59),banner(left,3.59)];
   b.facet(side>0?cloth:cloth.reverse(),
     i===0?brass:lacquer,false,0,.85+i*.05);
  }
 }
 beam(b,[-48,3.73,-32.62],[-38,3.73,-32.62],.261,oak,.261,8);
 const roof=(k,depth)=>[-43+5.12*k,4.92+.71*k**4-.984*Math.abs(depth),-32.72+1.19*depth];
 for(let i=-9;i<9;i++)for(const k of [-1,1]){
  const u=i/9,v=(i+1)/9;
  b.facet([roof(u,0),roof(u,k),roof(v,k),roof(v,0)],i%2?tile:green,true);
  beam(b,roof(u,0),roof(u,k),.056,'385960');
  beam(b,roof(u,k),roof(v,k),.064,'905b3e');
 }
 beam(b,roof(-1,0),roof(0,0),.11,tile);
 beam(b,roof(0,0),roof(1,0),.11,tile);
}

function gateLeaf(b,k){
 for(let i=0;i<6;i++){
  const x=k*(i*.54+.038);
  beam(b,[x,.13,0],[x,3.61,0],.378,i%2?'69372e':'763e32',.378,4);
 }
 for(const y of [.49,2.99]){
  beam(b,[0,y,.31],[k*2.94,y,.31],.143,dark,.143,4);
  for(let i=0;i<5;i++)beam(b,[k*(.26+i*.594),y,.384],[k*(.26+i*.594),y,.481],.079,brass);
 }
 beam(b,[k*2.96,.12,.31],[k*2.96,3.59,.31],.084,brass);
}

export function mountUpperProcession(scene,light,batch,parts){
 const mat=light.material();
 function canopy(){
  const m=light.material();m.transparent=true;m.depthWrite=false;return m;
 }
 const awning=canopy();
 const piece=upperPieces(scene,batch,mat);
 const drawHaven=mountHaven(piece,parts,light);
 const drawWell=mountTurningWell(piece,parts,light);
 const seat=mountSluiceSeat(piece);
 const channels=pierChannels(piece);
 const ferry=piece('MedicineSkiff',b=>buildMedicineSkiff(b,0)),back=piece('HoundSluice',gateFrame);
 const floor=light.material(),boards=light.material();
 quayWash(floor,false);
 quayWash(boards,true);
 const walk=piece('WreckHold',brokenHold,boards);
 const shore=piece('WreckStones',displacedStones,floor);
 const steps=piece('NorthSteps',northSteps,floor);
 const wall=piece('SluiceWall',oldCityWall);
 const railShade=canopy(),water=dampStones(canopy());
 const foreground=piece('FreightArch',foregroundLock,railShade);
 const reed=piece('HighWaterMark',reedWaterline);
 const pool=piece('Bilge',bilge),tide=piece('BreachWater',spill,water);
 const scale=piece('MedicineScale',b=>cargoScale(b,beam),awning);
 const drum=piece('BerthLineDrum',b=>lineDrum(b,beam));
 const west=mountWreckLines(piece,light,sluiceSeat);
 const ramps=[-1,1].map(k=>piece('SkiffRamp'+k,b=>buildMedicineSkiff(b,k)));
 const rail=piece('SkiffLatch',railPanel);
 const doors=[-1,1].map(k=>piece('SluiceLeaf'+k,b=>gateLeaf(b,k)));
 return (s,t,f,lights)=>{
  const well=drawWell(s,t,f,lights);
  drawHaven(s,t,f,lights);
  const c=f.center,active=!!s.tide?.voyage&&s.run&&!f.wardrobe&&f.mode!=='title';
  const near=(x,y,r)=>Math.abs(c.x-x)<c.w*.5+r&&Math.abs(c.z-y)<c.depth+r;
  const dock=!!(active&&s.tide.chronicle?.modern&&onLanding(s)&&near(0,55,17));
  walk(dock);shore(dock);steps(dock);scale(dock);
  foreground(dock);pool(dock);reed(dock);wall(dock);
  const fill=west(s,t,f,dock,dock?rigFade(s,-1,f):1);
  tide(dock&&fill>.001);
  channels(s,f,lights);
  drum(dock&&s.fight?.id!=='Docks');
  if(dock){
   soak();
   railShade.uniforms.fade.value=ease((65.83-s.p.y)/2.321);
   railShade.depthWrite=railShade.uniforms.fade.value>.99;
   water.uniforms.fade.value=Math.min(1,fill*6)*.591;
   water.uniforms.wreckNow.value=f.reduced?0:s.now;
   water.uniforms.wreckFront.value=fill;
   lights.unshift(...dockLights);
   awning.uniforms.fade.value=rigFade(s,1,f);
   awning.depthWrite=awning.uniforms.fade.value>.99;
  }
  const boat=!!(active&&s.tide.chronicle?.modern&&onLanding(s)&&near(-5,42,4));
  ferry(boat);
  const open=openSkiff(s,f.reduced);
  for(const [i,ramp] of ramps.entries()){
   const mesh=ramp(boat);
   if(boat)tiltRamp(mesh,i?1:-1,open);
  }
  const latch=rail(!!(boat&&(well||s.tide.pressure?.result)&&open<1));
  if(latch?.visible)latch.position.y=-.513*open;
  if(boat)lights.push({x:-5.94,y:41.77,z:.62,w:.34+.65*open});
  const hall=!!(active&&(!s.cut||f.houndArrival)&&near(-43,-22,15));
  back(hall);
  seat(s,f,hall);
  const u=f.houndArrival?ease((s.cut.elapsed-1.18)/1.51):s.fight?.key==='hunt'||s.tide?.ledger?.hunt?1:0;
  for(const [i,door] of doors.entries()){
   const leaf=door(hall);
   if(!hall)continue;
   const k=i?1:-1;
   leaf.position.set(-43-k*(3.31+2.98*u),0,-32.96);
  }
 };
}
