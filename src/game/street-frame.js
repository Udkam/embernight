import {exchangeAt,marks,setup,landing} from './ebb/star-exchange.js';
import {driftId,cables,driftPos} from './ebb/drift-layout.js';

// On the streets the view is a function of position only. A reversing
// traveller should recognise exactly the same profile, even after a reload.
// [x,z, rx,rz, offset right,offset north, elevation, width at 16:9, yaw]
const market=[
 [219.55,-8.47,11.8,10.45,-1.673,13.47,.365,42.18,.105],
 [219.9,-18.91,13.6,9.83,.74,1.26,.689,26.54,.153],
 [210.58,-19.98,9.46,9.84,2.42,2.21,.547,20.84,-.128],
 [228.38,-14.52,7.91,8.26,-1.67,1.07,.851,21.96,.084],
 [217.4,-28.19,12.72,10.68,-.74,5.84,.519,25.52,-.077],
 [189.4,30.1,15,13,-2.54,6.52,.434,30.24,.163],
 [181.1,18.2,8.55,10,-2.92,5.36,.51,26.83,.178],
 [188.63,13.36,6.82,9.45,.58,3.52,.671,22.09,-.025],
 [187.43,4.92,5.47,8.28,.26,2.12,.817,19.26,-.041],
 [172.3,1.3,13,15,.27,1.54,.767,24.71,-.109],
 [172.7,-8.9,7.32,7.881,.71,2.09,.512,20.88,.128],
 [165.7,28.47,13.7,17.53,.52,3.41,.635,25.46,-.194],
 [189,-19.95,16,14,.59,6.59,.506,31.18,.065],
 [208.21,14.16,13.52,11,2.81,2.62,.621,28.51,-.148],
];
const machines=[
 [267.8,23.54,23.1,19.51,-1.84,6.39,.47,31.42,.15],
 [260.17,2.29,12.18,15.7,-2.96,3.44,.619,27.44,.13],
 [242.1,26.37,14.12,12.37,1.24,3.51,.566,29.32,-.167],
 [241.88,43.31,13.6,14.81,.54,.62,1.008,23.88,-.038],
 [232.71,60.28,11,15,-2.53,3.31,.614,29.49,-.123],
 [201.99,55.8,18.71,11.7,2.19,2.61,.693,26.79,.117],
 [260.53,84.51,12.16,10.03,2.16,2.12,.647,23.24,-.176],
 [276.74,79.66,9.71,10.47,-2.43,4.57,.512,27.17,.218],
 [267.24,76.1,5.47,9.81,.03,1.01,.933,20.23,-.033],
];
const theatre=[
 [422.45,-31.07,10.72,7.6,1.31,3.42,.574,23.51,.168],
 [424.67,-37.32,4.41,4.08,-.31,2.36,.479,17.11,-.063],
 [434.17,-36.59,9.61,6.26,2.01,1.12,.895,22.62,-.152],
 [446.1,-42.78,6.43,10.3,.43,4.21,.611,25.72,-.182],
 [431.73,-56.76,15.63,10.22,1.03,1.47,.854,24.74,.224],
];
const valley=[
 [274,141,16.8,16.7,0,.32,.769,29.22,0],
 [287.23,151.63,11.84,10.99,1.64,2.07,.649,24.79,-.167],
 [293.66,159.37,9.48,9.65,1.08,1.98,.516,22.93,-.196],
 [302,169.94,14.12,13.12,1.57,4.74,.663,29.86,.121],
 // Return along the painter, reveal the cross street, then look down
 // into the two roof valleys. The person stays centred in a fight.
 [312.87,176.73,9.78,8.4,2.47,-.64,.73,24.53,-.154],
 [321.97,181.81,8.91,9.13,3.16,1.39,.538,26.58,-.18],
 [326.27,181.48,6.95,6.48,1.72,2.881,.419,21.36,-.109],
 [333.61,184.41,12.6,9.78,.72,1.19,.636,29.87,-.087],
 [334.79,176.43,6.92,8.32,.35,1.79,.876,23.58,.041],
 [346.11,181.86,9.16,8.37,1.62,1.47,.667,26.08,.147],
 [345.39,192.34,12.77,10.96,-1.4,1.17,.814,27.96,.178],
 [330.28,193.21,12.44,10.16,.78,1.43,.642,23.11,-.131],
 [292.3,174.23,7.1,9.4,-2.4,2.53,.807,23.4,-.119],
 [285.3,178.86,7.31,8.6,-3.11,3.21,.491,21.1,-.248],
 [277.23,181.1,9.35,10.2,-2.12,2.12,.739,23.77,-.103],
 [258,187,19.6,13,.04,3.18,.594,27.6,.151],
 [253.96,171.1,6.7,8.3,.2,4.13,.737,20.41,.087],
];
// From the inboard rail, look along the sole engine before turning
// towards the two climbs. The saddle crosses the north page seam.
const skiff=[
 [196.6,-41.52,12.08,10.13,-5.63,11.72,.479,42.11,.169],
 [190.61,-51.04,14.51,12.63,-3.86,1.97,.809,26.41,.063],
 [182.62,-53.61,10.81,12.36,-3.724,3.77,.664,22.22,-.146],
 [174.35,-52.27,9.66,12.02,-2.563,3.416,.653,17.52,-.283],
 [176.75,-62.77,14.42,12.37,-1.69,10.164,.446,30.94,.129],
 [175.09,-42.41,9.34,8.88,-3.07,3.29,.401,19.77,-.247],
 [188.64,-63.12,11.37,9.93,-1.624,2.86,.757,21.21,.164],
 [201.21,-62,10.66,10.13,1.31,2.42,.722,22.76,-.141],
 [208.45,-50.11,11.03,10.37,1.71,2.12,.667,24.78,-.12],
];
const peak=[
 [190.56,-71.22,7.93,7.74,-1.64,2.27,.774,20.81,.107],
 [187.2,-77.1,7.22,6.87,-2.25,5.19,.463,21.43,.266],
 [182.93,-85,7.73,8.71,-1.87,4.74,.677,23.48,.128],
 [178,-98,19.68,13.6,.16,6.24,.537,32.14,-.106],
];
// Drop to the child's eye at the rail. The neighbouring bridge has the
// same target from both directions, independent of the paper's state.
const lessons=[
 [277.02,-100.34,5.61,5.182,-.33,1.306,.847,20.026,-.124],
];
// Look across the foot of the quarry on arrival, then tip up to uncover
// the northern seal behind the traveller's head. From the other bank the
// same arc reads in reverse. The fighting camera never runs these moves.
const quarry=[
 [220.48,-53.82,11.42,9.34,2.28,4.931,.635,28.452,-.172],
 [233.43,-54.31,16.963,12.99,.189,2.857,.831,25.813,-.081],
 [233.11,-64.3,7.727,8.628,-.768,1.361,1.143,22.68,.152],
 [232.44,-73.15,8.95,7.75,-.967,3.083,.761,22.81,.187],
 [244.28,-53.101,6.18,7.642,.984,1.672,.914,22.41,.059],
 [239.1,-44.72,7.71,7.38,.56,-.73,.867,22.554,-.092],
];
const {abs,max,min,cos,sin}=Math;
const clamp=x=>min(1,max(0,x));
// The loaded side settles slightly toward its house. Keep the boss and
// the pilot in the same shot. Never turn the control axes in a fight.
function cordFrame(s,ratio,home){
 const p=s.p,q=s.fight.drift,opponent=s.enemies?.find(e=>e.model==='BackCityTurtle'&&e.hp>0);
 if(q.axle||!opponent||s.cut||s.panel||s.death)return home;
 let closest=5.6,cord=null;
 for(const c of cables){
  const d=Math.hypot(p.x-driftPos[0]-c.x,p.y-driftPos[1]-c.y);
  if(d<closest){closest=d;cord=c;}
 }
 if(!cord)return home;
 const look=clamp((5.6-closest)/3.921),near=look*look*(3-2*look);
 const portrait=ratio<.928;
 const side=cord.y<0?0:cord.side;
 const x=home.x+side*(portrait?1.24:1.526)*near;
 const z=home.z+(side?.269:-1.857)*near;
 const wide=home.w*(1+(portrait?.082:.127)*near);
 const move=(a,b,lo,hi,r)=>min(max(b,min(a,hi-r)),max(a,lo+r));
 return {...home,
   x:move(home.x,x,min(p.x,opponent.x),max(p.x,opponent.x),wide*.388),
   z:move(home.z,z,min(p.y,opponent.y),max(p.y,opponent.y),wide*.316/(ratio*sin(home.phi))),
   w:wide};
}
// Smoothstep with a small plateau. The horizon stays still while facing
// a threshold. Blend overlapping views in world space, never by room id.
export function streetFrame(s,ratio,home,reduced=false){
 const p=s.p;
 if(s.id===driftId&&s.fight?.drift&&!reduced)return cordFrame(s,ratio,home);
 if(!s.tide?.voyage||s.fight||s.cut||s.tide.relaying||s.tide.turn||
    p.x<149||p.x>462||p.y<-113||p.y>204)return home;
 const portrait=ratio<.928;
 let dx=0,dz=0,angle=0,width=0,yaw=0,sum=0;
 const views=p.x>400?[theatre]:p.y>115?[valley]:p.y<-57?[peak,theatre,skiff,lessons,quarry]:[market,machines,skiff,quarry];
 for(const list of views)for(const [x,z,rx,rz,u,v,phi,w,a] of list){
  if(abs(p.x-x)>=rx||abs(p.y-z)>=rz)continue;
  const t=clamp((1-((p.x-x)/rx)**2-((p.y-z)/rz)**2)*1.21);
  const k=t*t*(3-2*t);
  sum+=k;dx+=k*u;dz+=k*v;angle+=k*phi;width+=k*w;yaw+=k*a;
 }
 if(sum<1e-5)return home;
 const rail=p.x>400?clamp(((p.floor||0)-.23)/.79):0;
 const weight=clamp(sum)*(1-rail*rail*(3-2*rail)),mix=(a,b)=>a+weight*(b-a);
 // At the service drum, frame the *instrument*. With full travel lead
 // the southern aperture used to coincide with the two-line hint. Keep
 // the whole hit radius steady, then ease into the gate's sightline.
 const lock=clamp((5.67-Math.hypot(p.x-172,p.y-1))/3.88);
 const dial=lock*lock*(3-2*lock);
 const span=width/sum;
 const desk=abs(p.x-277.02)<5.62&&abs(p.y+100.34)<5.19;
 const w=portrait?max(desk?13.551:15.37,span*.67,ratio*span):max(span*.802,ratio*span*.5625);
 const lead=portrait?.64:1;
 const frame={
  x:mix(home.x,(p.x+lead*dx/sum)*(1-dial)+172.16*dial),
  z:mix(home.z,(p.y-(portrait?.88:1)*dz/sum)*(1-dial)+(portrait?.89:1.231)*dial),
  w:mix(home.w,w),phi:mix(home.phi,reduced?(portrait?.91:.764):angle/sum*(portrait?.71:1)+(portrait?.324:0)),
  theta:reduced?0:yaw*weight/sum*(portrait?.49:1)
 };
 // Leave the four cardinal handles on their screen axes. Panning with
 // a side handle used to carry the opposite one beyond a phone's glass.
 // Use the same composition on departure, including after the last pull.
 const r=Math.hypot(p.x-274,p.y-141);
 if(r<14.43){
   const u=clamp((14.43-r)/7.23),k=u*u*(3-2*u);
   const w=portrait?max(17.23,ratio*26.64):max(23.93,ratio*16.54);
   frame.x+=k*(274+(p.x-274)*(portrait?.044:.131)-frame.x);
   frame.z+=k*(141+(portrait?.02:1.48)+(p.y-141)*.041-frame.z);
   frame.w+=k*(w-frame.w);
   frame.theta*=1-k;
   if(!reduced)frame.phi+=k*((portrait?1.124:.813)-frame.phi);
 }
 return frame;
}
// During a cast, clear a landing hidden by the health sash. The eyes
// follow only the real star. No turn or shift of the input axes. The
// last small echo remains available if the two bodies are too far apart.
export function starView(s,ratio,home,reduced=false){
 const b=s.fight,q=b?.exchange;
 if(reduced||!q||q.index<0||q.state!=='forecast'&&q.state!=='landed')return home;
 const phase=q.state==='forecast'?clamp((setup+b.timer-q.due)/.231):clamp((q.due-b.timer)/landing);
 const t=phase*phase*(3-2*phase);
 const [u,v]=marks[q.index],px=exchangeAt[0]+u,pz=exchangeAt[1]+v;
 const {x,z,w,phi}=home;
 const portrait=ratio<.928;
 const reach=w/ratio,up=(z-pz)*sin(phi)+.56*cos(phi),down=(pz-z)*sin(phi)+.68*cos(phi);
 const overflow=max(abs(px-x)-w*.37,up-.24*reach,down-.281*reach,0);
 const weight=t*clamp(overflow/1.6);
 const scale=1+weight*.099;
 const hd=max(.26,sin(phi));
 const lift=max(0,(up-.237*reach*scale)/hd),drop=max(0,(down-.263*reach*scale)/hd);
 const dx=px-x;
 return {...home,x:x+Math.sign(dx)*min(portrait?1.26:1.45,max(0,abs(dx)-w*scale*.34))*weight,
    z:z+max(-1.5,min(1.5,drop-lift))*weight,w:w*scale};
}
// A camera arriving from the north can still be easing over the sluice
// when interaction becomes available. Constrain the *projected floor*
// after that easing so the lit southern number clears the message bar.
export function drumView(s,ratio,x,z,phi,theta,w){
 if(s.id!=='HourDrum'||s.cut||s.fight||!s.tide?.arc||
    s.tide.arc.workshops?.includes('HourDrum'))return z;
 const k=clamp((3.083-Math.hypot(s.p.x-172,s.p.y-1))/1.55);
 if(!k)return z;
 const clearance=(w/ratio)*(ratio<.928?.211:.237);
 const right=abs((172-x)*sin(theta));
 const minZ=5.5-(clearance-.593*cos(phi)-right*sin(phi))/(sin(phi)*cos(theta));
 return z+max(0,minZ-z)*k*k*(3-2*k);
}

// The upper puppet can be twice as high as the traveller. A level tilt
// when the two face each other would project the mask over the sword.
// Pitch only, never yaw: the two hand cranks keep their screen sides.
export function puppetFrame(s,target,ratio,home,reduced){
 if(!s.tide?.voyage||!s.fight||s.id!=='Apron'||target?.model!=='Strings'||reduced)return home;
 const p=s.p,dx=target.x-p.x,dy=target.y-p.y;
 const narrow=ratio<.928;
 const ahead=clamp((dy+.27)/1.64);
 const near=clamp((6.73-Math.hypot(dx,dy))/4.31);
 const aligned=clamp((3.78-Math.abs(dx))/3.09);
 const t=ahead*near*aligned,weight=t*t*(3-2*t);
 const phi=home.phi+(Math.max(home.phi,narrow?1.288:1.21)-home.phi)*weight;
 return {...home,phi,z:home.z+weight*(narrow?.83:.48),
   w:home.w*(1-weight*(narrow?.065:.043))};
}
// Mouse targets have already passed through the inverse projection.
// A held stick/key is screen-relative, including while the camera is easing.
export function groundAxes(x,y,theta=0){
 if(!theta)return [x,y];
 const c=cos(theta),s=sin(theta);
 return [c*x+s*y,c*y-s*x];
}
export const groundAim=(angle,theta=0)=>angle==null||!theta?angle:Math.atan2(sin(angle-theta),cos(angle-theta));
