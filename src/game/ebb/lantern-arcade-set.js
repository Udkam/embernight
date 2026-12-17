import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
const {abs,cos,sin,hypot,min,max}=Math;

export function lanternArcadeMesh(ground,structure,canopy,way){
 const o=way.lantern,market=o.kind==='fire awning';
 const [a,c,d,e]=o.bounds;
 contourSkin(ground,{bounds:[a-.17,c+.17,d-.17,e+.17],pitch:.168,drop:market?.6:.23,
  footer:market?'695549':'4e5957',
  sample(x,y){const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.031};},
  paint(tri){
   const p=tri[0],apron=p.edge<.35,s=p.x*.83+p.y*.56,w=p.y*.83-p.x*.56;
   const stone=sin(s*(market?3.68:4.92)),seam=sin((w+(Math.floor(s*1.18)%2)*.21)*(market?1.91:6.19));
   return {colour:market?(apron?'644638':seam<.06?'866245':'79533a'):(apron?'4c4a40':seam<.035?'696351':'625b46'),
    shade:.88+.057*cos(p.x*.71+p.y*.46)-(abs(stone)<.18?.23:0)-(abs(seam)<.095?.14:0)+.012*cos(p.x*11.53+p.y*3.17)};
  }
 });
 const rows=[],supports=[];
 let run=0;
 for(let j=1;j<o.points.length;j++){
  const p=o.points[j-1],q=o.points[j],n=hypot(q[0]-p[0],q[1]-p[1]);
  if(n<.024)continue;
  const u=(q[0]-p[0])/n,v=(q[1]-p[1])/n;
  const steps=Math.ceil(n/.405);
  for(let k=1;k<=steps;k++){
   const t=k/steps,s=run+n*t;
   if(market?s<6.75||s>13.3:s<7.4||s>19.66)continue;
   const x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,h=gradeProfile(o,x,y).floor;
   const width=p[3]+(q[3]-p[3])*t;
   const on=w=>[x+v*w,y-u*w],edge=(side,margin)=>{
    let w=width+.075;
    for(let f=0;f<40;f++,w+=.075)if(gradeProfile(o,...on(side*w)).edge<-.45)break;
    return side*(w+margin);
   };
   const point=(w,z)=>{const [x,y]=on(w);return [x,h+z,y];};
   const l=edge(-1,.05);
   if(market){
    rows.push({s,x,y,gutter:[-1,1].map(k=>[k*.86,k*1.07].map(w=>{const [u,v]=on(w);return [u,gradeProfile(o,u,v).floor+.012,v]})),inner:point(l+1.32,2.53),crease:point(l+.32,3.02),outer:point(l-.42,2.33),foot:point(l,-.52),
     top:point(l,2.55),u,v});
   }else{
    const lo=edge(-1,-.01),hi=edge(1,-.01);
    rows.push({s,x,y,near:point(hi-.13,-.12),rim:point(hi+.08,.19),bank:point(hi+.63,.04),
     cut:point(hi+1.01,-.36),left:point(lo+.12,-.12),leftRim:point(lo-.08,.19),leftBank:point(lo-.65,.03),leftCut:point(lo-1.05,-.35)});
   }
  }
  run+=n;
 }
 for(let j=1;j<rows.length;j++){
  const p=rows[j-1],q=rows[j];
  if(market)for(let k=0;k<2;k++)ground.facet([p.gutter[k][0],q.gutter[k][0],q.gutter[k][1],p.gutter[k][1]],k?'a77c50':'604a38',true,0,.91);
  if(market){
   canopy.facet([p.inner,q.inner,q.crease,p.crease],j%3===0?'a94f37':'9c4835',true,0,.97);
   canopy.facet([p.crease,q.crease,q.outer,p.outer],'733d31',true,0,.96);
   const pleat=(v,n)=>[v.outer[0],v.outer[1]-n,v.outer[2]];
   canopy.facet([p.outer,q.outer,pleat(q,.092+.055*sin(j*1.8)),pleat(p,.092+.055*sin((j-1)*1.8))],
    'c38b53',false,0,.96);
  }else{
   for(const [a,z,colour] of [['near','rim','665e50'],['rim','bank','8e7b60'],['bank','cut','5a5d4e'],['left','leftRim','696354'],['leftRim','leftBank','83755e'],['leftBank','leftCut','555e53']])
    structure.facet([p[a],q[a],q[z],p[z]],colour,true,0,.97);
  }
 }
 if(market)for(const p of [rows[0],rows[Math.trunc(rows.length*.48)],rows.at(-1)].filter(Boolean)){
  const post=(v,x,y)=>[v[0]+p.u*x+p.v*y,v[1],v[2]+p.v*x-p.u*y];
  const around=v=>[post(v,-.075,-.075),post(v,.075,-.075),post(v,.075,.075),post(v,-.075,.075)];
  const a=around(p.foot),b=around(p.top);
  for(let i=0;i<4;i++)structure.facet([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],i%2?'735047':'8e6752',false,0,.98);
  structure.facet(b,'926952',true,0,1);
  supports.push(p.top);
 }
 return {rows,supports};
}

export function mountLanternArcade(way,batch,light){
 const g=new T.Group(),floor=batch(),structure=batch(),canopy=batch();
 g.name=way.slug;
 lanternArcadeMesh(floor,structure,canopy,way);
 g.add(floor.bake(light.material()),structure.bake(light.material()));
 if(way.lantern.kind!=='fire awning'){g.userData.drawLantern=()=>[];return g;}
 const material=light.material(),roof=canopy.bake(material);
 material.transparent=true;g.add(roof);
 g.userData.drawLantern=s=>{
  const q=gradeProfile(way.lantern,s.p.x,s.p.y),v=q.floor>.18?min(1,max(0,(q.edge+.42)*.8)):0;
  material.uniforms.fade.value=1-.64*v*v*(3-2*v);
  material.depthWrite=v<.02;roof.renderOrder=v>.02?2:0;
  return [];
 };
 return g;
}
