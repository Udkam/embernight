import {carpentry,frame,interp} from './festival-joinery.js';

// The lee of the rock doubles as the back of the shelter. Its cut front
// faces the descent. The surviving tarp hangs from a crooked birch trunk.
export function shelter(b){
 const {face,beam,cord,lathe}=carpentry(b),at=frame(341.017,1.288,48.65,.296);
 const plank=(x,z,u,v,h,c)=>face([at(x,h,z),at(u,h,z),at(u,h,v),at(x,h,v)],c);
 for(const z of [-1.34,.514,1.34])beam(at(-2.517,-.07,z),at(2.486,-.07,z),.161,.194,'45382c');
 for(let i=0;i<13;i++){
  const x=i*.353-2.296;
  plank(x,-1.51,x+.341,1.87+.117*Math.sin(i*3.47),.062,['775339','835d41','76513a','6c4e3a'][i%4]);
 }
 for(let i=0;i<7;i++){
  const h=.201+.271*i;
  beam(at(-2.211,h,-1.484),at(1.894,h-.069,-1.34),.287,.254,i%2?'77533b':'5b4434');
  if(i<5)beam(at(2.053,h,-1.635),at(1.884,h,1.724-.081*i),.291,.279,i%2?'433327':'614733');
 }
 const tip=at(-1.33,2.638,-.622),knee=at(-1.659,1.85,-.521),base=at(-1.808,.051,-.242);
 beam(base,knee,.29,.271,'9b9179');beam(knee,tip,.223,.229,'c0b69c');
 beam(knee,at(-2.33,2.369,-.588),.141,.186,'776552');
 for(const p of [.231,.327,.712])beam(interp(base,knee,p),interp(base,knee,p+.054),.301,.289,'463b31');
 const spine=at(2.54,2.154,-.936);
 beam(at(-2.353,2.707,-.633),spine,.211,.211,'492e23');
 beam(at(-2.266,2.371,-.597),at(-2.317,2.671,-.6),.164,.159,'6f553d');
 beam(at(1.83,1.01,-1.317),spine,.214,.194,'65442e');
 const eave=(u,t)=>{
  const sag=.267*Math.sin(t*Math.PI)*Math.sin(.319+u*2.68);
  return at(-2.6+u*5.313+t*.156,2.884-.539*u-.712*t-sag+.08*Math.sin(13*u)*t,
    -.67-.24*u+t*(2.345-.19*u));
 };
 for(let k=0;k<8;k++){
  const u=k/8,v=(k+1)/8;
  for(const [start,end] of [[-.415,0],[0,.425],[.425,.882],[.882,1]]){
   const a=eave(u,start),b=eave(v,start),c=eave(v,end),d=eave(u,end);
   const tint=start===.882?'743d26':k===0||k===7?'99502c':['b16b31','b8743e','a46235'][k%3];
   face([a,b,d],tint,0,1);face([b,c,d],tint,0,.933);
   if(start===-.415||start===0){
    const up=p=>[p[0],p[1]+.031,p[2]];
    const drift=x=>start<0?1:[.11,.164,.31,.152,.178,.422,.832,.638,.285][x];
    const l=drift(k),r=drift(k+1),p=up(interp(a,d,l)),q=up(interp(b,c,r));
    const mid=up(interp(b,d,(l+r)*.5));
    face([up(a),up(b),mid,p],'c5cbc2',0,.934);
    face([up(b),q,mid],'bcc5bc',0,.93);
   }
  }
  beam(eave(u,1),eave(v,1),.075,.097,'594233');
 }
 cord(eave(0,1),at(-2.706,-.284,2.02),.059,.049,'674d34',5);
 cord(eave(1,1),at(2.958,-.191,1.819),.163,.052,'55402e',5);
 // The recessed ember is the only hot accent. No unearned interaction glow.
 const kettle=(u,h,v)=>at(.53+u,.071+h,.71+v);
 lathe(kettle,[[0,.32],[.249,.415,'393335'],[.279,.356,'79604a'],[.298,.319,'db7231',.352]],8);
 for(const s of [-1,1]){
  beam(kettle(-.426,.28,s*.121),kettle(.382,.383,-s*.16),.118,.087,'572b1a');
  beam(kettle(-.257,.306,s*.089),kettle(.236,.413,-s*.12),.058,.057,'f79d4c',.48);
 }
 // Polished runners carry the same spacing the player sees on the pass.
 const sled=frame(339.204,1.381,50.608,-.798);
 for(const v of [-.462,.462]){
  beam(sled(-1.172,.028,v),sled(.873,.027,v),.116,.157,'553421');
  beam(sled(.873,.041,v),sled(1.253,.321,v),.123,.158,'765136');
  beam(sled(-1.141,-.026,v),sled(.879,-.028,v),.121,.047,'adbabd');
 }
 for(const k of [-.826,-.182,.474])beam(sled(k,.169,-.553),sled(k,.169,.553),.218,.126,'a07544');
 cord(sled(1.25,.319,-.462),sled(1.25,.319,.462),.201,.037,'493729');
}
