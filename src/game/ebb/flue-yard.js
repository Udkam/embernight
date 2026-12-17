// Firing arena in physical metres. Extend the side service aprons rather
// than eating into the south road's graded return or moving the three flues.
export const flueYard=Object.freeze([
 [-19.42,-6.67],[-17.42,-8.71],[-15.44,-11.71],[-10.32,-13.71],[-4.11,-14.42],
 [6.48,-14.15],[12.73,-13.32],[16.84,-11.22],[19.15,-7.86],[19.62,-5.48],
 [19.62,5.63],[17.74,8.52],[13.11,11.73],[7.64,12.62],[2.26,12.95],
 [-8.62,12.95],[-13.17,11.21],[-16.30,5.72],[-16.30,1.42],[-17.89,-2.71],
]);
const {abs,max,min,sin}=Math;
const clamp=(n,a,b)=>min(max(n,a),b);
export function flueFrame(o,p,q,ratio){
 const tall=ratio<.928;
 const mid=(p.x+q.x)*.5,far=(p.y+q.y)*.5;
 const wide=max(38.19,ratio*21.08);
 const phi=tall?1.012:.821;
 if(!tall){
  const margin=max(0,abs(q.x-p.x)+6.8-wide)*.56;
  return {x:o.x+clamp((mid-o.x)*.421,-2.25,2.25),z:o.y+clamp((far-o.y)*.481,-2.9,2.9)-.687,
   phi,w:wide+margin};
 }
 // A narrow screen tracks the two bodies, not the two outer walls. Keep
 // the nearest side exit inside the shot and avoid miniaturising the ox.
 const w=clamp(max(18.9,abs(q.x-p.x)+5.94,(abs(q.y-p.y)*sin(phi)+6.4)*ratio),18.9,28.97);
 const x=p.x+clamp((q.x-p.x)*.441,-6.62,6.62);
 const z=p.y+clamp((q.y-p.y)*.392,-6.04,6.04)-.719;
 return {x,z,phi,w};
}
