import {cos,sin,TAU,PI,clamp,ahead} from '../land.js';

export const orchardRoom='Aurora';
const {min,max,pow,abs}=Math;
export const petals=(z,a)=>z.r*(.152+.848*pow(abs(cos(a*z.lobes*.5)),1.58));
export const orchardBloom=z=>z?.kind==='flower'&&z.lobes>=5&&!z.cut&&z.t<z.life;

// The packed seed/sap presentation and the damage silhouette share this
// curve. None of these visual roots can block, teleport, damage or heal.
export function orchardRoots(z,reduced=false){
  if(!orchardBloom(z))return [];
  const open=z.t>=z.wind,beat=clamp(z.t/z.wind);
  const a=z.a+max(0,z.t-z.wind)*z.spin;
  const grow=reduced?(open?1:.57):open?1-.235*clamp((z.t-z.wind)/.77):.216+beat*.784;
  return Array.from({length:z.lobes},(_,i)=>{
    const angle=a+i*TAU/z.lobes;
    return {...ahead(z,angle,z.r*.798),a:angle,grow,flare:open?.33:reduced?.081:beat*.17,open};
  });
}
export function petalProfile(z,k){
  const centre=k*TAU/z.lobes;
  // Invert the actual radius function at the hole, rather than rounding
  // to a sampled angle and accidentally showing a wider useful gap.
  const active=clamp((z.hole/z.r-.152)/.848);
  const half=2*Math.acos(pow(active,1/1.58))/z.lobes;
  if(half<.001)return [];
  return Array.from({length:19},(_,j)=>{
    const a=centre-half+j*half/9;return {a,r:max(z.hole,petals(z,a))};
  });
}
export function paintOrchard(d,z,path,t,ready,thick){
  if(!orchardBloom(z))return false;
  const { shape,circle }=d;
  const pol=(a,r)=>path(cos(a)*r,sin(a)*r);
  const radius=z.hole;
  for(let i=0;i<z.lobes;i++){
    const q=petalProfile(z,i),a=i*TAU/z.lobes;
    if(q.length<3)continue;
    const inside=q.slice().reverse().map(v=>pol(v.a,radius));
    const edge=q.map(v=>pol(v.a,v.r));
    shape([...edge,...inside],ready?'#a22f71a4':'#60355249',null);
    shape(edge,null,ready?'#f3bed2':'#893e6c',ready?thick:2.12,false);
    if(!ready){
      // Three narrowing veins are drawn wholly inside this lobe.
      const next=.19+.75*t;
      for(const side of [-1,1]){
        const k=side*PI/(z.lobes*2.9);
        const vein=[pol(a,max(radius,z.r*.19)),pol(a+k*.49,min(z.r*next,.89*petals(z,a+k*.49))),
                     pol(a+k,min(z.r*next,.943*petals(z,a+k)))];
        shape(vein,null,'#baa0b2a2',1.66,false);
      }
    }
    // Danger aperture, not a pointer, movement trail or safe direction.
    const x=z.r*(ready?.95:.794);
    const lip=[pol(a-.079,x-.261),pol(a,x),pol(a+.079,x-.261)];
    shape(lip,null,'#322538',4.2,false);
    shape(lip,null,ready?'#ffd2df':'#d287af',ready?2.27:1.94,false);
  }
  if(radius>1){
    const ring=Array.from({length:35},(_,i)=>pol(i*TAU/34,radius));
    shape(ring,null,'#312334',4.22,false);
    shape(ring,null,'#c1c6ad',1.84,false);
    // Pale dots mark this one real petal boundary. They never claim
    // immunity to the separate falling dew that may overlap it.
    for(let i=0;i<z.lobes*2;i++)circle(...pol(i*PI/z.lobes,radius-.016),1.8,'#e0d5b6');
  }
  return true;
}
export function paintOrchardDew(d,z,project,t,ready){
  const {shape}=d;
  const ring=(r,n=32)=>Array.from({length:n},(_,i)=>project(ahead(z,i*TAU/n,r)));
  const [x,y]=project(z);
  shape(ring(z.r),ready?'#cacee686':'#89acc530','#314354',3.9);
  shape(ring(z.r),null,'#e5f0f2',1.77);
  for(const i of [-1,0,1]){
     const tx=x+i*6.15;
     shape([[tx,y-11+3*abs(i)],[tx-2.69,y-3],[tx-1.15,y+1],[tx+1.14,y+1],[tx+2.54,y-3]],'#e2eef2','#2b435c',.89);
  }
  const target=z.r*(ready?1:.864*t);
  if(target>.17)shape(ring(target),null,'#d9eff7',ready?1.85:1.31);
}
