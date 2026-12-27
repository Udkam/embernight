import {carving,curve,tau} from './pruner-carving.js';
import {Vector3} from '../../vendor/three.min.js';

const {sin,cos,PI}=Math;
const ink=0x111c28,night=0x0e151e,indigo=0x233747,lapis=0x365969,reed=0x527c80;
const mist=0x92b1ae,silk=0xe7e1cb,shade=0x99afb0,pearl=0xf4ead1;
const brass=0x9a6030,lip=0xe4b772,lacquer=0x762a23,red=0xc23b24;
const at=(x,y,z)=>(u,v,w)=>[x+u,y+v,z+w];
const bronze=[brass,0x825339,lip,0xc98e56,brass];
const chalk=[pearl,0xd2d8cc,0xb0c6c4,0xe7e8d9];
const rope=[lacquer,0x932822,red,0xd9502e];
const origin=at(0,0,0);
function cord(b,place,path,colors,n=7,steps=2,rough=.54,light=0){
 const q=path.map(([x,y,z,r])=>[...place(x,y,z),r]);
 b.stem(steps===1?q:curve(q,steps),colors,n,rough,light);
}

// Cross sections from bottom to top. Thread direction is continuous
// across the shaded side of the garment and around the bamboo handle.
function lathe(b,place,rows,n=24,fold=0){
 b.fabric(rows.length-1,n,(t,u,i)=>{
  const [y,w,d,c,rough=.62,x=0,z=0]=rows[i],a=tau*u;
  const pleat=fold*(sin(7*a-2*t)+.39*sin(13*a+.54*t));
  return [...place(x+w*(1+pleat)*sin(a),y,z+d*(1+pleat)*cos(a)),c,
   .932+.058*cos(a-.53)+pleat*3.19,rough];
 },true);
}

function coat(){
 const b=carving();
 lathe(b,origin,[[-.866,.16,.18,night],[-.851,.638,.613,ink],[-.649,.634,.602,indigo],
  [-.336,.566,.523,reed],[-.039,.463,.399,ink],[.16,.489,.413,shade],
  [.386,.562,.396,silk],[.542,.516,.356,pearl],[.676,.327,.298,shade],[.71,.219,.24,ink]],36,.021);
 // Seven broad swaths overlap at the waist. Their lower edges turn in,
 // leaving the toes and the pockets of shade between adjacent folds clear.
 const widths=[-PI,-2.21,-1.43,-.707,.417,1.29,2.148,PI];
 const cloth=[indigo,reed,shade,silk,0xc3cec4,lapis,indigo];
 for(const [k,c] of cloth.entries()){
  const cuts=[0,.12,.26,.45,.62,.77,.888,.917,.948,.981,1,.989,.913];
  b.fabric(cuts.length-1,15,(_,u,i,j)=>{
   const t=cuts[i],a=widths[k]+(1-u)*(widths[k+1]-widths[k]+.058)+.175*t;
   const fold=.037*sin(9*a-3*t)+.024*cos(16*a+t)-.021*cos(u*tau);
   const inside=i>10,trim=i===8||j===1;
   const r=.449+.362*t+fold*t+.031*sin(PI*t)-.023*u-(inside?.048:0);
   const hem=.864-.084*cos(a)+.036*sin(3*a+.4)+.038*sin(PI*u);
   return [r*sin(a),-.036-t*hem+.61*t*fold,(r-.015)*cos(a)-.064*t*t,
    inside?ink:trim?(k===3?lip:mist):i>8?indigo:j===0?lapis:c,
    .886+.153*sin(u*PI)+fold*3.27-.154*t**4,trim?.37:.697];
  });
 }
 // Deep crossed lapels, a bound waistband and a single lacquer clasp.
 for(const s of [1,-1]){
  b.fabric(14,9,(t,u,i,j)=>{
   const v=u-.5,a=1.39-1.95*t+s*v*.604;
   const r=.387+.063*sin(PI*t)+.059*sin(PI*u)+(s<0?.041:0);
   return [s*sin(a)*r*1.146,.67-.612*t+s*.088*v,cos(a)*r,
    j===1?mist:j===0||j>7?ink:s===1?lapis:reed,.85+.18*sin(PI*u),.58];
  });
 }
 lathe(b,origin,[[-.133,.48,.412,night],[-.103,.529,.48,brass,.34],
  [-.079,.534,.488,ink],[-.021,.536,.493,indigo],[.012,.541,.495,reed],
  [.028,.545,.49,brass,.33],[.039,.535,.493,lip,.34],[.049,.537,.489,night],
  [.081,.527,.488,indigo],[.114,.51,.47,ink],[.119,.451,.436,reed]],36);
 lathe(b,at(-.082,0,.487),[[-.082,.047,.049,night],[-.031,.106,.079,indigo],
  [.037,.103,.081,reed],[.075,.069,.06,brass],[.082,.043,.04,lip]],12);
 return b.finish();
}

// Keep the dark silk canopy readable from above without covering the
// wrist. The shorter, upturned leading edge exposes the eyes and whiskers.
function canopy(b){
 const brim=(a,r,h)=>{
  const x=sin(a),z=cos(a),front=Math.max(0,z),wave=cos(10*a);
  const radius=r*(1+.016*wave*r-.045*front);
  return [1.039*radius*x,.319+h+r*(.016*wave-.052*z+.053-.021*x)+
    r*r*(.211*front*front+.04*cos(3*a+.85)),radius*z*(1-.33*front)+.045*(1-r)];
 };
 // Two overlapping mountain silhouettes follow the pleats around the hat.
 // Their slopes change with azimuth, never with the screen or camera.
 b.fabric(16,80,(t,u,i)=>{
  const a=tau*u;
  const ridge=.664+.103*sin(3*a+.8)+.041*cos(7*a)+.029*sin(16*a+.6);
  const fog=.814+.045*sin(4*a+.2)+.027*sin(8*a+.7);
  const near=Math.max(fog,ridge+.074);
  const [r,c,dy=0]=[[.131,night,-.113],[.589,ink,-.081],[.961,indigo,-.057],
   [.989,night,-.05],[1,brass,-.038],[1,lip,-.014],[.983,brass],
   [.956,ink],[near,indigo],[near-.017,lapis],[ridge,reed],[ridge-.018,0x283f50],
   [.369,indigo],[.269,ink],[.15,lapis],[.108,ink],[.026,night]][i];
  return [...brim(a,r,.49*(1-r)**1.24+dy),c,.803+.156*cos(10*a)+.104*cos(a+.4),
   i>3&&i<7?.36:.615];
 },true);
 for(let j=0;j<10;j++){
  const a=tau*j/10;
  const path=[.123,.289,.541,.79,.973].map(r=>
   [...brim(a,r,.49*(1-r)**1.24+.007),.012-.005*r]);
  b.stem(path,[0x43616a,reed,0x597c7d,lapis,indigo],5,.51);
 }
 lathe(b,at(0,0,.045),[[.697,.095,.092,ink],[.735,.132,.125,brass,.32],
  [.759,.118,.111,lip,.33],[.77,.085,.078,ink],[.816,.095,.089,reed],
  [.854,.073,.07,mist],[.862,.048,.045,brass],[.867,.009,.01,lip]],16);
}

function head(){
 const b=carving();
 lathe(b,at(0,0,.092),[[-.149,.082,.108,lapis],[-.076,.236,.201,shade],
  [.048,.305,.266,silk],[.229,.339,.263,pearl],[.384,.26,.227,shade],[.45,.179,.151,ink]],24);
 lathe(b,at(0,0,.265),[[.036,.077,.05,ink],[.079,.231,.126,indigo],
  [.133,.311,.146,ink],[.219,.302,.157,night],[.282,.243,.104,ink],[.321,.132,.073,shade]],24);
 for(const s of [-1,1]){
  const side=(x,y,z)=>[s*x,y,z];
  cord(b,side,[[.043,.177,.416,.007],[.126,.195,.414,.031],[.212,.224,.369,.009]],
   [0xbaf4db,0x6cd8cd,0x96e5da],8,3,.31,.63);
  cord(b,side,[[.04,.235,.424,.021],[.17,.269,.39,.039],[.294,.321,.329,.026],
   [.403,.317,.26,.003]],chalk,7,3);
  cord(b,side,[[.031,.098,.403,.041],[.183,.067,.473,.047],[.335,.084,.532,.031],
   [.463,.142,.548,.005]],chalk,8,3);
  // Broad cheek locks carry the pale outline past both sides of the collar.
  for(let j=0;j<3;j++){
   const u=j*.071;
   cord(b,side,[[.055+u,.084,.376,.061],[.096+u,-.063,.457-.16*u,.072],
    [.131+u,-.254,.525-.23*u,.047],[.113+u,-.421+.53*u,.56+.16*u,.038],
    [.054+u*1.41,-.642+u,.598+.23*u,.002]],chalk,8,3);
  }
  cord(b,side,[[.283,.253,.076,.083],[.314,.124,.172,.067],[.297,-.031,.263,.038],
   [.262,-.143,.317,.006]],[reed,shade,mist,0xacc2bc],8,3);
 }
 cord(b,origin,[[0,.219,.421,.028],[0,.146,.448,.034],[0,.058,.46,.004]],bronze,6,2,.36);
 canopy(b);
 return b.finish();
}

// The shoulder solver reads both feet to place the ink. Preserve every
// support point on the bevelled sole, including its forward and rear lips.
function shoe(){
 const b=carving();
 const sole=[[0,.4385],[.103,.4385],[.103,.163],[.103,-.1125],
  [0,-.1125],[-.103,-.1125],[-.103,.163],[-.103,.4385]];
 const rim=[[.103,.4845],[.149,.4385],[.149,-.1125],[.103,-.1585],
  [-.103,-.1585],[-.149,-.1125],[-.149,.4385],[-.103,.4845]];
 const rows=[[-.2435,night,1],[-.1975,ink,1],[-.176,brass,1],[-.16,ink,1],
  [-.104,indigo,.994],[-.078,lapis,.85],[-.054,ink,.66],[.042,night,.28],[.24,ink,.26]];
 b.fabric(rows.length-1,8,(_,u,i,j)=>{
  const [h,c,d]=rows[i],[x,z]=i?rim[j]:sole[j];
  return [x,h,d*z,c,.88+.12*cos(u*tau),.63];
 },true);
 b.fabric(1,1,(t,u)=>[.206*u-.103,-.2435,.551*t-.1125,night]);
 return b.finish();
}

// Keep both animated ends, but let their ink wash fade into dry paper.
// Only the binding by the nib carries a strong vermilion accent.
function streamer(s){
 const b=carving(),path=curve([[-.023,.022,.051,.079],[.208,.035,-.328,.126],
  [.387,-.029,-.651,.146],[.581,-.153,-1.038,.121],[.697,-.218,-1.291,.107],
  [.643,-.327,-1.566,.105],[.543,-.39,-1.807,.074],[.437,-.509,-2.034,.006]],3);
 b.fabric(path.length-1,12,(t,u,i,j)=>{
  const [x,y,z,w]=path[i],a=tau*u,r=w*(s>0?1:.86);
  const cross=r*sin(a),fold=.47*s*cos(6*t)+.082;
  const c=t>.63?(t>.8?shade:reed):j===2?brass:j===10?reed:indigo;
  return [s*x+cross*cos(fold),y+cross*sin(fold)+r*(.184*cos(a)+.16*sin(3*a)),z+.29*cross*s,
   c,.91+.19*cos(a)+.11*sin(4*a),.58];
 },true);
 return b.finish();
}

// A rigid prop and all the fingers around it use one orthonormal frame.
// Y runs up the shaft, the local origin is inside the grip, not the pivot.
function handle(centre,axis){
 const y=axis.normalize(),x=new Vector3(y.y,-y.x,0).normalize();
 const z=new Vector3().crossVectors(x,y);
 return (u,h,w)=>[centre.x+u*x.x+h*y.x+w*z.x,centre.y+u*x.y+h*y.y+w*z.y,
  centre.z+u*x.z+h*y.z+w*z.z];
}

// The last point is the ArmL socket used by lowerSocket and groundedBrush.
// A curved belly, a broken edge to the ink and a clean, single apex let
// the wet end read separately from the amber bamboo even at low resolution.
function brush(b){
 const tip=new Vector3(-.589,-1.434,1.318),grip=new Vector3(-.963,-.075,.773);
 const length=grip.distanceTo(tip),place=handle(grip,grip.clone().sub(tip));
 const nib=(x,h,z)=>place(x,h-length,z);
 const hairs=[[0,.004,night],[.046,.016,ink],[.139,.055,night],[.253,.124,ink],
  [.352,.157,indigo],[.381,.165,lapis],[.402,.168,mist],[.472,.173,silk],
  [.553,.151,pearl],[.607,.123,shade],[.629,.091,ink]];
 b.fabric(hairs.length-1,32,(_,u,i)=>{
  const [h,r,c]=hairs[i],a=tau*u,grain=sin(13*a+2*h)+.36*sin(7*a-h);
  const edge=sin(3*a+.92)+.38*sin(6*a)+.27*grain;
  const w=r*(1+.047*grain),k=sin(PI*h/.629);
  if(!i)return [...nib(r*sin(a),.008*(1-cos(a)),r*(cos(a)-1)),c];
  return [...nib(w*sin(a)+.044*k,h+.041*edge*k,w*cos(a)-.019*k),
   c,.924+.123*grain,i<6?.29:.76];
 },true);
 lathe(b,nib,[[.581,.123,.12,ink],[.598,.141,.139,brass,.3],[.621,.139,.137,lip,.29],
  [.638,.128,.125,night],[.68,.126,.123,lacquer,.42],[.705,.133,.131,red,.4],
  [.824,.121,.119,0xd74822,.38],[.852,.116,.113,lacquer],[.858,.128,.125,lip,.32],
  [.882,.126,.124,brass,.34],[.894,.095,.093,ink]],20);
 cord(b,nib,[[.121,.692,0,.012],[.105,.715,.073,.017],[.038,.754,.124,.021],
  [-.073,.793,.102,.017],[-.12,.816,.025,.011]],rope,6,2,.38);
 // Polished nodes and dark bamboo grain, with a capped reverse end.
 const rows=[[.869-length,.091,ink],[.913-length,.091,0x73412b],[-.408,.082,0xc18450],
  [-.388,.089,0x633829],[-.364,.088,0xa86839],[-.344,.082,0xc98d59],
  [-.193,.076,0x764029],[-.184,.08,brass],[-.157,.08,lip],[.18,.078,0x483128],
  [.195,.08,lip],[.218,.079,brass],[.239,.072,0x7f482d],[.638,.068,0xb97943],
  [.652,.077,0x5c3527],[.676,.073,brass],[.707,.065,0xc0814d],[1.053,.062,0x77472c],
  [1.067,.085,brass],[1.098,.086,lip],[1.114,.08,ink],[1.217,.079,indigo],
  [1.254,.058,brass],[1.266,.009,lip]];
 b.fabric(rows.length-1,16,(_,u,i,j)=>{
  const [h,r,c]=rows[i],a=u*tau+.058*h;
  return [...place(sin(a)*r,h,cos(a)*r),c,.92+.072*cos(3*a)+.053*sin(7*a)+(j===3?.105:0),
   c===lip||c===brass?.29:.438];
 },true);
 return place;
}

// Expose one curling leaf over the wound core. An ink bank on its face is
// part of the paper fold and moves on ArmR with the supporting hand.
function scroll(b){
 const place=handle(new Vector3(.787,-.068,.724),new Vector3(.369,.927,.082));
 lathe(b,place,[[-.572,.009,.009,brass],[-.563,.061,.061,lip],[-.488,.074,.074,brass],
  [-.478,.145,.145,ink],[-.453,.152,.152,indigo],[-.424,.144,.144,brass],
  [-.415,.127,.127,shade],[-.389,.129,.129,silk],[-.174,.128,.128,pearl],
  [-.161,.132,.132,reed],[.163,.131,.131,lapis],[.174,.128,.128,silk],
  [.413,.13,.13,pearl],[.424,.14,.14,brass],[.437,.151,.151,ink],
  [.474,.152,.152,indigo],[.485,.074,.074,brass],[.552,.073,.073,lip],
  [.572,.058,.058,brass],[.577,.008,.008,ink]],20);
 for(const s of [-1,1]){
  b.fabric(8,20,(t,u,i,j)=>{
   const a=3.6*u-.9,w=.129+.056*u**3;
   const hill=.034*sin(9*u+.47)+.012*sin(16*u);
   return [...place(w*sin(a)+.093*u**3,s*(.192+.222*t+(i===4||i===5?hill:0)),w*cos(a)),
    j===20?reed:i>4?silk:i===4?reed:i===3?lapis:shade,.96-.118*u,.73];
  });
 }
 return place;
}

// The leaf starts behind the hand, at the edge of the outer winding.
// Its free end can open without drawing through the fingers or adding a
// new material. The transverse bands are the same shore in three washes.
const sheetRows=13,sheetCols=17;
function scrollLeaf(b,place){
 b.fabric(sheetRows-1,sheetCols-1,(t,u,i,j)=>{
  const ridge=.038*sin(7*u)+.025*sin(13*u+.8);
  const bank=i===0||i===12||j===16,mark=i>1&&i<5&&j>12&&j<16;
  const h=(t-.5)*.828+(i>=5&&i<=9?ridge:0);
  return [...place(.093+.185*sin(2.7)+.664*u,h-.056*u*u,.185*cos(2.7)),
   bank?brass:mark?lacquer:i<4?shade:i===5?reed:i===6?indigo:i===7?mist:silk,
   .875+.084*cos(4*u)-.036*cos(12*u),.71];
 });
}

function grasp(b,place,s){
 const hand=(x,h,z)=>place(-s*x,h,z),r=s<0?.077:.131;
 // The back of the hand leads into the inside sleeve. Each finger
 // follows the diameter of its own tool, closing against the thumb.
 const glaze=[0x9caeac,0xd4d6bd,pearl,0xfff3d0,shade];
 cord(b,hand,[[.186,-.072,-.261,.093],[r+.048,-.037,-.188,.097],
  [r+.077,.009,-.086,.086],[r+.077,.032,-.016,.077]],glaze,12,3,.46);
 for(let k=0;k<4;k++){
  const y=.116-.072*k,d=.041-.002*k;
  const path=Array.from({length:7},(_,j)=>{
   const t=j/6,a=-.55+(2.93-.157*k)*t,w=r+d*.91;
   return [w*cos(a),y+t*(.018*k-.021),w*sin(a),d*(1-.4*t**5)];
  });
  cord(b,hand,path,glaze,8,1,.43);
 }
 cord(b,hand,[[r+.049,.054,-.065,.055],[.074,.117,-r-.048,.056],
  [-.032,.143,-r-.048,.047],[-r-.006,.119,-r-.008,.044],[-r-.033,.069,-.025,.029]],
  glaze,9,3,.42);
}

function sleeve(s){
 const b=carving(),pen=s<0,place=pen?brush(b):scroll(b);
 grasp(b,place,s);
 // Along the arm, roll the broad outer cuff back over a dark hollow.
 // The outside elbow hangs low, the inner fold is cut short at the wrist.
 const rows=[[-.092,.007,-.037,.126,.129,indigo],[.039,.012,.006,.229,.221,reed],
  [.193,-.027,.057,.261,.246,silk],[.326,-.109,.139,.275,.267,pearl],
  [.446,-.154,.239,.309,.307,shade],[.514,-.141,.318,.308,.332,silk],
  [.56,-.139,.372,.314,.351,pearl],[.583,-.143,.401,.325,.358,reed],
  [.601,-.142,.423,.332,.364,indigo],[.621,-.141,.448,.338,.37,ink],
  [.637,-.14,.466,.338,.368,brass],[.645,-.14,.477,.326,.357,mist],
  [.648,-.14,.483,.303,.333,indigo],[.63,-.139,.465,.298,.327,night],
  [.524,-.128,.338,.214,.228,ink],[.431,-.114,.235,.108,.11,indigo]];
 b.fabric(rows.length-1,32,(_,u,i)=>{
  const [x,y,z,w,d,c]=rows[i],a=tau*u,drop=(1-cos(a))*.5,t=i/rows.length;
  const fold=sin(5*a-2*t)+.58*sin(9*a+.53*t);
  const edge=Math.min(1,Math.max(0,(i-2)/6),(15-i)/3);
  const r=w*sin(a)*(1+.059*fold)*(sin(a)<0?.72:1);
  const bend=.37+.57*Math.min(1,x/.55);
  const drape=drop*drop*(.132+.043*sin(a+.9))*edge;
  return [s*(x*(pen?1.065:.86)+r*sin(bend)-.146*drape),
   y+d*cos(a)*(1+.074*fold)-drape-.077*edge*(1-drop),z-r*cos(bend)+.043*fold*edge,
   c,.862-.114*drop+.1*fold+.083*sin(t*PI),c===brass?.32:.68];
 },true);
 const wrist=place(-s*.181,-.07,-.235);
 const elbow=[s*.33,-.137,.152];
 const link=curve([[...elbow,.156],[s*.47,-.126,.32,.139],
  [s*.534,-.115,.412,.146],[...wrist,.086]],3);
 b.stem(link,[ink,lapis,indigo,reed,indigo],14,.54);
 if(!pen)scrollLeaf(b,place);
 const geo=b.finish(),end=geo.attributes.position.count;
 const sheet=end-(pen?0:sheetRows*sheetCols),inside=sheet-14*link.length;
 geo.userData.scribe={elbow,wrist,cloth:inside-rows.length*32,inside,sheet,sheetCols};
 return geo;
}

const fitted=new WeakMap();
export function fitSpringScribe(root){
 if(root?.name!=='Shanshui')return root;
 const parts={};
 for(const name of ['Body','Head','ArmL','ArmR','LegL','LegR','TailL','TailR']){
  const mesh=root.getObjectByName('Shanshui'+name);
  if(!mesh?.isMesh)return root;
  parts[name]=mesh;
 }
 if(parts.ArmL.geometry.userData.scribe&&parts.ArmR.geometry.userData.scribe)return root;
 let kit=fitted.get(parts.Body.geometry);
 if(!kit){
  const boot=shoe();
  kit={Body:coat(),Head:head(),ArmL:sleeve(-1),ArmR:sleeve(1),
   LegL:boot,LegR:boot,TailL:streamer(-1),TailR:streamer(1)};
  fitted.set(parts.Body.geometry,kit);
  fitted.set(kit.Body,kit);
 }
 for(const name in kit)parts[name].geometry=kit[name];
 return root;
}
