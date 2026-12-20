import {carpentry,stain} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {siltyFloor} from './mayfly-silt.js';
import {reedPatch} from './mayfly-rushes.js';

const {sin,cos,min,max,hypot}=Math;
const clamp=t=>min(1,max(t,0));

// The original swept foot starts inside the beach, then meets the other
// room's boards at the bend. Only the reach facing the ferry is ours.
export function ferryMouth(link,batch,light){
 const fromSouth=link.slug==='ArcadeToMayfly';
 if(!fromSouth&&link.slug!=='MayflyToDewfall')return null;
 const p=link.points[fromSouth?2:0],q=link.points[1],w=link.width*.5;
 const b=batch(),field=batch(),{face}=carpentry(b),grass=reedPatch(field);
 const len=hypot(p[0]-q[0],p[1]-q[1]),dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len;
 const shore=(t,s,h)=>[p[0]+dx*t-dz*s,h,p[1]+dz*t+dx*s];
 const row=(t,s,u,h)=>shore(t,s*(w+u),h);
 const count=Math.ceil(len/.362);
 const grade=t=>-.012-.064*clamp((t-5.814)/(len-5.84));
 const out=link.points[fromSouth?0:2],dist=hypot(out[0]-q[0],out[1]-q[1]);
 const ox=(out[0]-q[0])/dist,oz=(out[1]-q[1])/dist;
 // The last planks rotate into the following reach. The butt joint
 // is cut at the next board's angle, not the previous bank's normal.
 const land=(t,s,h)=>{
  const f=clamp((t-len+3.443)/3.443);
  const d=shore(t,s,h);
  d[0]+=(dz-oz)*s*f;d[2]+=(ox-dx)*s*f;
  return d;
 };
 const shift=(a,z,t)=>{
  let c=0;
  for(const n of [0,8,16])c|=Math.round(((a>>n)&255)*(1-t)+((z>>n)&255)*t)<<n;
  return c;
 };
 for(let i=1;i<=count;i++){
  const a=(i-1)*len/count,z=i*len/count,h=grade(a),g=grade(z);
  const root=(u,v,x,y,c,dh)=>face([land(a,u,h+dh),land(z,x,g+dh),land(z,y,g+dh),land(a,v,h+dh)],c);
  root(-w,w,-w,w,'60543c',-.017);
  const spread=k=>.949+.014*cos(k*.714);
  root(-w*spread(i-1),w*spread(i-1),-w*spread(i),w*spread(i),'534331',0);
  for(const s of [-1,1]){
   const flat=(t,y)=>{
    const bulb=clamp((t-2.91)*.71)*clamp((len-.32-t)*.818);
    const drift=(fromSouth&&s<0?.591:1.481)+.491*sin(.947*t+s)+.561*cos(t*.346);
    const d=.167+bulb*max(.157,drift);
    return [land(t,s*(w-.163),y-.038),row(t,s,.035,y-.102),
      row(t,s,.163*d,y-.38+bulb*.164),row(t,s,.581*d,y-.637+.191*sin(t*1.32)),
      row(t,s,d,water-.117),row(t,s,d,water-.683)];
   };
   const bank=flat(a,h),toe=flat(z,g);
   for(const [k,c]of ['74543b','554533','4d4e37','384639','243443'].entries()){
    face([bank[k],toe[k],toe[k+1],bank[k+1]],c,0,.831+.126*sin(a+s));
   }
   if((!fromSouth||s===1)&&z>4.597&&z<len-1.286&&cos(i*.494)>.04)
    grass(toe[3],.75+.45*cos(i*.357),37+i,i%2,false,6);
  }
 }
 // Dragged planks sink into mud at one end. Exposed ends bleach towards
 // Dewfall. The arcade takes the darker ash and ochre of its quay.
 const n=fromSouth?8:11,pitch=.712;
 const edge=fromSouth?stain('4a535b'):0x53686b;
 for(let j=0;j<n;j++){
  const a=len-(n-j)*pitch,z=a+pitch-.036;
  const tone=shift(stain(j%2?'543926':'664d34'),edge,(j/(n-1))**1.74);
  const top=(t,s)=>land(t,s*(w-.018),grade(t)+.012);
  const p=top(a,-1),r=top(a,1),u=top(z,-1),v=top(z,1);
  b.facet([p,r,v,u],tone,true,0,.884+.11*sin(j*4.613));
  for(const s of [-1,1]){
   const l=top(a,s),k=top(z,s);
   face([l,k,[k[0],k[1]-.082,k[2]],[l[0],l[1]-.082,l[2]]],'695038');
   if(j>1){
    const notch=t=>land(t,s*(w-.182),grade(t)+.018);
    const notchR=t=>land(t,s*(w-.231),grade(t)+.018);
    face([notch(a),notch(z),notchR(z),notchR(a)],'8a6f47');
   }
  }
 }
 const shoe=(v,t,h)=>land(len+t,w*v,h);
 face([shoe(-1,-.89,-.115),shoe(-1,.652,-.115),shoe(1,.652,-.115),shoe(1,-.89,-.115)],'423727');
 const mesh=b.bake(siltyFloor(light.material()));
 mesh.name=link.slug+'Shoal';mesh.add(field.bake(light.material()));
 return {leg:fromSouth?2:1,mesh};
}
