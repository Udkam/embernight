import {carpentry,frame} from './festival-joinery.js';

const {PI,cos,sin,max}=Math;
const oak='714a32',wood='533729',edge='b28b54',ink='2a4544',seal='ad412d';

// Work in sheet coordinates. Short tapered strokes and seal impressions
// follow the curvature of their own sheet, even on the lifted corner.
function marks(face,at){
 function oval(x,y,w,h,c,depth=.012,angle=0,lit=0){
  const arc=[];
  for(let j=0;j<12;j++){
   const a=2*PI*j/12,u=w*cos(a),v=h*sin(a);
   arc.push(at(x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),depth));
  }
  face(arc,c,lit);
 }
 function stroke(path,dye=ink,depth=.012){
  let prev;
  for(const [i,[x,y,w]] of path.entries()){
   const a=path[i-1]||path[i],b=path[i+1]||path[i],dx=b[0]-a[0],dy=b[1]-a[1];
   const s=w/Math.hypot(dx,dy),line=[at(x-dy*s,y+dx*s,depth),at(x+dy*s,y-dx*s,depth)];
   if(prev)face([...prev,line[1],line[0]],dye);
   prev=line;
  }
 }
 function paw(x,y,r,c,depth,lit=0){
  oval(x,y+.128*r,.245*r,.174*r,c,depth,0,lit);
  for(const d of [-2,-1,0,1,2]){
   const a=d*.626;
   oval(x+.343*r*sin(a),y-.282*r*cos(a),(.078-.006*Math.abs(d))*r,.103*r,c,depth,a*.58,lit);
  }
 }
 return {oval,stroke,paw};
}

function sheet(face,place,width,height,key,hero){
 const paper=hero?'f1e7ce':['a89f83','c0c6b8','a5b4b1','d9c9a7','a6a697','b0c0bc'][key];
 const at=(u,v,lift=0)=>{
  const x=width*(u-.5),curl=max(0,(u+v-1.58)/.42)**2;
  return place(x+.048*v*sin(key),-height*v+.083*curl+.014*v*sin(8*u+key),
    lift+.13*v*v+.068*v*sin(5*u+.7*key)+.102*curl);
 };
 const n=hero?12:5;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/n,d=(i+1)/n,y=j/n,p=(j+1)/n;
  face([at(x,y),at(d,y),at(d,p),at(x,p)],paper,hero?.133:.032,
   .99-.19*(1-y)**5+.052*cos(6*x+key));
 }
 const {stroke,oval,paw}=marks(face,at);
 for(const u of [.071,.929])stroke([[u,.061,.003],[u,.45,.004],[u,.951,.003]],'aa9e7d');
 if(hero){
  stroke([[.07,.78,.049],[.27,.681,.046],[.41,.55,.037],[.39,.46,.028],
   [.47,.337,.019],[.63,.281,.011],[.74,.163,.002]]);
  stroke([[.27,.68,.027],[.45,.627,.023],[.553,.534,.014],[.73,.53,.003]]);
  stroke([[.42,.521,.022],[.26,.398,.011],[.19,.271,.002]]);
  for(let i=0;i<7;i++){
   const a=2*PI*i/7;
   oval(.62+.091*sin(a),.364-.07*cos(a),.044,.075,'9e8460',.019,a);
   oval(.62+.091*sin(a),.364-.07*cos(a),.035,.066,'fff6de',.024,a,.2);
  }
  oval(.62,.364,.042,.032,'b88244',.032);
  paw(.676,.739,.436,seal,.025,.083);
 }else{
  // The return letters are different lengths. One carries the branch
  // itself, faded to grey, without the white blossom of the player's page.
  if(key===1||key===5){
   stroke([[.16,.846,.038],[.334,.673,.039],[.48,.626,.024],[.54,.395,.016],
    [.639,.337,.009],[.66,.168,.003]],'526361');
   stroke([[.351,.675,.017],[.335,.447,.016],[.211,.343,.004]],'526361');
   stroke([[.531,.444,.014],[.734,.411,.009],[.808,.305,.002]],'677370');
   for(const [x,y,a] of [[.32,.46,-1.1],[.419,.546,.68],[.52,.25,-.81],[.73,.246,.94]])
    oval(x,y,.03,.074,'55685e',.017,a);
  }else{
   for(let j=0;j<(key===4?1:3);j++){
    const x=.732-.211*j,y=.35+.35*(.5+.5*cos(j*3+key));
    for(let k=0;k<3+(j+key)%3;k++){
     const q=.137+k*y*.219,a=sin(k*3+j+key)*.051;
     stroke([[x+a,q,.006],[x-.037,q+.035,.022],[x+.026,q+.121*y,.008]],'48595b');
     if(a>0)stroke([[x-.063,q+.031,.003],[x+.067,q+.022,.014]],'5e6f6b');
    }
   }
  }
  const x=key%2?.678:.138,y=.732-.054*sin(key*3.71);
  face([at(x,y,.018),at(x+.128,y,.018),at(x+.128,y+.101,.018),at(x,y+.101,.018)],'9c4e37');
 }
}

export function dryingLetters(b){
 const {face,beam}=carpentry(b);
 // One empty bay lets the working letter read against the dark boards.
 for(const [j,[x,w,h]] of [[-3.81,.557,.97],[-2.986,.906,1.27],[.247,.621,1.031],
  [1.096,.862,1.451],[1.811,.359,.917],[3.286,1.013,1.19]].entries()){
  const u=(x+5.14)/10.8;
  const at=frame(x,.31+.02*u-1.264*u*(1-u),.011*(x-.22),.161*sin(4*j));
  sheet(face,at,w,h,j,false);
  beam(at(-.03,.053,.023),at(.028,-.173,.065),.077,.085,'966b42');
  beam(at(-.064,-.039,.068),at(.063,-.042,.081),.029,.035,edge);
 }
}

export function letter(b){
 const {face,beam}=carpentry(b);
 sheet(face,frame(0,.654,-.071),1.07,1.31,3,true);
 beam([-.56,.654,-.068],[.56,.654,-.068],.057,.064,'8d6444');
}

export function rack(b){
 const {face,beam,cord}=carpentry(b);
 // Hinged jaws hang from cantilevers. Keep the full footpath underneath.
 for(const sign of [-1,1]){
  const x=sign*.65;
  beam([x,3.29,-2.12],[x,3.14,-.14],.123,.143,oak);
  beam([x,3.44,-1.99],[x,3.16,-.68],.073,.075,edge);
  cord([x,3.14,-.246],[x,2.69,-.232],.017,.037,'887350',3);
 }
 beam([-1.253,2.68,-.224],[1.12,2.68,-.224],.151,.127,wood);
 for(const [x,y] of [[-.374,2.37],[.332,2.053]]){
  cord([x,2.71,-.216],[x,y+.15,-.016],.022,.048,'b09869',4);
  const at=frame(x,y,-.035);
  beam(at(0,.222,-.086),at(0,-.053,-.114),.137,.119,wood);
  beam(at(0,.243,.042),at(0,-.042,-.011),.143,.078,'a47747');
  beam(at(-.103,.061,.075),at(.108,.061,.075),.052,.047,'d3ae68');
 }
 // A small wooden paw die, cut in two depths. A-Que recognises the
 // yellow cloth tied to the lower jaw.
 const block=frame(-1.162,2.136,-.252,.23);
 cord(block(0,.516,0),block(0,.283,0),0,.047,oak,2);
 for(let i=0;i<8;i++){
  const a=i*PI/4,c=(i+1)*PI/4;
  const p=(v,z)=>block(.288*cos(v),.31*sin(v),z);
  face([block(0,0,.072),p(a,.072),p(c,.072)],'a67a49');
  face([p(a,-.063),p(c,-.063),p(c,.072),p(a,.072)],wood);
 }
 const {paw}=marks(face,(u,v,z)=>block(u,-v,.072+z));
 paw(.005,.012,.56,'513624',.008);
 paw(0,0,.488,'d8ac6a',.016);
 // A thumb-wide loop wraps the exposed end of the low brass pin.
 // Its two cut ends stay with the clamp when the sheet is released.
 const knot=frame(.401,2.053,.04);
 const braid=(path,tone)=>{
  let prev;
  for(const [x,y,z,w,twist] of path){
   const cur=[-1,0,1].map(k=>knot(x+w*k,y+.011*k,z+twist*k+.006*(1-k*k)));
   if(prev)for(let j=0;j<2;j++)face([prev[j],prev[j+1],cur[j+1],cur[j]],j?tone:'985126',.052);
   prev=cur;
  }
 };
 braid([[0,0,-.012,.021,0],[0,.028,-.032,.024,0],[0,.04,0,.024,0],
  [0,.031,.031,.022,0],[0,0,.034,.023,.004],[0,-.031,.027,.021,.003],
  [.014,-.046,.048,.023,-.002],[.031,-.088,.076,.018,.006],
  [.076,-.121,.061,.012,-.007]],'e9b853');
 braid([[0,.022,.017,.015,.004],[.009,-.019,.04,.022,.005],
  [-.026,-.062,.064,.02,-.004],[-.027,-.091,.05,.012,.007]],'cc862f');
}

export function receipt(b){
 const {face,beam}=carpentry(b),at=(u,v,z=0)=>[u,-v,z];
 face([at(-.484,-.429),at(.484,-.429),at(.435,.326),at(.051,.518),at(-.464,.363)],'e0d9b9',.12);
 beam([-.501,.435,0],[.501,.435,0],.064,.071,edge);
 const {paw}=marks(face,at);
 paw(0,0,.868,seal,.018,.133);
}
