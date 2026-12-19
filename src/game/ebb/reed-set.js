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

export function reedTrace(d,s,project,reduced=false){
 const q=s.fight?.reedHunt;
 if(!q?.hidden)return;
 const last=q.trail.at(-1),clock=s.fight.timer;
 for(const [i,p] of q.trail.entries()){
  const age=clock-p.at;
  if(age>1.75||i===0)continue;
  const prev=q.trail[i-1],a=direction(prev,p),head=p===last&&age<.49;
  const strong=head&&!q.cast&&clock>=q.until-2.87;
  const span=.25+.19*(reduced?.52:age),white=Math.max(.18,1-age*.532);
  for(const k of [-1,1]){
    const pt=(x,v)=>project(ahead(ahead(p,a,x),a+k*PI*.5,v),.044);
    const tip=head?.157:.115;
    const wave=[pt(tip,.007),pt(tip*.79,span*.46),pt(-.052,span*.83),pt(-.32,span),pt(-.39,span+.03)];
    d.shape(wave,null,`rgba(10,35,38,${white*.82})`,head?5:3.14,false);
    d.shape(wave,null,strong?'#fff4cd':`rgba(194,232,219,${white})`,strong?2.74:head?1.94:1.52,false);
    if(strong)d.shape([pt(.25,.044),pt(.199,.17),pt(.061,.276)],null,'#fff9d8',1.7,false);
  }
 }
 if(q.cast){
   // An afterimage drifts on the surface for exactly the paid window.
   // Keep its origin and shrink only the reflected amber light.
   const life=Math.min(1,(q.cast.until-clock)/2.21),f=life*TAU;
   for(let j=0;j<4;j++){
     const half=.104+(j===1?.25:.18)*life;
     const drop=j*.108-.122;
     const pt=side=>project({x:q.cast.x+side*half,y:q.cast.y+drop},.04);
     d.shape([pt(-1),pt(1)],null,j===1?'#fff4ba':'#bc8655',2.8-.26*j,false);
   }
   const arc=(a,n,r)=>Array.from({length:23},(_,i)=>project(ahead(q.cast,a+n*i/22,r),.066));
   d.shape(arc(-1.57,TAU,.763),null,'#101e20c9',4.22,false);
   d.shape(arc(-1.57,f,.763),null,'#ffd585',2.43,false);
   for(const a of [-.3,2.84])d.shape(arc(a,.91,.892+.225*(1-life)),null,'#baba97a6',1.52,false);
 }
}

export {mountReedBed} from './reed-margin.js';
