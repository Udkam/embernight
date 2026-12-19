import {flueMouths,flueRelease} from './flue-floor.js';
import {hearthHit} from './duet.js';
import {clamp} from '../land.js';
import {carpentry} from './festival-joinery.js';

// A caught charge forces the two shutters apart. Pale fly ash spills
// away from the actual point of impact, below the combatants' torsos.
// Its phase is reconstructed from the stun on the existing attack, so
// loading a game in the middle of the release cannot start a new puff.
function exhaust(batch,group,mat){
 const b=batch(),{face}=carpentry(b);
 for(let k=0;k<7;k++){
  const d=k/6-.5,reach=.418+.109*Math.cos(k*2.179);
  const tip=(t,w)=>[t*reach,d*.103*Math.sin(t*3.78),d*(.53+t*.82)+w*.051];
  face([tip(0,0),tip(.31,-.69),tip(.97,0),tip(.49,.8)],k%3?'e2cc91':'92aaa5',.159);
  face([tip(.24,0),tip(.46,0),[.513*reach,.087,d],tip(.59,0)],'acaaa0',.126);
 }
 const first=b.bake(mat),second=first.clone();
 first.name='FlueAshNear';second.name='FlueAshFar';
 group.add(first,second);
 const bursts=[first,second];
 return (shot,still)=>{
  for(let i=0;i<bursts.length;i++){
   const mesh=bursts[i],t=shot?shot.age-i*.164:-1;
   mesh.visible=!still&&t>=0&&t<=.524;
   if(!mesh.visible)continue;
   const [x,z]=flueMouths[shot.mouth],a=shot.axis+(i?.183:-.127);
   const r=.266+t*1.296,height=.277+t*(2.574-4.905*t),size=.22+.74*Math.sin(t*5.98);
   mesh.position.set(x+r*Math.cos(a),height,z+r*Math.sin(a));
   mesh.rotation.y=-a;
   mesh.scale.set(size,size,size);
  }
 };
}

export function mountFlueFloor(o,put,batch,group,mat){
 if(o.id!=='Flue')return ()=>{};
 const puff=exhaust(batch,group,mat);
 const vents=flueMouths.map(([x,z,yaw])=>{
   const found=put('FlueMouth62',x,z,1,yaw,0);
   found.traverse(q=>{if(q.isMesh)q.material=mat;});
   const warm=found.getObjectByName('FluePressureLight62');
   const lids=['Near','Far'].map(k=>{
     const mesh=found.getObjectByName('FlueShutter'+k+'62');
     return {mesh,z:mesh.position.z,y:mesh.position.y,d:Math.sign(mesh.position.z)||1};
   });
   return {warm,lids};
 });
 return (s,frame)=>{
   const intro=s.id===o.id?frame?.flueAct:null;
   const q=s.id===o.id?s.fight?.furnace:null;
   const ox=q?s.enemies.find(e=>e.hp&&e.model==='KilnOx'):null;
   const a=ox?.attack,owned=a?.id==='oxrun';
   const shot=flueRelease(s,o);
   puff(shot,frame?.reduced);
   for(const [i,{warm,lids}] of vents.entries()){
     const live=owned&&q?.mouth===i,locked=live&&!!a.locked;
     const aimed=live&&(locked?!!a.caught:hearthHit(ox,a.a,a.reach||14.45,q)!=null);
     const show=intro?.mouth.mouth===i?intro.heat:0;
     const pressure=shot?.mouth===i?(frame?.reduced?.68:1-clamp((shot.age-.163)/.727)):0;
     const part=live?locked?(aimed?1:.217):aimed?.681:.326:Math.max(show,pressure);
     const pulse=aimed&&!locked&&!frame?.reduced?.051*Math.sin((1-clamp(a.left/1.673))*Math.PI):0;
     warm.visible=!!live||show>.33;
     for(const {mesh,y,z,d} of lids){
       mesh.position.set(mesh.position.x,y+.028*part,z+d*(.289*part+.037*pulse));
       mesh.rotation.x=d*(part*.258+pulse);
     }
   }
 };
}
