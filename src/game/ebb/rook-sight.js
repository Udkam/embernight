import {ahead,PI} from '../land.js';
import {rookBoss,rookRoom} from './rook-yard.js';
export function rookWarning(d,s,project){
 if(s.id!==rookRoom||!s.fight?.rookRails)return;
 const e=s.enemies.find(q=>q.hp&&q.model===rookBoss),a=e?.attack;
 if(a?.id!=='turretMarch'||a.stage!=='wind'||!a.locked||a.reach<.18)return;
 const at=(z,w)=>project(ahead(ahead(a.origin,a.a,z),a.a+PI/2,w));
 const w=a.width*.95,from=Math.min(a.reach*.17,e.r*.71),near=a.left<.26;
 const mid='#fff2cf',tone=near?'#ffb070':'#e3ab78',edge='#3b2729';
 for(const side of [-1,1]){
  const rail=[at(from,side*w),at(a.reach,side*w)];
  d.shape(rail,null,edge,5.4,false);
  d.shape(rail,null,tone,near?2.68:1.96,false);
 }
 // Small open transverse jaws break the silhouette of an ordinary square
 // field; they are part of the actual locked stroke, never extra contacts.
 for(let z=from+1.21;z<a.reach-.22;z+=2.26){
  const chevron=[at(z,-w*.65),at(z+.37,0),at(z,w*.65)];
  d.shape(chevron,null,edge,4.1,false);
  d.shape(chevron,null,mid,1.74,false);
 }
}
