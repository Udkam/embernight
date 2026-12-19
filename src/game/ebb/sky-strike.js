import {ahead,areas,clamp,dist,inside,lineDist,PI,TAU} from '../land.js';
import {shotBlocked} from '../contact.js';
import {lowerMoves} from './cast.js';

const ink='#141423dc',ivory='#ffedd0';
export const spent=z=>z.hit||z.cut||z.t>=z.life||z.veiled>z.t;
export const skyMark=(room,z)=>room==='Umbra'?(z.kind==='umbra'||z.kind==='moon'):
 room==='Epicycle'&&['celestial','meridian','comet','mooringCast','skyShutter'].includes(z.kind);

// The common down pose is a hard switch. Ease out its fixed lean during
// the final beats so a bent combatant can stand back up without snapping.
export function easeSkyStance(e,root,m){
 const down=e.stagger?1:e.stun?.341:0;
 if(!down)return;
 root.rotation.x-=.379*down;
 root.position.y+=.115*down;
 m[e.model+'Body'].rotation.x-=.417*down;
 m[e.model+'Head'].rotation.x+=.417*.51*down;
}

// A lowered shoulder can drive a boot or the instrument's long hem
// under the boards even during hit-stop. Never move the actor
// in the simulation or flatten the existing airborne pivot.
export function settleSkyFeet(e,{parts:m,root}){
 if(!e.hp||e.phaseTime||e.gather>0)return;
 let low=Infinity;
 for(const tag of e.model==='Orrery'?['LegL','LegR','Body']:['LegL','LegR']){
  const limb=m[e.model+tag],v=limb.geometry.attributes.position;
  limb.updateWorldMatrix(true,false);
  const a=limb.matrixWorld.elements;
  for(let i=0;i<v.count;i++)
   low=Math.min(low,v.getX(i)*a[1]+v.getY(i)*a[5]+v.getZ(i)*a[9]+a[13]);
 }
 const gap=low-(e.floor||0);
 if(gap<.009)root.position.y+=.009-gap;
 else if(!e.pivot&&!e.z&&gap>.035)root.position.y-=gap-.035;
}

export function onSkyPath(s){
 const q=skyContact(s);
 return !!q?.start&&lineDist(s.p,q.start,q.end)<=q.r;
}

// Body contact uses a different tolerance from the field. The nose may
// stop immediately against a post and the target of skyFall can walk away.
export function skyContact(s){
 const moon=s.id==='Umbra';
 if(!s.fight||(!moon&&s.id!=='Epicycle'))return;
 const e=s.enemies.find(q=>q.hp&&q.model===(moon?'Eclipse':'Orrery')),a=e?.attack;
 if(!a||a.contact||a.stage==='recover'||e.phaseTime)return;
 const pad=s.p.r*.891;
 if(a.id==='skyDust'&&a.stage==='wind'&&!a.verbBeat)
  return {e,a,fan:lowerMoves.skyDust};
 if(a.id==='lunarBlast'||a.id==='skyFall'){
  return {e,a,center:a.origin,r:a.reach+pad*.67};
 }
 if(!a.locked||(a.id!=='lunarRush'&&a.id!=='skyPath'))return;
 const end=ahead(a.origin,a.a,a.reach),start=a.stage==='live'?e:a.origin;
 return {e,a,start,end,r:a.width+pad};
}

// Drop a reflection on a fixed mark. The fading stem shortens as the
// star descends, while the ground silhouette remains at the true centre.
export function starDescent(d,project,o,left,reduced,large=false){
 const t=clamp(left/(large?1.13:1.372)),rise=left<=0?0:reduced?.37:Math.sqrt(t);
 const u=large?.746:.359,h=(large?3.24:1.48)*rise;
 const ray=(i,p)=>project(ahead(o,i*PI/4,u*(i%2?.33:1)*p));
 const at=project(o),tip=project(o,h+.135);
 const points=Array.from({length:8},(_,i)=>ray(i,1.27-.61*rise));
 d.shape(points,'#110f20a3',left<=0?ivory:'#edb079bd',1.21);
 if(left<=0||reduced)return;
 d.segment(...at,...tip,'#140f21cc',3.52);
 d.segment(...at,...tip,large?'#ffb08c':'#eac894',1.29);
 const dx=(large?.22:.125),k=project(ahead(o,0,dx),h+.14);
 const j=project(ahead(o,PI,dx),h+.14),tail=project(o,h+dx*2.35);
 d.shape([tip,k,tail,j],ivory,ink,1.4);
}

// Project the leading strokes beyond the upper half of the cage, but
// never across a shield or off the deck. Use the same origin and radius
// as shotFan; the traveller's collision radius is unrelated to the shield.
export function skyDustRay(e,t,locked){
 const place=areas.Epicycle,launch=e.r*.591;
 const from={...ahead(e,t,launch),r:.287};
 const open=u=>{
  const p=ahead(e,t,u);
  return inside(place,p,-.06)&&!shotBlocked(place,from,p);
 };
 let hi=locked?5.11:4.46;
 if(!open(hi)){
  let lo=launch;
  for(let j=0;j<10;j++){
   const mid=(lo+hi)/2;
   if(open(mid))lo=mid;else hi=mid;
  }
  hi=lo;
 }
 if(hi<launch+.191)return null;
 return [ahead(e,t,Math.max(launch,hi-(locked?1.77:.851))),ahead(e,t,hi)];
}

export function paintSkyContact(d,q,project,reduced){
 const {a,start,end,r,center}=q,live=a.stage==='live';
 const hot=a.red?'#ff9577':a.cue?ivory:'#e6c995';
 const at=(o,angle,radius)=>project(ahead(o,angle,radius));
 const arc=(o,theta,span,n)=>Array.from({length:n+1},(_,i)=>at(o,theta+span*i/n,r));
 const line=(pts,c,w)=>{
  d.shape(pts,null,ink,w+2.35,false);d.shape(pts,null,c,w,false);
 };
 if(q.fan){
  // Small stitches at the launch end. Even the unlocked preview
  // follows the moving caster, never the old centre of the rings.
  const {shots,angle}=q.fan;
  for(let i=0;i<shots;i++){
   const t=a.a+(i-(shots-1)*.5)*angle;
   const ray=skyDustRay(q.e,t,a.locked);
   if(ray)line(ray.map(p=>project(p)),a.locked?ivory:'#f5ca90',a.locked?2.6:1.67);
  }
  return;
 }
 if(center){
  // The inner burst and any later satellite strikes have separate clocks.
  // Close the four cuts only on the locked impact, not while tracking.
  if(a.locked)line(arc(center,0,TAU,56),hot,live?2.9:1.82);
  if(a.locked&&a.id==='skyFall')starDescent(d,project,center,live?0:a.left,reduced,true);
  const k=reduced?.38:clamp(1-a.left/a.wind);
  for(let i=0;i<4;i++){
   const f=i*PI*.5+.26;
   if(!a.locked)line(arc(center,f-.29,.58,6),hot,1.64);
   const u=at(center,f,r-.41+.28*k);
   d.shape([at(center,f-.061,r),u,at(center,f+.061,r)],live?ivory:hot);
  }
  return;
 }
 const theta=a.a+PI*.5,n=dist(start,end);
 const outline=[...arc(start,theta,PI,14),...arc(end,theta+PI,PI,14)];
 line([...outline,outline[0]],hot,a.cue||live?2.53:1.65);
 if(n<.49)return;
 // The two horns close across an unblockable lunar rush. The star path
 // retains a single long point, with gold reserved for actual guard time.
 const p=ahead(start,a.a,Math.min(n*.64,1.62));
 if(a.red){
  for(const side of [-1,1]){
   const tip=ahead(p,theta,side*.137),root=ahead(p,theta,side*r*.73);
   line([at(root,a.a,-.42),project(root),at(tip,a.a,.285)],hot,1.76);
  }
 }else line([at(p,theta,-r*.41),at(p,a.a,.58),at(p,theta,r*.41)],hot,2.04);
}

// The missing part of the band is angular, whereas both lips extend
// radially by the foot tolerance. Leave the whole notch free of markers.
export function skyRing(d,z,a,circular,project,pad){
 if(spent(z))return;
 const ready=z.t>=z.wind,moon=z.kind==='moon',half=z.reach+pad;
 const from=a+z.gap,span=TAU-2*z.gap;
 const outer=circular(z.r+half,from,span,64),inner=circular(z.r-half,from,span,64);
 const band=[...outer,...inner.reverse()];
 const color=ready?ivory:moon?'#e4cddd':'#d0bc91';
 d.shape(band,ready?'#ea744c6d':moon?'#b9526045':'#b467443c',ink,3.9);
 d.shape(band,null,color,ready?2.33:1.5);
 const at=(t,r)=>project(ahead(z,t,r));
 for(const i of [-1,1]){
  const t=a+i*z.gap;
  const tip=at(t,z.r),top=at(t,z.r+half),toe=at(t,z.r-half);
  const bend=t+i*Math.min(.152,.72/z.r);
  d.shape([top,tip,at(bend,z.r+half*.78)],color);
  d.shape([toe,tip,at(bend,z.r-half*.78)],color);
 }
 if(!z.spin)return;
 // Static barbs identify counter-rotation even with motion reduced.
 const travel=Math.sign(z.spin);
 for(const k of [.14,.5,.86]){
  const t=from+k*span,back=t-.49*travel/z.r;
  d.shape([at(back,z.r-half*.45),at(t,z.r),at(back,z.r+half*.45)],null,color,1.73,false);
 }
}
