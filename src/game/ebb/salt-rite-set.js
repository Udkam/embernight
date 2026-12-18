import {puzzle,ritePosts} from './lantern-rite.js';

export const saltRiteRoom='Snowdrift';

// Keep the existing large border artwork. These are the physical seatings
// of the three interactable marks, projected from the same surveyed points.
export function saltRiteMesh(base,live,o){
 return ritePosts(o.id).map((post,k)=>{
  const x=post.x-o.x,y=post.y-o.y,p=(u,v)=>[x+u,y+v];
  const rim=[p(-.76,-.42),p(-.42,-.73),p(.41,-.73),p(.73,-.41),p(.76,.37),p(.40,.70),p(-.37,.71),p(-.74,.37)];
  base.cap(rim,.054,'435967',0,.96);
  base.cap(rim.map(([u,v])=>[x+(u-x)*.87,y+(v-y)*.87]),.064,'5d727a',0,.98);
  base.line(p(-.55,.45),p(.53,.45),.06,.071,'9aa7a1',.16);
  for(let i=0;i<=k;i++){
   const u=(i-k*.5)*.264;
   base.line(p(u-.06,-.30),p(u+.04,.26),.108,.073,'263d42',.35);
   live[k].line(p(u-.06,-.30),p(u+.04,.26),.077,.079,post.colour.slice(1),.58);
  }
  return post;
 });
}

export function mountSaltRite(o,group,batch,mat){
 if(o.id!==saltRiteRoom)return ()=>{};
 const etched=batch(),lit=[batch(),batch(),batch()];
 saltRiteMesh(etched,lit,o);
 const cuts=lit.map(b=>b.bake(mat));
 group.add(etched.bake(mat),...cuts);
 return s=>{
  const verse=s.id===o.id&&!s.fight?puzzle(s):null;
  const pressed=verse?.order.slice(0,verse.step)||[];
  for(let i=0;i<cuts.length;i++)cuts[i].visible=pressed.includes(i);
 };
}

export function mountSaltObstruction(group,batch,mat,x,y,r){
 // Same three old obstacle circles, but dark anchored ice bollards rather
 // than three identically lit red objects which never took input.
 const b=batch();
 b.stone([x,y],r*.92,.57,'5c717b',false,'405963');
 b.stone([x,y],r*.51,.65,'7a8f94',false,'4f636b');
 group.add(b.bake(mat));
}
