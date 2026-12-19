import {carpentry,stain} from './festival-joinery.js';
import {casing} from './mill-hull.js';
import {finished} from './delta.js';
import {ebbEstuarySurface as tide} from './depth.js';
import {footRise,crestRise,lowerBank,scarf,rise,drumSeal,pressSeal,gateSeal} from './mill-tail.js';

const {PI,sin,cos,max,min,hypot,abs,ceil}=Math;
const rollX=261.78,rollY=79.82,spindle=2.31,radius=1.865;
const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t);};

// A submerged tow cable bears against the roll below the old tide
// mark. Walking the whole sill winds one turn, backing off unwinds it.
// Either dry shoulder shows the same face, regardless of travel order.
export function tallyTurn(p,won,still){
 if(!won)return 0;
 if(still)return PI;
 const wet=ease((p.y-81.3)/1.56)*ease((-.38-(p.floor??0))/.39);
 const load=ease((6.18-abs(p.x-rollX))/5.38);
 return (p.x<rollX?1:-1)*PI*wet*load;
}

// Do not force normals upward on a rotating drum. A surface on its
// underside in the rest pose becomes the lit, front-facing paper.
function windingSheet(b){
 const face=(v,c,light=0,shade=1)=>b.facet(v,stain(c),false,light,shade);
 const at=(x,a,r=radius)=>[x,r*sin(a),r*cos(a)];
 const ribs=[[-2.78,.315],[-2.61,.334,'a07b48'],[-2.61,1.64,'3c3028'],
  [-2.51,1.792,'8c6432'],[-2.38,1.883,'3c332a'],[-2.28,1.898,'c39858'],
  [-2.24,radius,'423328'],[2.24,radius,'c9954b'],[2.28,1.898,'443428'],
  [2.38,1.883,'bb8c45'],[2.51,1.792,'42372a'],[2.61,1.64,'97713d'],
  [2.61,.334,'3e3529'],[2.78,.315,'946638']];
 const paper=['c4985d','d1a66c','d1a565','c59a5f','c79957','d2a767'];
 for(let k=0;k<56;k++){
  const a=PI*k/28,z=a+PI/28;
  for(let j=1;j<ribs.length;j++){
   const [l,r]=ribs[j-1],[u,v,c]=ribs[j];
   face([at(l,a,r),at(u,a,v),at(u,z,v),at(l,z,r)],j===7?paper[k%6]:c,j===7?.137:0);
  }
  for(const side of [-1,1]){
   const edge=side*(1.974+.028*sin(k*.88));
   const x=side>0?edge:-2.221,u=side>0?2.221:edge;
   face([at(x,a,1.872),at(u,a,1.872),at(u,z,1.872),at(x,z,1.872)],k%3?'916739':'956e3a');
  }
 }
 // The two inscriptions are brushed in local sheet coordinates.
 // Short chords keep even the fine dots on the cylindrical face.
 function brush(arc,x,size,strokes){
  const point=(l,h)=>at(x+(l-.5)*size,arc+(.5-h)*size/radius,radius+.019);
  for(const [x0,y0,x1,y1,w=.091] of strokes){
   const dx=x1-x0,dy=y1-y0,d=hypot(dx,dy),n=ceil(d*size/.212);
   const tip=(t,side)=>{
    const q=w*side*(.62-.259*t)/d;
    return point(x0+t*dx+dy*q,y0+t*dy-dx*q);
   };
   for(let j=0;j<n;j++){
    const a=j/n,z=(j+1)/n;
    face([tip(a,-1),tip(z,-1),tip(z,1),tip(a,1)],'30251d');
   }
  }
 }
 const a=.61,z=a+PI;
 brush(a,-.924,1.76,[[.16,.247,.843,.216,.119],[.047,.791,.967,.751,.143]]);
 brush(a,.934,1.74,[[.014,.093,.98,.055],[.155,.24,.838,.221],[.155,.238,.159,.595],
  [.838,.209,.819,.582],[.15,.421,.834,.407,.068],[.128,.599,.854,.567],
  [.514,.074,.489,.575],[.489,.575,.384,.817],[.384,.817,.034,.961],
  [.173,.676,.582,.875],[.582,.875,.985,.936,.132]]);
 brush(z,-1.3,1.21,[[.091,.162,.833,.132,.12],[.825,.126,.556,.575,.103],
  [.559,.563,.322,.809],[.32,.805,.038,.946],[.176,.304,.58,.747],[.58,.747,.964,.918,.143]]);
 brush(z,0,1.21,[[.066,.227,.933,.177],[.149,.309,.34,.463],[.804,.264,.665,.476],
  [.034,.546,.986,.499],[.512,.048,.497,.971,.111],[.448,.543,.289,.778],
  [.29,.77,.024,.901],[.532,.53,.746,.791],[.735,.787,.95,.889]]);
 brush(z,1.3,1.21,[[.055,.318,.054,.76],[.035,.33,.229,.31],[.22,.277,.223,.703],
  [.054,.728,.25,.682],[.264,.319,.526,.286],[.381,.081,.391,.927],[.413,.898,.288,.852],
  [.261,.654,.509,.539],[.647,.069,.766,.232],[.521,.333,.966,.295],
  [.567,.425,.676,.77],[.887,.374,.734,.807],[.46,.878,.992,.838,.114]]);
}

function bed(b){
 const {beam,face}=carpentry(b);
 casing(b,drumSeal,[[-1.48],[-.614,'314843'],[.017,'323d37'],[.226,'776341'],[.362,'43362a']]);
 // The axle is let into a pair of splayed oak cheeks, not upright posts.
 for(const side of [-1,1]){
  const x=rollX+side*2.925,u=x+side*.308;
  for(const z of [-1,1]) {
   const foot=[x,.357,rollY+z*(z<0?1.414:.779)],pin=[x,spindle,rollY];
   beam(foot,pin,.528,.424,'5a4231');
   beam([u,.358,foot[2]],[u,spindle,rollY],.13,.186,'956d38');
  }
  const cap=(i,r,k)=>[x+side*k,spindle+r*sin(i),rollY+r*cos(i)];
  for(let j=0;j<24;j++){
   const a=j*PI/12,z=a+PI/12;
   for(const [r,k,t,v,c] of [[.48,-.25,.51,.34,'665033'],[.51,.34,.44,.4,'d1a463'],
    [.44,.4,.314,.4,'6a5233'],[.314,.4,.29,.421,'a37846'],[.29,.421,0,.421,'3b352a']])
    face([cap(a,r,k),cap(a,t,v),cap(z,t,v),cap(z,r,k)],c);
  }
 }
 // The east shoulder climbs directly out of the basalt dam. A single
 // cambered shoe crosses the whole caisson, bearing on the press foot.
 casing(b,pressSeal,[[-1.56],[-.537,'33413f'],[.53,'3b453d'],[.703,'706043'],
  [1.44,'514636'],[1.601,'625549'],[1.86,'43382e']]);
 const ribs=[[269.27,75.14,81.41,2.17],[270.41,73.43,81.45,2.86],
  [271.31,72.14,81.457,3.33],[273.14,73.17,81.41,3.16],[274.58,74.01,80.09,2.42],[275.395,76.39,76.85,1.93]];
 const cheek=([x,y,z,h])=>{
  const at=(t,l)=>[x,l,y+t*(z-y)];
  return [at(0,1.859),at(0,h-.14),at(.066,h),at(.196,h+.172),at(.245,h+.192),
   at(.676,h+.127),at(.72,h+.105),at(.919,h),at(1,h-.23),at(1,1.859)];
 };
 const colours=['292b26','574834','735433','b2874f','443628','ab824e','5a4430','8c6335','302f2a'];
 for(let i=1;i<ribs.length;i++){
  const a=cheek(ribs[i-1]),z=cheek(ribs[i]);
  for(let j=0;j<colours.length;j++)face([a[j],a[j+1],z[j+1],z[j]],colours[j]);
 }
 for(const end of [ribs[0],ribs.at(-1)]){
  const strip=cheek(end),base=([x,h,y])=>[x,1.86,y];
  for(let j=2;j<strip.length-1;j++){
   const a=strip[j-1],z=strip[j];
   face([a,z,base(z),base(a)],j%2?'42362d':'322b24');
  }
 }
}

// The closed state presents the crosswise bronze roller and the block
// riding behind it. Its north lip stays below a foot seen at the lowest
// play camera angle. It needs no circular cut through the solid heel.
function raisedPress(b){
 const {face}=carpentry(b);
 const [[west,north],[east],[,south]]=gateSeal;
 const shoe=[[north,-.19],[north,.153,'634827'],[north+.104,.168,'b9914f'],
  [north+.264,.16,'302d23'],[north+.906,.27,'57402a'],[76.87,.29,'3b312a'],
  [77.01,.684,'8b622f'],[77.18,.727,'b48247'],[78.465,.804,'3c2f24'],
  [78.7,1.083,'564128'],[79.41,1.264,'30271f'],[80.69,1.164,'483825'],
  [south,.898,'896332'],[south,.683,'a37743'],[south,-.61,'3e3329'],[south,-1.05,'25403c']];
 const at=(x,j)=>[x,shoe[j][1],shoe[j][0]];
 for(let j=1;j<shoe.length;j++){
  face([at(west,j-1),at(east,j-1),at(east,j),at(west,j)],shoe[j][2],j===7?.104:0);
  for(const x of [west,east]){
   const under=i=>[x,-1.053,shoe[i][0]];
   face([at(x,j-1),at(x,j),under(j),under(j-1)],'39352a');
  }
 }
 const sleeve=[[west,.318],[265.93,.318,'665235'],[266.08,.591,'765335'],[266.14,.678,'cca861'],
  [266.49,.675,'966836'],[266.58,.57,'856337'],[268.47,.57,'b08048'],[268.553,.675,'795a37'],
  [268.881,.675,'bc8b4a'],[268.983,.423,'674b2d'],[east,.423,'503c27']];
 const pin=(a,i)=>[sleeve[i][0],1.443+sin(a)*sleeve[i][1],79.926+cos(a)*sleeve[i][1]];
 for(let j=1;j<sleeve.length;j++)for(let i=0;i<24;i++){
  const a=PI*i/12,z=a+PI/12;
  face([pin(a,j-1),pin(a,j),pin(z,j),pin(z,j-1)],sleeve[j][2],.084,.85+.12*sin(2*a));
 }
}

// After releasing pressure, the return shoe seats at floor height
// between the jaws. Continuous marks run along it, never across it.
function loweredPress(b){
 const {face}=carpentry(b);
 const [[west,north],[east],[,south]]=gateSeal;
 const rows=[north,north+.173,north+.396,76.91,79.49,76.91+.812/.234,south-.246,south-.164,south];
 const stops=[0,.089,.113,.236,.719,.791,.819,.963,1];
 const at=(t,y)=>[west+(east-west)*t,footRise(y)+.008,y];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],z=rows[i];
  const c=['554a37','b28b53','485142','424c42','484735','b48643','584431','382d23'];
  for(let j=1;j<stops.length;j++){
   const lo=stops[j-1],hi=stops[j];
   face([at(lo,a),at(hi,a),at(hi,z),at(lo,z)],c[j-1],j===2||j===6?.101:0,1-i*.036);
  }
 }
}

// The curved groove runs from cheek to cheek and disappears beneath
// each solid footing. Its cables lie in the floor, free of any lip.
function tread(b){
 const {face}=carpentry(b);
 const point=(t,k)=>{
  const w=k*(.34+.104*sin(3*PI*t)**2);
  const x=rollX-(3.284+w)*cos(PI*t),y=80.31+(4.571+w)*sin(PI*t);
  return [x,footRise(y)-.024-.029*abs(k),y];
 };
 const span=[-1,-.74,-.56,-.351,-.134,.203,.341,.489,.68,1];
 const ink=['2c2c27','4c4933','554933','212a25','675234','9a784d','394435','252b29','353832'];
 for(let i=0;i<47;i++){
  const t=i/47,u=(i+1)/47;
  for(let j=1;j<span.length;j++){
   const a=span[j-1],z=span[j];
   face([point(t,a),point(t,z),point(u,z),point(u,a)],ink[j-1],0,.93+.063*sin(i*.73+j));
  }
 }
}

// The stone is undercut by the water. Follow the two surveyed slopes
// right round the bank; the green tide stain itself stays horizontal.
function wetBank(b){
 const {face}=carpentry(b);
 const shore=[...rise.slice(2,7),...lowerBank];
 // Dark wash on the worn tongue of stone where it meets the timber.
 for(let i=1;i<scarf.length;i++){
  const at=(j,w)=>[scarf[j][0]+w*(.79+.086*sin(j*2.17)),footRise(scarf[j][1])-.032,scarf[j][1]];
  for(const [a,z,c] of [[-.36,-.16,'19242e'],[-.16,.056,'25323a'],[.056,.21,'2e3840'],[.21,.47,'313e47']]){
   face([at(i-1,a),at(i-1,z),at(i,z),at(i,a)],c,0,.86+.071*sin(i*.72));
  }
 }
 const profile=(x,y,n,m,s)=>{
  const grade=x>271?crestRise:footRise,level=grade(y),drop=level-tide;
  const skim=.035*sin(1.37*s)+.017*cos(s*3.75);
  const ledge=.158+.101*sin(s*.73)+.087*cos(s*2.773);
  const at=(w,h)=>[x+w*n,h,y+w*m];
  const top=w=>at(w,grade(y+w*m)+.004);
  return [at(.43+ledge,tide-.59),at(.268+ledge,tide-.147+skim),
   at(.17+ledge,tide+.022+skim),at(.143+ledge,tide+.071+skim),
   at(.112+ledge,tide+.121+.5*skim),at(.075+ledge,tide+.523*drop),
   at(.064,tide+.711*drop),at(.046,level-min(.127,.17*drop)),top(.031),
   top(-.11-.024*sin(3.13*s)),top(-.282-.078*cos(1.323*s))];
 };
 const stone=['263d3d','385753','84906d','486b61','273f3d','3a4039',
  '534336','7c674b','6c5f49','413f35'];
 const normal=([x,y],[u,v])=>{
  const d=hypot(u-x,v-y);
  return [(v-y)/d,(x-u)/d];
 };
 const points=shore.map(([x,y],i)=>{
  const [n,m]=normal(shore[max(0,i-1)],shore[min(shore.length-1,i+1)]);
  return [x,y,n,m];
 });
 let s=0,last=profile(...points[0],0);
 for(let i=1;i<points.length;i++){
  const a=points[i-1],z=points[i],length=hypot(z[0]-a[0],z[1]-a[1]),n=ceil(length/.391);
  for(let k=1;k<=n;k++){
   const p=a.map((v,j)=>v+(z[j]-v)*k/n);
   s+=length/n;
   const next=profile(...p,s);
   for(let j=0;j<stone.length;j++){
    face([last[j],last[j+1],next[j+1],next[j]],stone[j],0,
     .9+.08*cos(s*1.593+j*.31)+.08*sin(s*.715+j*.54));
   }
   last=next;
  }
 }
}

export function mountTallyHouse(make){
 make('TallyHouse',bed);
 make('WornEmbankment',b=>{wetBank(b);tread(b);},false);
 const press=make('RaisedPress',raisedPress,false);
 const walk=make('LoweredPress',loweredPress,false);
 const paper=make('SecondWatch',windingSheet);
 paper.position.set(rollX,spindle,rollY);
 return (p,t,open,still,s)=>{
  press.visible=!open;walk.visible=open;
  paper.rotation.x=tallyTurn(p,!!s.tide?.ledger&&finished(s,'Winder'),still);
  return [];
 };
}
