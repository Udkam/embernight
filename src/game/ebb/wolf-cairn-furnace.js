import {carpentry} from './festival-joinery.js';
const {sin,cos,PI}=Math;
const angle=-.227,tilt=-.248,C=cos(angle),S=sin(angle),c=cos(tilt),s=sin(tilt);

// The beacon has fallen backwards into its own ash bed. The raised horn
// looks out of the ice towards the old runners. Its far end sits below
// the snow cap, clear of the submerged road behind it.
function point(t,u,v){
 const x=c*t-s*v;
 return [312.185+C*x-S*u,2.546+s*t+c*v,87.837+S*x+C*u];
}
const round=(t,a,r)=>point(t,r*cos(a),r*sin(a));

export function wreck(b,fire){
 const {face,beam}=carpentry(b),hot=carpentry(fire);
 const tau=2*PI,n=24,step=tau/n;
 const ash=['262d31','303b41','243136','26383e','333d43'];
 // One cracked bank carries the weight all the way to the water.
 const foot=[[310.24,87.05,.26],[313.78,84.36,.31],[318.18,83.57,.39],
  [321.28,83.83,.63],[323.04,87.59,.19],[322.17,90.89,.25],
  [317.82,90.36,.12],[313.02,89.81,.21],[310.58,89.44,.06]];
 const carve=(i,v,h)=>{const [x,z,y]=foot[i%foot.length];return [x+(316.7-x)*v,y+h,z+(87-z)*v];};
 for(let i=0;i<foot.length;i++){
  const p=(v,h)=>carve(i,v,h),q=(v,h)=>carve(i+1,v,h);
  face([p(0,-2.65),q(0,-2.65),q(0,-.46),p(0,-.46)],'203237');
  face([p(0,-.46),q(0,-.46),q(.06,0),p(.06,0)],ash[i%ash.length]);
  face([p(.06,0),q(.06,0),q(.39,.245),p(.39,.245)],'414449');
  face([p(.39,.245),q(.39,.245),[316.7,.715,87]],'2e343b');
 }
 // Turn the lip inwards into a real throat. Seen from the side the
 // spindle and hoop stay outside. Viewed from above there is a firebox.
 function course(from,to,palette,lo=0,hi=n){
  for(let i=lo;i<hi;i++){
   const edge=(at,j)=>round(at[0],step*j,at[1]);
   face([edge(from,i),edge(from,i+1),edge(to,i+1),edge(to,i)],
    Array.isArray(palette)?palette[i%palette.length]:palette,0,.95+.048*sin(i*4.7));
  }
 }
 const shell=['554239','4b413b','59473b','56453d','53463f','43403d'];
 const tube=[[1.61,1.08],[-.05,1.702,'352721'],[-.173,1.743,'845f40'],[-.163,1.961,'b48a55'],
  [.014,2.006,'997049'],[.21,1.988,'6f503c'],[1.639,1.612,shell],[2.804,1.584,ash],
  [4.623,1.758,shell],[7.581,2.189,ash],[8.27,1.899,'59493c'],[8.298,.442,'433c39']];
 for(let i=1;i<tube.length;i++)course(tube[i-1],tube[i],tube[i][2]);
 const hoop=(t,r,w)=>{
  course([t,r-.17],[t+.059,r],'594737');
  course([t+.059,r],[t+w-.05,r],['956d4b','82593e','876546']);
  course([t+w-.05,r],[t+w,r-.17],'715039');
 };
 hoop(1.438,1.765,.33);hoop(3.451,1.782,.231);hoop(7.372,2.304,.362);
 for(const i of [0,2,4,6,8,10,12,14,16,18,20,22]){
  const a=i*step;
  beam(round(.23,a,1.937),round(1.52,a,1.632),.092,.127,'71513f');
  beam(round(4.433,a,1.689),round(7.41,a,2.136),.164,.156,'624c3b');
 }
 // Daylight pierces the broken fins on the torn rear half. Keep the
 // tooth silhouette at the far lip, away from the traveller's lane.
 for(const [a,h,l] of [[.289,.52,1.67],[.875,.764,1.08],[1.48,.31,.89],[2.26,.573,1.39]]){
  const p=(x,r,w)=>round(x,a+w,r);
  const strip=[p(4.72,1.716,-.164),p(5.46,2.21+h*.57,-.124),p(5.96+l,2.354+h,-.036),
    p(6.63,2.068,.144),p(6.38,1.94,.229),p(4.72,1.712,.19)];
  face(strip,'70513d');face([strip[0],strip[1],strip[2],p(5.47,2.068,.018)],'987248');
  beam(strip[1],strip[2],.07,.093,'b38c61');
 }
 // Snow survives only on the lee side, behind the barrel.
 for(let i=5;i<13;i++){
  const cover=(j,t,r)=>round(t,j*step+.012*sin(j*8.9),r+.048*cos(j*1.14));
  const row=j=>[cover(j,3.818+.557*sin(j),1.627),cover(j,5.284,1.956),
    cover(j,6.552,2.219),cover(j,7.467,2.368),cover(j,8.02,2.081)];
  const lo=row(i),hi=row(i+1);
  for(let k=0;k<4;k++)face([lo[k],hi[k],hi[k+1],lo[k+1]],k===3?'6f8788':i<9?'a8babc':'809a9f');
 }
 const bore=(t,r)=>Array.from({length:n},(_,i)=>round(t,i*step,r));
 face(bore(1.605,1.111),'14171a');
  // The hearth is over a metre down the throat. Through the low,
  // foreshortened aperture only the charred grate catches its reflected
  // light. A shallow coal bed is visible between the slats as well.
  hot.face(bore(1.59,1.065),'d55e26',.54);
  hot.face(bore(.163,1.507),'a24a27',.39);
  for(let i=0;i<18;i++){
   const a=i*step;
   hot.face([round(.14,a,.977),round(.14,a+step*.95,1.13),
    round(.125,a+step*.544,.396+.246*sin(i*7.1))],i%3===0?'f6a257':'c16b32',.43);
  }
 for(let i=-3;i<=3;i++){
  const h=.25*i,w=Math.sqrt(1.77*1.77-h*h);
  const left=point(.092,-w,h),right=point(.092,w,h);
  beam(left,right,.107,i===0?.161:.121,'47382f');
  if(i>0)beam(point(.038,-w+.1,h+.056),point(.038,w-.1,h+.056),.043,.022,'826345');
 }
 for(const sign of [-1,1]){
  beam(point(.05,sign*.62,-1.604),point(.05,sign*.62,1.601),.164,.158,'4b352a');
  const p=point(1.871,sign*1.273,.087),q=point(2.54,sign*1.758,-1.69);
  beam(p,q,.539,.576,'4a3d37');
  beam(point(4.392,sign*1.573,.296),q,.462,.494,'625040');
  beam(point(1.277,sign*1.798,-1.961),point(5.749,sign*1.798,-1.266),.61,.489,'433530');
 }
 // The casing failed longitudinally. Thin warm breaks in the hull
 // belong to the same fire and go cold after the wolf lets go.
 for(const a of [.194,.412,.638]){
  const lip=(t,w,r)=>round(t,a+w,r);
  face([lip(1.79,0,1.594),lip(3.39,-.048,1.681),lip(3.285,.063,1.676),lip(1.954,.112,1.6)],'17191a');
  hot.face([lip(1.858,.016,1.614),lip(3.16,-.004,1.699),lip(2.87,.038,1.687),lip(2.019,.087,1.623)],
   'e17b36',.32);
 }
}
