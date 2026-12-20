// The wolf and salt tracks converge north of the nave. Lead towards
// the empty veil on arrival, then turn back to the player on the aisles.
const {abs,min,max}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
function fade(a,b,v){
 const t=max(0,min(1,(v-a)/(b-a)));
 return t*t*(3-2*t);
}
export function snowChapelFrame(s,ratio,frame){
 if(!s.p||s.fight||s.cut||s.tide?.relaying)return frame;
 const {x,y}=s.p;
 if(x<=306||x>=346||y<=109||y>=152)return frame;
 const narrow=ratio<.91,dx=323-x;
 const reach=fade(306,310,x)*fade(346,341,x)*fade(109,116.8,y)*fade(152,146,y);
 const aisle=fade(9.8,4,abs(dx))*fade(144,134,y);
 const into=fade(116.8,128,y),wide=fade(121.4,134,y);
 const crossing=(1-into)*fade(2.6,7.55,abs(dx));
 const veil=aisle*fade(117.3,121,y);
 const centre=mix(.79,narrow?4.71:7.96,wide)*veil;
 const bias=min(1.98,max(-1.98,dx*.286));
 const side=mix(1.64,.45,crossing)*(1-veil);
 const width=narrow?mix(16.54,19.73,veil):
   max(24.84,ratio*14.1)+veil*max(4.41,(4.38+4.74*wide)*ratio);
 return {
  x:mix(frame.x,x+bias*(crossing+.51*aisle),reach),
  z:mix(frame.z,y-centre-side,reach),
  phi:mix(frame.phi,narrow?.742-.073*veil:.69-.131*veil-.112*crossing,reach),
  w:mix(frame.w,width,reach)
 };
}
