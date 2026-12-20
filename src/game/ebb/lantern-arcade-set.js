import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {buildStreets,streetPigment,lineOpacity} from './festival-street.js';
import {stain} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {causewayMesh} from './sky-causeway.js';
const {abs,cos,sin,hypot,min,max}=Math;
function processionPigment(o,p,rim){
 const a=o.points[0],b=o.points.at(-1),u=b[0]-a[0],v=b[1]-a[1];
 const t=min(1,max(0,((p.x-a[0])*u+(p.y-a[1])*v)/(u*u+v*v)));
 const x=t*t*(3-2*t),start=rim?[76,80,80]:[107,108,103],end=rim?[70,64,75]:[93,78,90];
 return start.map((c,i)=>Math.round(c+(end[i]-c)*x).toString(16).padStart(2,'0')).join('');
}

export function lanternArcadeMesh(ground,structure,canopy,way,wire=canopy){
 const o=way.lantern,market=o.kind==='fire awning',procession=o.kind==='procession threshold',ticket=o.kind==='ticket quay';
 const [a,c,d,e]=o.bounds;
 const gong=o.kind==='gong wagon';
 contourSkin(ground,{bounds:[a-.17,c+.17,d-.17,e+.17],pitch:.168,drop:ticket?.68:market?.6:.23,
  footer:ticket?'514945':procession?'685457':market?stain('342329'):'4e5957',
  sample(x,y){
   const q=gradeProfile(o,x,y);
   // The swept shape has round caps for the feet. Sink those into the
   // landing, letting the visible boards end on a square threshold.
   const apron=(market||gong)&&abs(q.floor)<.015;
   return {...q,floor:q.floor+(apron?-.065:market?-.021:.031)};
  },
  paint(tri){
   const p=tri[0],apron=p.edge<.35,s=p.x*.83+p.y*.56,w=p.y*.83-p.x*.56;
   if(market)return streetPigment(p);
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
 if(market)return buildStreets(ground,structure,canopy,o,wire);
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
 const rows=[];
 let run=0;
 // The gong wagon sinks into a channel with two pitched stone cheeks.
 for(let j=1;j<o.points.length;j++){
  const p=o.points[j-1],q=o.points[j],n=hypot(q[0]-p[0],q[1]-p[1]);
  if(n<.024)continue;
  const u=(q[0]-p[0])/n,v=(q[1]-p[1])/n,steps=Math.ceil(n/.405);
  for(let k=1;k<=steps;k++){
   const t=k/steps,s=run+n*t;
   if(s<7.4||s>19.66)continue;
   const x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,h=gradeProfile(o,x,y).floor;
   const edge=side=>{
    let w=p[3]+(q[3]-p[3])*t+.075;
    for(let f=0;f<40;f++,w+=.075)if(gradeProfile(o,x+v*w*side,y-u*w*side).edge<-.45)break;
    return side*(w-.01);
   };
   const point=(w,z)=>[x+v*w,h+z,y-u*w];
   const lo=edge(-1),hi=edge(1);
   // Close both ends below the road. The first left cheek meets the
   // moon bowl obliquely. Its sawn corner used to project like a pier.
   const reach=min(1,(s-7.4)/2.96,(19.66-s)/1.97);
   const toe=reach*reach*(3-2*reach),drop=(1-toe)*.72;
   const flank=(w,side)=>(t,z)=>point(w+side*t*toe,z-drop);
   const l=flank(lo,-1),r=flank(hi,1);
   rows.push({s,x,y,near:r(-.13,-.12),rim:r(.08,.19),bank:r(.63,.04),cut:r(1.01,-.36),
     left:l(-.12,-.12),leftRim:l(.08,.19),leftBank:l(.65,.03),leftCut:l(1.05,-.35)});
  }
  run+=n;
 }
 for(let j=1;j<rows.length;j++){
  const p=rows[j-1],q=rows[j];
  for(const [a,z,colour] of [['near','rim','665e50'],['rim','bank','8e7b60'],['bank','cut','5a5d4e'],['left','leftRim','696354'],['leftRim','leftBank','83755e'],['leftBank','leftCut','555e53']])
   structure.facet([p[a],q[a],q[z],p[z]],stain(colour),true,0,.9);
  // A broken cut exposed both bright, unconverted rims under the
  // ink bowl. Seat each stone cheek in the water all the way down.
  for(const side of ['leftCut','cut']){
   const [x,,z]=p[side],[u,,v]=q[side];
   structure.facet([p[side],q[side],[u,-1.486,v],[x,-1.486,z]],stain('293739'),false,0,.93);
  }
 }
 return {rows,supports:[]};
}
export function mountLanternArcade(way,batch,light){
 const g=new T.Group(),floor=batch(),structure=batch(),canopy=batch();
 g.name=way.slug;
 const wire=way.lantern.kind==='fire awning'?batch():canopy;
 const {lights,top}=lanternArcadeMesh(floor,structure,canopy,way,wire);
 const deck=light.material(),supports=light.material();
 if(way.lantern.unload||way.lantern.kind==='procession threshold'||way.lantern.kind==='gong wagon'){
   deck.uniforms.printGain={value:0};
   supports.uniforms.printGain={value:0};
 }
 g.add(causewayMesh(floor,deck,way),structure.bake(supports));
 if(way.lantern.kind!=='fire awning'){g.userData.drawLantern=()=>[];return g;}
 const mask=openEaves(light),roof=canopy.bake(mask.material);
 const line=light.material();
 line.uniforms.printGain={value:0};line.uniforms.hanging={value:1};
 line.transparent=true;line.depthWrite=false;
 if(line.fragmentShader){
  line.fragmentShader='uniform float hanging;\n'+line.fragmentShader.replace('vec4(c,cutaway*fade','vec4(c,hanging*cutaway*fade');
 }
 const thread=wire.bake(line);
 thread.name='穿檐灯绳';thread.renderOrder=2;
 g.add(roof,thread);
 g.userData.drawLantern=(s,f)=>{
  mask.update(s,f);
  const alpha=lineOpacity(top,s.p,f);
  line.uniforms.hanging.value=alpha;
  return alpha===1?lights:lights.map((q,i)=>i?{...q,w:q.w*alpha}:q);
 };
 return g;
}
