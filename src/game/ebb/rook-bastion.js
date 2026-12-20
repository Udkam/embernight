import {ahead,clamp,dist} from '../land.js';
import {rookBoss,rookRoom} from './rook-yard.js';
import {lowerMoves} from './cast.js';
import {carpentry,frame,interp,stain} from './festival-joinery.js';
import {rookBedCoat,rookBrakeCoat} from './rook-bastion-bronze.js';
import {mountRack} from './rook-rack-sight.js';

const {cos,sin,PI,abs,hypot}=Math;
const dark='342a21',wood='674c34',iron='2e3939',bronze='8b6238',brass='b2844d';

function sleepers(b,p,h){
 const {face}=carpentry(b);
 const length=(a,z)=>hypot(a[0]-z[0],a[1]-z[1]);
 // Take both flanks from the real repair plate; don't assume that the
 // diagonal join is a rectangle or paint across the inside corner.
 const [a,c,d,e]=length(p[0],p[1])>length(p[0],p[3])?[p[0],p[3],p[2],p[1]]:p;
 const n=Math.round((length(a,e)+length(c,d))/2/1.184);
 for(let k=0;k<n;k++){
  const at=(t,r)=>{
   const q=(k+t)/n,[x,z]=interp(interp(a,e,q),interp(c,d,q),r);
   return [x,h+.0019,z];
  };
  for(const [l,r,c] of [[.008,.098,'503d2c'],[.098,.913,k%3?'674b32':'584331'],[.913,.995,'493627']])
   face([at(.016,l),at(.016,r),at(.982,r),at(.982,l)],c,0,.918+.086*sin(5*k));
 }
}

export function layRookBastion(o,b,light,layFloor){
 // The public channel overlaps the floor by .031 at its upper end.
 // One lid here keeps the old dial continuous across the join.
 b.cap(o.edge,.042,stain('66503a'));
 // Keep the authored rail widths, endpoints, rivets and offsets. Feed the
 // swatches through the same colour conversion as the neighbouring yard.
 layFloor(o,{
  cap(p,h,c,lit,t){b.cap(p,h+.019,stain(dark),lit,t);sleepers(b,p,h+.019);},
  line(a,z,w,h,c,lit){b.line(a,z,w,h+.019,stain(c),lit);},
 });
 const plate=b.bake(rookBedCoat(o,light));
 plate.name='RookEscapement';
 return plate;
}

// Opposition samples the next 8 cm of a locked charge against a padded
// cylinder. Only the actual stopping block can take the load. Old diagonal
// fights, full travel and a charge cut short in the open never actuate it.
export function rookBuffer(o,s){
 if(s.id!==rookRoom||s.fight?.rookRails!==1||s.death||s.cut)return null;
 const e=s.enemies.find(e=>e.hp>0&&e.model===rookBoss),a=e?.attack;
 if(a?.id!=='turretMarch'||!a.locked||!a.origin||!(a.reach<lowerMoves.turretMarch.reach)||
   abs(sin(a.a*2))>.00001)return null;
 const next=ahead(a.origin,a.a,a.reach+.08);
 const index=o.props.findIndex(([x,z,r])=>hypot(next.x-o.x-x,next.y-o.y-z)<e.r+r-.00005);
 if(index<0)return null;
 if(a.stage==='wind')return {index,load:clamp(1-a.left/a.wind),impact:0};
 if(a.stage==='live')return {index,load:1,impact:0};
 if(a.stage!=='recover'||dist(e,ahead(a.origin,a.a,a.reach))>.14)return null;
 const age=a.recovery-a.left;
 if(!(age>=0&&age<.38))return null;
 return {index,load:1-age/.38,impact:age<.35?sin(PI*age/.35):0};
}

function bed(b,x,z,r){
 const {lathe,beam}=carpentry(b);
 lathe(frame(x,0,z),[[.003,r],[.114,r,iron],[.17,.924*r,'514436'],
  [.225,.911*r,bronze],[.263,.862*r,dark]],16);
 const a=abs(x)>abs(z)?x<0?0:PI:z<0?PI*.5:-PI*.5;
 const at=frame(x,.279,z,a);
 for(const k of [-1,1]){
  beam(at(-.51*r,.191,k*.488*r),at(.536*r,.191,k*.488*r),.287*r,.409,wood);
  beam(at(-.298*r,.198,k*.488*r),at(-.161*r,.198,k*.488*r),.305*r,.486,bronze);
  beam(at(.358*r,.379,k*.488*r),at(.358*r,.492,k*.488*r),.106*r,.109*r,brass);
 }
 beam(at(-.554*r,.183,-.496*r),at(-.554*r,.183,.496*r),.241*r,.336,iron);
 const spindle=(u,h,v)=>at(-.123*r+u,.277+v,h);
 lathe(spindle,[[-.424*r,.202],[.424*r,.202,'926341'],[.439*r,.182,brass]],10);
}
function shoe(b,r){
 const {beam}=carpentry(b);
 beam([-.278*r,0,0],[.278*r,0,0],.614*r,.349,'67523b');
 beam([.228*r,-.013,-.352*r],[.228*r,-.013,.352*r],.173*r,.42,'39423c');
 beam([.172*r,.082,-.241*r],[.172*r,.082,.241*r],.127*r,.297,brass);
 for(const k of [-1,1])beam([-.236*r,.14,.211*k*r],[.004,.14,.211*k*r],.089*r,.104,bronze);
}
export function mountRookBastion(o,group,batch,light,renderRook){
 if(o.id!==rookRoom)return renderRook;
 const rack=mountRack(o,group,batch,light);
 const mat=rookBrakeCoat(light),housing=batch(),pressure=mat.uniforms.rookPressure.value;
 const stops=o.props.map(([x,z,r],i)=>{
  bed(housing,x,z,r);
  const b=batch();shoe(b,r);
  const piece=b.bake(mat);
  piece.name='RookBrakeShoe'+i;
  const angle=abs(x)>abs(z)?x<0?0:PI:z<0?PI*.5:-PI*.5;
  piece.rotation.y=-angle;group.add(piece);
  return (load,impact)=>{
   const d=r*(.312+.125*load-.203*impact);
   piece.position.set(x+d*cos(angle),.568+.158*load-.134*impact,z+d*sin(angle));
   piece.rotation.z=.247*load-.317*impact;
   if(load||impact)pressure.set(o.x+piece.position.x,o.y+piece.position.z,clamp(.48*load+.86*impact));
  };
 });
 const base=housing.bake(mat);
 base.name='RookBrakeBeds';group.add(base);
 return (s,reduced)=>{
  renderRook(s);
  rack(s,reduced);
  const q=rookBuffer(o,s);
  pressure.set(0,0,0);
  stops.forEach((move,i)=>{
   if(q?.index===i)move(reduced?.71:q.load,reduced?0:q.impact);
   else move(0,0);
  });
 };
}
