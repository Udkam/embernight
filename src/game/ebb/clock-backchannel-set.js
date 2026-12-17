import * as T from '../../vendor/three.min.js';
import {clockBanks,clockBackReady} from './clock-backchannel.js';
import {gradeProfile} from './graded-path.js';
import {contourSkin} from '../terrain-skin.js';
const {sin,cos,hypot,abs}=Math;

function plate(b,p,w,d,low,high,c){
 const a=[p(-w,-d,high),p(w,-d,high),p(w,d,high),p(-w,d,high)];
 b.facet(a,c,true);
 for(let i=0;i<4;i++){
  const k=(i+1)%4;
  b.facet([a[i],a[k],[a[k][0],low,a[k][2]],[a[i][0],low,a[i][2]]],c,false,0,i%2?.81:.92);
 }
}
export function hookFrame(room,b,leaf){
 const q=clockBanks[room.id];if(!q)return;
 const x=q.x-room.x,y=q.y-room.y,a=q.heading;
 const at=(u,v,h)=>[x+u*cos(a)+v*sin(a),h,y-u*sin(a)+v*cos(a)];
 // These iron skirts live outside the actual old walking lane. The solid
 // crossing is governed by the same derived permission as the leaf.
 for(const side of [-1,1]){
  const k=side*2.78;
  plate(b,(u,v,h)=>at(k+u,v+q.off,h),.182,.37,-2.05,.95,'655640');
  plate(b,(u,v,h)=>at(k+u,v+q.off,h),.229,.41,.95,1.068,'968063');
  b.facet([at(k-.11,-.32+q.off,.113),at(k+.11,-.32+q.off,.113),at(k+.11,-.32+q.off,.832),at(k-.11,-.32+q.off,.832)],'967556',false,0,.91);
 }
 // Slender removable screen. No glowing wall abstracted from the footroom.
 for(const v of [-.06,.06]){
  b.line?.([x-2.30,y+v],[x+2.30,y+v],.087,.023,'756855');
  for(const h of [.26,.83])leaf.facet([at(-2.28,v,h),at(2.28,v,h),at(2.28,v,h+.076),at(-2.28,v,h+.076)],'806347',false,0,.87);
 }
 for(let i=-5;i<=5;i++){
  const u=i*.389;
  leaf.facet([at(u-.042,-.065,.24),at(u+.042,-.065,.24),at(u+.075,-.065,.92),at(u-.075,-.065,.92)],'824f34',false,0,.93);
  leaf.facet([at(u-.075,.065,.92),at(u+.075,.065,.92),at(u+.042,.065,.24),at(u-.042,.065,.24)],'615443',false,0,.83);
 }
}
export function mountClockBank(o,group,batch,mat){
 if(!clockBanks[o.id])return ()=>{};
 const b=batch(),leaf=batch();hookFrame(o,b,leaf);
 const grate=leaf.bake(mat);group.add(b.bake(mat),grate);
 return s=>{grate.visible=!clockBackReady(s);};
}
export function clockChannelMesh(b,way){
 const o=way.clock,[x,u,y,v]=o.bounds;
 contourSkin(b,{bounds:[x-.21,u+.21,y-.21,v+.21],pitch:.168,drop:1.59,footer:'435449',
  sample:(x,y)=>{const f=gradeProfile(o,x,y);return {...f,floor:f.floor+.027};},
  paint([q]){
   const slat=abs(sin((q.x*.34-q.y*.89)*3.30)),wash=sin(q.x*.735+q.y*.49);
   return {colour:q.edge<.48?'525849':slat<.18?'8d7858':q.floor<-.5?'77715c':'736859',
    shade:.931+.073*wash+(1-Math.min(1,slat*.65))*.054};
  }
 });
 const rows=o.points;
 for(let k=1;k<rows.length;k++){
  const a=rows[k-1],q=rows[k],dx=q[0]-a[0],dy=q[1]-a[1],n=hypot(dx,dy),steps=Math.ceil(n/.314);
  if(n<.05)continue;
  for(let i=1;i<=steps;i++){
   const f=(i-1)/steps,t=i/steps;
   const at=(u,v)=>{const x=a[0]+dx*u-dy*v/n,y=a[1]+dy*u+dx*v/n,h=gradeProfile(o,x,y);
    return {x,y,floor:h.floor,edge:h.edge};
   };
   const point=(p,h)=>[p.x,p.floor+h,p.y];
   for(const side of [-1,1]){
    const d=side*1.59,a=at(f,d),z=at(t,d),c=at(t,d+side*.085),d0=at(f,d+side*.085);
    if([a,z,c,d0].every(p=>p.edge>.061&&p.floor<-.036))
     b.facet([point(a,.004),point(z,.004),point(c,.004),point(d0,.004)],'9c805b',true,0,.90);
   }
  }
 }
}
export function mountClockBackchannel(way,batch,light){
 const b=batch(),g=new T.Group();g.name=way.slug;clockChannelMesh(b,way);g.add(b.bake(light.material()));return g;
}
