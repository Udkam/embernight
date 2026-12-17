// Surveyed north lip of the existing Falls ward. x, south, elevation, width.
// Shared with the original stone set, not a second collision map.
export const channels=[
 [
  [-3.88,-12.26,-0.21,0.86],[-4.78,-13.28,1.66,0.53],[-5.74,-14.1,4.67,0.58],
  [-6.11,-14.74,7.68,0.43],[-6.78,-15.13,10.17,0.51],[-7.62,-16.28,10.93,0.36]
 ],
 [
  [0.64,-12.46,-0.19,0.86],[0.13,-13.17,1.57,0.56],[-0.97,-13.69,3.61,0.49],
  [-1.76,-14.28,5.73,0.37],[-1.57,-14.72,8.01,0.34],[-2.31,-15.47,8.53,0.23]
 ]
];
import {wards} from './wards.js';
import {clamp,mix} from '../land.js';
const sums=channels.map(path=>{
 const n=[0];for(let i=1;i<path.length;i++)n.push(n[i-1]+Math.hypot(...[0,1,2].map(j=>path[i][j]-path[i-1][j])));
 return n;
});
export function course(k,u){
 const path=channels[k],n=sums[k],d=clamp(u)*n.at(-1);
 let i=1;while(i<n.length-1&&d>n[i])i++;
 const a=path[i-1],b=path[i],z=(d-n[i-1])/(n[i]-n[i-1]);
 return a.map((q,j)=>mix(q,b[j],z));
}
export function waterfallPhase(t,open,age) {
 if(!t)return {course:0,rate:open?1:-1};
 if(!open)return {course:-t,rate:-1};
 const x=Math.min(.82,Math.max(0,age));
 return {course:-(t-age)-x+x*x/.82+Math.max(0,age-.82),rate:-1+2*x/.82};
}
export function fallsSink(s) {
 const f=wards.Falls,north=s.p.y-f.y;
 if(s.cut||north>=-7.36||north<=-37||Math.abs(s.p.x-f.x)>=19)return 0;
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 return -15.16*smooth((-north-7.36)*.245)*smooth((37+north)*.163);
}
