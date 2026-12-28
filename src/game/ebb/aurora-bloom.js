import {cos,sin,TAU,PI,clamp,ahead,dist,direction,wrap,lineFree} from '../land.js';
import {moves} from '../catalog.js';
import {penAngle,strokePadding} from './strokes.js';
import {counterTarget} from '../tide/undertow.js';
import {graftCuttable,graftKind} from './grafted-bud.js';
import {emptySweepAge} from './spring-pruner-opening.js';

export const orchardRoom='Aurora';
const {min,max,pow,abs}=Math;
export const petals=(z,a)=>z.r*(.152+.848*pow(abs(cos(a*z.lobes*.5)),1.58));
const orchardFlower=z=>z?.kind==='flower'&&z.lobes>=5;
export const orchardBloom=z=>orchardFlower(z)&&!z.cut&&z.t<z.life;
export const orchardSap=(z,t)=>{
  const root=z.hole+(z.r-z.hole)*.221;
  // Keep the same metre of headroom at the tip with either aperture.
  return root+(z.r-1-root)*clamp(t);
};

// A rotating petal can enter the gap before the reply lands. Fold the
// upcoming arc onto the closest lobe, including a tip between samples.
function petalAtFeet(z,p){
 if(!orchardFlower(z))return true;
 const r=dist(z,p),pad=strokePadding(p);
 if(r+pad<z.hole||r>z.r+pad)return false;
 const span=min(.36,z.life-z.t)-max(0,z.wind-z.t);
 const half=max(0,span)*z.spin*.5;
 const middle=direction(z,p)-penAngle(z)-half;
 const angle=max(0,abs(wrap(middle*z.lobes))/z.lobes-abs(half));
 return r<=petals(z,angle)+pad;
}

function hookCue(s,e){
 const a=e.attack,p=s.p;
 if(e.transform||e.phaseTime||!p.hp)return '';
 if(a?.id==='prune'||e.next==='bough')return '修枝  ·  闪过第一钩还有回扫';
 if(a?.id==='bough'&&a.stage!=='recover'){
  if(a.contact||a.stage==='live'||a.locked&&!a.cue)return '回扫未收  ·  先别追';
  return '回扫  ·  钩尖亮金时格挡或闪身';
 }
 // A melee parry can break the stance on the very same tick. Return is
 // automatic, but the player can queue art through that first cut.
 if(counterTarget(s)===e&&(!p.swing||p.swing.key==='return')&&!p.stun&&!p.dodge){
  // Reflect a committed reply during hit stop and the automatic return.
  // Match command priority even when a light tap arrived last.
  if(p.follow?.kind==='return'||p.swing?.key==='return'){
   if(p.buffer?.some(q=>q.key==='art'))return '弹反得手  ·  还刃后接回澜';
   if(p.buffer?.some(q=>q.key==='heavy'))return '弹反得手  ·  还刃后接处决';
  }
  return '弹反得手  ·  按武技接回澜';
 }
 if(emptySweepAge(s,e)<0||a.left<=.23||p.stun||p.swing||p.charge||p.dodge||p.guard)return '';
 if(dist(p,e)>e.r+moves.cut.reach||!lineFree(s.id,p,e,.12))return '回扫落空  ·  趁收钩近身';
 return '回扫落空  ·  趁收钩轻击';
}

export function orchardCue(s){
 const active=s.fight?.strokes||[];
 const threat=kind=>active.find(z=>z.kind===kind&&!z.cut&&!z.hit&&z.t<z.life);
 const root=threat(graftKind);
 if(root)return graftCuttable(s,root)?'芽眼可斩，或侧走让开抽根':'侧走让开抽根';
 const gardener=s.enemies.find(e=>e.hp&&e.model==='Orchardist');
 if(!gardener||s.fight.waiting)return '';
 const a=gardener.attack;
 const drop=threat('dew'),bloom=threat('flower');
 if(a?.id==='gild'&&a.red&&a.stage!=='recover'&&!a.contact){
  if(s.spring&&!a.locked)return '红枪正在瞄准  ·  别急着闪';
  if(drop)return '侧闪直冲，避开水珠白圈';
  return '侧闪红线上的直冲';
 }
 if(s.spring&&!drop&&!threat('bud')&&(!bloom||!petalAtFeet(bloom,s.p))){
  const cue=hookCue(s,gardener);
  if(cue)return cue;
 }
 if(bloom&&(!drop||drop.wind-drop.t>.53)){
  if(bloom.hole>1)return drop?'花心能避花瓣，水珠仍会落下':'避开花瓣，花心可落脚';
  return drop?'穿两瓣间的空隙，水珠落下前再换脚':'穿两瓣间的空隙';
 }
 if(drop)return '离开水珠白圈';
 if(a?.verbBeat&&a.stage!=='recover'&&!active.some(z=>z.verbBeat===a.verbBeat&&!z.cut))
  return '芽眼已斩，这一杖不再抽根';
 if(s.spring){
  if(gardener.stagger||gardener.transform||gardener.phaseTime)return '';
  if(threat('bud'))return '撒种  ·  避开种圈，留意飞种';
  if(s.fight.clock<1.71)return '看折枝人的手，金光亮起时弹反';
  return '';
 }
 if(a?.id==='prune')return '第一杖后还有回扫';
 if(a?.id==='bough'&&a.stage!=='recover')return '等回扫过去再靠近';
 if(threat('bud'))return '绕开撒种的圆圈';
 return '';
}

// The packed seed/sap presentation and the damage silhouette share this
// curve. None of these visual roots can block, teleport, damage or heal.
export function orchardRoots(z,reduced=false){
  if(!orchardBloom(z)||z.hit)return [];
  const open=z.t>=z.wind,beat=clamp(z.t/z.wind);
  const a=penAngle(z);
  const grow=reduced?(open?1:.57):open?1-.235*clamp((z.t-z.wind)/.77):.216+beat*.784;
  return Array.from({length:z.lobes},(_,i)=>{
    const angle=a+i*TAU/z.lobes;
    return {...ahead(z,angle,z.r*.798),a:angle,grow,flare:open?.33:reduced?.081:beat*.17,open};
  });
}
const petalHalf=(z,r)=>2*Math.acos(pow(clamp((r/z.r-.152)/.848),1/1.58))/z.lobes;
export function petalProfile(z,k,pad=0){
  const centre=k*TAU/z.lobes;
  // Invert the actual radius function at the hole, rather than rounding
  // to a sampled angle and accidentally showing a wider useful gap.
  const half=petalHalf(z,z.hole-2*pad);
  if(half<.001)return [];
  return Array.from({length:37},(_,j)=>{
    const a=centre-half+j*half/18;return {a,r:max(z.hole-pad,petals(z,a)+pad)};
  });
}
// The shared brush fades up over 91 ms. An entire first frame must already
// show where the gaps are. Keep its actor clips and a legible minimum
// until the last harmful frame. The spent check removes all ink at once.
function startInk(c,z){
  if(!c)return;
  c.save();
  if(z.t<.08)c.globalAlpha=max(.88,c.globalAlpha);
  else if(z.t>=z.wind)c.globalAlpha=max(.78,c.globalAlpha);
  c.lineJoin='round';
}

// The two seeds are circular marks, separate from the fan already in
// flight. Keep the shrinking clock inside the fixed, unbroken perimeter.
function paintSeeds({shape,c},z,path,t,ready){
  if(z.hit||z.cut||z.t>=z.life)return;
  startInk(c,z);
  const ring=r=>Array.from({length:44},(_,i)=>path(cos(i*TAU/44)*r,sin(i*TAU/44)*r));
  const edge=ring(z.r),near=z.wind-z.t<.361;
  shape(edge,ready?'#fc462485':near?'#ea442357':'#d9332644','#4d1421',ready?5:4);
  shape(edge,null,ready?'#fff1b4':near?'#ffd084':'#ff9666',ready?3:2.27);
  if(!ready)shape(ring(max(.14,z.r*(1-t))),null,'#ffe4b2d6',1.93);
  c?.restore();
}

// Translucent silk, with one band of warm sap travelling out on the wind
// clock. Keep the outer wall red even when the filament reaches its tip.
function petalInk(c,from,to,front,level){
  const body=['#df34345f','#ee38287b','#ff4c3096'][level];
  if(!c?.createLinearGradient)return {body,fold:'#ffbf6c9c'};
  const silk=c.createLinearGradient(...from,...to);
  silk.addColorStop(0,['#ba212c72','#e623278e','#ff43289c'][level]);
  silk.addColorStop(front-.19,body);
  silk.addColorStop(front,['#ff6b3888','#ff8736a8','#ffab4cbc'][level]);
  silk.addColorStop(min(.99,front+.16),body);
  silk.addColorStop(1,['#fa332888','#ff4429ae','#ff5928c7'][level]);
  const fold=c.createLinearGradient(...from,...to);
  fold.addColorStop(0,'#ff9c5b00');
  fold.addColorStop(.51,'#ffab5f54');
  fold.addColorStop(.84,level?'#ffe987ca':'#ffbf6baf');
  fold.addColorStop(1,level?'#ffffde':'#fff3b3');
  return {body:silk,fold};
}

// An inscribed pointed fold. Intersect the real lobe at each radius, then
// taper inward on both sides. Never push the tip beyond the rounded hitbox.
function petalFold(z,pol,a){
  const left=[],right=[];
  for(let i=0;i<=16;i++){
    const u=i/16,r=z.hole+(z.r-z.hole)*u;
    const half=petalHalf(z,r)*(.9*Math.sqrt(4*u*(1-u)));
    left.push(pol(a-half,r));
    if(i>0&&i<16)right.push(pol(a+half,r));
  }
  return left.concat(right.reverse());
}

export function paintOrchard(d,z,path,t,ready,thick){
  if(z?.kind==='bud'){paintSeeds(d,z,path,t,ready);return true;}
  if(!orchardFlower(z))return false;
  if(z.hit||!orchardBloom(z))return true;
  const {shape,circle,c}=d;
  startInk(c,z);
  const pol=(a,r)=>path(cos(a)*r,sin(a)*r);
  const radius=z.hole,late=z.lobes===7,level=ready?2:z.wind-z.t<=.361?1:0;
  const sap=orchardSap(z,t),front=(sap-radius)/(z.r-radius);
  const strike=ready?1-clamp((z.t-z.wind)/.31):0;
  const line=max(2.67,thick)+.74*level+1.76*strike;
  const rim=ready?'#fff0b1':level?'#ffd285':late?'#ff9459':'#ff9a83';
  const width=9+6*front+7*strike;
  for(let i=0;i<z.lobes;i++){
    const q=petalProfile(z,i),a=i*TAU/z.lobes;
    if(q.length<3)continue;
    const inside=q.slice().reverse().map(v=>pol(v.a,radius));
    const edge=q.map(v=>pol(v.a,v.r));
    const {body,fold}=petalInk(c,pol(a,radius),pol(a,z.r),front,level);
    // shape leaves its path on the canvas. Clip the broad strokes to the
    // filled petal, inside the upstream face and armour cutouts.
    shape([...edge,...inside],body,null);
    c?.save();c?.clip();
    shape(edge,null,late?'#e628186e':'#d4143e70',width*2,false);
    shape(edge,null,'#ff5325a6',width,false);
    shape(edge,null,'#5a1524',line*2+2.5,false);
    shape(edge,null,rim,line*2,false);
    const spine=petalFold(z,pol,a);
    shape(spine,null,fold,2.43+front*1.47+strike*2,false);
    shape(spine.slice(13,20),null,fold,5.2+front*3.6+strike*5,false);
    // A single bent filament in the first bloom, a fork in the second.
    // The stem remains soft at the root and sharpens at the advancing bud.
    for(const side of late?[-1,1]:[1]){
      const vein=[];
      for(let j=0;j<=10;j++){
        const u=j/10,r=radius+(sap-radius)*u;
        const bend=side*petalHalf(z,r)*sin(PI*u)*(late?.39:.27);
        vein.push(pol(a+bend,r));
      }
      shape(vein,null,'#ff953a64',6+4*front+4*strike,false);
      shape(vein,null,level?'#fff5b6df':'#ffdc93ba',1.64+front+strike,false);
    }
    if(!ready)circle(...pol(a,sap),3.38+front*1.6,'#fff5b2','#b43520',1.71);
    c?.restore();
  }
  if(radius>1){
    const ring=Array.from({length:35},(_,i)=>pol(i*TAU/34,radius));
    shape(ring,null,'#312334',4.22,false);
    shape(ring,null,'#c1c6ad',1.84,false);
    // Pale dots mark this one real petal boundary. They never claim
    // immunity to the separate falling dew that may overlap it.
    for(let i=0;i<z.lobes*2;i++)circle(...pol(i*PI/z.lobes,radius),1.8,'#e0d5b6');
  }
  c?.restore();
  return true;
}
export function paintOrchardDew(d,z,project,t,ready){
  if(z.hit||z.cut||z.t>=z.life)return;
  const {shape,c}=d;
  startInk(c,z);
  const ring=(r,n=32)=>Array.from({length:n},(_,i)=>project(ahead(z,i*TAU/n,r)));
  const [x,y]=project(z);
  shape(ring(z.r),ready?'#ee463ea1':'#d7494048','#542936',5.22);
  shape(ring(z.r),null,'#fff9ec',2.88);
  for(const i of [-1,0,1]){
     const tx=x+i*6.15;
     shape([[tx,y-11+3*abs(i)],[tx-2.69,y-3],[tx-1.15,y+1],[tx+1.14,y+1],[tx+2.54,y-3]],'#e2eef2','#2b435c',.89);
  }
  const target=z.r*(ready?1:.864*t);
  if(target>.17)shape(ring(target),null,'#d9eff7',ready?1.85:1.31);
  c?.restore();
}
