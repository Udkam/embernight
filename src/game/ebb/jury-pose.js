import {clamp} from '../land.js';

const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};

// The left sleeve holds the written verdict and the right one holds
// the gavel. Neither implement changes hands when the AI changes flank.
export function judgeSocket(e,m,place){
 const paper=e.attack?.id==='chiaroscuro';
 const grip=paper?m.ShadowCourtArmL:m.ShadowCourtArmR;
 if(!grip)return null;
 return {
  heel:place(grip,paper?-.736:.736,-.384,.639),
  tip:paper?place(grip,-.66,.739,.848):place(grip,1.284,.522,1.108),
  accents:[],
 };
}

// Work through the release in the attack's own time. There is no second
// animation clock: hit-stop holds the pose and a cancelled attack cannot
// leave an old wind-up on the next frame.
export function poseJudge(e,g,t,reduced,stagger=0){
 const a=e.attack;
 if(!e.hp||!a||!['shadowGavel','verdict','chiaroscuro'].includes(a.id))return;
 const gavel=a.id==='shadowGavel',rush=a.id==='verdict';
 const wind=a.stage==='wind',live=a.stage==='live';
 const lead=gavel?.198:rush?.115:.16;
 // On a stagger the root itself folds forward. Ease the arms out of
 // the held attack so the gavel never drives through the floor.
 const hold=(wind||live?1:smooth(a.left/(a.recovery*.82)))*(1-stagger);
 const press=wind?smooth((1-a.left/a.wind)/.54):1;
 const flight=wind||live?smooth((lead+(wind?-a.left:a.live))/(lead+.014)):1;
 const up=press*(1-flight)*hold,down=flight*hold;
 const bend=reduced?.71:1;
 const body=g('Body'),head=g('Head');
 const breath=Math.sin(t*2.173+e.id),sway=Math.sin(t*3.61+e.id);
 const rest=1-up-down;
 const arm=(side,x,y,z)=>{
  const q=g(side<0?'ArmL':'ArmR');
  if(q)q.rotation.set(x+.093*breath*rest,y,z+side*(.106+.07*sway)*rest,'YXZ');
 };
 let pitch,yaw,lean;
 if(gavel){
  // Present the bronze rim clear of the hat, then let its weight
  // carry the shoulder across the chest. Rest low before lifting.
  arm(1,-.74*up+1.276*down,.28*up-.894*down,.344*up-.322*down);
  arm(-1,.616*up-.278*down,.216*up-.398*down,-.18*up-.497*down);
  pitch=-.18*up+.27*down;yaw=.24*up-.19*down;lean=.103*up-.12*down;
 }else if(rush){
  // Both elbows draw in and the gavel points down the locked line.
  // The lead shoulder yields as the feet run out of travel.
  const run=wind?0:live?smooth(a.live/(a.duration||a.live+a.left||1)):1;
  const brace=down*(1-.39*run);
  arm(1,.48*up+.34*brace,-.65*up-1.065*down,.282*up-.19*brace);
  arm(-1,.463*up+.287*down,.761*up-.674*down,-.219*up-.145*down);
  pitch=.206*up+.419*brace;yaw=.118*up-.09*brace;lean=-.061*up;
 }else if(a.verbBeat){
  // Send the first fold off the low edge of the writ. Its long
  // recovery leaves the sheet laid out along the receding fold.
  arm(-1,-.636*up+1.097*down,.436*up+.901*down,-.22*up+.178*down);
  arm(1,.423*up+.278*down,.298*up+.49*down,.16*up+.09*down);
  pitch=-.089*up+.207*down;yaw=-.13*up+.19*down;lean=.046*up+.088*down;
 }else{
  // Later summons recall the footprints with a sideways sweep.
  arm(-1,-.34*up-.182*down,.592*up-.483*down,-.174*up-.77*down);
  arm(1,.621*up+.359*down,.471*up-.287*down,.046*up+.179*down);
  pitch=-.072*up-.071*down;yaw=.154*up-.39*down;lean=-.131*up+.046*down;
 }
 const breathe=body.rotation.x*(1-stagger)+.417*stagger;
 body.rotation.set(breathe*rest+pitch*bend,body.rotation.y*rest+yaw*bend,
  body.rotation.z*rest+lean*bend,'YXZ');
 if(head)head.rotation.set(head.rotation.x*rest-pitch*.353*bend,
  head.rotation.y*rest-yaw*.667*bend,head.rotation.z*rest-lean*.4*bend);
}
