// The already-open paid lane owns this inlay, so it follows the actual
// centre line, keeps its width, and disappears with the original bridge.
export const paidRoad='PaidLanternRoad';
export function receiptSill(way){
 if(way.slug!==paidRoad)return [];
 const [a,z]=way.points.slice(-2),dx=z[0]-a[0],dy=z[1]-a[1],length=Math.hypot(dx,dy);
 const u=dx/length,v=dy/length;
 const at=(t,w)=>[z[0]-u*t-v*w,z[1]-v*t+u*w];
 return [0.64,2.02,3.40,4.78,6.16,7.54].flatMap(t=>[
   {h:t<3.4?.036:-.043,shape:[at(t,-1.09),at(t+.76,-1.09),at(t+.76,-.86),at(t,-.86)]},
   {h:t<3.4?.036:-.043,shape:[at(t,.86),at(t+.76,.86),at(t+.76,1.09),at(t,1.09)]}
 ]);
}
export function layReceiptSill(batch,way){
 for(const {h,shape} of receiptSill(way)){
   batch.cap(shape,h,'aa8a57',.15,.96);
 }
}
