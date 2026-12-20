import {Group} from '../../vendor/three.min.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {finished} from './delta.js';
import {washShelf} from './wash-shelf.js';
import {washBed} from './wash-bed.js';
import {sieveShore} from './wash-screen.js';
import {drownedBook,wetHand} from './wash-quire.js';
import {washPaint,setPiece} from './wash-soak.js';

function wreck(b){
 const {beam,cord,lamp}=carpentry(b);
 // The high water ripped out the northern trestle. Its head is still tied
 // to the western lintel, the far foot jammed into the bottom of the channel.
 const at=frame(.43,.19,-18.767,-.044);
 beam(at(-4.93,-1.67,1.34),at(-3.69,3.84,-4.25),.49,.46,'49372a');
 beam(at(-3.92,-1.94,-4.02),at(-3.71,3.84,-4.22),.417,.45,'5f4934');
 beam(at(4.82,-1.79,2.33),at(3.46,2.81,-4.73),.52,.451,'4c3928');
 beam(at(3.15,-1.82,-5.33),at(3.47,4.94,-4.78),.463,.53,'57402e');
 beam(at(-5.18,3.29,-4.33),at(5.22,4.78,-4.88),.36,.45,'674933');
 beam(at(-4.81,-.32,1.29),at(4.75,-.61,1.03),.503,.44,'442f24');
 beam(at(-.91,-1.933,2.61),at(.41,.269,2.49),.443,.811,'463527');
 beam(at(3.947,-1.917,2.37),at(.167,.289,2.33),.289,.466,'493527');
 beam(at(-3.614,-.98,2.44),at(3.284,-.09,2.13),.361,.294,'61513e');
 beam(at(-4.54,.43,-2.02),at(4.82,1.41,-2.69),.361,.367,'594632');
 cord(at(-4.67,3.41,-4.48),at(3.57,4.89,-4.83),.816,.046,'aa9465');
 cord(at(-4.38,3.42,-4.34),at(-4.71,-1.16,2.16),.296,.078,'988057');
 cord(at(3.39,4.84,-4.74),at(5.14,-1.18,2.06),.636,.081,'ac9264');
 cord(at(4.62,4.7,-4.82),at(4.81,3.78,-4.73),.1,.047,'483325');
 lamp(at(4.81,3.784,-4.73),.758);
 drownedBook(b,at);
}
function bundle(b,at,count=4){
 const {face,beam}=carpentry(b);
 for(let i=0;i<count;i++){
   const p=(x,z,y=0)=>at(x+Math.sin(i*14)*.043,y+.156*i,z+.043*Math.cos(i*5)-x*.086*i);
   const corners=[[.54,-.377],[.525,.36],[-.57,.382],[-.551,-.378]];
   for(const [j,a] of corners.entries()){
     const c=corners[(j+1)%corners.length];
     face([p(...a),p(...c),p(...c,.129),p(...a,.129)],j%2?'c6ae72':'b59c65');
     beam(p(...a,.137),p(...c,.137),.052,.036,'3e5046');
   }
   face(corners.map(x=>p(...x,.14)),'364a42');
   if(i===count-1)for(const u of [-.33,.282])beam(p(u,-.396,.163),p(u,.391,.163),.034,.028,'a98650');
 }
}
function brokenRack(b){
 const {beam,face,cord}=carpentry(b),at=frame(-6,.109,4,.377);
 for(const z of [-.37,.37])beam(at(-.62,.045,z),at(.628,.48,z),.179,.163,'574331');
 for(let i=0;i<12;i++){
   const x=-.633+i*.116,h=.37+x*.347;
   beam(at(x,h,-.487),at(x,h,.49),.092,.058,'9a774d');
 }
 beam(at(.47,-.093,.011),at(.47,.417,.011),.293,.652,'3f3429');
 beam(at(-.49,-.094,.011),at(-.49,.134,.011),.256,.621,'453627');
 for(const x of [-.539,.031,.54])cord(at(x,.48+.337*x,-.49),at(x,.458+.337*x,.458),.053,.041,'544735',4);
 const flat=(x,z)=>at(x,.457+x*.327-.2*Math.max(0,z-.381),z);
 face([flat(-.44,-.293),flat(.38,-.363),flat(.33,.42),flat(-.46,.334)],'b7a16b');
 face([flat(-.46,.334),flat(.33,.42),at(.261,.08,.511),at(-.517,-.069,.478)],'988558');
}
function vat(b,folio){
 const {beam,face}=carpentry(b),at=frame(-14.98,.027,5.24,.294);
 // A long, shallow beater cut into the western block. The shelf is outside
 // the old stone's footprint, so the readable sheet lies flat on the apron.
 const rim=[[-1.06,-.34],[-.84,-.585],[.923,-.58],[1.024,-.307],[.94,.414],[.645,.578],[-.93,.46]];
 const edge=(v,w,h)=>at(v[0]*w,h,v[1]*w);
 for(const [j,p] of rim.entries()){
   const q=rim[(j+1)%rim.length],lip=(z,h)=>edge(z,1,h);
   face([lip(p,.003),lip(q,.003),lip(q,.61),lip(p,.61)],'776c55');
   face([lip(p,.61),lip(q,.61),edge(q,.768,.65),edge(p,.768,.65)],'ada07c');
   face([edge(p,.768,.65),edge(q,.768,.65),edge(q,.714,.392),edge(p,.714,.392)],'4a4838');
 }
 face(rim.map(p=>edge(p,.714,.404)),'304746');
 beam(at(.061,.55,.058),at(-.914,.99,-.439),.133,.122,'8e6541');
 beam(at(.069,.55,-.178),at(.014,.507,.271),.247,.271,'6f563d');
 const sheet=frame(washShelf[0],.037,washShelf[1],.396);
 face([sheet(-.583,0,-.755),sheet(.53,0,-.801),sheet(.562,0,.792),sheet(-.561,0,.82)],'79674e');
 signedPaper(folio,sheet);
}
function signedPaper(b,at){
 const {face,beam}=carpentry(b);
 face([at(-.426,.012,-.536),at(.39,.012,-.591),at(.422,.012,.472),at(-.413,.012,.55)],'e1c481',.078);
 for(let j=0;j<3;j++){
   const x=-.341+j*.114;
   beam(at(x,.019,-.437),at(x,.019,.361-j*.114),.036,.016,'605234');
 }
 wetHand(b,(x,y)=>at(.022+x*.317,.029,-.409+y*.36),.331);
 face([at(-.327,.022,.28),at(-.181,.022,.28),at(-.181,.022,.42),at(-.327,.022,.42)],'965536');
}
function waterSpill(b){
 const {beam,cord,face}=carpentry(b);
 for(const [x,z,a] of [[-17.75,-6.89,-.48],[14.34,8.23,.816],[-9.41,14.71,.29]]){
   const at=frame(x,-.16,z,a);
   for(const u of [-1.22,.02,1.36])beam(at(u,-1.51,2.68),at(u*.92,.046,-.47),.178,.176,'55402c');
   for(const h of [.188,.538,.941,1.334])beam(at(-1.77,-.49*h,h),at(1.72,-.53*h,h+.12),.182,.158,'5f4a31');
   cord(at(-1.22,.071,-.471),at(1.25,-.877,1.59),.386,.037,'b69765',5);
   for(let i=0;i<6;i++){
     const u=-1.254+i*.38;
     const cur=(s,k)=>at(u+s+.043*Math.sin(i+3*k),.053-k*.517-.027*i,k+.025*i);
     face([cur(0,0),cur(.361,0),cur(.367,1.86),cur(0,1.86)],i%2?'ac895b':'a49262');
   }
 }
}
export function mountWashShelf(o,batch,light,letter){
 const group=new Group();
 group.name='WashbankTerrace';group.position.set(o.x,0,o.y);group.add(washBed(o,batch,light));
 const b=batch(),account=batch(),loose=batch(),paper=washPaint(light);
 wreck(b);waterSpill(b);sieveShore(b);vat(b,account);brokenRack(b);
 bundle(b,frame(6,.024,-4,-.47),5);
 signedPaper(loose,frame(letter.x-o.x,.023,letter.y-o.y,-.416));
 setPiece(group,b,paper,'BrokenThreadBinding');
 const memo=setPiece(group,account,paper,'WaterAccount');
 const note=setPiece(group,loose,paper,'DriedLetter');
 const lamp={x:o.x+5.03,y:o.y-23.71,z:3.5,w:.61};
 const read={x:letter.x,y:letter.y,z:.33,w:.54};
 const ledge={x:o.x+washShelf[0],y:o.y+washShelf[1],z:.21,w:.44};
 const lamps=[lamp];
 return {group,lamps,draw(s,t,f){
   const live=s.id===o.id&&!!s.fight,beached=finished(s,o.id)&&!live;
   lamps.length=1;lamp.w=live?.199:.611;
   note.visible=beached&&!s.tide.arc.readings.includes(o.id);
   if(note.visible)lamps.push(read);
   const unread=!s.tide.arc.washAccount;
   memo.visible=beached;
   if(beached&&unread)lamps.push(ledge);
 }};
}
