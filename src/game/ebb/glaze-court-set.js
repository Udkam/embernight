import {glazeTracks,glazeTemperature} from './glaze-court.js';
import {carpentry,frame} from './festival-joinery.js';
import {earBreak} from './porcelain-forms.js';

// Step one shows the bare sides and both ends. Step two fills the
// whole dangerous rectangle. Neither fills a pixel of the real break.
// No painted arrows ask a player to run along the channel.
function firing(b,r,active){
 const {face}=carpentry(b);
 const at=(u,v,h=.121)=>[u,h,r*v];
 const band=(x,z,a,v,c,lit,h)=>face([at(x,a,h),at(z,a,h),at(z,v,h),at(x,v,h)],c,lit);
 for(const side of [-1,1]){
  band(0,1,side,side*.851,active?'ffd29a':'d09556',active?.45:.205);
  band(0,1,side*.849,side*.718,active?'cb682e':'513426',active?.236:0);
 }
 for(const [a,z] of [[0,.029],[.971,1]])band(a,z,-.72,.72,'e6aa60',.307);
 if(active){
  band(.029,.971,-.72,.72,'be532c',.282);
  for(let j=0;j<23;j++){
   const a=.029+.942*j/23,z=.029+.942*(j+1)/23;
   const lip=(t,k)=>at(t,.139*Math.sin(t*13.22)+k*(.416+.119*Math.cos(t*35.3)),.125);
   face([lip(a,-1),lip(z,-1),lip(z,1),lip(a,1)],'f29740',.394);
  }
 }
}

export function mountGlazeCourt(o,put,batch,group,mat){
 if(o.id!=='Vitrify')return ()=>{};
 const shows=[],seats=[];
 // The old porcelain print belongs under the channel. Let the raised
 // pieces keep their own pigment even in the light of the boss court.
 const stone=(...args)=>{
  const set=put(...args);
  set.traverse(q=>{if(q.isMesh)q.material=mat;});
  return set;
 };
 const marker=(name,paint)=>{
  const b=batch();paint(b);
  const m=b.bake(mat);m.name=name;m.visible=false;group.add(m);return m;
 };
 for(const tr of glazeTracks){
   stone('KilnColdStone66',tr.gap.x-o.x,tr.gap.y-o.y,1,-tr.turn,.009);
   const ring=marker('ColdBreak'+tr.i,b=>earBreak(b,frame(tr.gap.x-o.x,.103,tr.gap.y-o.y,tr.turn),.331));
   seats.push(ring);
   for(const half of tr.seg){
     const p=half.point;
     const tile=stone('KilnGlazeTrack66',p.x-o.x,p.y-o.y,1,-half.a,.006);
     tile.scale.x=half.reach;
     tile.getObjectByName('KilnAmberStage66').visible=false;
     const heat=tile.getObjectByName('KilnGlazingHeat66');
     heat.position.y+=.121;
     const outlines=[false,true].map(active=>{
      const m=marker((active?'HotGlaze':'WarmGlaze')+half.i+'-'+half.k,b=>firing(b,half.r,active));
      m.position.set(p.x-o.x,0,p.y-o.y);m.rotation.y=-half.a;m.scale.x=half.reach;
      return m;
     });
     shows.push({half,heat,outlines});
   }
 }
 return s=>{
   for(const q of seats)q.visible=false;
   for(const {half,heat,outlines} of shows){
     const level=s.id===o.id?glazeTemperature(s,half.i,half.k):0;
     outlines[0].visible=level===1;
     outlines[1].visible=heat.visible=level===2;
     if(level)seats[half.i].visible=true;
   }
 };
}
