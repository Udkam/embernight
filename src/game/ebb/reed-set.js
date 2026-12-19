import {huntBoss} from './reed-hunt.js';
import {figure,sleevePair} from './pole-star-tailor.js';
import {ahead,direction,dist,TAU,PI} from '../land.js';

const cut=(x,z,w,d)=>[[x-w*.61,z-d],[x+w*.61,z-d],[x+w,z-d*.48],[x+w,z+d*.48],
 [x+w*.61,z+d],[x-w*.61,z+d],[x-w,z+d*.48],[x-w,z-d*.48]];
function clay(b,loop,lo,hi,c,lit=0){
 b.cap(loop,hi,c,lit);
 loop.forEach((q,i)=>b.side(q,loop[(i+1)%loop.length],lo,hi,c,1,lit));
}
export function reedActor(T,batch,mat){
 const {root,front,coat}=figure(T,huntBoss,'ReedCoat');
 const b=batch(),top=cut(0,.023,.49,.32),feet=cut(0,.13,.72,.431);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  const hem=k=>[feet[k][0],.49+Math.abs(k-1)*.021,feet[k][1]];
  const neck=k=>[top[k][0],1.71,top[k][1]];
  b.facet([hem(i),neck(i),neck(j),hem(j)],i===0?'315551':i%2?'273d3c':'224643',false);
  // Long, uneven river-reed fringe across the back. Leave the arms,
  // hands and the brighter working edge of the pole unobstructed.
  if(i>1&&i<7)for(let strand=0;strand<4;strand++){
   const edge=t=>[(1-t)*top[i][0]+t*top[j][0],1.67,(1-t)*top[i][1]+t*top[j][1]];
   const u=(strand+.5)/4,h=1.04+.139*Math.sin(i*7.21+strand*2.163);
   const end=[1.21*((1-u)*feet[i][0]+u*feet[j][0]),h,1.19*((1-u)*feet[i][1]+u*feet[j][1])+.07];
   b.facet([edge(strand/4),edge((strand+1)/4),end],strand%2?'866334':'97774b',false);
  }
 }
 clay(b,cut(0,.065,.612,.374),.955,1.061,'462c21');
 clay(b,cut(.058,-.342,.137,.034),.961,1.077,'c3934a');
 clay(b,cut(0,-.011,.41,.346),1.626,1.785,'bf8442');
 clay(b,cut(0,-.14,.268,.219),1.766,2.15,'172927');
 for(const k of [-1,1])clay(b,cut(k*.115,-.352,.063,.036),1.869,1.94,'f0d896',.14);
 const brim=Array.from({length:16},(_,i)=>[.815*Math.cos(i*PI/8),-.048+.679*Math.sin(i*PI/8)]);
 const crown=[.043,2.557,.052];
 for(let i=0;i<brim.length;i++){
  const p=brim[i],q=brim[(i+1)%brim.length];
  const edge=([x,z])=>[x,2.122+.093*z,z];
  const lower=([x,z])=>[x,2.047+.093*z,z];
  b.facet([edge(p),edge(q),crown],i%2?'ae7c3d':'97642f',true);
  b.facet([edge(p),edge(q),lower(q),lower(p)],'4c3423',false);
  if(i%2===0)b.facet([edge(p),edge([p[0]+.037,p[1]+.028]),[.044,2.57,.052]],'f0c16c',true);
 }
 clay(b,cut(.04,.049,.159,.151),2.496,2.582,'725029');
 const shell=b.bake(mat);shell.name=huntBoss+'Body';shell.position.y=-.74;coat.add(shell);
 for(let i=0;i<2;i++){
  const p=batch();clay(p,cut(0,-.046,.14,.157),-.58,.032,'2c3335');
  clay(p,cut(0,-.126,.164,.243),-.642,-.489,'362720');
  clay(p,cut(0,-.075,.149,.172),-.414,-.369,'93754e');
  const joint=new T.Group();joint.name='ReedFoot'+i;joint.position.set(i*.509-.255,.66,.064);
  joint.add(p.bake(mat));front.add(joint);
 }
 sleevePair(T,batch,mat,front,'Reed','284944','b7823f','392c21');
 const oar=batch();clay(oar,cut(0,-.495,.068,1.36),-.067,.07,'845128');
 oar.line([0,.758],[0,-1.59],.057,.072,'e4ba70');
 for(const z of [.758,-.227,-.833,-1.545])clay(oar,cut(0,z,.086,.059),-.082,.089,'4f321e');
 clay(oar,cut(0,-1.834,.156,.316),-.074,.089,'245954');
 oar.cap([[-.148,-1.93],[-.087,-2.15],[.087,-2.15],[.148,-1.93]],.092,'e2bd71',.067);
 oar.line([0,-1.59],[0,-2.08],.057,.096,'afc4a0');
 const pole=new T.Group();pole.name='ReedPole';pole.position.set(.54,1.37,.015);pole.add(oar.bake(mat));front.add(pole);
 return root;
}

export function reedTrace(d,s,project){
 const q=s.fight?.reedHunt;
 if(!q?.hidden)return;
 const last=q.trail.at(-1);
 for(const [i,p] of q.trail.entries()){
  if(s.fight.timer-p.at>1.75||i===0)continue;
  const prev=q.trail[i-1],a=direction(prev,p),head=p===last;
  const f=project(ahead(p,a,.165),.079),l=project(ahead(p,a+PI*.74,.332),.079),r=project(ahead(p,a-PI*.74,.332),.079);
  d.shape([l,f,r],null,head?'#1b3544':'#22383acd',head?6.21:4.12,false);
  d.shape([l,f,r],null,head?'#fff2ce':'#c7e6da',head?2.82:1.36,false);
 }
 if(q.cast){
   const edge=Array.from({length:8},(_,i)=>project(ahead(q.cast,i*TAU/8,.73),.15));
   d.shape(edge,'#132d39b6','#ffcc91',2.1);
 }
}

export function mountReedBed(batch,mat){
 const b=batch();
 // One shallow channel separates wet silt from the old revetment. No
 // props along the trace lane: the actual marks must remain legible.
 const route=[[-19,-1.9],[-12,-1.32],[-3,-2.17],[4,-1.46],[12,-.42],[19,.35]];
 for(let j=1;j<route.length;j++){
   const a=route[j-1],z=route[j];
   b.line(a,z,2.7,.026,'385459',.041);
   b.line([a[0],a[1]-1.47],[z[0],z[1]-1.47],.05,.045,'aeb9a4',.053);
   for(let k=0;k<4;k++){
     const t=(k+.32)/4,x=a[0]+(z[0]-a[0])*t,y=a[1]+(z[1]-a[1])*t;
     b.line([x-.196,y],[x+.271,y+.12],.038,.054,'758f8c');
   }
 }
 for(const side of [-1,1])for(const pillar of [-12.2,-8,1.6,6.34,11.3]){
   const bank=side*(12.66+(.1*Math.cos(pillar)));
   for(let k=0;k<6;k++){
     const seed=Math.sin(pillar*18.4+k*19+side),along=pillar+(k-3)*.32+.13*seed,z=bank+(k%3)*.16*side;
     const ht=.74+.52*Math.abs(seed),top=along+seed*.47;
     b.facet([[along-.046,-.43,z],[along+.044,-.43,z],[top,ht,z+.28*side]],'6f7756',false);
     b.facet([[top-.027,ht-.54,z],[top,ht,z+.28*side],[top+seed*.54,ht-.15,z+side*.52]],'a49b6a',false);
   }
 }
 return b.bake(mat);
}
