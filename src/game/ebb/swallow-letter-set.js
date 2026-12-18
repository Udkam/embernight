import * as T from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {swallowLetterRoom,swallowLetterTime,swallowLetterMotion,swallowLetterRack} from './swallow-letter.js';

export function mountSwallowLetter(o,note,batch,mat,court){
 if(o.id!==swallowLetterRoom||!note)return {draw:()=>{},inspect:()=>null};
 const [x,z]=swallowLetterRack,from={x:x-.25,z:z-.26},to={x:note.x-o.x,z:note.y-o.y};
 const wood=batch();
 const at=(u,v,h)=>[u,h,v];
 const closed=(x,z,w,d,h,y,colour)=>{
  const q=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+u,z+v]);
  wood.facet(q.map(([a,b])=>at(a,b,y+h)),colour,true,0,.87);
  wood.facet(q.toReversed().map(([a,b])=>at(a,b,y)),colour,false,0,.73);
  for(let i=0;i<4;i++){
   const [a,b]=q[i],[c,d]=q[(i+1)%4];
   wood.facet([at(a,b,y),at(c,d,y),at(c,d,y+h),at(a,b,y+h)],colour,false,0,.86);
  }
 };
 for(const x of [-.306,.306]){
  closed(x,0,.056,.136,1.02,.02,'69534d');
  closed(x,.219,.049,.049,.86,.192,'4a4648');
 }
 closed(0,.008,.39,.26,.073,.956,'9b7864');
 closed(0,.225,.39,.038,.38,1.013,'775d55');
 closed(0,.007,.44,.268,.055,1.397,'56484b');
 closed(0,.22,.157,.046,.085,1.18,'9d774f');
 const post=new T.Group();post.position.set(x,.012,z);post.rotation.y=-.38;post.name='TwoWayLetterRack189';post.add(wood.bake(mat));court.add(post);
 const datum=batch();
 datum.facet([[to.x-.53,.035,to.z-.39],[to.x+.53,.035,to.z-.39],[to.x+.53,.035,to.z+.39],[to.x-.53,.035,to.z+.39]],'65717b',true,0,.83);
 court.add(datum.bake(mat));
 const paper=new T.Group(),folds=[];
 paper.name='ReturningSwallowLetter189';
 for(const k of [-1,1]){
  const d=batch(),w=.39,h=.26;
  const q=[[0,0,-h],[k*w,0,-h*.91],[k*(w-.064),0,h],[0,0,h*.83]];
  d.facet(k>0?q:q.toReversed(),k>0?'dbc9a0':'eee0ba',true,0,.91);
  d.facet(k<0?q:q.toReversed(),'968475',false,0,.83);
  // Marks embedded in the paper mesh, not text overlays or a glowing quest dot.
  for(let i=0;i<3;i++){
   const z=-.126+i*.085,v=(.14+(i===1?.078:0))*k;
   d.facet([[k*.047,.003,z],[v,.003,z],[v,.003,z+.012],[k*.047,.003,z+.012]],'5b4b4f',true,0,.91);
  }
  const pane=new T.Group();pane.add(d.bake(mat));paper.add(pane);folds.push([pane,k]);
 }
 court.add(paper);
 let seen=null,begin=null,game=null,pose=null;
 return {inspect:()=>pose,draw(s,frame){
  const here=s.id===o.id,won=finished(s,o.id),read=!!s.tide.arc?.readings?.includes(o.id);
  if(!here||game!==s){seen=null;begin=null;game=s;}
  if(here&&won&&seen===false&&read)begin=s.now;
  if(here)seen=read;
  if(begin!=null&&s.now-begin>=swallowLetterTime-.014)begin=null;
  const age=begin==null?null:s.now-begin,reduced=!!frame.reduced;
  const active=swallowLetterMotion(age,reduced);
  let feed=active?.feed??(read?1:0),crease=active?.crease??(read?.03:.53);
  const x=from.x+(to.x-from.x)*feed,z=from.z+(to.z-from.z)*feed;
  const y=1.05-(1.003*feed)+(active?.lift||0);
  // While the original encounter is happening, the stand is plain scenery.
  paper.visible=won&&!(here&&s.fight);
  paper.position.set(x,y,z);paper.rotation.y=.27-feed*.48;
  for(const [pane,k] of folds)pane.rotation.z=k*crease;
  pose={active:active!=null,age,read,feed,crease,pos:[x,y,z],visible:paper.visible,reduced,
    post:post.position.toArray()};
 }};
}
