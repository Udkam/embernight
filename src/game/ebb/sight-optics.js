// Two crystal fields share the old physical lane collision. These strokes
// only change how the measured edge and the source timings are drawn.
export function sightOptic(s,z,layers,owners){
 if(s.id!=='Sight'||z.kind!=='ray'||z.shape!=='lane')return null;
 const m=owners.get(z.owner);
 if(m==='Lens')return {lens:true,order:1};
 if(m!=='Prism')return null;
 // The first mark may have just expired. The original wind clock is what
 // distinguishes the early and late half of this two-direction launch.
 const other=layers.find(q=>q!==z&&q.owner===z.owner&&q.kind==='ray'&&q.shape==='lane'&&Math.abs(q.t-z.t)<.016);
 return {lens:false,order:other?(z.wind<other.wind?1:2):z.wind>1.176*(s.assist?1.17:1)?2:1};
}
export function paintSightOptic(d,q,z,at,t,ready){
 const {shape,segment}=d,w=z.r,l=z.reach,left=z.wind-z.t,soon=left<=.36;
 const frame=[at(0,-w),at(l,-w),at(l,w),at(0,w)];
 const warm=q.lens?'#ffe2a6':q.order===1?'#ffbe8c':'#d9bef5';
 const danger=ready?(q.lens?'#fff2c3':q.order===1?'#ffd298':'#ebd3fb'):warm;
 // Early fields are open-ended with posts and broken rails rather than
 // five simultaneously filled boxes. The last short stretch closes on
 // the exact same boundary; the eye can follow where it came from.
 if(ready||soon){
  shape(frame,ready?(q.lens?'#ffc98446':'#ee999c42'):'#1a283921',danger,ready?2.72:1.43);
 }else{
  for(const side of [-1,1]){
   segment(...at(0,side*w),...at(Math.min(.75,l),side*w),danger,1.59);
   segment(...at(l-.62,side*w),...at(l,side*w),danger,1.59);
   for(let u=1.3;u<l-.9;u+=1.84)segment(...at(u,side*w),...at(Math.min(u+.97,l-.71),side*w),danger,1.05);
  }
 }
 for(const atEnd of [0,l]){
  segment(...at(atEnd,-w),...at(atEnd,w),danger,ready?2.12:1.38);
 }
 // Engraved marks encode one/two ahead of each beam and on its far shoe;
 // this distinction remains after colors are removed or both rays cross.
 for(const x of [.23,Math.min(2.36,l*.22),l-.86])for(let i=0;i<q.order;i++){
  const k=x+i*.22;
  if(q.lens){
   segment(...at(k,-w*.83),...at(k+.31,0),danger,1.65);
   segment(...at(k,w*.83),...at(k+.31,0),danger,1.65);
  }else segment(...at(k,-w*.71),...at(k,w*.71),danger,ready?2.03:1.5);
 }
 if(ready)segment(...at(.32,0),...at(l-.18,0),danger,1.18);
 return true;
}
