import {frame,carpentry,stain} from '../ebb/festival-joinery.js';
import {construction,charcoal,ink} from '../ebb/harbour-house.js';
import {pannierLane} from './upper-yard-layout.js';

const {cos,sin,PI,sqrt}=Math;
const coal='272729',iron='3a4340',mask='282f2f',walnut='4e362c',cedar='73523b';
const bronze='a06e3a',brass='bb8a4d',straw='bf9462',rush='806249';
const off=(p,u,h,v)=>[p[0]+u,p[1]+h,p[2]+v];

// The dwelling is built along the back of the flood steps. A single high
// tiled roof over a deep working bay leaves the steam and soup in front.
// The east dispensary turns a gable to the street, leaving Vials clear.
export function basinHouses(b){
 const {body,bay,roof,beam,cord,face}=construction(b);
 const home=frame(-5.74,0,-14.62,-.307);
 body(home,11.94,4.15,-6,4.83,'44352e');
 roof(home,11.94,4.15,4.91,1.984,{lift:.673,swatch:ink});
 for(const [x,w,k] of [[-4.288,2.81,'closed'],[-.303,4.39,'open'],[3.968,3.012,'lit']])
  bay(home,x,2.071,.58,3.24,w,k);
 for(let j=0;j<5;j++){
  const x=-2.45+1.068*j;
  face([home(x,3.257,2.12),home(x+1.043,3.257,2.12),
   home(x+1.043,4.13,2.12),home(x,4.13,2.12)],j===3?'bd8a59':'645039',j===3?.184:.023);
 }
 // The upper workroom shelters a suspended timber skid. All of its lashings
 // lead to the delivery well, beyond the real northern collision edge.
 for(const x of [-3.24,2.41]){
  beam(home(x,-3.76,3.019),home(x,3.618,3.019),.297,.264,'3f362c');
  beam(home(x,1.179,3.019),home(x,3.549,4.13),.132,.166,walnut);
  beam(home(x,3.566,2.07),home(x,3.566,4.27),.268,.364,cedar);
  cord(home(x,4.31,2.09),home(x,3.553,4.15),.073,.042,straw);
 }
 beam(home(-3.553,3.581,4.111),home(2.65,3.581,4.111),.257,.216,walnut);
 const east=frame(16.876,0,-5.33,1.092);
 body(east,10.09,5.04,-6,5.77,'352c28');
 roof(east,10.09,5.04,5.842,2.38,{swatch:charcoal,lift:.352});
 for(const [x,w,k] of [[-3.67,2.12,'silk'],[-.736,3.1,'lit'],[2.705,3.43,'closed']])
  bay(east,x,2.51,.53,3.12,w,k);
 bay(east,-.631,2.51,3.61,5.157,7.926,'silk');
}

export function receivingSling(b){
 const {beam,lathe,cord}=carpentry(b);
 // The raft of rice steamers is hauled in one net. The lines end at the
 // two overhead brackets no matter how far the lower tray has risen.
 for(const k of [-1,1]){
  beam([-1.426,.046,.557*k],[1.356,.046,.557*k],.143,.134,walnut);
  for(const m of [-1,1])cord([m*1.31,.01,.55*k],[m*1.016,1.486,0],.062,.047,rush,4);
 }
 for(let i=0;i<5;i++)beam([i*.55-1.14,.17,-.699],[i*.55-1.14,.17,.699],.504,.14,cedar);
 for(const [x,h] of [[-.587,.711],[.511,.579]]){
  lathe(frame(x,.239,0),[[0,.437],[h,.495,['a47b43','866339','977043']],
   [h+.063,.513,rush],[h+.102,.461,straw],[h+.115,.261,'af8952']],11);
 }
}

export function houseRopes(b){
 const {beam}=carpentry(b);
 for(const k of [-1,1])beam([k*1.016,0,0],[k*1.016,1,0],.052,.049,straw);
}
export const slingSocket=frame(-5.74,0,-14.62,-.307)(-.41,3.581,4.111);

// A buried haul drive links the two real round stops. Their silhouettes
// are low gear and a winding drum laid on its side, not two upright lamps.
export function chainBed(b){
 const {lathe,beam}=carpentry(b);
 const hand=frame(8,0,3.34,-.134),drum=frame(7,0,-4,-.134);
 for(const [f,r] of [[hand,.983],[drum,.794]]){
  lathe(f,[[-.12,r],[.187,r,iron],[.264,r*.842,'625340'],[.284,r*.683,coal]],10);
 }
 for(const k of [-1,1]){
  beam(hand(.327*k,.011,-.72),drum(.327*k,.011,.63),.211,.048,'463d34');
  beam(hand(.327*k,.034,-.72),drum(.327*k,.034,.63),.051,.025,'7a643f');
  beam(hand(.666*k,.17,-.36),hand(.666*k,.727,0),.268,.219,walnut);
  beam(hand(.666*k,.17,.384),hand(.666*k,.727,0),.268,.219,walnut);
 }
 const axle=(u,h,v)=>hand(h,u+.653,v);
 lathe(axle,[[-.831,.193],[-.685,.189,bronze],[-.58,.221,iron],[-.495,.49,walnut],
  [-.338,.483,cedar],[-.304,.373,brass],[.297,.373,'b0986b'],[.351,.487,bronze],
  [.51,.487,cedar],[.604,.223,walnut],[.871,.226,iron]],11);
 for(let i=-3;i<=3;i++)lathe(axle,[[.082*i-.021,.378],[.082*i+.026,.38,rush]],11);
 lathe(drum,[[.22,.286],[.43,.336,iron],[.493,.697,'64513e'],[.631,.698,'805d39'],
  [.641,.453,mask],[.704,.211,bronze],[.799,.173,iron]],10);
 for(let i=0;i<8;i++){
  const q=frame(7,0,-4,i*PI/4);
  beam(q(.312,.632,0),q(.723,.671,0),.09,.074,rush);
 }
}

export function emptySieve(b){
 const {lathe,beam}=carpentry(b);
 const at=frame(-9,.44,3,.572);
 const rim=(x,h,z)=>at(x,h*.864-z*.502,h*.502+z*.864);
 lathe(rim,[[-.312,.396],[-.26,.482,'69452f'],[-.082,.683,'a87b43'],
  [.031,.783,bronze],[.112,.799,straw],[.12,.722,rush],[-.143,.553,'775337'],[-.142,.518,coal]],14);
 for(let i=-4;i<=4;i++){
  const x=.109*i,z=sqrt(.5**2-x*x);
  beam(rim(x,-.121,-z),rim(x,-.121,z),.079,.031,'af8850');
  beam(rim(-z,-.089,x),rim(z,-.089,x),.064,.027,rush);
 }
 lathe(frame(-9.268,.001,2.922),[[0,.447],[.277,.437,walnut],[.352,.413,'866441']],8);
}
export function sieveLoad(b){
 const {lathe}=carpentry(b);
 for(const [x,z,h] of [[-.263,-.163,.473],[.216,-.174,.359],[.067,.224,.293]]){
  const at=frame(-9+x,.415-z*.46,3+z);
  lathe(at,[[0,.121],[h*.688,.199,['817b46','726a35','87734a']],
   [h*.733,.187,cedar],[h,.108,'aca366'],[h+.037,.042,straw]],6);
 }
}

// A single west weigh-house inside the solid space of the new walk. The
// outer lane and inner aisle both remain open, including beneath the jib.
export function basketScale(b){
 const {beam,cord,lathe,face}=carpentry(b);
 const footprint=pannierLane.blocks[0],q=frame(-15.039,0,4.133,-.146);
 b.cap(footprint,.248,stain(walnut));
 for(const [i,p] of footprint.entries())b.side(p,footprint[(i+1)%footprint.length],-4.8,.249,stain(iron));
 for(const k of [-1,1]){
  beam(q(k*.592,.172,.064),q(k*.571,2.549,.071),.241,.216,walnut);
  beam(q(k*.681,.416,-.353),q(k*.513,1.673,.092),.152,.147,cedar);
  beam(q(k*.682,.576,.381),q(k*.671,1.191,.081),.142,.157,cedar);
 }
 beam(q(-1.059,2.042,0),q(1.093,2.568,0),.242,.223,cedar);
 cord(q(-.998,2.103,0),q(-.539,2.656,0),.012,.052,rush);
 lathe(frame(-15.429,.13,4.162),[[0,.334],[.517,.399,rush],[.672,.314,straw]],9);
 const p=q(-.299,1.609,.293);
 beam(q(-.299,2.229,0),q(-.299,2.229,.364),.071,.089,cedar);
 cord(q(-.299,2.229,.293),p,0,.035,'ae8050',2);
 for(const k of [-1,1])beam(p,off(p,k*.167,-.316,0),.034,.042,straw);
 lathe(frame(...off(p,0,-.438,0)),[[0,.091],[.081,.229,bronze],[.14,.286,brass],[.171,.285,bronze]],10);
 for(const k of [-1,1]){
  const e=(x,s)=>q(x,2.813-.724*s+.14*x,k*s*.87);
  face([e(-1.151,0),e(1.193,0),e(1.193,1),e(-1.151,1)],'38403b');
  beam(e(-1.151,1),e(1.193,1),.102,.104,cedar);
 }
}
