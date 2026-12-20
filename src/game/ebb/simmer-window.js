import {finished} from './delta.js';
import {shopFrame,shopPoint} from './tea-court.js';
import {carpentry} from './festival-joinery.js';
import {releasePhase} from './simmer-service.js';

const {sin,cos,PI}=Math;
function disk(face,x,y,r,h,d,colour,glow=0){
 face(Array.from({length:18},(_,i)=>[x+r*cos(i*PI/9),y+h*sin(i*PI/9),d]),colour,glow);
}
function paper(b,lit){
 const {face}=carpentry(b),w=shopFrame.half+.027;
 for(const side of [-1,1]){
  const x=side*w;
  face([[0,.31,-.563],[x,.31,-.563],[x,2.61,-.563],[0,2.61,-.563]],lit?'b57638':'3c3025',lit?.433:0);
  face([[0,.41,-.552],[x*.86,.41,-.552],[x*.86,2.47,-.552],[0,2.47,-.552]],lit?'d59542':'60432c',lit?.432:0);
  face([[x*.847,.378,-.538],[x*.891,.378,-.538],[x*.891,2.51,-.538],[x*.847,2.51,-.538]],'52321c');
 }
}

// Two opposed paper profiles. A high bound knot and a soot-stained
// collar on the left, a scarf and mitten on the right. Keep the lower
// edge of each coat behind the sill, including while the child leans.
function portrait(b,side){
 const {face}=carpentry(b);
 const snow=side>0;
 const shape=(points,d,c)=>face(points.map(([x,y])=>[x*side,y,d]),c);
 shape([[-.48,-.126],[-.39,.534],[-.147,.684],[.122,.621],[.386,.467],[.586,-.117]],0,snow?'364041':'553029');
 shape([[-.171,.554],[-.159,.959],[.171,1.031],[.19,.62],[.031,.443]],.017,'462a21');
 // A forehead, nose and chin remain readable even with the rim light off.
 shape([[-.374,1.091],[-.213,1.308],[.178,1.342],[.27,.99],[.127,.746],
  [-.193,.705],[-.303,.788],[-.312,.908],[-.443,.924],[-.351,1.023]],.029,'583321');
 disk(face,.028*side,1.133,.383,.351,.038,'2c211f');
 shape([[-.387,1.19],[-.42,.992],[-.151,1.079],[-.145,.951],[.043,1.106],[.246,.871],[.339,1.191]],.049,'2c211f');
 if(snow){
  shape([[-.357,1.341],[.007,1.518],[.29,1.429],[.43,1.219],[.38,.669],[.129,.719],[.115,1.213]],.061,'445758');
  shape([[-.279,.763],[.198,.829],[.306,.663],[.26,.253],[.126,.34],[.083,.618],[-.187,.602]],.071,'968762');
 }else{
  disk(face,-.071*side,1.478,.176,.164,.057,'302321');
  shape([[-.271,1.391],[.069,1.434],[.108,1.369],[-.194,1.311]],.068,'9d6335');
  shape([[-.216,.713],[.135,.741],[.183,.619],[-.065,.372]],.081,'8f552f');
 }
}
function kettle(b){
 const {face,beam}=carpentry(b);
 disk(face,0,.022,.352,.283,0,'3f2820');
 disk(face,.039,.004,.281,.218,.017,'775030');
 face([[-.228,.093,.03],[-.581,.093,.03],[-.637,.163,.03],[-.48,-.056,.03],[-.217,-.116,.03]],'442b20');
 disk(face,0,.247,.251,.063,.024,'463125');
 disk(face,0,.331,.061,.054,.021,'39251d');
 const loop=a=>[.292*cos(a),.123+.376*sin(a),0];
 for(let i=0;i<12;i++)beam(loop(i*PI/12),loop((i+1)*PI/12),.044,.052,'41291e');
}
function place(mesh,x,y,d,tilt=0){
 mesh.position.set(...shopPoint(x,y,d));
 mesh.rotation.set(0,-shopFrame.angle,tilt,'YXZ');
}
function figure(make,side,cast){
 const snow=side>0,who=snow?'FineSnow':'SixJin';
 const coat=make(who+'Shoulders',b=>portrait(b,side));
 const arm=make(who+'Sleeve',b=>{
  carpentry(b).face([[0,.165,0],[1,.086,0],[1,-.086,0],[0,-.167,0]],snow?'4c5f5c':'602f1e');
 });
 const hand=make(who+'Grip',b=>{
  const {face}=carpentry(b);
  disk(face,0,0,.151,.103,0,snow?'b9a87c':'aa6933');
  disk(face,-.026,.071,.082,.059,.016,snow?'d6c29c':'c98c4c');
 });
 cast.push(coat,arm,hand);
 return (x,h,lean)=>{
  const shoulder=side*.994-.532*lean;
  place(coat,side*1.072,.411,-.402,lean);
  place(arm,shoulder,.884,-.261,Math.atan2(h-.884,x-shoulder));
  arm.scale.x=Math.hypot(x-shoulder,h-.884);
  place(hand,x,h,-.144);
 };
}
export function mountServingWindow(make){
 const dim=make('SimmerUnlitBlind',b=>paper(b,false));
 const warm=make('SimmerWarmBlind',b=>paper(b,true));
 place(dim,0,0,0);place(warm,0,0,0);
 const pot=make('SharedWarmKettle',kettle),cast=[warm,pot];
 const jin=figure(make,-1,cast),snow=figure(make,1,cast);
 return (s,reduced)=>{
  const won=finished(s,'Simmer');
  dim.visible=!won;
  for(const mesh of cast)mesh.visible=won;
  if(!won)return;
  // A loaded victory and an encore start with the kettle already passed.
  const t=reduced?1:releasePhase(s);
  const release=t*t*(3-2*t),hold=release*release;
  place(pot,.207*hold,.923-.123*hold,-.195,-.103*hold);
  jin(-.423-.437*release,.967-.304*release,-.156+.229*release);
  snow(.336+.207*hold,.93-.148*hold,.11+.044*release);
 };
}
