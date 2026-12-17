import {huntBoss} from './reed-hunt.js';
import {ahead,direction,dist,TAU,PI} from '../land.js';

const cut=(x,z,w,d)=>[[x-w*.61,z-d],[x+w*.61,z-d],[x+w,z-d*.48],[x+w,z+d*.48],
 [x+w*.61,z+d],[x-w*.61,z+d],[x-w,z+d*.48],[x-w,z-d*.48]];
function clay(b,loop,lo,hi,c,lit=0){
 b.cap(loop,hi,c,lit);
 loop.forEach((q,i)=>b.side(q,loop[(i+1)%loop.length],lo,hi,c,1,lit));
}
export function reedActor(T,batch,mat){
 const root=new T.Group();root.name=huntBoss;
 const coat=new T.Group();coat.name='ReedCoat';root.add(coat);
 const b=batch(),top=cut(0,.023,.52,.32),feet=cut(0,.18,.81,.46);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  b.facet([[feet[i][0],.56,feet[i][1]],[feet[j][0],.56,feet[j][1]],
    [top[j][0],1.71,top[j][1]],[top[i][0],1.71,top[i][1]]],i===1||i===3?'776650':'364845',false);
 }
 clay(b,cut(0,0,.42,.314),1.68,1.82,'877759');
 clay(b,cut(0,-.14,.268,.203),1.83,2.15,'bbb3a0');
 const brim=cut(0,-.088,.67,.53),crown=[.075,2.53,.08];
 for(let i=0;i<8;i++){
  const p=brim[i],q=brim[(i+1)%8];
  b.facet([[p[0],2.13,p[1]],[q[0],2.13,q[1]],crown],i%2?'7e775f':'aa936d',true);
 }
 const shell=b.bake(mat);shell.name=huntBoss+'Body';coat.add(shell);
 for(let i=0;i<2;i++){
  const p=batch();clay(p,cut(0,-.046,.147,.222),-.62,.032,'2c3335');
  const joint=new T.Group();joint.name='ReedFoot'+i;joint.position.set(i*.509-.255,.66,.064);
  joint.add(p.bake(mat));root.add(joint);
 }
 const oar=batch();clay(oar,cut(0,-.51,.043,1.34),-.038,.038,'b1a789');
 clay(oar,cut(0,-1.83,.119,.32),-.037,.038,'4e796f',.052);
 const pole=new T.Group();pole.name='ReedPole';pole.position.set(.54,1.37,.015);pole.add(oar.bake(mat));coat.add(pole);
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
