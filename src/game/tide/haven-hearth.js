import {carpentry,frame,interp,stain} from '../ebb/festival-joinery.js';

const {PI,sin,cos}=Math;
const ash='322a25',coal='262727',cedar='795038',oak='483129';
const brass='bf8b49',bronze='9c6232',hemp='c3a56c',rush='90704d';
const at=(p,u,h,v)=>[p[0]+u,p[1]+h,p[2]+v];

// The old hauling mast has lost its bed in the flood. Its split lower
// timbers, still bound to the stone socket left by the tree, now carry a
// single sloping sail that shelters the two children and a soup stove.
const mast=[-6.457,3.578,-3.688],post=[.866,3.469,-1.961];
const peg=[-6.621,3.787,-2.874];
export function mooringHeel(b){
 const {lathe,beam,cord}=carpentry(b);
 const heel=frame(-7,0,-3.46,.219);
 lathe(heel,[[-.239,1.207],[.227,1.181,'47463e'],[.316,1.021,'67614e'],[.369,.867,'373734']],9);
 const wood=['3c302a','524033','453930','382c29'];
 for(let i=0;i<7;i++){
  const angle=2*PI*i/7;
  const point=(r,h)=>heel(r*cos(angle)+h*.134,h,r*sin(angle)-h*.074);
  const start=point(.927,.316),knee=point(.515,1.24+.334*sin(i*2)),top=point(.371,2.68+.587*cos(i*2.371));
  beam(start,knee,.337,.416,wood[i%4]);
  beam(knee,top,.316,.328,wood[(i+1)%4]);
 }
 beam(heel(.014,.231,.02),mast,.502,.452,'342c28');
 beam(heel(-.142,.426,.123),peg,.299,.278,'4d3a2f');
 for(const h of [1.751,1.884,2.018])lathe((x,y,z)=>heel(x+.291,y,z-.042),
   [[h,.684],[h+.119,.683,h===1.884?hemp:'9e7952']],10);
 const neck=at(mast,-.59,.047,-1.488);
 beam(peg,neck,.181,.153,cedar);
 cord(neck,heel(-.89,.317,-.233),.135,.074,rush,8);
}
function sail(u,v){
 const a=interp(peg,post,u);
 const rise=sin(PI*u);
 return [a[0]-.61*v+.126*sin(u*PI),a[1]+1.051*v-.626*rise*(1-.389*v)+.174*sin(PI*v),
  a[2]-3.244*v-.297*rise];
}
export const stoveLantern=at(sail(.677,0),0,-.586,0);
export function sailcloth(b){
 const {face,beam,cord,lathe}=carpentry(b);
 const patches=['b59762','c9a86d','d7b975','c2a366','be985d','bf9b66','b78d56'];
 // A dry barley-coloured sail above damp stone. Its welt follows the
 // same seams as the tensioned cords, not a cone over the counter.
 for(let i=0;i<14;i++){
  const u=i/14,v=(i+1)/14;
  const ink=patches[Math.floor(i/2)];
  for(let j=0;j<5;j++){
   const l=j/5,r=(j+1)/5;
   face([sail(u,l),sail(v,l),sail(v,r),sail(u,r)],ink,.018,1-.048*j-.039*(i%2));
   if(i%2===0)beam(sail(u,l),sail(u,r),.038,.039,'825736');
  }
  const hang=(x,h)=>at(sail(x,0),0,-h,.088*h);
  const length=.289+.136*sin(.61*i)+.091*(i%3);
  face([sail(u,0),sail(v,0),hang(v,length*.883),hang(u,length)],i<4?'806038':'ac814b');
  beam(sail(u,.016),sail(v,.016),.078,.065,oak);
  beam(sail(u,1),sail(v,1),.103,.086,cedar);
 }
 for(const u of [0,1]){
  beam(sail(u,0),sail(u,1),.139,.136,oak);
  beam(at(sail(u,0),-.12,-.791,-.062),sail(u,.48),.094,.091,cedar);
 }
 cord(sail(0,1),[-8.462,3.613,-9.328],.218,.042,hemp);
 beam([-8.462,-2.347,-9.328],[-8.462,3.629,-9.328],.182,.193,oak);
 // The paper cylinder hangs below the sail, warming the rim of the stove.
 const [x,h,z]=stoveLantern;
 beam(sail(.677,0),[x,h+.353,z],.036,.034,ash);
 lathe(frame(x,h,z),[[-.418,.131],[-.372,.217,brass],[-.271,.269,'edac51',.343],
  [.227,.257,'ffdf90',.741],[.312,.211,'e8913d',.34],[.37,.173,oak]],9);
}

export const cauldron=[-.416,1.429,-1.581];
export function stoveBody(b){
 const {beam,lathe,face}=carpentry(b);
 const foot=frame(-.066,0,-1.421,-.139);
 lathe(foot,[[-.066,.934],[.183,.913,'493936'],[.32,.877,'704936'],[.748,.809,'604232'],
  [.82,.818,ash],[.916,.746,'5e5647']],10);
 const mouth=(u,y)=>foot(u,y,.812);
 face([mouth(-.342,.186),mouth(.342,.186),mouth(.342,.593),mouth(-.342,.593)],coal);
 for(const k of [-1,1]){
  beam(mouth(k*.379,.119),mouth(k*.379,.627),.097,.144,ash);
  beam(mouth(k*.297,.259),mouth(-k*.318,k<0?.413:.363),.086,.102,'ff9f3f',.651);
 }
 beam(mouth(-.41,.536),mouth(.42,.536),.157,.192,'40332b');
 // The ledger is still the original movable Receipt at (.936,1.039,-1.18).
 // The east upright carries the real post-verdict hatch, above the ledger.
 const shelf=(x,z)=>[x,.917,z];
 for(const [i,[x,z,a]] of [[-1.027,1.109,-1.613],[-1.123,1.2,-1.341],
  [-1.09,1.167,-1.069],[-.809,.891,-.797]].entries()){
  beam(shelf(x,a+.183),shelf(z,a),.27,.188,i%2?'965d37':'855032');
 }
 beam(shelf(-.821,-.533),shelf(.944,-.691),.107,.192,oak);
 for(const k of [-1,1]){
  beam(foot(k*.672,.227,.137),foot(k*1.091,.855,.398),.135,.116,cedar);
 }
 beam([.814,.13,-1.763],post,.154,.149,ash);
 beam([.851,1.973,-1.851],[1.614,3.398,-1.914],.102,.099,oak);
 beam([.601,3.418,-1.949],[1.906,3.427,-1.936],.163,.149,cedar);
 beam([1.107,.744,-1.481],[1.095,2.451,-1.512],.116,.141,oak);
 beam([1.101,2.299,-1.518],[.884,2.793,-1.962],.086,.101,ash);
 const cauldronFrame=frame(...cauldron);
 lathe(cauldronFrame,[[-.527,.41],[-.404,.515,'43362e'],[-.249,.612,'744b30'],
  [-.069,.647,'815230'],[-.063,.675,brass],[-.012,.672,bronze],[.027,.596,'d99a51'],
  [.039,.551,ash],[-.068,.531,'533327'],[-.071,.46,'e78c3c',.19]],13);
 for(const k of [-1,1])beam(cauldronFrame(k*.579,-.139,0),cauldronFrame(k*.767,-.084,0),.09,.123,bronze);
 // Rest the ladle on its own peg, clear of the serving lid.
 beam([.382,1.34,-1.56],[.797,2.092,-1.692],.047,.051,hemp);
 lathe(frame(.379,1.314,-1.566),[[-.047,.057],[.052,.149,bronze],[.075,.134,'d59544']],8);
}

export function servingLid(b){
 const {lathe}=carpentry(b);
 lathe(frame(0,0,0),[[0,.604],[.044,.631,'95642d'],[.081,.623,'7b866b'],
  [.126,.584,'f2daa6'],[.17,.543,'44665e'],[.212,.487,'f9e1aa'],
  [.283,.357,'efcd90'],[.322,.184,'e8c988'],[.336,.113,'475749'],
  [.41,.093,'56351f'],[.447,.144,'6a3d25'],[.522,.117,'b57a43']],16);
}

// The loose tow line and frayed bamboo are what is left of the medicine
// parcel. Keep them against the side of the counter, in the lamp's pool.
export function satchel(b){
 const {lathe,cord,beam}=carpentry(b);
 const p=(x,h,z)=>[-1.076+x,.886+h*.812-z*.506,-1.216+h*.563+z*.733];
 const rim=(x,h,z)=>p(x*.994,h,z*.667);
 lathe(rim,[[-.442,.194],[-.364,.387,'624331'],[-.051,.491,['946335','a67541','b79057']],
  [.161,.469,'8c582e'],[.26,.452,'5a4730'],[.311,.498,'d3ab6c'],[.336,.393,'82613e'],
  [.177,.338,'533922'],[.069,.283,'322627']],12);
 for(const k of [-1,1]){
  cord(rim(k*.315,.271,-.197),[-1.066,1.263,-1.583],.088,.039,'b19462',6);
  for(const u of [-.14,.127])beam(rim(k*.44,.333,u),rim(k*.495,.473+k*u,u),.019,.022,hemp);
 }
 cord([-1.066,1.263,-1.583],[-1.329,.344,-1.036],.091,.045,'ad8d60',8);
}

export function bowl(b,full=false){
 const {lathe}=carpentry(b);
 lathe(frame(0,0,0),[[0,.113],[.041,.126,'5e6352'],[.053,.159,'7c866d'],
  [.179,.279,'e3d7ac'],[.207,.306,'466963'],[.247,.312,'fff1c9',.093],
  [.256,.239,'f8e6bb',.127],[.197,.221,'b6ba93'],[.132,.166,'86947b']],12);
 if(full)lathe(frame(0,0,0),[[.191,.239],[.204,.238,'f3a33b',.171]],11);
}
export function spareSticks(b){
 const {beam}=carpentry(b);
 for(const v of [-.037,.037])beam([-.549,1.031,-.783+v],[-.988,1.043,-1.169+v],.027,.028,'d5ab67');
}
export function mealWave(b){
 b.ring([0,0],.217,.039,.208,stain('ffdd82'),16,.242);
}
export function steamTwist(b){
 const {face}=carpentry(b);
 const point=(v,k)=>[.179*sin(4.8*v)+.118*v+k*v*(1.19-v)*.347,v,.081*sin(v*6.62)];
 for(let i=0;i<9;i++){
  const a=i/9,d=(i+1)/9;
  face([point(a,-1),point(a,1),point(d,1),point(d,-1)],'f2ddba',.047);
 }
}
