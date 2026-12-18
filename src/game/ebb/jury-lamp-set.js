import * as T from '../../vendor/three.min.js';
import {clamp,PI} from '../land.js';

const {sin,cos}=Math;
const square=(w,d)=>[[-w,-d],[-w,d],[w,d],[w,-d]];
function stepped(b,size,y,h,body,edge){
 for(let i=0;i<size.length;i++)b.side(size[i],size[(i+1)%size.length],y,h,body,.97);
 b.cap(size,h,edge,0,.94);
}
const rim=(i,r,y,z)=>[cos(i*PI/4)*r,y+sin(i*PI/4)*r,z];
export function mountProjectedLamp(x,y,home,batch,mat){
 const root=new T.Group();root.name='JuryHood209';root.position.set(x,0,y);
 const stand=batch();
 stepped(stand,square(.55,.46),0,.12,'342822','4e4035');
 stepped(stand,square(.447,.349),.12,.28,'5b4030','79604b');
 stepped(stand,square(.147,.144),.28,1.31,'4e3b31','746047');
 const head=new T.Group();head.position.y=1.47;
 root.add(stand.bake(mat),head);
 const housing=batch(),lens=batch();
 for(let i=0;i<8;i++){
  const a=i,b=(i+1)%8;
  housing.facet([rim(a,.43,0,-.47),rim(b,.43,0,-.47),rim(b,.36,0,.34),rim(a,.36,0,.34)],
    i%2?'514236':'6d533e',false,0,.96);
  housing.facet([rim(a,.36,0,.34),rim(b,.36,0,.34),rim(b,.286,0,.352),rim(a,.286,0,.352)],'b18b57',false,.04,.91);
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
  glass.visible=open>.24;
  for(const [side,pin] of flaps)pin.rotation.y=side*(.07+1.71*open);
  root.userData.juryLamp={angle:head.rotation.y,open,lit:glass.visible,aperture:[x,1.47,y]};
 }};
}
