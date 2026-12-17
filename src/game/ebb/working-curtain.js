import * as T from '../../vendor/three.min.js';
import {ahead,clamp,PI} from '../land.js';

// Read only the live encounter marks, including imported mid-fight saves.
export function apronPleats(s,reduced=false){
 if(s.id!=='Apron'||s.cut||s.death||s.fight?.waiting)return [];
 return (s.fight?.strokes||[]).filter(z=>z.kind==='curtain'&&!z.cut&&
  z.reach>0&&z.wind>0&&z.t<=z.life).slice(0,2).map(z=>{
   const t=clamp(z.t/z.wind),fallen=z.t>=z.wind;
   return {z,fallen,drop:fallen?1:reduced?.18+.54*t:.11+.89*t*t};
  });
}

export function mountApronPleats(o,group){
 if(o.id!=='Apron')return ()=>{};
 const folds=14;
 const panels=Array.from({length:2},()=>{
  const data=new Float32Array(folds*18),geometry=new T.BufferGeometry();
  const attribute=new T.BufferAttribute(data,3);attribute.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',attribute);
  const material=new T.MeshBasicMaterial({color:0xc06455,transparent:true,opacity:0,
   depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.visible=false;
  group.add(mesh);
  return {mesh,attribute,data};
 });
 return (s,frame)=>{
  const marks=apronPleats(s,frame.reduced);
  for(let i=0;i<panels.length;i++){
   const {mesh,attribute,data}=panels[i],m=marks[i];
   mesh.visible=!!m;if(!m)continue;
   const {z,fallen,drop}=m;
   const lip=z.r*.66,side=z.side===-1?-1:1;
   const point=(index,bottom)=>{
    // Occupy only the inner portion of the real marked lane, never a competing edge.
    const fold=index%2?.14:-.14;
    const q=ahead(ahead(z,z.a,(.20+.60*index/folds)*z.reach),z.a+side*PI/2,lip+fold);
    const height=bottom?1.35-drop*(1.16+(index%2?.081:0)):1.35;
    return [q.x-o.x,height,q.y-o.y];
   };
   for(let j=0;j<folds;j++){
    const a=point(j,false),b=point(j+1,false),c=point(j+1,true),d=point(j,true);
    data.set([...a,...b,...c,...a,...c,...d],j*18);
   }
   attribute.needsUpdate=true;
   mesh.material.color.set(z.beat===2?0xdf8258:0xc06455);
   mesh.material.opacity=fallen?.47:frame.reduced?.26:.22+.15*drop;
  }
 };
}
