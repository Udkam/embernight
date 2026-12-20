import {Group} from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {carpentry,frame,interp,stain} from './festival-joinery.js';
import {orreryRoom} from './orrery-harbor.js';
import {mooringPoints} from './orrery-mooring.js';
import {gateAt} from './moon-pool.js';
import {treadRack,shoeLast} from './sky-treadles.js';
import {nacre} from './sky-nacre.js';
import {sunShade} from './sky-scales.js';
import {innerWorks} from './sky-clockwork.js';
import {kiteRig} from './sky-kite.js';
import {waterline} from './keel-wash.js';
import {shipReels,shutterLight} from './sky-winch.js';
import {handOffer} from './hand-offer.js';
import {paintOnlyLayer} from '../lacquer.js';

const {hypot,ceil}=Math;
const rim='d7b384';

// At the side of the deck a notch leads to a real walkway. Do not
// let a running rail or its shadow close any of the four mouths.
export function railCuts(o,draw){
 o.edge.forEach((a,i)=>{
  const end=o.edge[(i+1)%o.edge.length];
  const n=ceil(hypot(end[0]-a[0],end[1]-a[1])/.747);
  for(let j=0;j<n;j++){
   if([j,j+.5,j+1].some(k=>gateAt(o,...interp(a,end,k/n),.18)))continue;
   draw(interp(a,end,j/n),interp(a,end,(j+1)/n),i,j);
  }
 });
}

function hull(o,b,brine){
 const {beam,face}=carpentry(b);
 railCuts(o,(a,d,i,j)=>{
  const bend=(p,t,h)=>[p[0]*t,h,p[1]*t];
  const p=(t,h)=>bend(a,t,h),q=(t,h)=>bend(d,t,h);
  face([p(1,.003),q(1,.003),q(1.012,-.514),p(1.012,-.514)],j%7?'86563f':'6d503c');
  const wall=[p(1.012,-.514),q(1.012,-.514),q(.978,-2.36),p(.978,-2.36)];
  face(wall,(i+j)%5?'3d4448':'474942');brine.intersect(wall);
  beam(p(1.013,-.462),q(1.013,-.462),.094,.082,'a66e45');
  // A continuous turned lip, chest high only at the distant bow.
  const lip=p=>.112+.434*Math.max(0,Math.min(1,(-p[1]-7)*.135));
  const h=lip(a),k=lip(d);
  face([p(1,0),q(1,0),q(1.003,k),p(1.003,h)],'634735');
  beam(p(1.003,h),q(1.003,k),.158,.061,j%4===3?'a67e50':rim,.041);
  if(j%4===1)beam(p(1.003,h),p(1.025,-.699),.115,.156,'89603f');
  b.line(a,d,.236,.009,stain('75573f'));
  b.line(a.map(x=>x*.981),d.map(x=>x*.981),.049,.011,stain('be8c4f'),.014);
 });
}

function paperShoe(o,note,group,batch,m){
 const model=batch(),cradle=batch();
 const at=frame(.784,.062,.102,-.34),{face,beam}=carpentry(model);
 shoeLast(model,(x,h,z)=>at(1.61*x,h*1.608,z*2.076),'af6842',8);
 // The tongue of the restored shoe folds into a tiny junk sail.
 const tip=at(-.619,.957,.034);
 beam(at(-.613,.206,.04),tip,.042,.042,'805134');
 face([at(-.61,.375,.061),at(-1.214,.492,.077),tip],'edca82',.181);
 face([at(-.582,.883,.085),at(-.17,.462,.021),at(-.576,.413,.083)],'ffe3af',.31);
 for(const [a,y]of [[-.617,.672],[-.616,.613]])beam(at(a,y,.09),at(-.408,y-.073,.086),.021,.022,'693736');
 // The gap between the two shoes is the carrying point. The outer
 // shoe comes away. Its empty gold seam remains on the deck to read.
 const dx=-1.259,dy=-1.229;
 const {beam:stitch}=carpentry(cradle);
 for(const [i,x,z]of [[0,dx,dy],[1,-.039,.054]]){
  const where=frame(x,.012,z,i?-.592:-.34);
  shoeLast(cradle,(a,h,d)=>where(a*1.61+.749,.008+h*.074,d*2.078),'65503d',i);
  for(const t of [-1,1])for(let j=0;j<9;j++){
   const p=k=>where(k*.154-.643,.038,(.316+.034*Math.sin(k*.902))*t);
   stitch(p(j),p(j+.52),.024,.016,'ddaf68');
  }
 }
 const ship=model.bake(m),pad=cradle.bake(m);
 pad.name='FootOfTheSky';ship.name='ShoeInHand';
 for(const item of [ship,pad]){
  item.position.set(note.x-o.x,0,note.y-o.y);group.add(item);
 }
 const floor={x:note.x-o.x+dx,y:note.y-o.y+dy};
 return (won,read,s,f)=>{
  pad.visible=won;
  const q=handOffer(s);
  const hold=q?.kind==='boat'&&q.confirmed;
  ship.visible=won&&(!read||hold&&q.reach>.009);
  if(!ship.visible)return;
  if(!hold){
   const reach=!f.reduced&&q?.kind==='boat'?q.reach:0;
   ship.rotation.z=-.181*reach;
   ship.position.set(floor.x,.006+.137*reach,floor.y);
   ship.scale.setScalar(1);
   return;
  }
  ship.rotation.z=0;
  ship.position.set(q.palm.x-o.x,q.palm.z+.035,q.palm.y-o.y);
  ship.scale.setScalar(.592*(f.reduced?1:q.reach));
 };
}

export function mountSkyKeel(o,batch,light,note){
 const group=new Group(),fixed=batch(),deck=batch();
 group.position.set(o.x,0,o.y);
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 mat.uniforms.bakedClay={value:.267};
 mat.uniforms.quay={value:.467};
 const surface=nacre(o,light,mooringPoints);
 deck.cap(o.edge,.003,stain('53504c'));
 const cloth=deck.bake(surface.mat);
 cloth.name='SilverTread';cloth.layers.set(paintOnlyLayer);group.add(cloth);
 const gears=innerWorks(group,batch,mat,surface.pane,fixed);
 const brine=waterline(group);
 hull(o,fixed,brine);
 const reels=shipReels(group,batch,mat,fixed),flash=shutterLight(o,mat);
 o.props.forEach((p,i)=>sunShade(fixed,p,i));
 const engine=treadRack(group,batch,mat,fixed,brine);
 const wash=brine.mount();
 const fin=kiteRig(group,batch,light,mat,fixed);
 const paper=paperShoe(o,note,group,batch,mat);
 const rails=fixed.bake(mat);
 rails.name='KeelAndVisors';group.add(rails);
 return {group,lamps:[],draw(s,t,f={}){
  const battle=s.id===orreryRoom&&!!s.fight;
  const won=!battle&&finished(s,orreryRoom);
  const read=!!s.tide.arc?.readings?.includes(orreryRoom);
  surface.skiff.z=Number(battle);
  reels(s,!!f.reduced);flash(s,!!f.reduced);
  paper(won,read,s,f);
  const turning=won&&!f.reduced;
  wash(f.reduced?0:t);engine(t,turning);gears(t,turning);fin(t,won,turning);
 }};
}
