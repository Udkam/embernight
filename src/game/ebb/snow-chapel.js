import * as T from '../../vendor/three.min.js';
import {crossings,finished,roadAllowed} from './delta.js';
import {carpentry,frame,stain} from './festival-joinery.js';
import {liveHearth,mountIceHearth} from './ice-hearth-set.js';
import {icePosts,iceFarPosts,iceRoom} from './ice-relay.js';
import {mountVeil,netTension} from './snow-chapel-veil.js';
import {chapelGable,chapelHouse} from './snow-chapel-house.js';
import {chapelPaint} from './snow-chapel-paint.js';

const {PI,min,max}=Math;
const beams=['554438','825639','524339','643f2c'];
function floor(b,o){
 b.cap(o.edge,-.009,stain('5f7977'));
 for(const [i,a] of o.edge.entries())b.side(a,o.edge[(i+1)%o.edge.length],-1.738,-.011,stain('366167'));
}
function skirt(b,o){
 const {beam}=carpentry(b);
 for(const [i,a] of o.edge.entries()){
  const z=o.edge[(i+1)%o.edge.length];
  const x=(a[0]+z[0])*.5,y=(a[1]+z[1])*.5;
  // Keep the landings themselves free of the sill.
  if(y< -11||x< -16&&y> -3&&y<8||y>11&&x> -2&&x<11)continue;
  const at=(v,h)=>[a[0]+(z[0]-a[0])*v,h,a[1]+(z[1]-a[1])*v];
  beam(at(.007,-.436),at(.993,-.426),.31,.664,'2e494c');
  beam(at(.006,-.131),at(.994,-.11),.36,.301,'496366');
  beam(at(.013,.034),at(.99,.039),.231,.076,'8c9b96');
 }
}
// Four different low fittings stand in the surveyed 91 cm footprints.
// They take strain from the veiling net and never imitate a live refuge.
function anchors(b,o){
 const {beam,lathe,cord}=carpentry(b);
 for(const [i,[x,z]] of o.props.entries()){
  const at=frame(x,0,z,[.529,-.601,-.164,.351][i]);
  const y=i<2?.484:.304;
  for(const s of [-1,1]){
   beam(at(-.672,.169,s*.352),at(.669,.168,s*.352),.343,.301,beams[i]);
   beam(at(.441*s,.132,-.539),at(.441*s,.136,.537),.197,.249,'4f4339');
  }
  if(i===0){
   const pin=(u,h,v)=>at(u,y+v,h);
   lathe(pin,[[-.57,.332],[-.464,.318,'886442'],[-.418,.212,'514132'],[.417,.262,'8a734e'],[.471,.342,'66503d'],[.56,.32,'a47d51']],13);
   for(let j=0;j<4;j++)cord(at(.121+j*.087,.399,.38),at(.37,.179,-.65),-.106,.063,'877452',5);
   beam(at(.171,.518,-.51),at(.61,.934,-.519),.078,.128,'876748');
  }else if(i===1){
   beam(at(-.542,.421,-.43),at(.491,.538,.434),.327,.426,'5c412d');
   for(const s of [-1,1]){
    beam(at(s*.34,.215,-.474),at(s*.291,.813,-.126),.279,.159,'5c483a');
    beam(at(s*.291,.813,-.126),at(s*.32,.262,.321),.229,.179,'977150');
   }
   beam(at(-.542,.821,-.113),at(.522,.811,-.107),.153,.132,'79533a');
  }else if(i===2){
   const reel=(u,h,v)=>at(h,y+.139+v,u);
   lathe(reel,[[-.551,.362],[-.436,.331,'665445'],[-.421,.213,'433728'],[.341,.279,'8a7959'],[.365,.365,'554637'],[.527,.367,'71573c']],9);
   beam(at(-.618,.617,.349),at(.472,.782,.389),.189,.138,'916646');
  }else{
   beam(at(-.531,.397,-.277),at(.519,.387,-.143),.341,.364,'4c3c31');
   beam(at(-.54,.298,.116),at(.617,.718,.481),.33,.267,'805940');
   beam(at(.362,.204,-.468),at(.352,.716,.442),.106,.094,'a27552');
   beam(at(.208,.206,-.474),at(.202,.682,.391),.113,.101,'74593c');
  }
 }
}
// The reeving slips under flush covers in the aisle, then turns up
// outside the old threshold. Its low line cannot hide a moving refuge.
function reeving(b,o){
 const {face,beam}=carpentry(b);
 for(const [i,[x,z]] of o.props.entries()){
  const side=Math.sign(x);
  const [tx,tz]=i<2?[side*4.632,-15.433]:o.props[i-2];
  const at=frame(x,0,z,Math.atan2(tz-z,tx-x));
  const len=Math.hypot(tx-x,tz-z),end=i<2?len-1.609:len;
  face([at(0,.002,-.166),at(end,.002,-.166),at(end,.002,.166),at(0,.002,.166)],'343b36');
  for(const s of [-1,1]){
   beam(at(.39,.014,s*.053),at(end,.014,s*.053),.047,.035,'87704e');
   beam(at(.21,.009,s*.172),at(end,.007,s*.172),.079,.031,'4f5850');
  }
  // Two anchors lead into the same head frame on either side.
  if(i<2){
   beam(at(end,.013,0),at(len,.348,0),.156,.113,'876b43');
   beam(at(end-.461,.054,-.26),at(end-.461,.054,.26),.172,.103,'60584a');
  }
 }
}
function seats(b){
 const {beam,face,cord}=carpentry(b);
 // The mat on the west was dragged to one side. Both bindings have
 // worked free, leaving a gap in the worn runner in front of the bench.
 for(const s of [-1,1]){
  const at=frame(1.316*s,.006,-10.82-.533*s,s<0?-.286:.047);
  const a=at(-.914,0,-1.191),c=at(.98,0,-1.126),d=at(.897,0,.987),e=at(-.882,0,1.084);
  face([a,c,d,e],s<0?'7a674c':'685e4e');
  beam(a,e,.138,.056,'7d4539');
  beam(c,d,.147,.051,'824a36');
  for(let i=0;i<15;i++){
   const z=-1.031+.137*i;
   beam(at(-.829,.014,z),at(.846,.014,z+.067),.026,.014,'9b805e');
  }
  for(const z of [-1.083,.961])beam(at(-.91,.027,z),at(.94,.027,z-.021),.129,.039,'6b433b');
  cord(a,at(-.284,.025,-1.422),-.047,.044,'876451',5);
  cord(c,at(.514,.043,-1.514),-.031,.041,'986551',5);
  if(s<0){
   face([e,d,at(.881,.14,.838),at(-.942,.097,.735)],'815941');
   beam(at(-.94,.096,.736),at(.884,.149,.838),.083,.084,'aa8762');
  }
 }
}

function hearthBeds(b,o){
 const {beam,face}=carpentry(b);
 for(const [i,p] of [...icePosts,...iceFarPosts].entries()){
  const far=i>=6;
  const at=frame(p.x-o.x,0,p.y-o.y,far?PI*.5:0);
  const width=far?.682:.558,depth=far?.552:.431;
  face([at(-width,.008,-depth),at(width,.008,-depth),at(width,.008,depth),at(-width,.008,depth)],'1e2d2c');
  for(const s of [-1,1]){
   beam(at(-width-.057,.021,s*depth),at(width+.052,.021,s*depth),.133,.067,'45534f');
   beam(at(s*width,.019,-depth-.16),at(s*width,.021,depth+.111),.104,.062,'685f50');
   // Cold troughs lie flush with the joints in the floor. Only the
   // ember itself is raised through the bars of an active hearth.
   const end=.66+.219*Math.sin(2.69*i+s);
   const toe=at(s*width,.003,0);
   face([at(s*width,.002,-depth),at(s*(width+end),.002,-depth*.56),
    at(s*(width+end*.69),.002,depth*.213),at(s*width,.002,depth)],'4e605b');
   beam(toe,at(s*(width+end*.791),.002,-.057),.182,.009,'3b4946');
  }
  for(let j=-2;j<=2;j++){
   const x=j*width*.357;
   beam(at(x,.047,-depth),at(x,.047,depth),.067,.053,j%2?'716952':'5d655c');
  }
 }
}

function slip(b){
 const {beam,face}=carpentry(b),at=frame(5.847,-.043,14.747,-.074);
 for(const s of [-1,1]){
  beam(at(s*2.071,-1.67,.549),at(s*2.26,.563,-.067),.414,.318,'423d32');
  beam(at(s*2.24,.157,-.29),at(s*2.448,-.611,1.32),.514,.332,'3a3831');
  for(let i=0;i<5;i++){
   const x=s*(.127+i*.481),tip=.41+.061*i+.082*Math.sin(s*2.33+i*2);
   beam(at(x,-1.38,.884),at(x,tip,-.257),.484,.206,i%2?'3d4948':'4a4a44');
   face([at(x-.22*s,tip,-.37),at(x+.22*s,tip,-.37),
    at(x+.219*s,tip+.014,-.124),at(x-.213*s,tip+.016,-.072)],'819998');
  }
  beam(at(.011*s,.217,-.371),at(s*2.414,.382,-.408),.18,.198,'59412e');
  beam(at(.013*s,.522,-.257),at(s*2.521,.76,-.24),.324,.155,'6b7772');
 }
 beam(at(-.562,.136,-.492),at(.628,.566,-.463),.156,.241,'745743');
}
function ashore(b,at){
 const {beam,face}=carpentry(b);
 beam(at(-.432,.026,.03),at(.419,.026,.046),.666,.056,'543c2b');
 face([at(-.359,.084,-.279),at(.306,.101,-.282),at(.387,.078,.257),at(-.324,.078,.286)],'e3c887',.19);
 beam(at(-.312,.098,-.191),at(.332,.09,.191),.049,.043,'965235');
 beam(at(-.027,.118,-.179),at(.041,.113,.148),.145,.048,'986235');
}
export function mountSnowChapel(o,batch,light,parts,letter){
 const group=new T.Group(),lamps=[];
 group.name='SnowChapel';group.position.set(o.x,0,o.y);
 const timber=chapelPaint(light),ice=chapelPaint(light,true);
 const make=(name,shape,mat=timber,parent=group)=>{
  const b=batch();shape(b);const mesh=b.bake(mat);mesh.name=name;parent.add(mesh);return mesh;
 };
 make('ChapelNave',b=>floor(b,o),ice);
 make('ChapelFrame',b=>{skirt(b,o);chapelHouse(b);seats(b);reeving(b,o);});
 make('ChapelWinches',b=>anchors(b,o));
 const hearths=make('ChapelHearths',b=>hearthBeds(b,o));
 const closed=make('ChapelRoofCatch',slip);
 const paper=letter&&make('ChapelEnvelope',b=>ashore(b,frame(letter.x-o.x,0,letter.y-o.y,-.246)));
 // From the wolf ice both an enemy and its wind-up can project onto the
 // rear roof. Cut along the sill across the whole usable rink, not just
 // a moving hole around the player. The eastern salt path has its own view.
 const north=new T.Group(),wood=chapelPaint(light);
 north.name='ChapelNorthTruss';
 group.add(north);
 make('ChapelGable',chapelGable,wood,north);
 wood.transparent=true;wood.forceSinglePass=true;
 const rig=mountVeil(north,batch,wood);
 const put=(id,x,y,size=1,yaw=0,h=0)=>{
  const q=parts[id].clone(true);q.position.set(x,h,y);q.scale.setScalar(size);q.rotation.y=yaw;
  q.traverse(k=>{if(k.isMesh)k.material=timber;});
  if(id==='SnowChapelHearth'){
   q.getObjectByName('SnowHearthPlinth').visible=false;
   q.getObjectByName('SnowHearthGrate').visible=false;
  }
  group.add(q);return q;
 };
 const hearth=mountIceHearth(o,put);
 const lightAt=ice.uniforms.snowHearth.value,shade=ice.uniforms.snowRig.value;
 let previous,lastPull=-Infinity;
 return {group,lamps,draw(s,t,f={}){
  const {x,y}=s.p;
  const reveal=min(1,max(0,(y-117.19)/2.16,min((x-326.69)/5.12,(y-106.29)/4.91)));
  north.visible=reveal>0;
  wood.uniforms.fade.value=reveal*reveal*(3-2*reveal);
  const battle=s.id===iceRoom&&s.fight;
  const actor=battle&&s.enemies.find(e=>e.model==='SnowBride');
  const done=finished(s,iceRoom)&&!battle;
  // Use the last live encounter tick. A save loaded after the fight or
  // a skipped render must not start a new fall on the next visit.
  if(previous!==s.p||s.now<lastPull)lastPull=-Infinity;
  if(battle)lastPull=s.now;
  previous=s.p;
  const pull=f.reduced?0:netTension(actor);
  const fall=done?f.reduced?1:min(1,max(0,(s.now-lastPull)/.942)):0;
  rig(pull,fall);
  shade[0]=1-.683*fall-.393*pull;
  shade[1]=1.06*pull-.704*fall;
  closed.visible=!roadAllowed(s,crossings.RoofLanding);
  if(paper)paper.visible=done&&!s.tide.arc.readings.includes(iceRoom);
  hearths.visible=!!s.tide.chronicle?.modern;
  hearth(s,f);
  lamps.length=0;
  const p=liveHearth(s);
  lightAt[3]=p?1:0;
  if(p){
   lightAt[0]=p.x;lightAt[1]=p.y;lightAt[2]=p.r;
   lamps.push({x:p.x,y:p.y,z:.711,w:1.53});
  }
 }};
}
