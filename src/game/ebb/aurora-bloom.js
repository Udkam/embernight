import {cos,sin,TAU,PI,clamp,ahead} from '../land.js';
import {penAngle} from './strokes.js';
import {graftCuttable,graftKind} from './grafted-bud.js';

export const orchardRoom='Aurora';
const {min,max,pow,abs}=Math;
export const petals=(z,a)=>z.r*(.152+.848*pow(abs(cos(a*z.lobes*.5)),1.58));
export const orchardBloom=z=>z?.kind==='flower'&&z.lobes>=5&&!z.cut&&z.t<z.life;

export function orchardCue(s){
 const active=s.fight?.strokes||[];
 const threat=kind=>active.find(z=>z.kind===kind&&!z.cut&&!z.hit&&z.t<z.life);
 const root=threat(graftKind);
 if(root)return graftCuttable(s,root)?'芽眼可斩，或侧走让开抽根':'侧走让开抽根';
 const gardener=s.enemies.find(e=>e.hp&&e.model==='Orchardist');
 if(!gardener||s.fight.waiting)return '';
 const a=gardener.attack;
 const drop=threat('dew'),bloom=threat('flower');
 if(a?.id==='gild'&&a.red&&a.stage!=='recover'&&!a.contact){
  if(drop)return '侧闪直冲，避开水珠白圈';
  return '侧闪红线上的直冲';
 }
 if(bloom&&(!drop||drop.wind-drop.t>.53)){
  if(bloom.hole>1)return drop?'花心能避花瓣，水珠仍会落下':'避开花瓣，花心可落脚';
  return drop?'穿两瓣间的空隙，水珠落下前再换脚':'穿两瓣间的空隙';
 }
 if(drop)return '离开水珠白圈';
 if(a?.verbBeat&&a.stage!=='recover'&&!active.some(z=>z.verbBeat===a.verbBeat&&!z.cut))
  return '芽眼已斩，这一杖不再抽根';
 if(a?.id==='prune')return '第一杖后还有回扫';
 if(a?.id==='bough'&&a.stage!=='recover')return '等回扫过去再靠近';
 if(threat('bud'))return '绕开撒种的圆圈';
 return '';
}

// The packed seed/sap presentation and the damage silhouette share this
// curve. None of these visual roots can block, teleport, damage or heal.
export function orchardRoots(z,reduced=false){
  if(!orchardBloom(z)||z.hit)return [];
  const open=z.t>=z.wind,beat=clamp(z.t/z.wind);
  const a=penAngle(z);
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
  if(z.hit)return true;
  const { shape,circle }=d;
  const pol=(a,r)=>path(cos(a)*r,sin(a)*r);
  const radius=z.hole,late=z.lobes===7,near=z.wind-z.t<=.361;
  const tin=ready?'#fff6ed':near?'#f5e4da':'#c1bcc0';
  const gold=ready?'#ffe7a8':near?'#f4ce89':'#bd9665';
  const line=ready?max(1.98,thick*.767):near?1.94:1.47;
  for(let i=0;i<z.lobes;i++){
    const q=petalProfile(z,i),a=i*TAU/z.lobes;
    if(q.length<3)continue;
    const inside=q.slice().reverse().map(v=>pol(v.a,radius));
    const edge=q.map(v=>pol(v.a,v.r));
    shape([...edge,...inside],ready?(late?'#bd564877':'#b7566674'):near?'#c955505b':'#a547433c',null);
    shape(edge,null,late?'#26171c':'#231a25',line+(late?2.86:1.97),false);
    shape(edge,null,late?gold:tin,line,false);
    if(!ready){
      // The living seam travels from the actual inner boundary. On the
      // earned large aperture even its first frame stays out of the hole.
      const sap=radius+(z.r-radius)*(.081+.849*t);
      for(const side of [-1,1]){
        const k=side*PI/(z.lobes*3.87);
        const vein=[pol(a,radius+.029),pol(a+k*.361,radius+.53*(sap-radius)),
                     pol(a+k,min(sap,.928*petals(z,a+k)))];
        shape(vein,null,late?'#d09d739c':'#e9c1c893',near?1.81:1.29,false);
      }
      const lip=pol(a,min(z.r*.943,sap));
      circle(...lip,near?2.71:1.76,late?gold:tin,'#332123',1.19);
    }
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
  if(z.hit)return;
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
