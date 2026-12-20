import {carpentry,frame,stain} from './festival-joinery.js';
import {islands,keepsake} from './delta.js';
import {teaBasket,wellStove} from './tea-service.js';
import {springVault,springEave,springPour,scouredStones,teaEmbankment} from './tea-court.js';
import {teaCoat} from './tea-atlas.js';
export {wellApron as ashFlues} from './tea-court.js';
import {steamCadence} from './tea-steam.js';
import {mountServingWindow} from './simmer-window.js';
import {mountLadle} from './simmer-ladle.js';

const {cos,sin,PI,min,max,hypot}=Math;
const clamp=x=>max(0,min(1,x));
const tau=PI*2;
const ash=['524737','453e32','393933','645541'];
const copper=['9d6941','88613e','b17a4b','976338'];
function cup(b,at,r,colour,filled){
 const {lathe}=carpentry(b),base=(x,h,z)=>at(x*r,h*r,z*r);
 lathe(base,[[0,.517],[.098,.551,'544438'],[.376,.882,colour],[.741,1,colour],
  [.786,.987,'ccbd94'],[.788,.896,'dbcb9e'],[.612,.856,'8e8667'],[.314,.596,'756949']],14);
 if(filled)lathe(base,[[.53,.792],[.535,.793,'b06e2e',.113]],14);
}

// The old three collision bodies are the soot basket, the shared soup
// counter and the copper kettle. A warm spring, no open fire.
export function wellStation(b,x,z,r){
 const {lathe,face,beam,cord}=carpentry(b),at=frame(x,.006,z,x<0?-.28:0);
 const block=(x,h,z)=>at(x*r,h,z*r);
 if(z<0){
  // The basket straddles an ash pit. Both cheeks sit directly under
  // its load rails, leaving a mouth where the paddle sweeps ash out.
  for(const side of [-1,1]){
   beam(at(-.567,.159,side*.43),at(.557,.159,side*.43),.357,.374,'453c34');
   beam(at(-.581,.356,side*.43),at(.617,.356,side*.43),.362,.093,'94734e');
  }
  beam(at(-.42,.118,-.411),at(-.42,.118,.411),.381,.308,'423d35');
  face([at(-.29,.045,-.261),at(.76,.023,-.224),at(.773,.024,.283),at(-.29,.068,.246)],'302e29');
  for(const side of [-1,1]){
   beam(at(-.51,.457,.441*side),at(.53,.447,.434*side),.146,.142,'67422e');
   beam(at(-.591,1.12,.475*side),at(.61,1.12,.485*side),.106,.124,'9e7745');
   for(let j=-2;j<=2;j++)beam(at(.196*j,.473,.425*side),at(.253*j,1.128,.462*side),.174,.081,'755438');
  }
  for(const side of [-1,1])beam(at(.58*side,1.136,-.477),at(.58*side,1.136,.477),.103,.123,'81562c');
  for(let i=0;i<8;i++){
   const a=tau*i/8,p=t=>at(.523*cos(t),1.086+.063*sin(3*t),.424*sin(t));
   face([p(a),p(a+PI/4),at(-.112,1.361,.035)],i%2?'817b67':'9f9681');
  }
  beam(at(-.371,1.263,.217),at(.474,1.655,-.397),.08,.063,'76603d');
  return;
 }
 if(x<0){
  // Low shelf, cubby and ladle. The exposed rim reads from the far door.
  for(const side of [-1,1]){
   const u=side*.628;
   beam(at(u,.11,-.651),at(u,.11,.676),.45,.34,'4c4333');
   beam(at(u,.408,-.589),at(u,.408,.633),.383,.34,'54412e');
   beam(at(u,.532,-.733),at(u,.532,.697),.208,.093,'ad7848');
  }
  beam(at(-.571,.197,-.532),at(.547,.197,-.532),.312,.489,'403429');
  face([at(-.41,.05,-.384),at(.41,.05,-.384),at(.431,.032,.786),at(-.414,.036,.784)],'3d5147');
  for(let i=-3;i<=3;i++){
   const u=i*.312,w=Math.sqrt(r*r-u*u)-.07;
   beam(at(-w,.672,u),at(w,.672,u),.293,.178,i%3?'805a38':'93683c');
  }
  cup(b,(x,h,z)=>at(-.19+x,.755+h,.133+z),.636,'668176',false);
  for(const [u,v,n] of [[-.65,-.561,1],[.401,-.63,2],[.656,.249,3]]){
   for(let i=0;i<n;i++)cup(b,(x,h,z)=>at(u+x,.756+h+.106*i,v+z),.286,'988c71',false);
  }
  cord(at(-.832,.672,.721),at(.281,.672,.943),.274,.047,'c0a06c');
  return;
 }
 // The far half of the kiln survives. The open, scorched throat faces
 // the receiving channel and the strap legs still bear on its rim.
 lathe(block,[[-.09,.842],[.107,.93,'2f3b36'],[.176,.852,'333e36']],14);
 for(let i=0;i<14;i++){
  const a=-2.572+i*.367,z=a+.367;
  const rim=(t,d,h)=>block(d*cos(t),h,d*sin(t));
  face([rim(a,.972,-.038),rim(z,.972,-.038),rim(z,.883,.407),rim(a,.883,.407)],ash[i%4]);
  face([rim(a,.883,.407),rim(z,.883,.407),rim(z,.656,.431),rim(a,.656,.431)],i%3?'936936':'a27e48');
  face([rim(a,.656,.431),rim(z,.656,.431),rim(z,.645,.16),rim(a,.645,.16)],'342a21');
  if(i===0||i===13){
   const t=i===0?a:z;
   face([rim(t,.972,-.038),rim(t,.883,.407),rim(t,.656,.431),rim(t,.645,.071)],'604c30');
  }
 }
 for(const side of [-1,1]){
  const leg=(u,h)=>at(u,h,side*.974);
  beam(leg(-.436,.261),leg(-.147,1.089),.158,.159,'6b472c');
  beam(leg(.296,.239),leg(-.139,1.081),.145,.158,'744a2a');
  beam(leg(-.061,1.024),at(-.058,1.024,side*.791),.182,.208,'bb935a');
 }
}

// Swivel about the supported trunnions; the lip, grip and body travel
// together. Local origin is the hinge, not the centre of the mesh.
function bronzeKettle(b){
 const {lathe,beam,face}=carpentry(b);
 const at=frame(0,0,0);
 lathe(at,[[-.571,.454],[-.477,.726,'493a2c'],[-.296,.841,'745332'],[.056,.89,copper],
  [.157,.882,'b48c55'],[.393,.764,copper],[.528,.497,'935528'],[.593,.508,'d8a954'],
  [.631,.536,'543924'],[.721,.369,'715033'],[.734,.089,'ac7840'],[.818,.127,'8c5e36'],[.881,.101,'c09257']],22);
 const spout=[[-.662,-.216,.272],[-.95,-.096,.221],[-1.072,.153,.143],[-1.228,.337,.117],[-1.414,.383,.133],[-1.483,.388,.135]];
 const rim=(k,a,r=1)=>{
  const [x,y,d]=spout[k],p=spout[max(0,k-1)],q=spout[min(spout.length-1,k+1)];
  const nx=q[1]-p[1],ny=p[0]-q[0],l=hypot(nx,ny);
  return [x+r*d*cos(a)*nx/l,y+r*d*cos(a)*ny/l,r*d*sin(a)];
 };
 for(let i=0;i<11;i++){
  const a=i*tau/11,t=a+tau/11;
  for(let j=1;j<spout.length;j++)face([rim(j-1,a),rim(j-1,t),rim(j,t),rim(j,a)],j===5?'d7b66a':'aa7040');
  face([rim(5,a),rim(5,t),rim(5,t,.746),rim(5,a,.746)],'e2c784');
  face([rim(5,a,.75),rim(5,t,.75),rim(4,t,.71),rim(4,a,.71)],'4e3621');
 }
 for(const side of [-1,1]){
  const arm=t=>[1.157*cos(t),.407+1.052*sin(t),side*.078];
  for(let i=1;i<=16;i++){
   const t=-.184+(PI+.368)*i/16,s=t-(PI+.368)/16;
   beam(arm(s),arm(t),.096,.107,i>5&&i<13?'d1a55c':'6d4d32');
  }
  for(const u of [-1,1])beam(arm(u>0?-.184:PI+.184),at(u*.696,.193,side*.092),.156,.156,'895e36');
 }
}



function leafBed(b){
 const {face,beam}=carpentry(b);
 const mid=(u,v)=>[.657*u,.025,.491*v-.261*u];
 const points=[[-.954,.02],[-.513,-.368],[.214,-.428],[.619,-.256],[1,.032],[.461,.306],[-.32,.462]];
 for(const [i,p] of points.entries()){
  const a=mid(...p),z=mid(...points[(i+1)%points.length]);
  face([[0,.031,0],a,z],i>3?'47815c':'67a668',.096);
  beam(a,z,.017,.013,'b1da8b',.077);
 }
 beam(mid(-1.031,.071),mid(.932,0),.026,.032,'dfebb3',.119);
 for(const s of [-1,1])for(const i of [-.47,.019])beam(mid(i,.038),mid(i+.26,.33*s),.017,.024,'b4df95',.08);
 b.ring([0,0],1,.042,.027,stain('add88b'),54,.122);
}

function floatLeaves(make){
 const spots=[0,1].map(i=>{
  const leaf=make('BrewingLeaf'+i,leafBed);
  const pulse=make('SteamTiming'+i,b=>b.ring([0,0],1,.024,.034,stain('f9eaba'),56,.22));
  return (point,time,reduce)=>{
   const view=!!point&&time>=point.show&&time<point.wind+steamCadence.span;
   leaf.visible=pulse.visible=view;
   if(!view)return;
   const rise=clamp((time-point.show)/(point.wind-point.show));
   leaf.scale.set(point.r,1,point.r);
   leaf.position.set(point.x,i*.003,point.y);
   pulse.position.set(point.x,i*.004,point.y);
   const r=point.r*(.742+.23*rise);
   pulse.scale.set(r,1,r);
   if(!reduce)leaf.position.y+=.002*sin(time*2.63);
  };
 });
 return (pot,time,reduce)=>spots.forEach((draw,i)=>draw(pot?.leaves[i],time,reduce));
}

export function mountSpring(make,light){
 make('AshVault',b=>{springVault(b);scouredStones(b);teaEmbankment(b);});
 make('VaultFall',springPour,teaCoat(light.material(),'spring'));
 const roof=make('TeaWellEave',springEave);
 const pot=make('CopperBrewer',bronzeKettle);
 const float=floatLeaves(make);
 const silhouettes=mountServingWindow(make),ladle=mountLadle(make);
 const stream=make('TeaFromSpout',b=>{
  const {face}=carpentry(b);
  const thread=(t,k)=>[-.428*t,.013-t*t,.041*k];
  for(let i=0;i<9;i++){
   const t=i/9,q=(i+1)/9;
   face([thread(t,-1),thread(t,1),thread(q,1),thread(q,-1)],'e5ac5b',.091);
  }
 });
 pot.position.set(wellStove.x-.064,1.033,wellStove.y);
 const measure=make('FourCups',b=>{
  for(let i=0;i<4;i++){
   const a=.126+i*.346;
   cup(b,frame(wellStove.x+1.135*cos(a),.411,wellStove.y+1.135*sin(a)),.168,'6b8879',true);
  }
 });
 return (s,f)=>{
  const bag=teaBasket(s),steep=!s.fight&&s.id==='Simmer'?bag?.steep:null;
  silhouettes(s,f.reduced);
  ladle(s,f.reduced);
  const t=steep?s.now-steep.since:0;
  const across=(s.p.x-383.1)*.665-(s.p.y-113.92)*.747;
  roof.visible=!(across> -4.61&&s.p.floor<-.182);
  const tilt=f.reduced?0:clamp(t*3.94)*clamp((.998-t)*3.41)*.454;
  measure.visible=keepsake(s,islands.Simmer.book);
  pot.rotation.z=tilt;
  float(steep,t,f.reduced);
  stream.visible=!!steep&&t>.163&&t<.864;
  if(stream.visible){
   const end=pot.position.y-1.44*sin(tilt)+.388*cos(tilt);
   stream.position.set(pot.position.x-1.446*cos(tilt)-.388*sin(tilt),end,wellStove.y);
   stream.scale.y=end-.021;
  }
  if(!steep)return [];
  const lamps=[{...wellStove,z:1.29,w:.74}];
  for(const leaf of steep.leaves)if(t>=leaf.show&&t<leaf.wind)lamps.push({x:leaf.x,y:leaf.y,z:1.04,w:-.72});
  return lamps;
 };
}
