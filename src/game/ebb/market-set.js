import {construction,openEaves,celadon,ink} from './harbour-house.js';
import {carpentry,frame} from './festival-joinery.js';
import {cargoSlack,lineKnot,storeDoor,fairDoors} from './festival-yard.js';
import {fallenBell} from './fallen-bell.js';
import {drumPress,fitDrum} from './sluice-drum.js';
import {fitPost} from './post-sluice.js';
import {fitGallery} from './waiting-hall.js';
import {Group} from '../../vendor/three.min.js';

const {min,sin,PI}=Math;
const amber=(x,y,z,w)=>({x,y,z,w});

// The vats receive the wet pulp. The only roof touching the processional
// walkway is the drying shade, modelled by that walkway on its exact grade.
function dryEnd(b,lamps){
 const {body,bay,roof,face,beam,cord,lamp,lathe}=construction(b);
 const loft=frame(169.04,0,15.59);
 body(loft,5.95,4.94,-1.928,3.819,'70503b');
 bay(loft,-1.34,2.47,.67,2.94,2.51,'lit');
 bay(loft,1.32,2.47,.35,2.94,2.57,'closed');
 // A single low drying loft. The southern wick must be visible from
 // every playable spot on the drum, even at the reduced-motion pitch.
 roof(loft,6.04,5.01,3.808,1.014,{run:.538,wing:.526,lift:.172,swatch:celadon});
 const side=frame(169.04,0,15.59,-PI/2);
 bay(side,-.13,2.991,1.08,2.86,4.27,'lit');
 beam(side(.98,3.39,2.943),side(2.021,5.255,2.157),.174,.163,'634336');
 beam(side(2.021,5.255,2.157),side(2.021,3.18,2.16),.144,.131,'543323');
 beam(loft(2.516,3.421,1.77),loft(2.57,5.81,2.491),.151,.151,'543528');
 // A rack projects from the eaves. Paper curls where its edge is
 // still saturated; the lower leaves cast onto the floor beneath it.
 for(const u of [-2.27,-.03,2.25])beam(side(u,3.312,2.77),side(u,3.312,3.63),.177,.146,'493326');
 beam(side(-2.35,3.412,3.533),side(2.3,3.412,3.533),.11,.102,'805332');
 for(let i=0;i<4;i++){
  const low=-2.11+i*1.069,high=low+.956;
  const paper=(k,u)=>side(u,3.498-k*.332-.07*sin(u*1.22),3.58-.257*Math.sin(k*.63)+k*k*.013);
  for(let j=0;j<4;j++)face([paper(j,low),paper(j,high),paper(j+1,high),paper(j+1,low)],i===2?'ae744d':'b39260',.022,.96+.027*j);
 }
 const dry=frame(161.45,0,16.48);
 body(dry,7.77,9.63,-2,4.53,'4b372f');
 roof(dry,7.74,9.71,4.52,3.11,{swatch:ink,run:.85,wing:.68});
 bay(dry,-.31,4.83,.367,3.11,6.76,'closed');
 const east=frame(161.45,0,16.48,-PI/2);
 bay(east,1.372,3.92,.99,2.83,5.55,'dark');
 // The pulley line returns to its own timber, never into open air.
 const tow=cord(loft(.82,3.48,2.494),dry(.94,3.15,4.86),.717,.048,'51352b',19);
 for(const k of [.12,.37]){
  const p=tow(k);lamp(p,.71);lamps.push(amber(p[0],p[2],p[1]-.536,.96));
 }
 const bayWall=frame(163.92,0,23.41);
 body(bayWall,11.32,2.14,-1.88,1.59,'483429');
 roof(bayWall,11.33,2.14,1.62,.958,{wing:.34,run:.55,ridge:false,swatch:ink,lift:.15});
 // Empty, shallow paste trough. This low profile opens the line of sight
 // from the court to the high end of the paper shade.
 const tub=frame(173.96,0,24.57);
 body(tub,5.73,2.88,-1.812,.76,'584437');
 for(const u of [-1.941,0,1.946]){
  const at=(x,h,z)=>tub(x+u,h,z);
  lathe(at,[[.66,.77],[1.16,.91,'4e3328'],[1.24,.926,'7e6540'],[1.26,.854,'8b6544'],[1.12,.787,'4b3c30'],[1.13,.76,u<0?'806546':'334542']],12);
 }
 for(const u of [-2.56,2.39]){
  beam(tub(u,.646,-1.18),tub(u,3.223,-.914),.205,.162,'3e2a23');
  beam(tub(u,2.29,-1.06),tub(u,3.02,.95),.141,.16,'6c492c');
 }
 const strut=(u,h=0)=>tub(u,3.12+h,.971);
 beam(strut(-2.763),strut(2.695),.14,.17,'785136');
 for(let j=0;j<6;j++){
  const x=-2.52+.867*j,depth=.67+sin(j*1.14)*.211;
  for(let k=0;k<5;k++){
   const at=(x,t)=>tub(x,3.14-t*.19-.087*x+.1*sin(x*1.33),.982-depth*t*.48+sin(t*.62)*.12);
   face([at(x,k),at(x+.785,k),at(x+.785,k+1),at(x,k+1)],j%3?'b79e73':'985834',.021,1.11-.057*k);
  }
 }
}
function workFront(b,lamps){
 const {body,bay,roof,face,beam,cord,lamp}=construction(b);
 // Two stepped volumes close the right edge of the view. The near annex
 // has no wall over the water, just a shadowed stack of transverse joists.
 const stock=frame(200.27,0,9.52,.005);
 body(stock,7.1,5.37,-2.43,6.96,'564134');
 roof(stock,7.1,5.37,6.92,2.32,{swatch:ink,wing:1.32,lift:.56});
 bay(stock,0,2.706,3.89,6.27,6.41,'silk');
 bay(stock,0,2.706,.358,3.14,5.087,'closed');
 const west=frame(200.27,0,9.52,PI*.5);
 bay(west,.069,3.58,2.25,5.91,4.73,'dark');
 const sling=frame(201.93,0,13.57);
 for(const side of [-1,1]){
  beam(sling(side*1.51,-2.1,.98),sling(side*1.51,3.54,.98),.396,.451,'3a2c27');
  beam(sling(side*1.4,.052,1.071),sling(side*.6,2.98,-1.32),.296,.296,'4e3628');
 }
 beam(sling(-1.69,3.23,.98),sling(1.65,3.23,.98),.49,.48,'4c362c');
 body(sling,3.82,2.53,-1.83,.52,'423125');
 roof(sling,3.81,2.49,3.46,.69,{swatch:celadon,lift:.218,ridge:false,wing:1.06,run:.6});
 // The wheelpath continues further east between the winch and a dry store.
 const g=frame(207.27,0,9.08,-PI/2);
 body(g,8.23,3.73,-2.1,4.89,'513629');
 bay(g,0,1.877,.69,3.72,6.86,'dark');
 roof(g,8.18,3.74,4.87,1.42,{wing:1.01,swatch:ink});
 const inn=frame(203.93,0,29.4,PI/2);
 body(inn,5.56,5.25,-2.12,3.26,'55382a');
 bay(inn,-1.13,2.645,.75,2.79,2.67,'silk');
 bay(inn,1.4,2.645,.44,2.74,2.32,'open');
 roof(inn,5.56,5.25,3.24,1.72,{swatch:celadon,run:1.25,wing:1.37});
 lamp(inn(1.98,2.99,3.58),.95);lamps.push(amber(200.35,31.38,2.3,1.26));
 // A beam, not a painted mark, is what severing the rope releases.
 const q=frame(187.82,0,storeDoor-.26);
 // The post house sorts damp lantern cloth on a sloping bamboo table.
 // Drop its silhouette beside the hoist. The opposite side alone has tiles.
 const rack=frame(184.21,0,-2.327,-PI/2);
 body(rack,11.54,2.05,-1.99,1.018,'48362e');
 const channel=(u,v,h=0)=>rack(u,1.734-.061*u+.343*v+h,v);
 for(const v of [-.958,.958]){
  beam(rack(-5.76,.746,v),rack(5.76,.746,v),.188,.177,'302226');
  beam(channel(-5.77,v),channel(5.77,v),.164,.237,'74432a');
  for(const u of [-5.406,-2.358,1.04,3.78,5.459])
    beam(rack(u,.043,v),channel(u,v,.123),.129,.161,'4c3022');
 }
 for(let i=0;i<61;i++){
  const u=-5.536+.184*i;
  beam(channel(u,-.912),channel(u,.925),.172,.108,i%4?'6b4b33':'855735');
 }
 const {lathe}=carpentry(b);
 for(const [u,span,tint,r] of [[-5.073,3.631,'756249',.283],[.681,2.188,'394648',.219]]){
   const pin=(x,v,z)=>channel(u+x,v,z+r+.052);
   lathe(pin,[[-1.039,.092],[-.79,.089,'a27343'],[-.766,r,'775439'],[.795,r,tint],
    [.846,.101,'5e4132'],[1.046,.091,'bb9050']],13);
   for(const v of [-.781,.744]){
    beam(channel(u,v,-.061),pin(0,v,.026),.133,.193,'37261f');
    cord(pin(-.083,v,r),pin(.212,v,r*.78),.03,.046,'997948',4);
   }
   const cloth=(x,v)=>channel(u+span*x+.05*sin(v*4.3)*x,v,
     .087+2*r*(1-x)**7+.036*sin(v*13.8+1.07*x));
   for(let i=0;i<9;i++)for(let j=0;j<8;j++){
    const a=i/9,d=(i+1)/9,l=-.706+j*.176,k=l+.176;
    face([cloth(a,l),cloth(a,k),cloth(d,k),cloth(d,l)],j===7||j===0?'876536':tint,0,.921+.063*sin(j*4.71));
   }
 }
 const eastWall=frame(192.1,0,-.32,-.34);
 body(eastWall,1.875,12.086,-1.9,4.103,'3b352b');
 roof(eastWall,1.9,12.1,4.07,1.081,{wing:.63,run:.45,swatch:ink});
 for(const u of [-2.574,2.594]){
  beam(q(u,-1.71,.08),q(u,3.72,.08),.398,.455,'3e302a');
  beam(q(u,.25,.08),q(u,.486,.08),.459,.506,'735336');
  beam(q(u,2.188,.08),q(u*.67,3.09,.08),.218,.248,'533b2e');
 }
 beam(q(-2.91,3.205,.08),q(2.973,3.205,.08),.671,.322,'724432');
 beam(q(-2.79,3.761,.09),q(2.876,3.761,.09),.396,.337,'513829');
 const spindle=[188.86,3.81,storeDoor-.19];
 beam(spindle,[188.78,2.467,7.5],.189,.222,'6c4730');
 beam([188.86,3.09,storeDoor-.21],[188.775,2.441,7.52],.148,.153,'574032');
 cord(spindle,[185.245,3.45,storeDoor-.156],.205,.06,'412926');
 lamp(q(-2.131,3.15,.49),.525,false);
}

// Seen from the drum court. Its north side is a room built into the
// embankment. The ring and the three drums still belong to the ritual.
function hallSide(b,lamps){
 const {body,bay,roof,beam,lamp,cord}=construction(b);
 const oven=frame(161.86,0,-14.18);
 body(oven,8.94,8.09,-2.11,5.27,'5b4032');
 roof(oven,8.94,8.06,5.26,1.734,{swatch:ink,wing:1.26});
 const shop=frame(160.12,0,-8.332);
 body(shop,5.442,4.13,-1.904,3.04,'523a2e');
 bay(shop,-.28,2.083,.66,2.46,4.28,'lit');
 roof(shop,5.41,4.33,3.04,.81,{swatch:celadon,run:1.3,wing:.62});
 const hall=frame(171.366,0,-18.28);
 body(hall,5.47,8.67,-1.94,6.741,'583429');
 bay(hall,0,4.35,.47,4.22,4.73,'open');
 bay(hall,0,4.35,4.431,6.473,4.91,'lit');
 roof(hall,5.68,8.81,6.67,1.887,{swatch:ink,run:1.351,wing:1.227,lift:.513});
 const eave=hall(-2.574,4.29,4.48);
 beam(hall(-3.088,4.29,4.48),hall(3.088,4.29,4.48),.627,.344,'68472d');
 const span=cord(eave,shop(2.42,2.93,2.68),1.342,.038,'442b23');
 for(const k of [.25,.82]){
  const p=span(k);lamp(p,.816);
  lamps.push(amber(p[0],p[2],p[1]-.46,1.319));
 }
 lamps.push(amber(170.381,-13.091,1.61,1.235));
}
function shutters(b){
 const {beam,face}=carpentry(b);
 const at=frame(187.83,0,storeDoor);
 for(let j=0;j<9;j++){
  const x=j*.518-2.326;
  face([at(x,-.653,-.31),at(x,3.148,-.31),at(x+.501,3.148,-.31),at(x+.501,-.653,-.31)],
    j%3?'49362f':'513e34');
 }
 for(const h of [-.13,.47,2.42])beam(at(-2.35,h,-.264),at(2.36,h,-.264),.147,.179,'352523');
 beam(at(-2.241,.64,-.274),at(1.63,2.31,-.274),.186,.208,'5b3930');
}
function latch(b){
 const {cord,beam}=carpentry(b);
 const cleat=[188.783,2.433,7.48],a=[lineKnot.x,lineKnot.floor+.143,lineKnot.y];
 const back=[cargoSlack.x,cargoSlack.floor+.144,cargoSlack.y];
 cord(cleat,a,.096,.071,'a64127',8);
 cord([185.19,3.45,1.01],[185.32,3.13,-5.69],.363,.062,'754536');
 cord([185.32,3.13,-5.69],back,.057,.068,'a23b25',4);
 for(const [x,h,z] of [a,back]){
  beam([x-.31,h-.084,z],[x+.31,h-.084,z],.143,.135,'934026');
  beam([x-.074,h-.013,z-.169],[x+.074,h+.023,z+.168],.149,.111,'c64725');
 }
}
export function mountMarket(root,batch,light){
 let kit;
 function init(){
  const sight=openEaves(light);
  const bake=(name,draw,material=sight.material)=>{
   const b=batch(),lamps=[];
   draw(b,lamps);
   const mesh=b.bake(material);mesh.name=name;
   root.add(mesh);
   return {mesh,lamps};
  };
  const groups=[
   [167,19,14,12,bake('抄纸坊',dryEnd)],
   [196,12,16,24,bake('运灯栈',workFront)],
   [166,-15,15,14,bake('北阁拣信窗',hallSide)],
   [194,14,7,6,bake('钟坠入闸',fallenBell)]
  ];
  function device(x,y,w,h,make){
   const holder=new Group();
   holder.name='水邮 · '+make.name;root.add(holder);
   let last;
   const draw=make((name,shape,reuse=false)=>{
    if(!reuse){
     const b=batch();shape(b);
     last=b.bake(sight.material);
    }
    const mesh=reuse?last.clone(false):last;
    mesh.name=name;holder.add(mesh);
    return mesh;
   },holder,sight.material);
   return {x,y,w,h,holder,draw};
  }
  const devices=[device(172,1,5.8,5.8,fitDrum),device(173,-11,6,5,fitPost),
    device(188,-36,13,5,fitGallery)];
  return {sight,groups,devices,gate:bake('穿堂货闩',shutters).mesh,cable:bake('卸灯绳',latch).mesh};
 }
 return (s,t,f)=>{
  const {x,z,w,depth}=f.center;
  const near=(u,v,dx,dz)=>Math.abs(x-u)<dx+w*.56+6&&Math.abs(z-v)<dz+depth+7;
  if(!kit&&!near(184,6,32,41))return [];
  kit??=init();
  const {sight,groups,gate,cable,devices}=kit,lamps=[];
  sight.update(s,f);
  for(const [u,v,dx,dz,piece] of groups){
   const show=near(u,v,dx,dz);
   piece.mesh.visible=show;
   if(show)lamps.push(...piece.lamps);
  }
  const open=fairDoors(s);
  const effect=open&&!f.reduced&&s.fx?.find(q=>q.shutter&&q.ropeEnd&&q.t<q.time);
  const inReach=near(187.6,3.76,5,10);
  const progress=effect?min(1,effect.t/effect.time):open?1:0;
  gate.visible=inReach&&progress<1;
  gate.position.y=4.11*(1-(1-progress)**3);
  cable.visible=inReach&&!open;
  let press;
  for(const p of devices){
   p.holder.visible=near(p.x,p.y,p.w,p.h);
   if(p.holder.visible)p.draw(press??=drumPress(s),f.reduced,lamps,s,t);
  }
  return lamps;
 };
}
