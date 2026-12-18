import {winterControl,winterOpen} from './winter-banks.js';

// Keep the rope's existing survey and final strand continuous between the
// Moraine coil and the actual shoulder of the old BehindIceWeir route.
const at=(u,v,h)=>[winterControl.x+u+.331*v,h,winterControl.y+v-.331*u];
export function winterCoil(t,open){
 const r=.364-.105*t,a=t*5.78,spread=open?t*t:0;
 return at(-.082+r*Math.cos(a)+.7*spread,.21+r*Math.sin(a)+.53*spread,
   .057+.037*Math.sin(Math.min(31,Math.floor(t*32))*.6)**2);
}
export function winterCableMoor(profile){
 const [a,b]=profile.points.filter(q=>Math.abs(q[2])>.6).slice(2,4),t=.817;
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),east=(b[1]-a[1])/d,north=(a[0]-b[0])/d;
 const w=a[3]+(b[3]-a[3])*t+.147;
 return [a[0]+(b[0]-a[0])*t+east*w,a[2]+(b[2]-a[2])*t+.123,
   a[1]+(b[1]-a[1])*t+north*w];
}
export function winterCableRoute(profile){
 const lip=[342.09,.07,78.50],tie=winterCableMoor(profile);
 const span=Array.from({length:24},(_,i)=>{
   const t=(i+1)/24;
   return lip.map((v,k)=>v+(tie[k]-v)*t-(k===1?.39*4*t*(1-t):0));
 });
 return [winterCoil(1,true),[346.52,.073,76.62],[344.48,.068,77.54],
   [342.66,.059,78.17],lip,...span];
}
export const winterLineOpen=s=>!!(s.done?.Moraine&&winterOpen(s));

export function drawWinterCable(b,profile,x,y){
 const route=winterCableRoute(profile),move=([u,h,v],dx=0,dz=0,dh=0)=>[u-x+dx,h+dh,v-y+dz];
 for(let i=1;i<route.length;i++){
   const a=route[i-1],q=route[i],d=Math.hypot(q[0]-a[0],q[2]-a[2]);
   const dx=(q[2]-a[2])*.032/d,dz=(a[0]-q[0])*.032/d;
   const ring=p=>[move(p,dx,dz),move(p,0,0,.029),move(p,-dx,-dz),move(p,0,0,-.019)];
   const left=ring(a),right=ring(q);
   for(let k=0;k<4;k++){
     const n=(k+1)%4,t=k<2;
     b.facet([left[k],right[k],right[n],left[n]],t?'a04d4c':'663b3a',t,0,.86+.10*Math.cos(i*1.39));
   }
 }
 return route;
}
