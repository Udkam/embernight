import {carpentry,frame,stain} from './festival-joinery.js';
import {bowl} from './moon-pool-plan.js';

const {sin,cos,PI}=Math;
const slant=-.528,alley=frame(0,0,0,slant);

// Bone and paper. The lit face of each folding lantern is the roof that
// can actually be seen from above. Flat paper at the distant end buckles
// down into the canal, leaving a single pitched crown by the bridge.
function shop(tools,x,z,width,level,ceiling,k){
 const {face,beam}=tools;
 const span=k===8?1.045:k===3?.582:k===11?.644:.763;
 const cap=ceiling-span*.448;
 const wall=['987658','c6a67b','a4a39a','b5a089','8c7564','ba8558'][k%6];
 const eave=['547570','725647','705857','668581'][k%4];
 const depth=level< -3?2.06:2.33,base=level-.07;
 const at=(u,h,v)=>alley(x+u+.041*h,h,z+v+.036*u);
 const a=-width*.5,b=-a,lip=cap-.141;
 for(const j of [a,b]){
  face([at(j,base,0),at(j,cap,0),at(j,cap,-depth),at(j,base,-depth)],wall,0,.58);
 }
 face([at(a,base,0),at(b,base,0),at(b,cap,0),at(a,cap,0)],wall,0,.92);
 const timber=k%4?'493936':'47352d',ridge=-depth*(k===3?.676:.542);
 const top=u=>cap+span+.173*Math.pow(u/b,4);
 const knots=Math.max(4,Math.ceil(width/.497)),e=width*.533;
 const inside=k===8||k===6||k===4?1:k===1||k===7||k===11?.667:k===10?.436:0;
 for(const d of [-1,1]){
  const atPitch=(i,r)=>{
   const u=e*(2*i/knots-1)*(1-.11*r);
   const v=(1-r)*(d===1?.303:-depth-.11)+ridge*r;
   const h=top(u)-span*(1-r*r*.792-r*.208);
   return at(u,h,v);
  };
  for(let j=0;j<knots;j++){
   const start=atPitch(j,0),end=atPitch(j+1,0);
   beam(start,end,.109,.082,timber);
   if(d===1)beam(atPitch(j,1),atPitch(j+1,1),.137,.119,'786044');
   for(let k=0;k<3;k++){
    const r=k/3,s=(k+1)/3;
    const first=atPitch(j,r),last=atPitch(j,s);
    face([first,atPitch(j+1,r),atPitch(j+1,s),last],
     inside?'b9905c':eave,inside*(d===1?.81:.401)*(1.06-.247*r));
    if(j===0||j%2===0||inside)beam(first,last,.049,.061,timber);
    if(j===knots-1)beam(atPitch(j+1,r),atPitch(j+1,s),.091,.083,timber);
   }
  }
 }
 for(const j of [-1,1]){
  const u=j*e;
  face([at(u,top(u)-span,-depth-.11),at(u,top(u)-span,.303),at(u*.89,top(u*.89),ridge)],'5d453a',inside*.38);
 }
 beam(at(a,lip-.021,.129),at(b,lip-.021,.129),.141,.074,'654d38');
 const cut=(l,r,low,up,q,col,lit=0)=>face([at(l,low,q),at(r,low,q),at(r,up,q),at(l,up,q)],col,lit);
 const n=Math.max(2,Math.floor(width/.81)),gap=(width-.284)/n;
 for(let i=0;i<n;i++){
  const left=a+.142+gap*i,right=left+gap-.069,door=i===(k%2?n-1:0);
  const foot=door?base+.08:level+.328+.052*(i%2);
  cut(left,right,foot,lip-.085,.026,'302834');
  const heat=(k===8||k===6||k===4)?.926:(i+k)%4<2?.222:.0;
  cut(left+.072,right-.056,foot+.099,lip-.169,.032,'e9a75c',heat);
  if(door)cut(left+.041,right-.029,foot+.033,foot+.366,.045,'6d493a');
  const mid=(left+right)*.5;
  if((k+i)%2)cut(mid-.024,mid+.024,foot,lip-.091,.055,'483e39');
  cut(left,right,lip-.273,lip-.221,.053,'624d40');
 }
 if(k===3||k===6||k===10){
  for(let j=0;j<4;j++){
   const u=a+.24+j*.37;
   face([at(u,cap,.074),at(u+.366,cap,.074),at(u+.359,cap-.32,.536),at(u-.013,cap-.29,.536)],
    j%2?'ae6252':'d7b181');
  }
 }
}

export function submergedLane(group,batch,mat){
 const b=batch(),tools=carpentry(b),{beam,face}=tools;
 const {x:rx,z:rz,floor}=bowl;
 const rim=Array.from({length:96},(_,i)=>[rx*1.034*cos(i*PI/48),rz*1.034*sin(i*PI/48)]);
 b.cap(rim,floor,stain('265157'));
 for(let i=0;i<rim.length;i++){
  const a=rim[i],c=rim[(i+1)%96];
  b.side(a,c,floor,.001,stain(['345657','355255','2a4149'][i%3]),1);
 }
 // Raised lane and canal, then another house-height to the upper walk.
 const terrace=(z,width,h,col)=>{
  face([alley(-11,h,z),alley(11,h,z),alley(11,h,z-width),alley(-11,h,z-width)],col);
  face([alley(-11,h,z),alley(11,h,z),alley(11,floor,z),alley(-11,floor,z)],'384c50');
  beam(alley(-11,h,z),alley(11,h,z),.143,.081,'ada182');
 };
 terrace(-3.82,3.82,-2.515,'827a61');
 terrace(.32,4.15,-3.364,'a49371');
 terrace(6.41,4.26,-3.892,'746f5f');
 face([alley(-11,-3.893,2.15),alley(11,-3.893,2.15),alley(11,floor,2.15),alley(-11,floor,2.15)],'4d6064');
 for(const row of [
  [-6.83,-4.285,2.97,-2.515,-1.113,1],[-3.57,-4.58,3.33,-2.515,-.794,2],
  [.57,-4.405,4.67,-2.515,-1.267,3],[4.23,-4.083,2.416,-2.515,-.94,4],[6.86,-4.361,2.58,-2.515,-1.23,5],
  [-8.98,-1.38,2.758,-3.364,-1.638,6],[-5.976,-1.685,3.126,-3.364,-1.922,0],
  [-2.939,-1.417,2.626,-3.364,-1.391,7],[2.131,-1.712,2.158,-3.364,-1.816,8],
  [4.819,-1.632,3.071,-3.364,-1.651,9],[8.27,-1.38,3.436,-3.364,-1.224,10],
  [-6.747,5.14,3.77,-3.89,-2.318,9],[-3.746,5.292,1.85,-3.89,-2.593,3],
  [4.947,5.065,4.718,-3.89,-2.291,11]
 ])shop(tools,...row);
 // The little steps at the split intersect the top run of the arch.
 for(let i=0;i<10;i++){
  const h=-3.33+.0893*i;
  beam(alley(-1.31,h,-1.21-i*.272),alley(.952,h,-1.21-i*.272),.288,.124,'a18c6b');
 }
 const bridge=t=>[-3.865+t*.427+sin(PI*t)*.56,2.742-t*2.663];
 for(let i=0;i<12;i++){
  const a=i/12,d=(i+1)/12;
  const stone=(u,k,h=0)=>{const [y,z]=bridge(k);return alley(u,y+h,z);};
  face([stone(-.89,a),stone(.77,a),stone(.77,d),stone(-.89,d)],i%3?'b79b70':'978165');
  for(const u of [-.91,.79]){
   face([stone(u,a),stone(u,d),stone(u,d,-.234),stone(u,a,-.234)],'816554');
   beam(stone(u,a,.028),stone(u,d,.028),.124,.129,'c0a576');
  }
 }
 // The water below the arch is another four metres down. Skip the
 // little people at this scale and catch only the lantern's reflection.
 for(let i=0;i<27;i++){
  const a=-1.715-1.037*sin(i*2.78),z=.397+.064*i;
  beam(alley(a,-4.139,z),alley(a-.394-.391*cos(i*4.3),-4.139,z),.05,.018,'78664b',.13+.13*sin(i*.75));
 }
 const bed=b.bake(mat);
 bed.name='DrownedAlley';
 group.add(bed);
}
