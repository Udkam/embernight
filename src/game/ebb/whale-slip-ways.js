import {Group} from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {mountLung as otherLung} from './iron-lung-set.js';
import {lungTrench,gillService,lungRimHeight} from './iron-lung-way.js';
import {gillWheel} from './gillwheel-set.js';
import {carpentry,stain} from './festival-joinery.js';
import {shipworksCoat,iron} from './whale-slip-metal.js';

const {cos,sin,min,max,abs,ceil}=Math;

// The side pipe of the air duct is set into a cradle in the far cheek.
// Its lowest roll stays submerged. The expansion collar is on the outside
// of the turn, and the inner wall remains the real edge of the descent.
function returnPipe(b,stand){
 const {beam,face}=carpentry(b);
 const rows=[
  [251.64,.239,.251],[252.03,.581,.527],[252.31,.82,.818],
  [252.51,.767,.842],[253.09,.986,1.285],[253.75,1.037,1.439],
  [254.027,1.123,1.512],[254.338,1.127,1.51],[254.53,1.016,1.451],
  [255.72,.944,1.299],[256.87,.732,.921],[257.43,.52,.646],[258.27,.207,.413]
 ];
 let previous;
 for(const [i,[x,r,w]] of rows.entries()){
  const [,,bank]=stand(x)[6];
  const point=(u,h)=>[x,h*r-.25,bank-.083-u*w];
  const row=[point(0,-2.34),point(0,-.12),point(.084,.311),point(.231,.631),
   point(.528,.919),point(.931,1.04),point(1.42,.94),point(1.76,.68),
   point(1.996,.29),point(2.121,-.74),point(2.18,-3.32)];
  if(!i||i===rows.length-1)face(row,'44362d');
  if(previous)for(const [k,c] of ['2b2426','537260','4e6656','6e6549',
   '877453','9b754b','6f4f33','553c2a','382e24','262927'].entries()){
   const band=i===2||i===7;
   face([previous[k],previous[k+1],row[k+1],row[k]],band?'765033':c);
   if(band)beam(row[k],row[k+1],.126,.158,'b18046');
  }
  previous=row;
 }
 // A single bent toe bears against the timber below the elbow.
 const p=stand(254.15),[x,h,z]=p[6];
 beam([x,h-.049,z-.062],[x,h-.93,z-1.746],.544,.36,'513628');
 beam([x,h-.97,z-1.736],[x,h-2.02,z-1.859],.563,.47,'422f28');
}

// Both surveys are monotone along one world axis. Trace the outside of
// the full signed union there, rather than joining two different normals
// across the elbow (which left an open wall on the southern side).
function shoulder(b,g,low,side){
 const a=low?247.97:118.83,z=low?260.69:130.148;
 const {face,beam}=carpentry(b);
 const point=(t,d)=>low?[t,142.48+d*side]:[233.48+d*side,t];
 function stand(t){
  let l=0,r=6;
  for(let j=0;j<13;j++){
   const mid=.5*(l+r);
   if(gradeProfile(g,...point(t,mid)).edge>-.073)l=mid;
   else r=mid;
  }
  const {floor}=gradeProfile(g,...point(t,r));
  const fade=min(1,max(0,min(t-a,z-t)*1.46));
  const lift=fade*(low?lungRimHeight(floor):min(.35,.52*abs(floor)));
  const at=(d,h)=>{const [x,y]=point(t,r+d);return [x,floor+h,y];};
  return [
   at(-.19,-.142),at(-.19,-.045),at(.037,-.037),at(.053,lift*.86-.023),
   at(.078,lift-.002),at(.276,lift+.009),at(.339,lift-.083),
   at(.39,lift-.32),at(.32,-.66),at(.308,-2.73)
  ];
 }
 const count=ceil((z-a)/.139);
 let last;
 for(let k=0;k<=count;k++){
  const row=stand(a+k*(z-a)/count);
  if(last){
   const colours=low?
    ['3c3231','36342e','644630','835333','ae7d48','61472e','432d24','4a4030','24322e']:
    ['3f2421','523220','563621','724328','966542','7d492e','403025','583a28','322b22'];
   for(const [i,c] of colours.entries())face([last[i],row[i],row[i+1],last[i+1]],c);
  }else face(row,'40372a');
  last=row;
 }
 face(last,'44372b');
 if(low){
  if(side<0)returnPipe(b,stand);
  // A single rolled compensator on each cheek of the flooded run.
  const begin=side>0?252.79:254.52;
  const p=stand(begin),q=stand(begin+.51);
  for(let i=3;i<=7;i++){
   const lap=j=>{const [x,h,y]=j;return [x,h+.042,y+.043*side];};
   face([lap(p[i]),lap(q[i]),lap(q[i+1]),lap(p[i+1])],i===4?'c6975c':'5a5b47');
  }
  return;
 }
 if(side!==-1)return;
 // Bearing arm of the existing Gills wheel, joining its pivot on the
 // forward side at the high service walk. No extra wheel on the bridge.
 const {x,y,h,yaw}=gillWheel;
 const hub=t=>[x+sin(yaw)*t,h,y+cos(yaw)*t];
 const base=stand(y+1.23);
 beam(hub(.42),hub(1.18),.266,.269,'604332');
 beam(hub(1.05),base[6],.274,.38,'64442e');
 beam(hub(1.02),stand(y+2.54)[7],.213,.24,'483424');
 beam(hub(.86),hub(1.19),.422,.468,'96602f');
}

// Only the two iron-lung approaches use this cut. Keep the former
// samples and contour heights exactly at the saved walking surface.
export function mountLung(way,batch,light,landing){
 const low=way.slug===lungTrench;
 if(!low&&way.slug!==gillService)return otherLung(way,batch,light,landing);
 const b=batch(),root=new Group();root.name=way.slug;
 const g=way.lung,[x,u,y,v]=g.bounds;
 contourSkin(b,{bounds:[x-.23,u+.23,y-.23,v+.23],pitch:.192,drop:low?1.3:1.9,
  footer:stain(low?'36392e':'432e20'),
  sample(x,y){const q=gradeProfile(g,x,y);return {...q,floor:q.floor+.021};},
  paint(){return {colour:stain(low?'645a4d':'775536'),shade:.896};}
 });
 for(const side of [-1,1])shoulder(b,g,low,side);
 const mesh=iron(b.bake(shipworksCoat(light,low)));
 mesh.name=low?'DuctPlate':'GillTimber';
 root.add(mesh);return root;
}
