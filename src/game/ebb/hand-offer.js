import {clamp,direction,dist,mix} from '../land.js';

// Only deliveries that can be completed by the normal interaction. The
// animation never drives the interaction, time, inventory or checkpoint.
const places={Epicycle:'boat',Umbra:'letter',Haven:'lid'};
const gestures=new WeakMap(),samples=new WeakMap();
const ease=n=>{const p=clamp(n);return p*p*(3-2*p);};
// The old market has no hinged lid; in the late market it is already up.
const closedLid=s=>s.tide?.chronicle?.modern&&!s.tide.arc?.chapter;
const valid=(s,g)=>g&&s.id===g.room&&s.p===g.player&&s.now>=g.at;
const free=s=>s.run&&!s.cut&&!s.fight&&!s.death&&!s.ending&&!s.countdown&&!s.tide?.relaying&&
 !s.p.swing&&!s.p.charge&&!s.p.dodge&&!s.p.guard&&!s.p.hurt&&!(s.p.z>.01);

export function beginOffer(s,kind,point){
 if(kind!==places[s.id]||!point||kind==='lid'&&!closedLid(s))return;
 gestures.set(s,{room:s.id,player:s.p,kind,point:{...point},at:s.now,drawn:false});
 samples.delete(s);
}

function opened(s,g){
 const m=s.panel;
 if(m?.type!=='talk')return false;
 return g.kind==='lid'?m.items.some(it=>it.key==='receipt'||it.key==='counter'):
  m.leaf?.scene==='letter'&&m.leaf.id===g.room;
}
// An immediate talk panel can freeze the previously drawn world at the
// very same tick. Request one fresh pose, never a second live clock.
export function offerPending(s){
 const g=gestures.get(s);
 return !!(valid(s,g)&&!g.drawn&&s.now===g.at&&free(s)&&opened(s,g));
}

export function handOffer(s){
 const q=samples.get(s);
 return q&&q.time===s.now&&q.room===s.id&&q.player===s.p&&free(s)?q.pose:null;
}

function motion(s,signals){
 const kind=places[s.id],g=gestures.get(s);
 if(!kind||!s.tide||!free(s)){
  gestures.delete(s);return null;
 }
 if(valid(s,g)){
  const age=s.now-g.at;
  if(age<.98){
   if(s.panel&&!opened(s,g))return null;
   g.drawn=true;
   // Each of the three confirmations opens the sheet immediately. Even
   // if it closes between two rendered frames the pickup already landed.
   const t=Math.max(.28,age);
   return {kind,point:g.point,confirmed:true,phase:t/.98,
    reach:1-ease((t-.67)/.31)};
  }
  // A reusable lid is still a valid signal after closing the menu.
  // Finish lowering the arm before offering it again on another visit.
  if(kind==='lid'&&dist(s.p,g.point)<=3.08)return null;
 }
 if(g)gestures.delete(s);
 if(s.panel||kind==='lid'&&!closedLid(s))return null;
 const q=signals(s);
 if(q?.id!==(kind==='lid'?'stall':'letter'))return null;
 const d=dist(s.p,q.pos),near=ease(((kind==='lid'?3.08:1.969)-d)/.91);
 return {kind,point:q.pos,confirmed:false,phase:0,reach:.42*near};
}

function tilt(o,t,x,y,z){
 const r=o.rotation;
 r.set(mix(r.x,x,t),mix(r.y,y,t),mix(r.z,z,t),r.order);
}

export function poseOffer(s,hero,frame,place,signals){
 samples.delete(s);
 if(frame.mode!=='play'||!hero.root.visible||frame.wardrobe||frame.river||frame.home)return;
 const v=motion(s,signals);
 if(!v)return;
 const m=hero.parts,p=s.p,{kind,point,reach}=v;
 // A note is below the knee. A small boat sits level and a serving
 // gesture rises above the rim. The boots and the actual aim stay put.
 const lid=kind==='lid',page=kind==='letter';
 // Once the object is in hand the gaze travels with it. Looking back at
 // its old socket would snap the wrist when passing the rear meridian.
 const turn=v.confirmed?0:Math.sin(p.a-direction(p,point))*ease(dist(p,point)/.77);
 // End-on views put the mast behind the headdress. Bring the upper arm
 // out on the carrying side; in profile leave the boat ahead of the cuff.
 const endOn=Math.abs(Math.sin(p.a+(frame.theta||0)));
 const spread=page?0:lid?ease((endOn-.12)/.54):ease((endOn-.18)/.7);
 const work=frame.reduced?reach*.73:reach;
 const fold=ease(reach/.72);
 tilt(m.Mantle,work,page?.442:lid?.124:.218,turn*.54+.139-.079*spread,page?-.149:-.073);
 tilt(m.Visor,work,page?.104:lid?-.189:.042,turn*.414-.084-.21*spread,.051);
 tilt(m.ArmL,reach,page?-.74:lid?-1.471+.211*spread:-1.198+.288*spread,
  .12+turn*.33-(lid?1.56:1.14)*spread,lid?-.332:-.155-.365*spread);
 // Roll the blade past the outside elbow instead of hiding it. The
 // hand and bright cutting edge remain on their authored grip.
 tilt(m.ArmR,fold,.392,.192,.228);
 tilt(m.Moonblade,fold,.58,2.49,-.319);
 m.ArmL.updateWorldMatrix(true,false);
 // Centre of the blue bead set into the actual copper palm disc.
 const palm=place(m.ArmL,-.101,-.343+.074*Math.cos(.54),.34+.074*Math.sin(.54));
 samples.set(s,{time:s.now,room:s.id,player:p,pose:{...v,palm}});
}
