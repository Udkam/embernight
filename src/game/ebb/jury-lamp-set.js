import * as T from '../../vendor/three.min.js';
import {clamp,PI} from '../land.js';
import {carpentry,frame,stain} from './festival-joinery.js';

const {sin,cos}=Math;
const rim=(i,r,y,z)=>[cos(i*PI/4)*r,y+sin(i*PI/4)*r,z];
function rollerBase(batch,mat){
 const bed=batch(),b=carpentry(bed),dry=batch(),stone=carpentry(dry);
 b.lathe(frame(0,0,0),[[.006,.871],[.109,.86,'46362d'],[.176,.79,'98693b']],12);
 // A single sheet feeds under the stone, short of the old footprint.
 for(const side of [-1,1]){
  b.face([[-.373,.188,.283*side],[.373,.188,.283*side],[.373,.196,.772*side],
    [-.348,.196,.731*side]],side>0?'bda478':'88704f');
  const x=.61*side;
  b.beam([x,.147,-.22],[x,1.411,-.083],.141,.188,'764124');
  b.beam([x,.23,.545],[x,.878,-.054],.15,.131,'5e3822');
  b.beam([x,1.402,-.083],[.303*side,1.47,-.083],.136,.13,'a4783d');
 }
 const at=(i,x,r)=>[x,r*sin(i*PI/7),r*cos(i*PI/7)];
 const band=(x,u,r,h,tone)=>{
  for(let j=0;j<14;j++)stone.face([at(j,x,r),at(j+1,x,r),at(j+1,u,h),at(j,u,h)],
   tone||['666363','6b6763','686465','726d65'][j%4],0,.94);
 };
 band(-.456,.456,.387,.387);
 for(const k of [-1,1]){
  band(.456*k,.493*k,.387,.369,'95866a');
  band(.493*k,.519*k,.369,.309,'4f4c4c');
  band(.519*k,.519*k,.309,.143,'736d66');
  band(.519*k,.715*k,.143,.131,'926139');
  band(.715*k,.715*k,.131,0,'b98c4b');
 }
 const axle=dry.bake(mat);axle.position.y=.587;axle.name='JuryStoneRoller';
 const swivel=new T.Group();swivel.add(bed.bake(mat),axle);
 return {axle,swivel};
}
export function mountProjectedLamp(x,y,home,batch,mat){
 const root=new T.Group();root.name='JuryHood209';root.position.set(x,0,y);
 const {axle,swivel}=rollerBase(batch,mat);
 const head=new T.Group();head.position.y=1.47;
 root.add(swivel,head);
 const housing=batch(),lens=batch();
 for(let i=0;i<8;i++){
  const a=i,b=(i+1)%8;
  housing.facet([rim(a,.43,0,-.47),rim(b,.43,0,-.47),rim(b,.36,0,.34),rim(a,.36,0,.34)],
    stain(i%2?'69422c':'8b5830'),false,0,.96);
  housing.facet([rim(a,.36,0,.34),rim(b,.36,0,.34),rim(b,.286,0,.352),rim(a,.286,0,.352)],stain('caa05e'),false,.04,.91);
  housing.facet([rim(b,.286,0,.325),rim(a,.286,0,.325),[0,0,.325]],'362e31',false,0,.93);
  lens.facet([rim(a,.258,0,.338),rim(b,.258,0,.338),[0,0,.341]],'f5d5a3',false,.685,.96);
 }
 // A real skylight slit shows the open source even from above or behind.
 lens.cap([[-.071,-.201],[.071,-.201],[.071,.148],[-.071,.148]],.384,'ffe7b2',.755,.99);
 const glass=lens.bake(mat);head.add(housing.bake(mat),glass);
 const flaps=[];
 for(const side of [-1,1]){
  const pin=new T.Group(),plate=batch();
  pin.position.set(side*.289,0,.36);
  const f=[[0,-.28,.02],[0,.28,.02],[-side*.27,.248,.059],[-side*.283,-.25,.077]];
  plate.facet(f,'746049',false,0,.92);
  plate.facet(f.toReversed(),'514638',false,0,.93);
  pin.add(plate.bake(mat));head.add(pin);
  flaps.push([side,pin]);
 }
 return {root,set(angle,light,reduced){
  const open=reduced?(light>.22?1:0):clamp(light);
  head.rotation.y=angle==null?home:PI*.5-angle;
  swivel.rotation.y=head.rotation.y;
  axle.rotation.x=-open*1.784;
  glass.visible=open>.24;
  for(const [side,pin] of flaps)pin.rotation.y=side*(.07+1.71*open);
  root.userData.juryLamp={angle:head.rotation.y,open,lit:glass.visible,aperture:[x,1.47,y]};
 }};
}
