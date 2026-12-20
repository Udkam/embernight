import {Group,Vector4} from '../../vendor/three.min.js';
import {crossings,finished,roadAllowed} from './delta.js';
import {carpentry,frame} from './festival-joinery.js';
import {clearSkin,fit} from './ink-quay-paint.js';
import {quayGround} from './ink-quay-floor.js';
import {mountStoneBridge} from './ink-quay-stone.js';
import {mountFanSheet} from './ink-quay-fan.js';
import {bambooApron} from './ink-quay-banks.js';
const {sin,cos}=Math;
function looseFan(b,at,R,angle){
 const {face,beam}=carpentry(b);
 const pt=(i,r,y)=>at(R*r*sin(i*angle/8),y+R*r*(i%2?.052:0),-R*r*cos(i*angle/8));
 for(let i=-8;i<8;i++){
   face([pt(i,.35,0),pt(i+1,.35,0),pt(i+1,1,0),pt(i,1,0)],i%2?'dec48b':'b89965');
   face([pt(i,.876,.009),pt(i+1,.876,.009),pt(i+1,.897,.009),pt(i,.897,.009)],'755438');
 }
 for(let i=-8;i<=8;i+=2)beam(at(0,.013,.087),pt(i,i===8||i===-8?1.01:.381,.021),.035,.027,'71502c');
}
function receipt(b,at){
 const {face}=carpentry(b);
 for(const side of [-1,1]){
   const p=(x,z)=>at(x*side,.011+x*.013,z);
   face([p(-.017,-.454),p(.715,-.43),p(.748,.314),p(.461,.45),p(0,.423)],'e0bf86');
   for(let i=0;i<4;i++){
     const x=.123+.129*i;
     for(let k=0;k<4;k++){
       const z=-.35+k*.156;
       if(k>2&&i>1)continue;
       face([p(x,z),p(x+.047,z-.009),p(x+.058,z+.129),p(x+.012,z+.107)].map(([u,h,v])=>[u,h+.004,v]),'4b4031');
     }
   }
 }
 const q=(x,z)=>at(x,.034,z);
 face([q(.421,.09),q(.663,.088),q(.669,.305),q(.423,.334)],'99452d');
 for(let i=0;i<3;i++){
   const u=.113+.063*i;
   face([[.347,u],[.681,u-.063],[.677,u-.029],[.345,u+.063]].map(([x,z])=>at(x,.037,z)),'c9af80');
 }
}
function table(b,x,z){
 const {beam,face,lathe}=carpentry(b),p=frame(x,0,z,x*.122);
 if(z<0){
   for(const u of [-.43,.43])for(const v of [-.343,.343])beam(p(u,.011,v),p(u*.821,.729,v*.89),.132,.12,'573b2c');
   beam(p(-.56,.731,0),p(.561,.731,0),.889,.129,'865736');
   looseFan(b,frame(x,.812,z+.331,.14),.756,.891);
 }else if(x<0){
   // Laminate a bundle of pre-cut ribs under a canted weighting stone.
   for(let i=0;i<5;i++){
     const v=-.39+i*.192;
     beam(p(-.526-.049*sin(i),.208,v),p(.515+.027*cos(i),.208,v),.186,.407,'89643f');
     beam(p(-.531,.483,v),p(.527+.039*sin(i),.483,v),.172,.117,'c4a16a');
   }
   beam(p(-.146,.716,-.511),p(.084,.716,.536),.663,.353,'4e4540');
   for(const u of [-.311,.301])beam(p(u,.016,.444),p(u,.549,.477),.057,.041,'60482e');
 }else{
   lathe(p,[[0,.573],[.182,.643,'543a2c'],[.504,.701,'87613e'],[.571,.698,'af8b58'],[.582,.64,'503420']],14);
   // Soften the unsplit strips in water before bending them over the die.
   for(let i=0;i<9;i++){
     const u=.39*sin(i*4.133),v=.39*cos(i*2.871);
     const a=p(u,.578,v),z=p(u+.124,.923+.126*sin(i),v-.091);
     beam(a,z,.107,.068,'bf985c');
     const q=p(u+.207,z[1]+.153,v+.022);
     face([z,[z[0]+.091,z[1],z[2]],q],'caab6d');
   }
 }
}
function dryingRack(group,batch,paint){
 const b=batch(),leaf=batch(),pressed=batch(),p=frame(14.351,0,-5.179,-.067);
 const {beam}=carpentry(b),{beam:rail,face,cord}=carpentry(leaf),stamp=carpentry(pressed);
 // The screen rests on the same pair of runners as the back path.
 // Leave all upright members attached to the raised leaf.
 for(const v of [-1.934,1.934]){
   beam(p(.197,-1.81,v),p(.197,.192,v),.315,.322,'564135');
   beam(p(-.117,.041,v),p(2.643,-.186,v),.253,.154,'6b4c37');
   rail(p(.152,.082,v),p(2.631,2.983,v),.204,.195,'98693c');
   rail(p(2.452,-1.441,v),p(2.369,2.839,v),.192,.143,'64422d');
   cord(p(.068,.271,v),p(2.394,2.934,v),.514,.062,'b49060');
 }
 const ref=(u,h,l=0)=>p(.078+.867*h-l,.161+h,u);
 for(const h of [.019,1.393,2.686])rail(ref(-2.04,h),ref(2.04,h),.162,.233,'60402d');
 for(let i=0;i<7;i++){
   const a=-1.812+i*.517,z=a+.521;
   const point=(u,h,l=0)=>ref(u,h,l+.082*(i%2));
   face([point(a,0),point(z,0),point(z,2.656),point(a,2.656)],i%2?'97633a':'b68e60');
   for(let k=0;k<7;k++){
     const h=.176+k*.381;
     face([point(a,h,.011),point(z,h,.011),point(z,h+.038,.013),point(a,h+.033,.013)],'75482b');
   }
   const line=(u,v)=>point(u,.61+.351*u*u+v,.039);
   face([line(a,0),line(z,0),line(z,.206),line(a,.206)],'4d3525');
 }
 for(const d of [-1,1]){
   const paper=(u,h)=>ref(u*d,.88+h,.186);
   stamp.face([paper(.271,0),paper(.85,0),paper(.819,1.28),paper(.342,1.303)],'ddbb77',.071);
   stamp.face([paper(.359,.113),paper(.736,.122),paper(.768,.464),paper(.36,.496)].map(([x,h,z])=>[x-.022,h,z]),'84482e');
 }
 fit(group,b,paint,'BackwalkGuides');
 const rack=fit(group,leaf,paint,'DryingTrays'),seal=fit(group,pressed,paint,'BackwalkImpression');
 return (open,inked)=>{rack.visible=!open;seal.visible=!open&&inked;};
}
export function mountInkQuay(o,batch,light,letter){
 const west=o.id==='Blotter',group=new Group(),fold=new Vector4();
 group.name=west?'SplitQuarry':'FoldingHall';group.position.set(o.x,0,o.y);
 group.add(quayGround(o,batch,light,fold));
 const prep=batch(),slip=batch(),paint=clearSkin(light);
 const x=letter.x-o.x,z=letter.y-o.y;
 let rack,fan;
 if(west){
   mountStoneBridge(o,group,batch,light);
   receipt(slip,frame(x,.019,z,-.413));
 }else{
   bambooApron(prep);
   for(const [u,v] of o.props)table(prep,u,v);
   fit(group,prep,paint,'RibsUnderPress');
   fan=mountFanSheet(group,batch,light);
   rack=dryingRack(group,batch,paint);
   looseFan(slip,frame(x-.073,.013,z+.48,.161),1.073,1.178);
 }
 const note=fit(group,slip,paint,west?'ScrapedReceipt':'UnfoldedLetter');
 const reading={x:letter.x,y:letter.y,z:.394,w:.49};
 const side={x:o.x+(west?-9.91:-7.45),y:o.y+(west?-11.335:-13.29),z:2.619,w:.433};
 const lamps=[side];
 return {group,lamps,draw(s,t,f){
   const live=s.id===o.id&&!!s.fight,won=finished(s,o.id)&&!live,read=s.tide.arc.readings.includes(o.id);
   side.w=live?.134:.433;lamps.length=1;
   note.visible=won&&!read;
   if(note.visible)lamps.push(reading);
   if(!west){
     const open=roadAllowed(s,crossings.PaperBackWalk);
     rack(open,!!s.tide.arc.fanImprint);
     fold.set(+live,+open,0,0);
     fan(s,live,won,read,f.reduced);
   }
 }};
}
