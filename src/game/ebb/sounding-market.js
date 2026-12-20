import {marketPaving} from './sounding-paving.js';
import {marketVapour} from './sounding-vapour.js';
import {Vector4} from '../../vendor/three.min.js';
import {slipTimbers} from './sounding-slip.js';
import {rigSail,sailPosts} from './sounding-sail.js';
import {drownedRow} from './sounding-roofs.js';
import {drownedFoundations} from './sounding-estuary.js';
import {mountBasinWitness} from './basin-witness-set.js';
import {basinNote,underLedger} from './under-ledger.js';
import {mountWake} from './farewell-set.js';
import {mountShoreSigns} from './shore-signs-set.js';
import {clamp} from '../land.js';
import {carpentry,frame} from './festival-joinery.js';
import {squareFoundation} from './sounding-steps.js';


// The clay foot sits on the tidal ledge below the south step.
function bedStone(b,at,w,d){
 const {face}=carpentry(b);
 const shape=[[-1,-.718],[-.374,-1],[.947,-.841],[1,.458],[.721,.947],[-.97,.843]];
 const ring=(h,k)=>shape.map(([u,v])=>at(w*u*k,h,d*v*k));
 const top=ring(.014,1),lip=ring(-.089,1.037),bed=ring(-.728,.874);
 face(top,'6c6050');
 for(let i=0;i<6;i++){
  const j=(i+1)%6;
  face([top[i],top[j],lip[j],lip[i]],i===3?'99816a':'775b48');
  face([lip[i],lip[j],bed[j],bed[i]],['503e34','332f29','4a3e33'][i%3]);
 }
}
function stove(b,at){
 bedStone(b,at,.913,.925);
 const {lathe,beam,face}=carpentry(b);
 lathe(at,[[0,.69],[.17,.772,['3e3834','5c4c3d']],[.59,.667,['623927','773e29','7d5037']],
   [.709,.688,'a86d41'],[.743,.479,'9d8061'],[.481,.333,'281b1d']],11);
 for(let j=0;j<8;j++){
  const a=j*Math.PI*.25-Math.PI;
  const p=(u,h,v)=>at(u*Math.cos(a)-v*Math.sin(a),h,u*Math.sin(a)+v*Math.cos(a));
  face([p(-.196,.174,.689),p(.196,.174,.689),p(.188,.458,.64),p(0,.56,.607),p(-.188,.458,.64)],'3e2622');
  if(j===4||j===3||j===5){
   for(let i=0;i<4;i++)beam(p(-.157+i*.088,.203,.69),p(-.138+i*.088,.291+.038*(i%3),.666),.051,.027,i===2?'ffad4a':'bd4a1f',.47);
  }
 }
 lathe(at,[[.73,.385],[.878,.509,'473c33'],[1.024,.537,'8a6434'],
   [1.039,.499,'ba8541'],[1,.418,'4b4037'],[.969,.33,'b6854a',.094]],17);
 beam(at(.062,.937,.064),at(.514,1.327,-.237),.065,.087,'c49568');
 for(const side of [-1,1])beam(at(side*.376,.914,.028),at(side*.758,1.122,.028),.142,.079,'392921');
}
function mooring(b,at){
 const {lathe,beam,cord}=carpentry(b);
 lathe(at,[[.023,.81],[.127,.707,'3e4342'],[.328,.581,'71695b'],[.357,.527,'a6977b']],7,.16);
 for(const [w,a] of [[.373,-1],[-.36,1]]){
  beam(at(w,.303,0),at(w+.064*a,.924,.06),.318,.521,'504133');
 }
 beam(at(-.53,.911,.03),at(.531,.943,.077),.582,.226,'756550');
 for(let i=0;i<4;i++)cord(at(-.47,.881,.37-i*.057),at(.51,.894,.38-i*.066),.292,.073,'c39865',7);
 cord(at(-.23,.662,.357),at(.136,.031,.727),.254,.086,'90613b',6);
}
function washedReel(b,at){
 const {lathe,beam}=carpentry(b);
 lathe(at,[[.014,.769],[.159,.712,'3c413a'],[.23,.636,'827660']],7);
 for(const side of [-1,1]){
  beam(at(-.456,.219,.36*side),at(.466,.254,.369*side),.246,.124,'593a2b');
  beam(at(-.061,.226,.351*side),at(.136,.727,.351*side),.114,.304,'845536');
 }
 const barrel=(u,h,v)=>at(u+.08,v+.648,h);
 lathe(barrel,[[-.537,.122],[-.416,.118,'aa8356'],[-.368,.348,'674733'],
   [-.261,.429,'98613c'],[-.238,.336,'bb8a57'],[.317,.331,'896337'],
   [.352,.423,'553a32'],[.454,.37,'9c7358'],[.488,.124,'a18756'],[.584,.117,'60503c']],14);
 for(let i=0;i<7;i++){
  const y=i*.077-.203,r=.39-.009*(i%3);
  lathe(barrel,[[y-.033,.333],[y,r,i%2?'b38c59':'a8946f'],[y+.044,.34,'7c653f']],14);
 }
 beam(at(.381,.631,-.282),at(.621,.259,-.321),.061,.053,'c59362');
}
function hamper(b,at){
 bedStone(b,at,.748,.896);
 const {lathe,beam,cord}=carpentry(b);
 const basket=(u,v,k,h,n)=>{
  const p=(x,y,z)=>at(u+x*k,h+y*k,v+z*k);
  lathe(p,[[0,.571],[.34,.654,['6e4f33','845d3d','977345']],[.39,.668,'bd9d73'],[.433,.581,'917150'],[.297,.526,'44342a']],13);
  for(let i=0;i<5;i++){
   const c=(.83-i*.38);
   beam(p(-.442,.323,.34*c),p(.427,.358,.269*c),.051,.077,n?'aa8669':'aeaa8f');
  }
 };
 basket(-.019,.086,1,.021,true);basket(-.01,-.043,.94,.319,false);
 cord(at(-.496,.721,-.202),at(.456,.756,.246),-.452,.061,'705340',10);
 beam(at(.487,.131,.37),at(.214,.817,.272),.054,.096,'745547');
}
export function layStalls(o,b){
 squareFoundation(o,b);
 o.props.forEach(([x,z],i)=>{
  const at=frame(x,.018,z,i?-.289:-.311);
  (i?washedReel:mooring)(b,at);
 });
}
export function mountTideMarket(o,group,put,batch,light,mat){
 const walk=marketPaving(o,batch(),light);
 const stalls=batch();layStalls(o,stalls);
 const edge=stalls.bake(mat);edge.name='KitchenStreet';
 group.add(walk.mesh,edge);
 const uphill=batch();drownedRow(uphill);sailPosts(uphill);
 hamper(uphill,frame(15.787,-.193,-3.086,.246));
 stove(uphill,frame(7.291,-.116,12.464,-.124));
 const tiles=uphill.bake(mat);tiles.name='FloodDoors';
 group.add(tiles);
 const bed=batch();drownedFoundations(bed);
 // Do not print the old courtyard lithograph over the copper strakes
 // where the slip climbs through the printing plane at zero height.
 const timber=light.material();
 timber.uniforms.drowned={value:new Vector4(0,0,0,0)};
 const straps=slipTimbers(bed,batch,timber,group);
 const shore=bed.bake(timber);shore.name='HalfDrownedMarket';group.add(shore);
 const smoke=marketVapour(group);
 const basin=put('UnderBasin',0,0,1.097,.181,.037);
 const rub=put('UnderRubbingSlate',basinNote.x-o.x,basinNote.y-o.y,1.068,-.331,.027);
 const paper=rub.getObjectByName('RubbingPaper');
 const central=put('AnswerBell',0,0,.884,.171);
 const witness=mountBasinWitness(o,put);
 const wake=mountWake(o,put,mat,batch);
 const signs=mountShoreSigns(o,put,batch,mat,group);
 const hoist=rigSail(group,batch,mat);
 const lamps=[{x:o.x+7.301,y:o.y+12.491,z:.69,w:.89}];
 return {group,lamps,draw(s,t,f){
  const ledger=underLedger(s);
  const cut=s.cut?.name==='bowlDown'?s.cut:null;
  central.visible=!ledger;
  if(!ledger)central.rotation.y=f.reduced?.171:.231*Math.sin(t*.76);
  basin.visible=!!ledger;
  basin.rotation.x=cut?.57*(1-clamp((cut.elapsed-.98)/.83)):0;
  const close=ledger&&!s.cut?clamp((2.463-Math.hypot(s.p.x-o.x,s.p.y-o.y+.411))/1.471):0;
  const sink=close*close*(3-2*close);
  basin.scale.y=1.097-.829*sink;
  basin.position.y=.048+Math.abs(basin.rotation.x)*.419-.082*sink;
  rub.visible=!!ledger&&!s.cut;
  if(paper){paper.position.y=ledger?.echo?.length ? .087 : .178;paper.rotation.x=ledger?.rubbed ? .134 : 0;}
  witness(s,t,f);wake(s,t,f);signs(s);
  walk.draw(s,t,f);hoist(s,t,f);smoke(s,t,f);straps(s);
 }};
}
