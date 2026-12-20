import {Group} from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {iron} from './whale-slip-metal.js';
import {wheelAt} from './gillwheel-set.js';
import {houseWash} from './gill-house-wash.js';
import {gillShell} from './gill-house-shell.js';
import {piston} from './gill-house-pump.js';
import {shoal} from './gill-house-shoal.js';
export {gillLanding} from './gill-house-bank.js';

export const gillRoom='Gills';
const {cos,sin,PI}=Math;

// Set the shallow inspection race into the caulk. Both ends disappear
// under the machines. The player and both fins can still run across it.
function race(b,x,z,east){
 const {face}=carpentry(b);
 const path=east?[[239.61,100.286,.51,.314],[239.076,101.154,.66,.521],
  [238.314,101.861,.571,.548],[237.531,102.34,.39,.501],[x,z,.368,.309]]:
  [[219.993,109.48,-.04,.67],[221.18,109.54,-.098,.823],[222.34,109.724,-.29,.806],
   [223.13,110.097,-.267,.487],[224.02,110.68,-.244,.458],[x,z,-.082,.37]];
 const cols=['453426','735231','383933','77603d','8b714b','574633','463828','735537','46362a'];
 let prev;
 for(const [i,[u,v,w,h]] of path.entries()){
  const row=[[-1,.005],[-.91,.008],[-.86,.011],[-.621,.009],[-.483,.018],
   [-.11,.023],[.322,.012],[.778,.007],[.91,.011],[1,.006]].map(([k,y])=>[u+k*w,y,v+k*h]);
  if(prev)for(const [k,c] of cols.entries())face([prev[k],prev[k+1],row[k+1],row[k]],c,0,.831+.11*sin(i*1.41));
  prev=row;
 }
}

// Recess both of the original obelisk footprints. The broad bell mouth
// on the east was stopped with a scrap of paper. The west one is a
// hinged air reed. Neither reaches across the shark's actual run.
function stop(b,x,z,r,east){
 const {lathe,beam,face}=carpentry(b);
 const p=frame(x,.002,z,east?-.189:.618);
 lathe(p,[[0,r],[.074,r,'3f3227'],[.137,r*.956,'9d703c'],[.201,r*.907,'47372a']],14);
 if(!east){
  const lip=[[-.523,.17,.31],[-.543,.647,.269],[-.231,.797,.35],
   [.329,.442,.431],[.506,.29,.346],[.389,.169,.342]];
  for(const side of [-1,1]){
   const rib=lip.map(([u,h,d])=>p(u,h,d*side));
   face(rib,'5d482e');
   for(let k=1;k<rib.length;k++){
    const [u,h,d]=lip[k],[v,y,m]=lip[k-1];
    const inner=p(u,h,(d-.103)*side);
    face([rib[k-1],rib[k],inner,p(v,y,(m-.103)*side)],k===2?'ab7d42':'775434');
    if(k>=2&&k<=4)beam(rib[k-1],rib[k],.067,.038,'a57e44');
   }
   beam(p(-.38,.235,.24*side),p(-.352,.877,.307*side),.122,.15,'5a533b');
  }
  beam(p(-.352,.817,-.481),p(-.352,.817,.481),.174,.147,'aa824c');
  face([p(.389,.187,-.331),p(.389,.187,.331),p(-.465,.372,.228),p(-.465,.372,-.228)],'28231c');
  face([p(-.533,.186,-.311),p(-.533,.186,.311),p(-.537,.651,.271),p(-.537,.651,-.271)],'60472d');
  return;
 }
 // A shell with its usual outer half cut away. Do not cap the dark
 // interior; the real paper emerges below the rolled bronze rim.
 let prev;
 for(let i=0;i<=13;i++){
  const a=.271+PI*1.86*i/13;
  const u=sin(a),v=cos(a);
  const row=[[.461,.17],[.573,.237],[.451,.43],[.38,.646],[.582,.908],
   [.661,1.035],[.613,1.124],[.49,1.063],[.318,.732],[.207,.238]].map(
    ([d,h])=>p(d*u,h*(.99-.237*v),d*v));
  if(prev)for(const [k,c] of ['4f3924','836033','513723','49584b','81633c',
   'b4874b','8b5c2e','3b2e24','24231d'].entries()){
   face([prev[k],row[k],row[k+1],prev[k+1]],c);
  }
  if(i===0||i===13)face(row,'a8723a');
  prev=row;
 }
 beam(p(-.368,.258,.317),p(.367,.258,.317),.264,.134,'674426');
}

function tongue(b){
 const {face,beam}=carpentry(b);
 let prev;
 for(const [i,[u,h,v]] of [[-.063,0,.191],[.234,.091,.207],[.654,.175,.296],[.861,.236,.189]].entries()){
  const l=[u,h,-v],r=[u,h,v];
  if(prev){
   face([prev[0],l,r,prev[1]],i===1?'865b35':'526957');
   for(const [k,q] of [l,r].entries())beam(prev[k],q,.046,.062,'a88750');
  }
  prev=[l,r];
 }
 beam([.055,.041,.019],[.816,.24,.024],.114,.031,'966936');
}

function post(b,letter){
 const {face,beam}=carpentry(b),p=frame(letter.x,.012,letter.y,-.142);
 const crease=[[-1.354,.683,.181],[-1.11,.428,.208],[-.776,.098,.226],
  [-.321,.037,.271],[-.044,.116,.286],[.091,.215,.31],[.176,.183,.302]];
 let prev;
 for(const [i,[z,h,w]] of crease.entries()){
  const a=p(-w,h,z),c=p(w,h+.024,z-.01);
  if(prev){
   face([prev[0],prev[1],c,a],i===3?'e3b16c':'f2d19a',.249);
   if(i===3||i===4){
    for(const f of [.227,.713]){
     const n=interp(prev[0],a,f),q=interp(prev[1],c,f);
     beam(interp(n,q,.143),interp(n,q,.802-.169*f),.038,.026,'824325');
    }
   }
  }
  prev=[a,c];
 }
}

export function mountGillHouse(o,batch,light,letter,inspect){
 const group=new Group(),mat=light.material(),wash=houseWash(o,light);
 group.name='GillHouse';
 mat.uniforms.printGain={value:0};mat.uniforms.atelier={value:0};
 const put=(b,m,name)=>{
  const mesh=iron(b.bake(m));mesh.name=name;group.add(mesh);return mesh;
 };
 const shell=batch(),pool=batch(),deck=batch(),paper=batch();
 gillShell(o,shell,pool,deck);
 put(deck,wash.deck,'GillCaulk');
 put(shell,wash.shell,'GillHood');
 // Leave the old estuary below the open well. The translucent upper
 // film tints the submerged fish, but their noses can clear the water.
 wash.pool.transparent=true;wash.pool.depthWrite=false;
 wash.pool.forceSinglePass=true;wash.pool.uniforms.fade={value:.526};
 put(pool,wash.pool,'GillWater').renderOrder=4;
 let reed;
 for(const [x,z,r] of o.props){
  const q=batch();stop(q,o.x+x,o.y+z,r,x>0);
  put(q,mat,x>0?'GillSocket':'GillSaddle');
  const fitting=batch();
  race(fitting,o.x+x,o.y+z,x>0);
  if(x<0){
   const leaf=batch();tongue(leaf);
   reed=put(leaf,mat,'GillTongue');
   reed.position.set(...frame(o.x+x,.002,o.y+z,.618)(-.352,.817,0));
   reed.rotation.order='YXZ';reed.rotation.y=-.618;
  }
  put(fitting,mat,x>0?'GillThroat':'GillInlet');
 }
 post(paper,letter);
 const note=put(paper,mat,'GillPaper');
 const pump=piston(group,batch,mat),breathe=shoal(group,batch,mat,wash.gleams);
 return {group,lamps:[],draw(s,t,f){
  const visible=inspect(),rotor=visible||wheelAt(s,t,f.reduced);
  const quiet=!s.fight&&!s.cut;
  note.visible=quiet&&finished(s,o.id)&&!s.tide.arc.readings.includes(o.id);
  const surface=quiet&&(s.id===o.id||!!visible);
  reed.rotation.z=-.298+.207*cos(rotor.angle);
  wash.draw(rotor,!surface);
  pump(visible);
  breathe(rotor,surface);
 }};
}
