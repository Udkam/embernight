import {propRoom,buildPropRoomPiece} from './prop-room-set.js';
import {frame,carpentry,stain} from './festival-joinery.js';
import {bundleShed,plasteringBay} from './prop-room-shed.js';
import {hangFan,fanCradle,cottonMotion} from './prop-room-fan.js';
import {propLamps,propFittings,propShade,propDark} from './prop-room-lamps.js';
import {companyTimber} from './wick-screen.js';

const {cos,sin}=Math;
function fitting(b,o,p,flame){
 const x=p.x-o.x,z=p.y-o.y,k=p.k;
 const at=frame(x,0,z,[-.179,.652,-.541][k]);
 const {beam,face}=carpentry(b);
 const col=['4cbaa6','c85b3d','d99a38'][k];
 const point=(i,r,h)=>at(Math.sin(i*.226-1.13)*r,h,.654-r*Math.cos(i*.226-1.13));
 // Vent slots between the brass ribs are flush with the stage. No
 // raised target occupies any of the walkable lamp positions.
 for(let i=0;i<10;i++){
  const band=(r,t,h,c,g=0)=>face([point(i,r,h),point(i,t,h),point(i+1,t,h),point(i+1,r,h)],c,g);
  if(flame){
   band(.459,1.337,.028,col,k===2?.239:.198);
   band(.734,.884,.031,k?'ffc582':'ace7ce',.285);
  }else{
   band(.097,1.502,.006,'372828');
   band(.219,1.423,.014,'7d5436');
   band(.394,1.353,.024,'302822');
   band(1.411,1.459,.021,'b4834f');
  }
 }
 if(!flame)for(let i=0;i<=10;i+=2)beam(point(i,.176,.037),point(i,1.434,.037),.044,.013,'765034');
 // One, two and three ivory inserts identify the lamps even when
 // their colours have gone. The walking radius remains the old 1.713 m.
 if(!flame)for(let i=0;i<=k;i++){
  const u=(i-k*.5)*.117;
  beam(at(u,.033,.299),at(u,.033,.522),.066,.012,'d0b57e');
 }
}

export function mountPropHouse(o,group,batch,light){
 if(o.id!==propRoom)return null;
 const mat=companyTimber(light);
 const make=(name,draw)=>{
  const b=batch();draw(b);
  const m=b.bake(mat);m.name='Props · '+name;group.add(m);return m;
 };
 make('绷骨间',b=>{
  bundleShed(b);plasteringBay(b);fanCradle(b);
  for(const [x,z,r] of o.props){
   // Keep both original stands and their collision checks. The pallet
   // beneath each one reaches the actual stop before the frame does.
   const at=frame(x,0,z,x<0?.214:-.35);
   const {face,beam}=carpentry(b);
   const p=(k,h)=>at(r*.994*sin(k*Math.PI/5),h,r*.994*cos(k*Math.PI/5));
   for(let i=0;i<10;i++)face([p(i,0),p(i,.101),p(i+1,.101),p(i+1,0)],'492f24');
   face(Array.from({length:10},(_,i)=>p(i,.101)),'6a452e');
   beam(at(-.64,.127,0),at(.64,.127,0),.673,.052,'885e39');
   const perch={facet(v,c,...more){b.facet(v.map(([u,h,d])=>[u,.148+h*1.16,d]),stain(c),...more);}};
   buildPropRoomPiece(perch,[x,z,r*1.112],Math.sign(x));
  }
 });
 const pull=cottonMotion(hangFan(group,batch,mat));
 const posts=propFittings();
 const base=make('扇灯托',b=>posts.forEach(p=>fitting(b,o,p,false)));
 const lamps=posts.map(p=>make(p.name,b=>fitting(b,o,p,true)));
 return (s,frame)=>{
  const q=propLamps(s),show=!!q;
  base.visible=show;
  for(let k=0;k<lamps.length;k++)lamps[k].visible=show&&!propDark(k,q.step);
  const step=q?q.step:propShade(s);
  pull(s,step,s.id===propRoom&&!s.fight&&!s.cut&&!s.death&&!frame.reduced);
 };
}
