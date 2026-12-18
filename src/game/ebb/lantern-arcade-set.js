import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
const {abs,cos,sin,hypot,min,max}=Math;
function processionPigment(o,p,rim){
 const a=o.points[0],b=o.points.at(-1),u=b[0]-a[0],v=b[1]-a[1];
 const t=min(1,max(0,((p.x-a[0])*u+(p.y-a[1])*v)/(u*u+v*v)));
 const x=t*t*(3-2*t),start=rim?[76,80,80]:[107,108,103],end=rim?[70,64,75]:[93,78,90];
 return start.map((c,i)=>Math.round(c+(end[i]-c)*x).toString(16).padStart(2,'0')).join('');
}

export function lanternArcadeMesh(ground,structure,canopy,way){
 const o=way.lantern,market=o.kind==='fire awning',procession=o.kind==='procession threshold',ticket=o.kind==='ticket quay';
 const [a,c,d,e]=o.bounds;
 contourSkin(ground,{bounds:[a-.17,c+.17,d-.17,e+.17],pitch:.168,drop:ticket?.68:market?.6:.23,
  footer:ticket?'514945':procession?'685457':market?'695549':'4e5957',
  sample(x,y){const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.031};},
  paint(tri){
   const p=tri[0],apron=p.edge<.35,s=p.x*.83+p.y*.56,w=p.y*.83-p.x*.56;
   const stone=sin(s*(market?3.68:4.92)),seam=sin((w+(Math.floor(s*1.18)%2)*.21)*(market?1.91:6.19));
   if(ticket){
    // Raised tally landing in long, warm stone courses; the old narrow
    // tail stays sober so the actual receipt road still reads separately.
    const t=min(1,max(0,(p.floor-.08)/.60)), grain=cos(p.x*.71+p.y*.36);
    const row=(p.y-42.7)/.98, joint=(p.x-p.y*.22+(Math.floor(row)%2)*1.04)/2.09;
    const course=row-Math.floor(row)<.13, head=joint-Math.floor(joint)<.085;
    const col=[104+Math.round(24*t),85+Math.round(14*t),73+Math.round(12*t)];
    return {colour:(apron?'6c594d':col.map(c=>c.toString(16).padStart(2,'0')).join('')),
     shade:.90+.035*grain-(course?.27:0)-(head?.22:0)};
   }
   return {colour:procession?processionPigment(o,p,apron):market?(apron?'644638':seam<.06?'866245':'79533a'):(apron?'4c4a40':seam<.035?'696351':'625b46'),
    shade:.88+.057*cos(p.x*.71+p.y*.46)-(abs(stone)<.18?.23:0)-(abs(seam)<.095?.14:0)+.012*cos(p.x*11.53+p.y*3.17)};
  }
 });
 if(ticket)return {rows:[],supports:[]};
 if(procession){
  const a=o.points[0],b=o.points.at(-1),l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;
  const at=(x,w,h=.044)=>[a[0]+u*x+v*w,h,a[1]+v*x-u*w];
  // Recessed procession bands, not overhead roof and no posts in either route.
  for(const side of [-1,1]){
   const lead=side*1.39;
   ground.facet([at(1.33,lead),at(l-1.33,lead),at(l-1.33,lead+side*.10),at(1.33,lead+side*.10)],'bc957a',true,0,.9);
   const outside=(t,k)=>{
    let w=2;
    while(w<6&&gradeProfile(o,at(t,side*w)[0],at(t,side*w)[2]).edge>-.33)w+=.055;
    return side*(w+k);
   };
   // The timber skin follows the apron edge rather than floating posts.
   const span=side<0?[2.01,l-1.82]:[3.07,l-3.13];
   const n=Math.ceil((span[1]-span[0])/.41);
   for(let i=0;i<n;i++){
    const u=span[0]+(span[1]-span[0])*i/n,v=span[0]+(span[1]-span[0])*(i+1)/n;
    const z=outside(u,.07),q=outside(v,.07),h=side<0?.39:.25;
    structure.facet([at(u,z,-.25),at(v,q,-.25),at(v,q,h),at(u,z,h)],i%4===0?'534451':'685861',true,0,.92);
    structure.facet([at(u,z,h),at(v,q,h),at(v,q+side*.212,h+.03),at(u,z+side*.212,h+.03)],'524346',false,0,.82);
   }
  }
  return {rows:[],supports:[]};
 }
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
