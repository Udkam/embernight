import {clamp,sin,dist} from '../land.js';
import {pierBell,pierMeet,pierAnchor,pierTurn,pierQuiet} from './pier-watch-layout.js';
import {pierPressure} from './pier-watch.js';
import {skiffLatch,skiffReady} from './medicine-skiff.js';
import {thresholdOpening,trimTownCanopy} from './town-clearance.js';
import {bronzeGong} from './pier-pigment.js';

// A knee-high brass parapet on the old South mesh crossed the new gangway
// mouth. Retain the lit post to its left, and swap only the rail section.
export function skiffRail(south){
 let pieces,opened=false;
 return s=>{
  const open=!!(skiffReady(s)||s.tide?.chronicle?.modern&&s.tide.pressure?.result&&s.tide.ledger?.pier);
  if(!south||open===opened)return;
  if(!pieces){
   pieces=[];
   const q=skiffLatch,mask=thresholdOpening(q.left,q.y-.136,q.right,q.y+.136,.008,.54);
   south.updateWorldMatrix(true,true);
   south.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const closed=mesh.geometry;
    if(trimTownCanopy(mesh,[mask]))pieces.push({mesh,closed,open:mesh.geometry});
   });
  }
  for(const p of pieces)p.mesh.geometry=open?p.open:p.closed;
  opened=open;
 };
}

export function mountPierWatch(scene,parts){
  const lowerRail=skiffRail(parts.South);
  const frame=parts.PierWatchGong.clone(true);
  bronzeGong(frame);
  const swing=frame.getObjectByName('PierWatchGongSwing');
  frame.visible=false;scene.add(frame);
  return (s,t,f,lights)=>{
    lowerRail(s);
    const bell=pierBell(s);
    const shown=pierMeet(s)&&!s.cut&&!f.wardrobe&&f.mode!=='title'&&bell?.hp;
    frame.visible=!!shown;
    if(!shown)return;
    const pos=bell,progress=pierPressure(s,bell);
    frame.position.set(pos.x,.013,pos.y);
    const read=f.reduced?0:progress.draw,beat=progress.phase==='sound'?1-progress.front:0;
    swing.rotation.z=f.reduced?0:
      .112*read+.301*beat*sin(t*9.411)-.227*clamp((bell?.flash||0)/.144);
    swing.rotation.x=.207*read-.288*beat;
    if(bell?.hp&&dist(s.p,bell)<15){
      lights?.unshift({x:pos.x,y:pos.y,z:1.779,w:1.15+progress.draw*.78+Math.max(0,beat)*.33});
    }
  };
}

// These two signals sit inside the deck, so there is no implied upright
// obstacle. A failed defence still lights only the northern channel.
export function pierChannels(piece){
 const channels=[pierTurn,pierQuiet].map((p,i)=>{
  const at=(q,w)=>[p.x+(i?-.226:.404)*q+w,p.y+q];
  const rim=(w,k)=>[at(-.881*k,0),at(-.49*k,-w),at(.683*k,-w),at(.846*k,0),
   at(.683*k,w),at(-.49*k,w)];
  const name=i?'NorthRib':'TurnRib';
  const bed=piece(name,b=>{
   b.cap(rim(.284,1),.041,'453225');
   b.cap(rim(.188,.88),.054,'211f1e');
   for(const side of [-1,1]){
    b.line(at(-.51,side*.223),at(.653,side*.223),.063,.072,'855934');
    b.line(at(-.851,0),at(-.51,side*.223),.053,.07,'855934');
   }
   b.line(at(.41,-.28),at(.41,.28),.184,.083,'7b502e');
  });
  const lens=piece(name+'Lit',b=>{
   b.line(at(-.52,0),at(.32,0),.267,.069,'de8e31',.572);
   b.line(at(-.539,0),at(.32,0),.067,.083,'ffdb74',.856);
  });
  return {p,bed,lens};
 });
 return (s,f,lights)=>{
  const show=!!(pierMeet(s)&&!s.cut&&!f.wardrobe&&f.mode!=='title');
  for(const [i,{p,bed,lens}] of channels.entries()){
   const lit=show&&(s.tide.ledger.pier==='won'||i===1&&s.tide.ledger.pier==='lost');
   bed(show);lens(lit);
   if(lit&&dist(s.p,p)<16)lights.unshift({x:p.x,y:p.y,z:.174,w:i===0?1.19:1.62});
  }
 };
}
