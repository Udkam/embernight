import {carpentry,frame,stain,interp} from './festival-joinery.js';
import {gateAt} from './moon-pool.js';
import {tally} from './river-imprint.js';

const {hypot,cos,sin,PI,min,max,ceil}=Math;
const fade=t=>max(0,min(1,t));
const crest=(x,y,u,v,w)=>max(0,1-hypot(x-u,y-v)/w);
const table=[['2b2b34','31333e','282830'],['32303a','252630','2b2b32'],['323339','363840','3c424c']];
const high=['5e6263','56555a','74716b','686665','535a60','474b51'];

// The uncut back of the stone is on the north side. The five survey
// notches and two covered drains interrupt the same scarps at every lift.
export function spine(o){
 const knots=[];
 for(const [i,a] of o.edge.entries()){
  const c=o.edge[(i+1)%o.edge.length],n=ceil(hypot(c[0]-a[0],c[1]-a[1])/.612);
  for(let k=0;k<n;k++)knots.push(interp(a,c,k/n));
 }
 const blocked=knots.map(([x,z])=>gateAt(o,x,z,.11));
 const n=knots.length;
 return knots.map(([x,z],i)=>{
  const l=hypot(x,z),u=x/l,v=z/l;
  const swirl=sin(x*1.03-z*.834)+.713*cos(z*1.471+.513*x);
  const peak=crest(x,z,-9,-9,8.3)*.059+crest(x,z,9,-7,5.7)*.283;
  const abut=crest(x,z,-11,7,5.7)+crest(x,z,13,5,4.4);
  let gap=7.31;
  for(let k=0;k<n;k++)if(blocked[k])gap=min(gap,hypot(x-knots[k][0],z-knots[k][1]));
  const relief=(.075+peak+.314*abut+.096*swirl)*fade((gap-.193)*.619);
  const height=max(.048,relief);
  const spread=(.627+peak*1.437+1.681*abut+swirl*.213)*fade((gap-.036)*.616);
  let width=.15;
  for(let r=.26;r<=spread;r+=.272){
   if(gateAt(o,x+u*r,z+v*r,.416))break;
   width=r;
  }
  // Recess the foot into the pool. Keep every raised vertex on the land
  // side of the neighbouring way, including the lower side of a ramp.
  const off=(a,h)=>[x+u*width*a,h,z+v*width*a];
  const cap=height*(.916+.083*swirl);
  return {x,z,off,height,cap,swirl,width,blocked:blocked[i],knots:[
   off(0,.017),off(.076,.014+cap*.091),off(.125,.071+cap*.244),off(.309,.089+cap*.267),
   off(.364,.035+cap*.641),off(.545,.052+cap*.663),off(.601,.022+cap*.853),
   off(.72,cap),off(.924,cap*.856),off(.982,.39*cap-.1),off(.91,-.61),off(1.07,-1.2),off(.961,-2.71)
  ]};
 });
}

export function bankCarving(o,b){
 const {face,beam}=carpentry(b),rim=spine(o);
 // The skirt behind the chipped part is continuous, including under
 // open mouths. Otherwise a low bridge exposes sky behind the bevel.
 for(let i=0;i<o.edge.length;i++){
  const a=o.edge[i],d=o.edge[(i+1)%o.edge.length];
  b.side(a,d,-1.893,-.941,stain('101d29'));
  b.side(a,d,-.941,-.237,stain('1e2a31'));
  b.side(a,d,-.237,-.169,stain('45454a'));
  b.side(a,d,-.169,.013,stain('353038'));
 }
 for(const [i,a] of rim.entries()){
  const d=rim[(i+1)%rim.length];
  if(a.blocked||d.blocked)continue;
  const t=.893+.047*a.swirl+.022*(i%4);
  const peak=(a.height+d.height)*.5;
  const ledge=[
   '484240','392f33',high[(i>>2)%6],table[0][i%3],'524a46',
   table[1][(i%7)%3],table[2][i%3],'53585c','343841','202a32','15222c','172936'
  ];
  for(let k=0;k<ledge.length;k++){
   face([a.knots[k],d.knots[k],d.knots[k+1],a.knots[k+1]],ledge[k],0,t);
  }
  // Close both saw cuts beside the exposed outlet instead of stretching
  // the next triangle through the gap.
  for(const [node,prev] of [[a,rim[(i+rim.length-1)%rim.length]],[d,rim[(i+2)%rim.length]]]){
   if(!prev.blocked)continue;
   const foot=node.off(.421,-1.992);
   for(let j=1;j<node.knots.length;j++)face([foot,node.knots[j-1],node.knots[j]],'292931');
  }
  if(peak>.418){
   const at=(q,a,h)=>q.off(a,q.cap*h);
   if(a.swirl>-.738)beam(at(a,.546,.664),at(d,.546,.664),.063,.027,'95816b');
   if(peak>1.04){
    const shift=.438+.043*sin(i*.234);
    face([at(a,.352,shift),at(d,.352,shift+.025),at(d,.357,shift+.081),at(a,.357,shift+.021)],'706058');
    if(i%7<4)beam(at(a,.724,1),at(d,.724,1),.05,.028,'8e8c78');
   }
  }
  // The bevel is entirely flush on the low foreground lip.
  b.line([a.x*.996,a.z*.996],[d.x*.996,d.z*.996],.147,.037,stain(i%5?'53504b':'535350'));
 }
}

// A white jasper fastener is stitched through the ink, not a switch.
// It carries no glyph, halo, prompt or blocking cylinder.
export function knot(b){
 const {lathe,beam}=carpentry(b),[x,z]=tally,at=frame(x,.026,z,.611);
 lathe(at,[[0,.748],[.017,.704,'1b1b24'],[.049,.592,'47424a'],[.071,.565,'c8bca4'],[.075,.482,'e1dcbf'],[.049,.416,'b4b2a0']],28);
 for(const a of [-1,1]){
  for(const h of [-1,1]){
   const q=at(.184*a,.057,.161*h);
   b.ring([q[0],q[2]],.093,.093,q[1]+.027,stain('23212b'),12);
  }
  const left=at(.184*a,.087,-.161),mouth=at(.184*a,.087,.161);
  beam(left,at(.184*a,.131,-.102),.044,.048,'694037');
  beam(at(.184*a,.131,-.102),at(.184*a,.131,.11),.049,.04,'996352');
  beam(at(.184*a,.131,.11),mouth,.044,.042,'694037');
 }
}

export function grindingWheel(b,[x,z,r],west){
 const {beam,face,lathe}=carpentry(b),at=frame(x,.024,z,west?-.874:.673);
 // A salt-stained runner let halfway into its bed. A broken screw and
 // the polished rim, not a light fixture, tell the swing side.
 lathe(at,[[0,r*1.258],[.033,r*1.144,'29262a'],[.073,r*1.107,'736351'],[.109,r,'42393a'],[.131,r*.933,'292935']],19);
 const roller=(u,h,v)=>at(h,.197+v-.118*u,u);
 const rock=['514647','5f5656','5b5652','605c50','786c5d'];
 lathe(roller,[[-.371,.064],[-.344,.511,'322e33'],[-.284,.626,'574f4a'],[-.239,.676,'82735e'],
   [.211,.672,rock],[.284,.647,'ac9a75'],[.322,.609,'59514b'],[.33,.484,'3c3635']],28);
 for(const sign of [-1,1]){
  const stub=(u,h,v)=>roller(u,sign*(.336+h),v);
  lathe(stub,[[0,.269],[.086,.261,'8b775d'],[.113,.201,'4f413b'],[.317,.134,'3b2b29'],[.361,.128,'75573e']],10);
  // Smooth tooling around the axle, dressed stone along the working face.
  for(let j=0;j<7;j++){
   const a=.114+.846*j,k=sign*.329;
   const pt=(q,u)=>roller(q*cos(a+u),k,q*sin(a+u));
   face([pt(.281,0),pt(.528,.219),pt(.503,.277),pt(.299,.079)],'71634e');
  }
  const brace=(u,h,v)=>at(.548*sign+u,h,v);
  lathe(brace,[[.063,.257],[.164,.234,'332826'],[.264,.158,'736255']],8);
  beam(brace(.076,.289,-.159),brace(.091,.323,.131),.063,.054,'b19266');
 }
 for(let j=0;j<9;j++){
  const a=j*.324+.128;
  const surf=(x,t)=>roller(.68*cos(t),x,.68*sin(t));
  face([surf(-.213,a),surf(-.086,a+.033),surf(.153,a+.221),surf(-.076,a+.113)],'372d2d');
 }
 const start=west?1.22:4.7;
 for(let j=0;j<3;j++)b.ring([x,z],.871+.061*j,.025,.047,stain(['938774','625444','d0b581'][j]),
    12,.027,start+j*.134,start+.977+j*.127);
}
