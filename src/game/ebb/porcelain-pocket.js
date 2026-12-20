import {carpentry,frame} from './festival-joinery.js';
import {cachePoint,sightOfBank} from './bank-cues.js';
import {clamp} from '../land.js';

// A foot-operated pocket in the boards. The cart strikes the brass heel
// from the left. The shutter travels under its own fixed landing, and
// the pocket beneath it is just outside the wear of the kick wheel.
function bay(b){
 const {beam,face}=carpentry(b);
 const xbeam=(x,u,h,z,d,w,c)=>beam([x,h,z],[u,h,z],d,w,c);
 xbeam(-1.433,3.889,.012,.021,2.114,.031,'302322');
 for(const k of [-1,1]){
   xbeam(-1.476,3.923,.049,k*.92,.189,.087,'48362a');
   xbeam(-1.474,3.921,.099,k*.961,.079,.025,'896442');
   xbeam(-1.354,3.784,.092,k*.845,.037,.021,'b28b54');
   for(const x of [-1.328,1.278,3.79])xbeam(x-.044,x+.044,.113,k*.94,.073,.007,'423127');
 }
 for(let i=0;i<3;i++){
    const x=1.186+i*.88;
    beam([x+.429,.089,-.844],[x+.429,.089,.844],.86,.017,['774831','663e2b','765339'][i]);
    xbeam(x+.109,x+.817,.099,.473,.022,.004,'9d734b');
    xbeam(x+.129,x+.526,.099,-.339,.018,.005,'583e2c');
 }
 // Knife marks on the old measuring edge continue past the last full
 // height. Three cuts are stained with the same clay as the wheel.
 beam([1.288,.104,-.82],[1.288,.104,.82],.242,.012,'735638');
 for(let i=0;i<18;i++){
  const z=(i-8.5)*.085;
  xbeam(1.175,1.175+(i%5?.097:.188),.114,z,.022,.005,i%5?'382621':'c29963');
 }
 beam([-1.344,.056,-.837],[-1.344,.056,.836],.239,.072,'624536');
 // A shallow folded apron. The two ties cross beneath the pocket.
 const skin=(h,c,pts)=>face(pts.map(([x,z])=>[x,h,z]),c);
 skin(.03,'241b19',[[-1.161,-.805],[1.169,-.805],[1.169,.809],[-1.161,.809]]);
 skin(.034,'ac7352',[[-.77,-.473],[-.896,-.69],[.517,-.632],[.908,-.737],[1.028,-.627],[-.529,-.494]]);
 skin(.035,'c48d5d',[[-.722,.029],[-.953,.311],[-1.026,.565],[-.734,.821],[-.468,.724],[-.614,.698],[-.881,.447],[-.509,.142]]);
 skin(.036,'6d4132',[[-.663,-.537],[.764,-.657],[.99,.533],[.39,.672],[-.68,.57],[-.824,-.155]]);
 skin(.038,'a45e3b',[[-.728,-.297],[-.26,-.538],[.331,-.522],[.859,-.208],[.68,.312],[-.541,.436]]);
 skin(.039,'3c2623',[[-.431,-.134],[.407,-.246],[.614,.298],[-.343,.491]]);
 skin(.042,'78412b',[[-.698,.174],[-.207,.261],[.873,.064],[.91,.546],[-.489,.611]]);
 skin(.044,'bc8750',[[-.701,.16],[-.197,.224],[.879,.069],[.892,.126],[-.194,.308],[-.678,.212]]);
}

function pieces(b){
 const {face}=carpentry(b);
 // Thin snipped corners of foil, still unspent. These sit below the lid
 // even in a paused frame between impact and the end of the slide.
 for(const [x,z,r,a] of [[.026,.037,.238,-.31],[.374,-.196,.186,.436],[-.306,-.222,.167,.268]]){
  const at=frame(x,.046,z,a);
  face([at(-r,0,-r),at(r,0,-r*.84),at(r,0,r*.71),at(-r,0,r)],'d39a39',.41);
  face([at(-r,0,-r),at(.47*r,.004,-r*.816),at(-.314*r,.004,r*.416)],'ffdc70',.84);
  face([at(r,.002,r*.694),at(-r,.002,r),at(.383*r,.005,.156*r)],'fac86b',.49);
 }
}

function lid(b){
 const {beam,face}=carpentry(b);
 for(let j=0;j<4;j++){
  const z=-.62+j*.414;
  beam([-1.194,.064,z],[1.193,.064,z],.4,.021,['5b402d','70513b','7f5740','644432'][j]);
  beam([-.613,.077,z],[.756-j*.074,.077,z+.041],.021,.003,'856648');
 }
 for(let j=0;j<2;j++){
   const x=j?.739:-.854;
   beam([x,.078,-.782],[x,.078,.773],.207,.011,'523220');
   for(const z of [-.639,.633])beam([x-.042,.085,z],[x+.042,.085,z],.083,.005,'b28752');
 }
 for(const sign of [-1,1]){
   const at=(x,z)=>[x,.086,sign*z];
   face([at(-1.191,.027),at(-1.191,.468),at(-.842,.57),at(-.428,.059)],'875734');
   face([at(-1.172,.026),at(-1.172,.378),at(-.852,.483),at(-.762,.052)],'d29048',.119);
 }
 beam([-1.154,.084,-.164],[-1.154,.084,.164],.079,.009,'f8cc75',.216);
}

// No animation history is retained in the scene graph. A checkpoint
// can reopen the pocket mid-slide, close it or take its reward away.
export function mountPocket(make){
 const {x,y}=cachePoint('Spin','kiln');
 const base=make('ApronPocket',bay,false),fold=make('ApronFoil',pieces,false);
 const top=make('ApronShutter',lid,false);
 const angle=Math.atan(.139);
 for(const node of [base,fold,top]){
  node.position.set(x,0,y);
  node.rotation.y=angle;
 }
 return (s,reduced)=>{
   const a=s.tide?.arc,q=s.id==='Spin'&&sightOfBank(s);
   const spent=a?.bankFinds?.includes('Spin');
   const kept=spent||a?.openedBanks?.includes('Spin');
   const hit=kept||q?.opening;
   const p=!hit?0:kept||reduced||q?.doorAt==null?1:clamp((s.fight.timer-q.doorAt)/.318);
   // The first impulse is fast. The last quarter is held by the runner.
   const slide=2.418*(1-(1-p)**3);
   top.position.set(x+slide*Math.cos(angle),0,y-slide*Math.sin(angle));
   top.visible=p<1;
   fold.visible=!!hit&&!spent;
   return !!hit&&!spent;
 };
}
