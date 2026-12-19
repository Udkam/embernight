import {clamp,mix,wrap,PI} from '../land.js';
import {easeSkyStance} from './sky-strike.js';

const smooth=t=>{const u=clamp(t);return u*u*(3-2*u);};
const arm=(m,i)=>m['EclipseArm'+(i>0?'R':'L')];
const edge=(m,i,place)=>place(arm(m,i),i*1.038,-.162,.764);
export function eclipseSocket(e,m,place){
 if(e.model!=='Eclipse')return null;
 const i=e.flank;
 const grips={heel:place(arm(m,i),i*.453,-.249,.664),tip:edge(m,i,place)};
 if(e.attack.id!=='cornerMoon')grips.accents=[edge(m,-i,place)];
 return grips;
}

// The lunar blades are cast onto the forearms. A slash sweeps the
// leading horn across the chest, the rush folds both to a keel and
// the burst lifts the missing half of the moon over the other blade.
export function poseEclipse(s,e,{root,parts:m},reduced){
 for(const i of [-1,1])arm(m,i).rotation.order='XYZ';
 if(!e.hp||e.phaseTime||e.pivot)return;
 const a=e.attack,side=e.flank,wind=a?.stage==='wind',swing=a?.stage==='live';
 const block=!a&&e.prev==='cornerMoon'&&s.p.who===e.id&&s.p.parryGlow>0;
 const stagger=smooth(e.stagger/.26);
 if(!a&&!block&&!stagger&&!e.stun)return;
 easeSkyStance(e,root,m);
 const cut=a?.id==='cornerMoon'||block,rush=a?.id==='lunarRush',lift=a?.id==='lunarBlast';
 const retreat=block?smooth((.424-s.p.parryGlow)/.153):0;
 const weight=wind?smooth((a.wind-a.left)/.32):swing?1:a?smooth(a.left/.373):
  Math.max(stagger,smooth(e.stun/.18),block?smooth(s.p.parryGlow/.224):0);
 const drive=wind?smooth(1-a.left/(rush?.194:.161)):1;
 const past=swing?smooth(a.live/.162):a&&!wind?1:0;
 const loose=!a?block?retreat:1:0,drop=block?1-smooth(s.p.parryGlow/.213):0;
 const recoil=clamp(e.recoil/.219)*(reduced?.031:.079);
 const roll=side*(cut?.076*(1-drive)-.091*past:lift?.061*(1-drive):0);
 const tilt=cut?mix(-.112+.275*drive-.068*past-.357*retreat,.339,drop):
  rush?.082+.264*drive:lift?-.132+.345*drive:.339;
 const turn=side*(cut?(.461-.461*drive-.494*past+.55*retreat)*(1-drop):lift?.18*(1-drive):0);
 const b=m.EclipseBody.rotation,h=m.EclipseHead.rotation;
 if(a)root.rotation.y=PI*.5-e.a-wrap(a.a-e.a)*weight;
 root.rotation.x*=1-weight;root.rotation.z*=1-weight;
 root.position.y=mix(root.position.y,(e.floor||0)+e.z+.091+.119*loose+.12*lift*(1-drive),weight);
 m.EclipseBody.scale.lerp({x:1,y:1,z:1},weight);
 b.set(mix(b.x,tilt-recoil,weight),mix(b.y,turn,weight),mix(b.z,roll,weight),'YXZ');
 h.x=mix(h.x,-tilt*.54+.224*stagger,weight);h.y=mix(h.y,-turn*.91,weight);
 for(const i of [-1,1]){
  const lead=i===side,tag=i>0?'R':'L';
  const hand=arm(m,i).rotation,tails=m['EclipseTail'+tag].rotation,foot=m['EclipseLeg'+tag].rotation;
  let x=.261,y=.254,z=-.731;
  if(cut){
   if(lead){
    x=-.624+.916*drive-.114*past-.792*retreat;
    y=.199-1.517*drive-.521*past+1.699*retreat;
    z=.417-.574*drive-.074*past+.696*retreat;
   }else{
    x=.149-.171*past;y=-.584+.963*drive;z=-.54+.293*drive;
   }
  }else if(rush){
   x=.144-.308*drive;y=.292-1.35*drive;z=-.424+.655*drive;
  }else if(lift){
   x=-1.081+1.336*drive;y=-.891+1.163*drive;z=.969-1.22*drive;
  }
  hand.set(mix(hand.x,mix(x,.261,drop),weight),mix(hand.y,i*mix(y,.254,drop),weight),
   mix(hand.z,i*mix(z,-.731,drop),weight),'YXZ');
  // The veils trail a thrust instead of advancing with the blades.
  tails.x=mix(tails.x,rush?-.074+.619*drive:.143+.325*loose,weight);
  tails.y=mix(tails.y,i*(rush?.49*drive:lift?-.344:.118)-.61*turn,weight);
  foot.x=mix(foot.x,-tilt+(lead?-.149:.193)*(rush?drive:1),weight);
 }
}
