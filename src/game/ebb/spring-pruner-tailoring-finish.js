import {Color} from '../../vendor/three.min.js';
import {tau} from './pruner-carving.js';

const {sin,cos,PI,abs,min,max}=Math;
const clamp=x=>min(1,max(0,x));
const ink=new Color();
function dye({color,uv},i,hex,light,rough){
 ink.setHex(hex);
 color.setXYZ(i,ink.r*light,ink.g*light,ink.b*light);
 uv.setXY(i,rough,1);
}

// carving.fabric joins consecutive rows in one strip. Locate the open
// panels by their loom dimensions, independent of the intervening fasteners.
function* panels({index}){
 const ids=index.array;
 let start=0,last=-1,stride=0;
 for(let i=0;i<ids.length;i+=3){
  const a=ids[i],b=ids[i+1],c=ids[i+2];
  if(min(a,b,c)>last){
   if(stride>0)yield {start,cols:stride,rows:(last-start+1)/stride};
   start=last+1;
   stride=c-b;
  }
  last=max(last,a,b,c);
 }
 if(stride>0)yield {start,cols:stride,rows:(last-start+1)/stride};
}

// Each pair gives distance along the bone, then radius in joint space.
// Backtrack under the shoulder cape and inside the cuff, keeping the
// elbow backing, wrist band and both attachment points exactly as cast.
const cape=[
 [-.05,.106],[.048,.113],[.173,.123],[.298,.134],[.391,.146],[.414,.151],
 [.439,.153],[.475,.157],[.463,.142],[.335,.111],[.507,.102],[.644,.1],
 [.739,.106],[.787,.1],[.836,.098],[.865,.094],[.953,.092],[1.057,.055],
];
const bell=[
 [0,.066],[.097,.07],[.181,.078],[.27,.085],[.352,.093],[.386,.09],
 [.408,.093],[.439,.098],[.551,.109],[.66,.116],[.743,.129],[.816,.141],
 [.862,.149],[.884,.155],[.902,.159],[.921,.159],[.956,.163],[.978,.166],
 [1,.164],[.991,.149],[.912,.138],[.677,.105],
];
function sleeve(g,lower){
 const {position:p}=g.attributes;
 const {start,rows,cols}=panels(g).next().value;
 const cuts=lower?bell:cape;
 if(rows!==cuts.length)return;
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const n=start+i*cols+j,[t,radius]=cuts[i];
  const a=-tau*j/cols+.315*t+.077*sin(4*t),side=sin(a);
  const vein=cos(6*(a-.31*t)),flute=.72*vein+.28*cos(3*a+.61);
  const fold=.079*flute+.044*cos(3*a+6*t)+.022*sin(16*t+2*a);
  const returnFold=lower?i>18:i===8||i===9;
  const edge=lower?i===14||i===18:i===5;
  const reed=vein>.88&&(lower?i>7&&i<13:i>1&&i<5);
  const rim=lower?i>12:i>3&&i<8;
  const shade=lower?i===13||i===15||i===17:i===4||i===6||i===10;
  const r=radius*(1+fold);
  // Cut the broad end back from the shaft during the return and
  // overhead hold. The short cape has six uneven points on the bias.
  const y=lower?-.05+.925*t+(.041*flute-.117*side-.058)*t*t+.066*sin(PI*t)*sin(2*a):
   t+(.059*flute+.071*side)*min(1,max(0,t*2.4))*clamp((.69-t)*5);
  const drop=lower?t*t*(.078+.033*side):.012*t;
  p.setXYZ(n,r*cos(a),y,r*side+drop);
  const cloth=lower?0x37576b:i<8?0x416868:0x26374f;
  const tone=returnFold?0x131e32:edge?0xd3a364:shade?0x1c293a:
   reed?0x60877f:rim?0x793a37:cloth;
  const light=.818+.226*flute+.106*cos(11*t+2*a)+.086*side;
  dye(g.attributes,n,tone,edge?.85:light,edge?.38:reed?.54:.79);
 }
}

// Keep the lower stitch of the wrap on the ribcage. Raise only the
// outer tips over the shoulders, then dip under the chin at the crossing.
function collar(g){
 const {position:p}=g.attributes;
 const hem=[0,.14,.32,.46,.57,.69,.84,.948,.98,1];
 for(const {start,rows,cols} of panels(g)){
  const wrap=rows===26&&cols===hem.length,lapel=rows===14&&cols===15;
  if(!wrap&&!lapel)continue;
  const side=Math.sign(p.getX(start));
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const n=start+i*cols+j,t=i/(rows-1);
   const x=p.getX(n),y=p.getY(n),z=p.getZ(n);
   if(lapel){
    const edge=min(j,cols-1-j),rib=j===7,stitch=i===4||i===8;
    const hue=edge===0?0x521f28:edge===1?0xd7ad73:edge===2?0x1e3238:
     rib?0x8fae9f:stitch?0x568585:side>0?0x416570:0x2b4859;
    const crest=sin(PI*t)*(rib?.012:edge===1?.007:stitch?.004:0);
    p.setZ(n,z+crest);
    dye(g.attributes,n,hue,.7+.183*sin(PI*t)+.102*cos(5*t+j),edge===1?.38:.713);
    continue;
   }
   const v=hem[j],a=4.064*t-1.21,leaf=cos((i+.21*side)*PI*.5);
   const back=clamp((.651-t)*4),lift=v*v*back;
   const dr=lift*(.025+.031*leaf)+.008*sin(PI*v);
   const dy=lift*(.039+.052*leaf)-.023*v*clamp((z-.082)*9);
   p.setXYZ(n,x+side*dr*cos(a),y+dy,z+.87*dr*sin(a));
   const hue=j===9?0x80372b:j===8?0xe2b77c:j===7?0x193139:
    leaf>.8&&j>3?0x86aca0:back>.4?0x416d71:0x2a4858;
   dye(g.attributes,n,hue,.53+.39*v+.147*leaf,j===8?.33:.68);
  }
 }
}

function mask(g){
 const {position:p,color,uv}=g.attributes;
 // Paint the paired enamel sheets. All ornament, including the fine
 // brow and pupil, is displaced with the same continuous facial surface.
 for(const {start,rows,cols} of panels(g)){
  if(rows!==15||cols!==10)continue;
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const n=start+i*cols+j,t=i/(rows-1),v=j/(cols-1);
   const stripe=(i===10&&j===2)||(i===11&&j===3)||(i===12&&j===4);
   const rim=j===9||!i;
   const hue=rim?0xbf945b:stripe?0x943e2c:i===14?0x49635d:
    i===13||!j?0x88a098:j===1?0xa5b8a8:0xf3edd8;
   const light=.73+.163*v+.086*sin(PI*t)-.11*t**3;
   dye(g.attributes,n,hue,light,rim?.32:.37);
  }
 }
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const gleam=1-uv.getY(i);
  if(gleam>.02&&gleam<.08){
   // Bound locks stay put at their pin. Fan out only the loose ends,
   // with a cooler under-layer beneath the swept silver locks.
   const loose=clamp((x-.158)*3.91)*clamp((-z-.138)*10);
   p.setXYZ(i,x+.039*loose,y+loose*(.248*y-.012),z+.037*loose*sin(18*y));
   const shine=gleam>.05,shade=.9+.17*loose+.119*cos(21*x-11*y);
   color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade*(shine?1.16:1.05),
    color.getZ(i)*shade*(shine?1.34:1.21));
  }else if(z>.032){
   const wing=clamp(abs(x)/.224)**4*clamp((z-.032)*30);
   const bridge=clamp(1-abs(x)/.124)**2*clamp((z-.12)*10);
   p.setXYZ(i,x*(1+.122*wing),y+.029*wing,
    z+.024*bridge+.018*wing-.011*clamp((y-.041)*11)*wing);
  }
 }
}

// Keep the reflected flower sockets, stamens and fork clearances.
// Vary the value down the grain instead of moving any branch vertices.
function patina({attributes:{position:p,color,uv}}){
 for(let i=0;i<p.count;i++){
  const rough=uv.getX(i);
  if(rough<.5)continue;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const tip=clamp((abs(x)+.72*y-.244)*1.81);
  const sap=clamp(1.12*cos(24*x+14*y-6*z)+.17);
  const ridge=rough<.54;
  const light=.69+.27*tip+.13*sin(8*y-6*x)+(ridge?.19*sap:.035*sap);
  const ash=ridge?.079*sap*tip:.011*tip;
  color.setXYZ(i,color.getX(i)*light*.897+ash,
   color.getY(i)*light*1.21+.77*ash,color.getZ(i)*light*1.94+.66*ash+.007);
 }
}

// The spring wardrobe owns its static meshes. Fit them once, before a
// skeleton, a portrait or a replay can share them.
export function tailorSpringPruner(kit){
 sleeve(kit.upper,false);
 sleeve(kit.cuff,true);
 collar(kit.robe);
 mask(kit.head);
 patina(kit.tree.stock);
 for(const geometry of [kit.upper,kit.cuff,kit.robe,kit.head]){
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
 }
 return kit;
}
