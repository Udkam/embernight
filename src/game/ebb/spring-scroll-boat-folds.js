import {scrollAt} from './spring-scroll-terrain.js';
import {interp} from './festival-joinery.js';

const {cos,sin,PI,min,max,hypot,atan2}=Math;
// A single offcut. The white ears, dark folded face and tucked left
// corner belong to the same sheet as the long, ink-tipped tail.
function offcut({face}){
 const hip=[0,.327,-.173],neck=[0,.33,.086],chin=[0,.219,.256];
 const brow=[0,.466,.176],nose=[0,.315,.341],back=[0,.429,.013];
 for(const d of [-1,1]){
  const thigh=[d*.156,.158,-.125],chest=[d*.117,.174,.113],seat=[d*.098,.002,-.125];
  const paw=[d*.088,.004,.177],ankle=[d*.067,.102,.062];
  face([hip,neck,chest,thigh],d<0?'e1d5b6':'ede6cb',.052);
  face([hip,thigh,seat,[0,.018,-.2]],'76918a');
  face([seat,thigh,chest,ankle],'9eafa0');
  face([chest,paw,ankle],'c1a977');
  face([paw,chin,chest],'fff1cd',.078);
  face([seat,ankle,paw],'415957');
  face([paw,[0,.057,.097],chin],'9c7551');
  const cheek=[d*.178,.331,.181],jaw=[d*.124,.248,.185],temple=[d*.152,.421,.1];
  const socket=[d*.095,.35,.295];
  face([hip,back,temple,chest],'e2dac3');
  face([temple,back,brow],'fff5db',.123);
  face([jaw,chest,temple,cheek],'a0afa0');
  face([jaw,cheek,socket,nose],'3c5857');
  face([jaw,nose,chin],'f4e6be');
  face([temple,brow,socket,cheek],'f9edd5',.083);
  face([socket,brow,nose],'2c4848');
  const eye=[.079*d,.368,.299];
  face([eye,[d*.043,.344,.323],[d*.067,.325,.322]],'e0a045',.272);
  const tip=d<0?[-.219,.534,.048]:[.227,.678,.019];
  const inner=d<0?[-.126,.489,.106]:[.118,.511,.099],root=[d*.043,.446,.137];
  face([temple,tip,back],'91a297');
  face([temple,tip,inner],'fff4da',.141);
  face([temple,inner,root],'a54630');
  face([root,inner,back],'d6bf98');
  if(d<0)face([root,[-.084,.542,.104],inner],'f3dfb1');
  else face([inner,tip,root],'f8e6b7',.064);
 }
}

function tail({face}){
 const fan=[[0,0,0,.054],[-.06,.037,-.18,.083],[-.182,.104,-.26,.124],
  [-.286,.162,-.185,.089],[-.353,.179,-.044,.056],[-.31,.238,.084,0]];
 let prev;
 for(const [j,[x,y,z,w]] of fan.entries()){
  const a=fan[max(0,j-1)],b=fan[min(fan.length-1,j+1)],angle=atan2(b[2]-a[2],b[0]-a[0]);
  const edge=d=>[x+d*w*sin(angle),y,z-d*w*cos(angle)];
  const ring=[edge(-1),[x,y+w*.68,z],edge(1),[x,y-w*.57,z]];
  if(prev)for(let i=0;i<4;i++){
   const k=(i+1)%4;
   face([prev[i],prev[k],ring[k],ring[i]],j===5?'376263':['f3e8c6','ded5b4','78988e','859d8f'][i],.033);
  }
  prev=ring;
 }
}

function shelter({face}){
 const a=[-.452,-.084,-.578],b=[.431,-.084,-.508],c=[.411,-.081,.218];
 const peak=[.216,.546,-.278],tip=[-.284,.38,-.464];
 face([a,b,peak,tip],'79988e');
 face([b,c,peak],'e8d9aa');
 face([tip,peak,[.028,.379,-.316]],'f1deb6',.083);
 face([[.028,.379,-.316],peak,[.264,.43,-.068]],'f6eace',.041);
 face([peak,c,[.264,.43,-.068]],'b69f79');
}

const ledge=.957;
function perch({face}){
 // The fork sits on its own shadow painted into the page. A level saddle
 // spanning the last two wide sections supports both pairs of paper feet.
 function limb(rows){
  let prev;
  for(const [x,y,z,w,h] of rows){
   const rim=[];
   for(let i=0;i<8;i++){
    const a=PI*i/4;
    const top=y===ledge-.083&&(i===1||i===7);
    rim.push([x,y+h*(top?1:cos(a)),z+w*sin(a)]);
   }
   if(prev)for(let i=0;i<8;i++){
    const j=(i+1)%8;
    face([prev[i],prev[j],rim[j],rim[i]],['96704a','74513b','493c32','3a3432',
      '2c3736','45413a','866044','a5895c'][i]);
   }
   prev=rim;
  }
 }
 // Root on the right bank, clear of the visitor's trailing scarf.
 limb([[1.538,-.32,.411,.194,.198],[1.36,.045,.328,.198,.216],[1.067,.263,.296,.173,.144],
  [.892,.64,.241,.13,.145],[.652,.82,.106,.144,.109],[.306,ledge-.083,0,.22,.083],
  [-.306,ledge-.083,0,.22,.083],[-.556,.954,.119,.107,.072],[-.773,1.031,.18,.066,.049],
  [-.939,1.263,.112,.041,.031],[-1.122,1.426,-.113,0,0]]);
 limb([[1.16,.187,.305,.074,.089],[1.421,.166,.136,.094,.061],
  [1.622,.122,.025,.06,.043],[1.912,-.069,-.133,0,0]]);
 limb([[.823,.674,.217,.072,.059],[1.032,.856,.331,.05,.061],
  [1.248,1.116,.428,.042,.043],[1.609,1.261,.31,0,0]]);
 limb([[1.237,1.098,.426,.025,.027],[1.309,1.343,.396,.014,.017],[1.449,1.485,.317,0,0]]);
 limb([[-.576,.957,.122,.046,.036],[-.924,.944,.292,.03,.025],[-1.254,1.038,.426,0,0]]);
 for(const [x,y,z,d] of [[1.317,1.354,.389,-1],[1.422,1.18,.371,1],[1.446,1.198,.367,-1],
  [-.91,1.215,.145,1],[-1.022,1.327,.013,-1],[-1.113,.99,.351,-1]]){
  const a=[x,y,z],b=[x+.182*d,y+.164,z-.153*d],mid=interp(a,b,.547);
  const lip=[mid[0],mid[1]+.036,mid[2]];
  face([a,[mid[0]+.074,mid[1],mid[2]+.01],b,lip],'33665c');
  face([a,lip,b,[mid[0]-.064,mid[1],mid[2]-.026]],'88a165');
 }
}

const sat=x=>min(1,max(0,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const scale=1.32;
const waitX=1.397,waitZ=-.831;
// Read the same four contact points on the triangulated sheet that were
// folded into the feet. Pitch is along local Z, roll across the haunches.
function plant(kit,x,z,yaw,floor){
 const c=cos(yaw),s=sin(yaw);
 const y=(u,v)=>floor(x+scale*(c*u+s*v),z+scale*(-s*u+c*v));
 const l=y(-.098,-.125),r=y(.098,-.125),a=y(-.088,.177),b=y(.088,.177);
 const back=(r-l)/.196,front=(b-a)/.176,grade=(a+b-l-r)/.604;
 kit.rotation.set(-Math.atan(grade/scale),yaw,Math.atan(.5*(back+front)/scale),'YXZ');
 return .5*(l+r)+grade*.125+.005+.049*Math.abs(back-front);
}
export function mountFoldedKit(group,model){
 const kit=model(group,'ScrollPaperKit',offcut);
 const plume=model(kit,'PaperBrush',tail);
 const corner=model(group,'PaperShelter',shelter),branch=model(group,'WaitingBough',perch);
 kit.visible=corner.visible=branch.visible=false;
 plume.position.set(0,.168,-.137);
 kit.scale.setScalar(scale);corner.scale.setScalar(scale);
 return (q,t,quiet)=>{
  kit.visible=corner.visible=branch.visible=false;
  if(!q||q.combat||!q.nodes)return;
  const b=q.nodes.find(n=>n.kind==='shelter');
  if(!b)return;
  const c=q.nodes.find(n=>n.kind==='ford'),d=q.nodes.find(n=>n.kind==='bough');
  const target=d||c||b,from=d?c:c?b:null,rest=!!d?.done;
  // A frame can arrive after the whole leap. Sample the original input
  // clock so that a reloaded visit never replays the landing.
  const hop=rest?(quiet?1:smooth((t-(q.boughAt??-100))/.494)):0;
  const floor=(x,z)=>scrollAt(q.state||q,x,z).floor;
  // Keep the folded face out from behind the approaching marten's head.
  // Only the last stop shares a precise shadow with the painted twig.
  const tx=target.x+(d?.62:waitX),tz=target.z+(d?-.46:waitZ);
  let x=tx,z=tz,beat=0;
  if(d&&hypot(q.x-tx,q.z-tz)<28){
   branch.visible=true;
   branch.position.set(tx,floor(tx,tz),tz);
   x+=.984*(1-hop);z-=.943*(1-hop);
  }
  // Step on the visitor's own trail between two clues. Rebase, pause
  // and walking back do not spawn copies or advance the saved story.
  const trail=q.trail;
  if(from&&!rest&&trail?.length>2){
   const a=trail.at(-3),p=trail.at(-2),last=trail.at(-1);
   const dx=target.x-from.x,dz=target.z-from.z,len=hypot(dx,dz);
   const u=((q.x-from.x)*dx+(q.z-from.z)*dz)/len;
   const side=((q.x-from.x)*dz-(q.z-from.z)*dx)/len;
   if(u>=-2.04&&u<len&&Math.abs(side)<4&&hypot(p.x-q.x,p.z-q.z)<2.6){
    const step=quiet?1:smooth((t-last.t)/.157),follow=smooth((len-u-.76)/2.83);
    // The first step out of the shelter starts at the old corner even
    // if the player used E from the near edge of the interaction radius.
    const join=smooth(u/2.83);
    const px=a.x+(p.x-a.x)*step+.392*dz/len,pz=a.z+(p.z-a.z)*step-.392*dx/len;
    x+=((from.x+waitX)*(1-join)+px*join-x)*follow;
    z+=((from.z+waitZ)*(1-join)+pz*join-z-(d?0:1.42*sin(PI*join)))*follow;
    beat=sin(PI*step)*follow*join;
   }
  }
  if(hypot(q.x-x,q.z-z)>24)return;
  kit.visible=true;
  const bob=quiet?0:sin(4.38*t),yaw=!c?-1.027:rest?-PI/2:atan2(q.x-x,q.z-z);
  const y=plant(kit,x,z,yaw,floor);
  if(hop)kit.rotation.set(kit.rotation.x*(1-hop),yaw,kit.rotation.z*(1-hop),'YXZ');
  const level=hop?y+(branch.position.y+ledge-y)*hop:y;
  kit.position.set(x,level+.578*sin(PI*hop)+beat*.094,z);
  kit.scale.y=scale*((c?1:.86)-.39*hop+.025*bob);
  plume.rotation.set(.049*bob,.124*bob+(c?-.65*hop:.53),.132*beat);
  if(!c){
   corner.visible=true;corner.position.set(x,y,z);
   corner.rotation.set(.027*bob,kit.rotation.y,0,'YXZ');
  }
 };
}
