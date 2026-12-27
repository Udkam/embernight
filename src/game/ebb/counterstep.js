// Movement phrases, not a dodge rolled in response to the player's button.
// The caller sees a landing mark before the foot leaves the ground. The
// moving opponent is still a target, so an early break cancels the step.
import {clear, lineFree, direction, copy, cos, sin, dist, move, PI, clamp, wrap, areas} from '../land.js';
import {effect,voice} from '../contact.js';
const {min,max,abs}=Math;
const retreats={
 // distance, bearing from player-facing, preparation, motion, lift, style
 NailSeal:[3.972,1.665,.267,.551,.384,'heel'],
 Shanshui:[6.876,2.045,.346,.622,.269,'skate'],
 ShadowCourt:[5.87,1.86,.333,.511,.151,'turn'],
 Strings:[7.495,1.637,.417,.644,.964,'swing'],
 KilnOx:[4.387,2.758,.49,.747,.063,'brace'],
 Glazier:[6.957,1.86,.333,.749,.327,'turn'],
 WhiteWolf:[7.114,1.564,.288,.552,1.221,'pounce'],
 SnowBride:[7.843,2.178,.437,.767,.291,'skate'],
 GearRook:[6.247,1.571,.479,.662,.099,'rail'],
 Carillon:[5.884,1.379,.281,.662,.479,'pendulum'],
 Eclipse:[6.221,2.106,.397,.577,.74,'float'],
 Orrery:[7.717,1.551,.332,.818,.645,'turn'],
 Apparitor:[6.329,1.754,.24,.642,.301,'brace'],
 Anchorite:[8.545,2.346,.312,.679,.451,'swing'],
 Postmistress:[6.247,1.491,.281,.538,.785,'float'],
 MirrorMoth:[7.256,2.472,.327,.572,.863,'turn'],
 Brewer:[4.118,2.711,.412,.791,.107,'brace'],
 BrassWhale:[5.606,2.431,.461,.827,.519,'skate'],
 YearLion:[7.077,1.633,.369,.469,1.446,'pounce'],
 Orchardist:[6.764,2.044,.37,.676,.774,'swing'],
};
export function rhythm(s,e,dt){
  const b=s.fight,v=b.verse,fig=retreats[e.model];
  if(!fig)return false;
  if(!e.pivot){
    if(!v||v.owner!==e.id||v.spent||v.opened||v.age>v.opening-.341||e.attack||e.next)return false;
    if(e.model!=='Anchorite'&&e.phase===1&&b.rule%2===0)return false;
    const d=dist(e,s.p);
    if(d>5.304)return false;
    const [length,angle,hold,dur,h,style]=fig;
    let best=null,score=-1e9;
    const centre=areas[s.id];
    const facing=direction(e,s.p),side=b.rule%2?1:-1;
    for(const k of [1,-1,.74,-.74,1.218,-1.218]){
      let a=facing+angle*side*k;
      if(style==='rail')a=Math.round(a*2/PI)*PI/2;
      for(const r of [length,length*.646]){
        const q={x:e.x+r*cos(a),y:e.y+r*sin(a)};
        if(!clear(q,e.r+.313,s.id)||!lineFree(s.id,e,q,e.r+.094)||dist(q,s.p)<3.735)continue;
        const value=r-abs(dist(q,s.p)-6.871)*.476-dist(q,centre)*.167+(k===1?.916:0);
        if(value>score){best=q;score=value;}
      }
    }
    if(!best)return false;
    v.spent=true;
    e.pivot={start:copy(e),end:best,t:0,hold,dur,h,side,style,serial:b.rule};
    b.steps=(b.steps||0)+1;
    effect(s,'wave',best,hold+dur,{tone:'mint',spread:PI,r:e.r+.323,a:facing});
    voice(s,'glide',.231,.87+e.book*.027,e);
  }
  const g=e.pivot;
  g.t+=dt;
  const t=clamp((g.t-g.hold)/g.dur),w=sin(PI*t);
  const u=g.style==='rail'?t:g.style==='pounce'?t*(2-t):t*t*(3-2*t);
  // The left-handed painter turns over the brush shoulder when a dash
  // crosses his centre. Floating point noise at ±π must not flip the turn.
  let delta=wrap(direction(e,s.p)-e.a);
  if(s.spring&&e.model==='Shanshui'&&Math.abs(delta)>PI-1e-8)delta=-PI;
  e.a+=clamp(delta,-dt*e.turn,dt*e.turn);
  e.ai='cross';
  if(t>0){
    const x=g.start.x*(1-u)+g.end.x*u,y=g.start.y*(1-u)+g.end.y*u;
    const d=dist(e,{x,y});
    move(e,x-e.x,y-e.y,s.id);
    e.speedNow=min(13.729,d/dt);e.walk+=d;
    if(w>.269&&Math.floor(t*7)>Math.floor((t-dt/g.dur)*7)){
      effect(s,'dust',e,.21,{r:.33,tone:'mint',height:.11,a:e.a});
    }
  }
  if(t>=1){
    e.pivot=null;e.ai='approach';e.windCD=max(.067,e.windCD);
  }
  return true;
}

export function pivotPose(e,body,root,head,part){
  const g=e.pivot;
  if(!g)return;
  const t=clamp((g.t-g.hold)/g.dur),press=sin(PI*min(g.t/g.hold,1));
  const u=sin(t*PI),p=-.19*press+g.h*u;
  root.position.y+=p;body.rotation.z+=u*g.side*.259;
  body.rotation.x+=.271*press-(g.style==='brace'?-.211:.258)*u;
  if(head)head.rotation.y-=g.side*u*.426;
  if(g.style==='turn'||g.style==='swing')body.rotation.y+=g.side*t*t*(3-2*t)*PI*2;
  if(g.style==='pendulum')body.rotation.z-=.729* sin(t*PI*2);
  for(const [i,tag] of [[-1,'L'],[1,'R']]){
    const arm=part('Arm'+tag),leg=part('Leg'+tag),wing=part('Wing'+tag);
    if(arm&&g.style!=='pounce'&&g.style!=='brace')arm.rotation.z+=i*u*.677;
    if(leg)leg.rotation.x+=i*.73*u+.237*press;
    if(wing)wing.rotation.z+=i*.86*u;
  }
}
