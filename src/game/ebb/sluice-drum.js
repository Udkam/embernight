import {carpentry,stain} from './festival-joinery.js';
import {drumRoom,lampAt,lampReach} from './hour-drum.js';
import {beatAt,table} from './workshops.js';
import {islands,finished,ribbons} from './delta.js';

const gate=islands[drumRoom],quarters=[0,1,2,3];
const {PI,cos,sin,min,max}=Math;
const clip=q=>max(0,min(1,q));

// The fourth latch survives the UI going away. A spent latch is a dim
// notch in a bronze plate, never another opportunity to strike the drum.
export function drumPress(s){
 const a=s.tide?.arc;
 const done=!!a&&finished(s,drumRoom),playing=!done&&s.id===drumRoom&&a&&table(s);
 const mask=done?15:(a?.inlays?.[drumRoom]||0);
 const clock=playing&&beatAt(s);
 const sender=a?.posts?.[ribbons[gate.book].id];
 return {mask,done,sender:sender===0||sender===1?sender:-1,
   open:clock?.open&&!(mask&(1<<clock.n))?clock.n:-1,
   waiting:clock&&!clock.open&&clock.part<.5&&!(mask&(1<<clock.n))?clock.n:-1,
   travel:clock?clock.part:0};
}
function wheel(k){
 const [x,z]=lampAt(k),u=x/lampReach,v=z/lampReach;
 const point=(along,wide)=>[gate.x+u*along-v*wide,gate.y+v*along+u*wide];
 return {point,centre:point(lampReach,0),angle:(k-1)*PI/2};
}
const axes=quarters.map(wheel);

// These are recesses with two opposed bronze catches. They lie below
// the 4 cm edge of the hide, including the catches at full travel.
export function drumSlots(b){
 for(const k of quarters){
  const {point,centre,angle}=axes[k];
  const run=(l,r,w,h,c,bias=0,lit=0)=>b.line(point(l,bias),point(r,bias),w,h,stain(c),lit);
  run(1.76,4.16,.432,.011,'382723');
  run(1.81,4.11,.291,.013,'261e20');
  for(const side of [-1,1]){
    run(1.88,3.94,.067,.018,'a57343',.185*side);
    run(2.18,3.25,.035,.02,'d59e53',.199*side,.057);
    for(const along of [2.13,3.29,3.69])
      b.line(point(along,side*.136),point(along,side*.276),.112,.021,stain('704227'));
  }
  b.ring(centre,.922,.91,.023,stain('302423'),32);
  b.ring(centre,.862,.123,.025,stain('8b5832'),32,.042);
  for(const flip of [0,PI]){
   const a=angle+flip;
   b.ring(centre,.875,.04,.026,stain('df9a47'),14,.15,a+.12,a+PI-.12);
   b.ring(centre,.966,.246,.028,stain('442b23'),8,0,a+1.374,a+1.786);
   b.ring(centre,.912,.137,.03,stain('95653a'),8,0,a+1.429,a+1.732);
  }
  run(3.874,5.131,.215,.026,'6c402a');
 }
}
function movingWick(b,turned){
 const outer=turned?'a56327':'df7322',inner=turned?'efa442':'ffdb6a';
 const near=turned?.62:.95;
 b.line([1.817,0],[4.442,0],.149,.029,stain(outer),turned?.21:.61);
 b.line([1.827,0],[4.429,0],.063,.031,stain(inner),turned?.34:.96);
 for(const flip of [0,PI]){
  const head=flip+(turned?.016:PI*.5);
  b.ring([4.5,0],.699,.592,.034,stain(outer),14,near*.45,head-.822,head+.822);
  b.ring([4.5,0],.67,.084,.036,stain(inner),14,near,head-.939,head+.939);
 }
 // The centre detent is visible under the nail of a small screen.
 b.ring([1.749,0],.152,.149,.038,stain(inner),9,near);
}
function pawl(b){
 const {face}=carpentry(b);
 for(const flip of [0,PI]){
  const c=cos(flip),point=(x,z,y=.035)=>[4.5+x*c,y,z*c];
  face([point(-.146,.21),point(.146,.21),point(.118,.645),point(-.118,.645)],'a66933',.131);
  face([point(-.096,.26,.037),point(.096,.26,.037),point(.096,.341,.037),point(-.096,.341,.037)],'e8af61',.22);
 }
}
export function fitDrum(bake){
 bake('承油槽',drumSlots);
 const group=(name,draw)=>quarters.map(k=>{
  // Shared local masters can turn independently on their actual pivots.
  const mesh=bake(name+' · '+k,draw,k>0);
  mesh.position.set(gate.x,0,gate.y);mesh.rotation.y=-axes[k].angle;
  mesh.visible=false;
  return mesh;
 });
 const lit=group('开灯',b=>movingWick(b,false));
 const answered=group('扣灯',b=>movingWick(b,true));
 const catches=group('铜簧',pawl);
 return (press,reduced,lamps)=>{
  for(const i of quarters){
   const {centre,angle}=axes[i];
   const hot=press.open===i,ready=press.waiting===i;
   const set=!!(press.mask&(1<<i));
   const turn=set?1:hot?.5:ready&&!reduced?clip(press.travel)*.91:0;
   lit[i].visible=hot;
   answered[i].visible=set;
   const p=catches[i];
   p.visible=true;
   // Rotate about the bearing, not about the centre of the 9 m drum.
   const a=angle+turn*PI*.5;
   p.rotation.y=-a;
   p.position.set(centre[0]-lampReach*cos(a),0,centre[1]-lampReach*sin(a));
   if(hot)lamps.push({x:centre[0],y:centre[1],z:.468,w:1.783});
  }
 };
}
