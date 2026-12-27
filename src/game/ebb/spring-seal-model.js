import {carving,curve,tau} from './pruner-carving.js';
import {sealCuts} from './spring-seal-cut.js';

const {sin,cos,PI}=Math;
const ink=0x142333,lacquer=0x253f49,blue=0x365a60,night=0x101822;
const blood=0x642331,red=0xb33425,vermilion=0xe2522c,wood=0x6b3725;
const brass=0xb07b43,lip=0xebbe74,paper=0xe4d9b9,celadon=0x6ca8a0;
const wire=[brass,0x784324,0x9f5c31,lip,0xd9a057];
const cord=[blood,0x922a29,red,vermilion,0x972625];
const pitch=[night,ink,lacquer,0x193342,ink];
const stampX=.468,stampY=-.536,stampZ=.631;
const origin=(x,y,z)=>(u,v,w)=>[x+u,y+v,z+w];

// The stamp is part of the arm. These are local to NailSealArmL/R, before
// the pose and the actor's gameplay scale are applied.
export function sealSole(side,out){
 return out.set(side*stampX,stampY,stampZ);
}

// A turned or repoussé profile, with separate width and depth. First and
// last rings are buried in adjoining panels or turned back inside the shell.
function turn(b,at,profile,n=20,flutes=0){
 b.fabric(profile.length-1,n,(t,u,i)=>{
  const [h,w,d,c,rough=.52,x=0,z=0,lit=0]=profile[i],a=tau*u;
  const wave=sin(7*a+.81*t)+.46*cos(13*a-2.14*t);
  const k=1+flutes*wave;
  return [...at(x+w*k*sin(a),h,z+d*k*cos(a)),c,.95+.049*cos(2*a-.5)+flutes*wave*3.9,rough,lit];
 },true);
}

// Eight flat sides with chamfered corners. Keep the contact surfaces flat
// and split their normals at the rim so a tilted seal still reads square.
function block(b,at,rings,cut=.026,rough=.43){
 const corner=(row,i)=>{
  const [y,w,d]=row;
  return at(...[[w-cut,y,d],[cut-w,y,d],[-w,y,d-cut],[-w,y,cut-d],
   [cut-w,y,-d],[w-cut,y,-d],[w,y,cut-d],[w,y,d-cut]][i%8]);
 };
 for(let j=0;j<8;j++){
  b.fabric(rings.length-1,1,(t,u,i)=>[...corner(rings[i],j+1-u),rings[i][3],
   j%2?1.17:.84+.13*cos(j*.83),rough]);
 }
 for(const top of [false,true]){
  const row=top?rings.at(-1):rings[0];
  for(const [a,c,d,f] of [[0,1,2,7],[7,2,3,6],[6,3,4,5]]){
   b.fabric(1,1,(v,u)=>[...corner(row,(top?1-v:v)?(u?f:d):(u?a:c)),row[3],top?1:.73,rough]);
  }
 }
}

function thread(b,at,points,palette=wire,n=6,steps=2,rough=.31,glow=0){
 const path=points.map(([x,y,z,r])=>[...at(x,y,z),r]);
 b.stem(steps>1?curve(path,steps):path,palette,n,rough,glow);
}

// The printing surface has a .682 contact square within the .754 lip.
// Leave the channels between the strokes open, as in a relief seal.
function impression(b,at,s){
 const cut=(x,z,w,d)=>{
  const mark=(u,h,v)=>at(x+u,h,z+v);
  block(b,mark,[[stampY,w,d,vermilion],[-.517,w,d,red]],.004,.56);
 };
 sealCuts(s,cut);
}

function seal(b,s){
 const at=origin(s*stampX,0,stampZ);
 impression(b,at,s);
 block(b,at,[[-.52,.342,.342,0x7b171e],[-.49,.377,.377,vermilion],
  [-.466,.377,.377,0xdf4323],[-.389,.374,.374,red],[-.35,.361,.361,blood]],.036,.49);
 block(b,at,[[-.377,.368,.368,wood],[-.344,.382,.382,brass],[-.318,.379,.379,lip],
  [-.307,.361,.361,0x754525],[-.291,.362,.362,night],[-.177,.36,.36,ink],
  [-.114,.364,.364,lacquer],[-.093,.348,.348,blue],[-.067,.325,.325,night]],.053,.43);
 block(b,at,[[-.087,.315,.315,wood],[-.062,.319,.319,brass],
  [-.038,.293,.293,lip],[-.024,.283,.283,0x5d3426],[-.014,.264,.264,ink]],.047,.29);
 // Copper shoes turn around all four vertical edges. A hooked cloud
 // is chased into the wide side, never painted across its bevel.
 for(let j=0;j<4;j++){
  const a=j*PI/2,edge=(x,y,z)=>at(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));
  for(const k of [-1,1]){
   const t=(x,y,z)=>edge(k*x,y,z);
   b.fabric(3,3,(v,u,i,p)=>{
    const y=[-.336,-.276,-.151,-.082][i];
    const [x,z]=[[[.205,.377],[.261,.377],[.236,.378],[.194,.364]][i],
     [.31,.376],[.356,.336],[.376,.309]][p];
    return [...t(x,y,z),p===1?lip:brass,.64+.4*v,.29];
   });
   thread(b,t,[[.242,-.129,.367,.011],[.153,-.147,.369,.014],[.119,-.217,.368,.01],
    [.173,-.246,.37,.009],[.183,-.207,.371,.004]],wire,5);
  }
  block(b,(x,y,z)=>edge(x,y-.199,.364+z),[[-.07,.036,.014,wood],[0,.084,.016,brass],
   [.07,.036,.014,lip]],.009,.31);
 }
 // Carved wooden throat with the two worn tooth marks on the forward lip.
 const knob=origin(s*.458,0,.611);
 turn(b,knob,[[-.04,.224,.224,wood],[.017,.214,.214,brass,.32],
  [.045,.154,.154,wood],[.091,.128,.136,0x432628],[.187,.14,.145,wood],
  [.207,.17,.17,lip,.3],[.222,.162,.162,brass,.31],[.27,.115,.119,ink]],16);
 for(const k of [-1,1]){
  thread(b,knob,[[.044*k,.212,.161,.014],[.037*k,.18,.142,.017],[.039*k,.15,.139,.004]],
   [0x341825,0x542a22,0x45221e],6);
 }
 // An open jade loop instead of a ball. Its pierced eye shows the body
 // moving behind the wrist and makes the swing legible from above.
 const eye=(x,y,z)=>knob(x*s,y+.298,z+.31*x);
 const hues=s<0?[0x58383a,0xb44029,0xcf5130,0x8f312c]:[0x1b4649,0x297169,celadon,0x337574];
 b.fabric(22,9,(t,u)=>{
  const a=t*tau,c=u*tau,r=.061+.021*cos(2*a+.42),d=.15+r*cos(c);
  return [...eye(sin(a)*d,cos(a)*d*.919,sin(c)*r),hues[Math.floor((cos(c)+1)*1.94)],.91+.17*cos(a),.37];
 },true);
 thread(b,eye,[[-.115,.097,.002,.031],[-.068,.141,.002,.035],[.005,.153,.002,.031],
  [.067,.135,.002,.028],[.103,.11,.002,.021]],wire,8);
}

function arm(s){
 const b=carving(),at=(x,y,z)=>[s*x,y,z];
 // The recessed armature runs from a broad ball in the shoulder down
 // into the back of the stamp. Three jointed fingers hook over its neck.
 thread(b,at,[[-.081,.035,-.071,.158],[.009,.011,.007,.212],
  [.165,-.065,.161,.177],[.315,-.093,.33,.131],[.446,.061,.511,.136]],pitch,14,3,.47);
 const sleeve=curve([[-.069,.018,-.053,.104],[.017,.026,.04,.271],[.167,-.011,.159,.229],
  [.224,-.038,.242,.26],[.257,-.044,.281,.269],[.278,-.051,.309,.238],
  [.29,-.049,.331,.244],[.324,-.053,.332,.144]],2);
 b.fabric(sleeve.length-1,28,(t,u,i)=>{
  const [x,y,z,r]=sleeve[i],a=u*tau,flute=cos(6*a+.6*t),k=r*(1+.051*flute),v=k*cos(a);
  const edge=i===9||i===12;
  return [...at(x+v*.837,y+k*sin(a)-.07*t,z-v*.547),edge?brass:i>11?blood:i===10?red:ink,
   .88+.27*flute,edge?.32:.61];
 },true);
 for(let i=-1;i<=1;i++){
  const x=.414+i*.079;
  thread(b,at,[[.33+i*.056,.032,.394,.047],[x,.112,.467,.051],
   [x+.098,.137,.506,.043],[x+.129,.114,.591,.043],[x+.09,.085,.696,.022]],
  i===0?wire:[0x2d2328,wood,0xa06037,0x8d5032],8,3,.38);
 }
 seal(b,s);
 return b.finish();
}

function boot(s){
 const b=carving(),at=(x,y,z)=>[x*s,y,z+.14];
 block(b,at,[[-.274,.187,.347,night],[-.248,.22,.385,ink],[-.208,.218,.382,wood],
  [-.185,.22,.38,brass],[-.159,.208,.374,night]],.093,.61);
 turn(b,at,[[-.174,.203,.382,ink],[-.089,.225,.369,lacquer,.46,0,-.019],
  [-.018,.196,.301,night,.53,0,-.049],[.032,.153,.18,ink,.5,0,-.124],
  [.192,.142,.153,blood,.51,0,-.134],[.365,.13,.131,night,.55,0,-.132]]);
 for(const k of [-1,1]){
  thread(b,at,[[k*.173,-.174,.215,.018],[k*.152,-.082,.257,.025],
   [k*.11,-.037,.29,.024],[k*.018,-.014,.307,.018]],wire,6);
 }
 return b.finish();
}

// Overlapping sections of the robe part above each boot. The back train
// falls lower, so it frames the black shoes without swallowing the stride.
function robe(b){
 const at=origin(0,0,0);
 turn(b,at,[[-.77,.115,.083,night,.62,0,-.321],[-.637,.201,.155,ink,.57,0,-.263],
  [-.481,.501,.437,ink,.57,0,-.067],[-.292,.463,.382,night],[-.086,.446,.362,blood],
  [.137,.462,.386,blood],[.32,.524,.392,ink],[.461,.423,.384,ink],[.57,.319,.32,ink]],40,.018);
 const borders=[-PI,-1.91,-1.083,-.306,.384,1.168,2.163,PI];
 const hues=[blue,lacquer,blood,ink,0x8d322f,0x293d52,blue];
 for(const [k,dye] of hues.entries()){
  const cut=[0,.074,.21,.34,.46,.582,.695,.797,.867,.9,.923,.961,.98,1,.988,.915];
  b.fabric(cut.length-1,21,(_,u,i,j)=>{
   const t=cut[i],a=borders[k]+(borders[k+1]-borders[k])*u-.154*t+.042*sin(t*5);
   const inside=i>13,hem=i===10||i===13||j===1;
   const wave=.036*sin(7*a+1.84*t)+.014*cos(16*a-2.46*t)-.016*cos(u*tau);
   const r=.445+.257*t+wave*(.21+t)-(inside?.041:0);
   return [r*sin(a)+.042*t*t,-.102-t*(.433-.052*cos(a))+.028*t*sin(u*PI)+wave*t*.43,
    (r-.045-.028*cos(a)*t)*cos(a)-.057*t*t,inside?night:hem?brass:i>10||!j?night:dye,
    .79+wave*5.8+.141*sin(t*PI),hem?.31:.665];
  });
 }
 // A russet under-wrap, ink blue cross lapel and two continuous brass
 // bindings. Widest at the shoulders, pulled in tightly above the hem.
 turn(b,at,[[-.181,.538,.51,blood],[-.17,.561,.536,brass,.32],[-.157,.571,.546,lip,.3],
  [-.145,.566,.542,night],[-.084,.558,.545,0x243d42],[.003,.562,.547,ink],
  [.021,.561,.546,brass,.3],[.033,.546,.543,lip,.3],[.05,.513,.517,blood]],36);
 for(const s of [1,-1]){
  b.fabric(12,9,(t,u,i,j)=>{
   const v=u-.5,a=1.26-1.783*t+v*.66;
   const r=.436+.039*sin(t*PI)+.025*sin(u*PI)+(s<0?.031:0);
   return [s*sin(a)*r*1.1,.459-.47*t+.036*v,cos(a)*r,
    !j||j===8?brass:j<3?blood:s<0?red:lacquer,.88+.17*cos(4*u),!j||j===8?.33:.56];
  });
 }
 const buckle=origin(-.054,-.083,.543);
 for(const [r,z,c] of [[.123,.024,brass],[.097,.045,night],[.061,.058,celadon]]){
  b.fabric(1,16,(t,u)=>[...buckle(sin(u*tau)*r*(t||.024),cos(u*tau)*r*(t||.024),z-.014*t),c,.9,.3],true);
 }
}

function shoulder(b,s){
 // The long rear half of each sleeve belongs to the fixed shoulder.
 // It wraps down to the arm's lowest offset during a stamp.
 const at=(x,y,z)=>[s*(x+.554),.263+y,.059+z];
 thread(b,at,[[.019,.083,.054,.183],[.046,-.144,.124,.211],
  [.071,-.349,.194,.195],[.125,-.478,.217,.163]],pitch,13,3,.61);
 const folds=[0,.086,.157,.278,.343,.486,.617,.728,.829,.88,.913,.951,1,.965,.818];
 b.fabric(folds.length-1,30,(_,u,i)=>{
  const a=-.572+u*5.687,t=folds[i],wave=cos(5*a+1.38*t),outer=cos(a);
  const r=.178+.069*sin(PI*t)+.087*t+.018*wave-(i>12?.031:0);
  const hem=i===10||i===12;
  return [...at(.079*t+r*sin(a),.098-t*(.724-.174*outer)+.038*wave*t,
   r*1.12*outer+.128*t),hem?brass:i>12?night:i===11?red:ink,.81+.24*wave,hem?.32:.67];
 });
 // Interleaved, high-shouldered lacquer lames, rolled edge facing out.
 for(const k of [1,0]){
  b.fabric(10,18,(t,u,i,j)=>{
   const a=(u-.5)*4.32,y=cos(a),z=sin(a),ridge=sin(PI*t);
   const r=.164+.136*t+.064*ridge;
   const edge=i===9||j===1||j===17,etch=!k&&i===5&&j>3&&j<15;
   return [...at(-.234+t*(.53+.083*k)+.074*y*t,.075-.102*k+r*y-.12*t+.12*t**4,
    r*z*1.16-.164*t),edge?brass:i===10?night:k?0x703039:etch?0x6b897e:blue,
   .775+.127*cos(a*5)+.189*sin(PI*t),edge?.32:.41];
  });
 }
}

// Dockets rise in a fan from the wooden frame behind the shoulders. The
// pages step down on one side; their ridges are visible above the dark hat.
function dossiers(b,s){
 const at=(x,y,z)=>[x*s,y,z];
 thread(b,at,[[-.013,.46,-.33,.076],[.421,.503,-.529,.07],[.798,.596,-.643,.048],
  [1.069,.687,-.686,.022]],pitch,10);
 thread(b,at,[[.155,-.037,-.406,.054],[.377,.122,-.461,.066],
  [.681,.22,-.449,.056],[.821,.369,-.46,.019]],wire,8);
 thread(b,at,[[.254,.095,-.463,.019],[.284,.312,-.49,.03],[.296,.521,-.534,.023],
  [.275,.545,-.414,.023],[.224,.281,-.349,.012]],cord,7);
 for(let j=0;j<3;j++){
  const tilt=.039*j,off=.189*j,h=1.21-.167*j+.104*s+.076*cos(4*j-.4*s);
  const page=(u,t,d=0)=>{
   const a=.229+.14*j,x=.146+off+(.281+tilt)*u+(.215+.126*j)*t;
   return at(x,.087+h*t-.113*u*t+.042*t*t*sin(3*u+j),
    -.381-.226*t-.291*t**3+tilt+.061*sin(PI*u)*t+.058*u*a+d);
  };
  b.fabric(11,7,(t,u,i,k)=>[...page(u,t),!k||k===7?0xa2875f:i===10?0x9b7950:
   j===2?0xb1ad93:j===1?0xc4c6b6:paper,.546+.481*t+.115*sin(u*PI),.69]);
  for(let i=0;i<=2+j;i++){
   const t=.843-.076*i;
   b.fabric(2,4,(v,u)=>[...page(.27+.2*u+.053*sin(i+v*4),t+v*.049-.021*u,.009),
    ink,.64+.358*u,.65]);
  }
  b.fabric(1,4,(v,u)=>[...page(.57+.211*u,.686+.059*v+.047*j,.009),red,.97,.59]);
  thread(b,page,[[.02,.51,.011,.017],[.41,.492,.008,.024],[.903,.468,.019,.013]],cord,6);
 }
}

function body(){
 const b=carving();
 robe(b);
 for(const s of [-1,1]){
  shoulder(b,s);
  dossiers(b,s);
 }
 return b.finish();
}

function face(b){
 const at=origin(0,0,.029);
 turn(b,at,[[-.111,.15,.139,blood],[.043,.272,.253,night],
  [.129,.324,.307,ink],[.344,.38,.392,ink],[.511,.326,.371,night],[.59,.27,.274,night]],28);
 for(const s of [-1,1]){
  // A split porcelain face follows the temples. The eye ridge is tilted
  // up into the view from above, leaving dark space under both brows.
  const mask=(u,t,d=0)=>{
   const x=.011+(.208+.182*t)*u-.009*t;
   const y=.012+.494*t+.14*u-.127*t*u+.022*cos(u*5);
   return [x*s,y,.361+.126*t+.077*sin(PI*t)+.011*cos(PI*u)-.169*u*u+d];
  };
  b.fabric(11,15,(t,u,i,j)=>{
   const rim=i===0||j===15;
   return [...mask(u,t),rim?brass:j===1?0xb9905c:i===9?0x987958:j>11?0xab9777:paper,
    .684+.328*t+.069*cos(u*12),rim?.29:.37];
  });
  const line=(path,hue,r,glow=0)=>thread(b,at,path.map(([x,y,z,w])=>[x*s,y,z,w]),hue,8,3,r,glow);
  line([[.031,.288,.47,.047],[.112,.31,.455,.072],[.209,.343,.409,.075],
   [.314,.371,.291,.048],[.392,.416,.193,.021]],pitch,.48);
  line([[.064,.293,.5,.011],[.118,.31,.514,.032],[.19,.343,.491,.029],
   [.252,.383,.424,.008]],[0xf28432,0xffed9d,0xffdd68],.37,.69);
  line([[.028,.35,.489,.017],[.108,.38,.477,.03],[.222,.427,.415,.036],
   [.358,.465,.286,.009]],wire,.28);
  line([[.097,.041,.361,.014],[.14,.106,.379,.019],[.194,.177,.355,.008]],cord,.55);
  // Folded ebony tabs follow the jaw and tuck into the collar.
  line([[.36,.383,.086,.077],[.408,.224,.126,.071],[.343,.023,.176,.061],
   [.247,-.12,.229,.025]],pitch,.4);
 }
 thread(b,at,[[0,.012,.35,.004],[0,.19,.493,.036],[0,.274,.51,.046],[0,.561,.436,.017]],
  wire,8,3,.29);
}

// A steeply raked clerk's cap, two swept black wings and one vermilion
// signature tablet. The front of the brim is shorter to keep both eyes clear.
function head(){
 const b=carving(),at=origin(0,0,0);
 face(b);
 turn(b,at,[[.468,.291,.291,ink],[.508,.447,.392,night],
  [.533,.454,.404,brass,.29],[.55,.443,.401,lip,.31],[.568,.43,.395,ink],
  [.628,.391,.368,lacquer,.42,0,-.062],[.831,.331,.293,ink,.41,0,-.191],
  [.868,.319,.289,brass,.34,0,-.201],[.885,.289,.246,ink,.41,0,-.212],
  [.902,.049,.046,lacquer,.48,0,-.212]],28);
 for(const s of [-1,1]){
  const wing=(x,y,z)=>[x*s,y,z];
  const arc=[0,.086,.184,.272,.379,.491,.614,.718,.801,.899,.977,1];
  b.fabric(arc.length-1,16,(_,u,i,j)=>{
   const t=arc[i],a=u*tau,w=.001+.183*(1-t)+.089*sin(PI*t);
   const fold=.044*sin(2*a)*sin(PI*t);
   return [...wing(.216+.558*t+.066*(1-t)*sin(a),.576+.212*t*t+.079*cos(a)*(1-.986*t**9)-.093*t,
    .073-.472*t+w*sin(a)+fold),j===4||i===10?brass:j===12?wood:i===9?red:ink,
   .84+.19*cos(a),j===4||i===10?.32:.44];
  },true);
  thread(b,wing,[[.348,.542,.268,.018],[.297,.651,.208,.024],[.25,.739,.136,.02],
   [.218,.821,.044,.015],[.134,.877,.034,.011]],wire,7);
  thread(b,wing,[[.021,.898,-.148,.017],[.204,.887,-.27,.024],[.191,.877,-.404,.012]],pitch,6);
 }
 const stone=origin(0,0,.227);
 block(b,stone,[[.519,.111,.157,brass],[.584,.103,.162,lip],[.682,.157,.156,wood],
  [.824,.095,.11,brass],[.859,.067,.092,lip]],.041,.28);
 block(b,origin(0,0,.384),[[.562,.034,.027,blood],[.665,.103,.034,vermilion],
  [.793,.028,.017,red]],.013,.37);
 // Seat the bent tally between the bronze jaws. The red silk remains
 // visible from the back even when the pressed page is nearly edge-on.
 const slot=origin(0,0,-.205);
 block(b,slot,[[.841,.207,.119,night],[.901,.196,.113,brass],[.927,.181,.096,ink]],.033,.35);
 for(const d of [-1,1]){
  block(b,origin(0,0,-.205+d*.058),[[.915,.175,.027,wood],
   [.957,.166,.023,brass],[.966,.149,.017,lip]],.009,.31);
 }
 b.fabric(12,9,(t,u,i,j)=>[(u-.5)*.249+.061*t,.888+.302*t-.038*u*t,
  -.204+.023*t-.238*t**3+.036*t*sin(PI*u),i===8?red:j===1?brass:paper,.81+.232*t,.65]);
 return b.finish();
}

const fitted=new WeakMap();
export function fitSpringSeal(root){
 if(root.name!=='NailSeal')return root;
 const torso=root.getObjectByName('NailSealBody');
 if(!torso?.isMesh)return root;
 let kit=fitted.get(torso.geometry);
 if(!kit){
  kit={Body:body(),Head:head(),ArmL:arm(-1),ArmR:arm(1),LegL:boot(-1),LegR:boot(1)};
  fitted.set(torso.geometry,kit);
  fitted.set(kit.Body,kit);
 }
 for(const part in kit)root.getObjectByName('NailSeal'+part).geometry=kit[part];
 return root;
}
