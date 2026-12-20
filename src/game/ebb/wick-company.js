import {frame,carpentry} from './festival-joinery.js';
import {wickScreen,companyTimber} from './wick-screen.js';
import {washSeat,wickTicket} from './wick-benches.js';
import {hangWings} from './wick-silk.js';
import {hangDyers} from './wick-dye.js';

const {sin,cos}=Math;

// The folded sun and the trailing end of the same painted fan lie at
// the two actual stops in the fighting floor. The outer feet and contact
// shadow have the collision diameter. Nothing projects over the aisle.
function silkFan(b,x,z,r,opened){
 const at=frame(x,0,z,opened?.281:-.657);
 const {beam,face,lathe}=carpentry(b);
 lathe(at,[[.002,r],[.146,r*.953,'362720'],[.163,r*.85,'674330'],[.199,r*.82,'4a2d24']],14);
 if(opened){
  beam(at(-.58,.218,-.22),at(.565,.218,.223),.247,.219,'975736');
  const root=at(.025,.262,.033);
  const leaf=(i,k)=>{
   const a=(i/12-.5)*2.23;
   return at(.81*k*sin(a),.267+1.544*k*cos(a),.035+(i%2?.107:-.089)*k);
  };
  for(let i=0;i<12;i++){
   const u=i+1;
   beam(root,leaf(i,.86),.048,.048,'826134');
   face([leaf(i,.28),leaf(u,.28),leaf(u,.846),leaf(i,.846)],i%2?'cb9b68':'a27957');
   face([leaf(i,.846),leaf(u,.846),leaf(u,.909),leaf(i,.909)],'874234');
   face([leaf(i,.909),leaf(u,.909),leaf(u,1),leaf(i,1)],i%2?'bc8655':'81533a');
  }
  beam(root,leaf(12,.86),.064,.069,'8e6033');
  lathe(at,[[.248,.216],[.397,.213,'4f3421'],[.462,.14,'b98039']],10);
 }else{
  // The other end is rolled on its side, exposing the spindle inside
  // a real crescent-shaped wrapper, with a loose flap over the cradle.
  for(const side of [-1,1]){
   beam(at(.484*side,.28,-.385),at(.484*side,.28,.365),.197,.161,'65432b');
   beam(at(.484*side,.207,-.341),at(.484*side,.747,.128),.162,.174,'85572e');
  }
  const roller=(h,d,w)=>at(d,.725+h,w);
  lathe(roller,[[-.782,.106],[-.593,.118,'b48551'],[-.512,.447,'673e2e'],
   [-.423,.463,'b78b61'],[.383,.448,'966242'],[.528,.453,'793c32'],
   [.557,.139,'ad7c4a'],[.777,.139,'70412b']],14);
  for(let i=0;i<11;i++){
   const e=(j,k)=>at((j/11-.5)*.865,1.104-.692*k+.049*sin(j*1.372),.198+.354*k);
   face([e(i,0),e(i+1,0),e(i+1,1),e(i,1)],i>1&&i<9?'aa7349':'65372c');
  }
 }
}

export function mountCompany(o,group,batch,light,lamps,keepers){
 if(o.id==='Tint'){
  const bed=batch(),mat=companyTimber(light);
  const draw=hangDyers(o,bed,group,batch,mat);
  const scenery=bed.bake(mat);scenery.name='Tint · 脱色槽';
  group.add(scenery);
  return draw;
 }
 if(o.id==='Wings'){
  const bed=batch(),mat=companyTimber(light);
  hangWings(o,bed,group,batch,mat,keepers);
  const scenery=bed.bake(mat);scenery.name='Wings · 晒幕间';
  group.add(scenery);
  // The real shutters remain under mountShadeLamps, including on reload.
  return ()=>{};
 }
 if(o.id!=='Wick')return null;
 const bed=batch(),mat=companyTimber(light);
 const screen=wickScreen(o,bed,group,batch,light,mat);
 washSeat(o,bed);
 for(const [x,z,r] of o.props)silkFan(bed,x,z,r,x<0);
 const scenery=bed.bake(mat);scenery.name='Wick · 退水看棚';
 const latch=batch();wickTicket(latch);
 const cord=latch.bake(mat);cord.name='Wick · 班牌背绳';
 group.add(scenery,cord);
 lamps.push({x:349.44,y:-29.643,z:1.578,w:.809});
 return (s,t,f)=>{
  screen(s,t,f);
  cord.visible=!!s.tide?.arc?.wickRoster;
 };
}
