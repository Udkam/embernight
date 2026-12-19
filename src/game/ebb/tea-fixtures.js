import {carpentry,frame} from './festival-joinery.js';
import {sieve} from './tea-drying.js';
import {wellStation} from './tea-well.js';
export {ashFlues} from './tea-well.js';

const {PI,sin,cos}=Math;
export function basket(b,at,r,h,fill){
 const {lathe,beam,face}=carpentry(b);
 const base=(x,y,z)=>at(x*r,y*h,z*r);
 lathe(base,[[0,.69],[.12,.77,'635039'],[.88,1,'967448'],[1,1,'c0995f'],
   [1,.915,'c4965c'],[.05,.683,'483427'],[.05,.05,'392e24']],18);
 for(const v of [.17,.26,.76,.84]){
  const w=v*.31+.739;
  lathe(base,[[v,w],[v+.044,w+.012,'624328']],18);
 }
 for(let i=0;i<18;i++){
  const a=i*PI/9;
  beam(base(.764*cos(a),.09,.764*sin(a)),base(cos(a),.987,sin(a)),.038,.025,'bc8e4e');
 }
 if(!fill)return;
 for(let i=0;i<14;i++){
  const a=i*PI/7,u=i%3*.197+.34,x=u*cos(a),z=u*sin(a);
  const p=(dx,dh,dz)=>base(x+dx*cos(a)-dz*sin(a),.94+dh,z+dx*sin(a)+dz*cos(a));
  face([p(-.47,.03,0),p(-.06,.14,-.21),p(.28,.19,.04),p(.12,.11,.18)],i%3?'6d7842':'87934c');
 }
}

// The seven solids retain their exact old hit circles. Low hearths share
// the ash bed, whereas the green has a stone weight and a tipped screen.
export function teaFixture(b,id,x,z,r){
 const {beam,face,lathe}=carpentry(b),at=frame(x,.013,z,x<0?-.36:.531);
 if(id==='TeaBarges'){
  basket(b,at,r*.944,r*(x>0?1.24:.863),x>0);
  if(x<0){
   face([at(-.54,.73,-.18),at(.523,.74,-.052),at(.34,.73,.63),at(-.52,.75,.49)],'927b60');
   face([at(-.51,.73,.49),at(.34,.73,.63),at(.29,.39,.79),at(-.43,.31,.64)],'796854');
  }
 }else if(id==='Wither'&&x>0){
  for(const u of [-.44,.44]){
   beam(at(u,-.06,-.28),at(u,.596,.241),.102,.109,'76522d');
   beam(at(u,-.061,.329),at(u,1.066,-.365),.119,.108,'553927');
  }
  beam(at(-.61,.594,.22),at(.61,.594,.22),.114,.151,'a57a36');
  beam(at(-.61,1.03,-.28),at(.61,1.03,-.28),.102,.151,'946430');
  sieve(b,(x,h,z)=>at(x,.952+.855*h-.519*z,.855*z+.519*h),r,1);
 }else if(id==='Wither'){
  const stone=(x,h,z)=>at(x*r,h,z*r);
  lathe(stone,[[-.09,.93],[.146,1,'544538'],[.336,.97,'917e58'],[.37,.833,'6f5832'],
   [.648,.874,'656055'],[.738,.721,'918365']],11);
  // The small palm print in the drying green's original letter.
  lathe((x,h,z)=>at(x*.107,.743+h,.219+z*.118),[[0,.92],[.012,1,'574830']],7);
  for(let i=0;i<4;i++){
   const k=(i-1.5)*.047;
   beam(at(k,.751,.285),at(k*1.43,.755,.413-.023*Math.abs(i-1)),.031,.019,'544531');
  }
  beam(at(-.659,.771,-.11),at(.657,.769,-.11),.147,.145,'513a27');
  for(const t of [-1,1])beam(at(t*.612,.191,-.076),at(t*.612,.796,-.122),.059,.061,'b18048');
 }else wellStation(b,x,z,r);
}
