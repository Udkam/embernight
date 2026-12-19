import {clamp} from '../land.js';
import {glassRoom,beadPair} from './glass-runnel.js';

const {sin,cos,PI}=Math;
const tau=2*PI;
export const glassMark=(s,z)=>s.id===glassRoom&&(
 z.kind==='bead'||z.kind==='refraction'||z.kind==='tailglint'||
 z.kind==='shadow'&&z.shape==='wedge');

// Only the incoming drop gets a molten centre. Keep its short plumb
// line on the projected centre, even with a pitched portrait camera.
function molten(d,z,project,reduced){
 const left=clamp((z.wind-z.t)/.81),h=reduced?.247:.192+.71*left*(2-left);
 const [x,y]=project(z,h),[px,py]=project(z,.056);
 const q=project({x:z.x+.151,y:z.y},h);
 const r=Math.max(3.52,Math.hypot(q[0]-x,q[1]-y));
 const lens=(dx,dy,k)=>Array.from({length:13},(_,i)=>{
  const a=tau*i/13;
  return [x+r*(dx+k*cos(a)),y+r*(dy+k*sin(a)*1.126)];
 });
 d.segment(px,py,x,y,'#f4bd76bc',1.27);
 d.shape(lens(0,0,1),'#e89336','#49272a',1.82);
 d.shape(lens(-.133,-.061,.729),'#ffca68');
 d.shape(lens(-.303,-.42,.28),'#fff5c9');
}

// A hot bead falls before the narrow reflection lights up. A second
// bead still falls on the far side even when the water took the link.
function fall(d,s,z,circular,ready,reduced,project){
 const pair=beadPair(s,z),r=z.r+s.p.r*.226;
 const time=clamp(z.t/z.wind),heat=clamp(1-(z.wind-z.t)/.618);
 const {shape}=d,rim=circular(r),falling=pair||z.wind-z.t<=.764;
 shape(rim,ready?'#f39b515e':falling?'#db7a3f3d':'#cd6d2d15','#1b181bd1',3.91);
 shape(rim,null,ready?'#ffe08f':falling?'#f4bb6d':'#dfac80',ready?2.75:falling?2.17:1.54);
 const extent=ready?.852:reduced?(pair?.64:.31):.18+.62*time;
 for(const k of [0,1]){
  const start=k*PI+PI*(.5-extent*.5);
  shape(circular(r*.91,start,extent*PI,20),null,ready?'#fff0bb':'#ffc779b8',1.5,false);
 }
 if(pair?.quenched){
  // A cold, split reflection inside the hot rim. The outer edge
  // remains dangerous. No line points to the second bead.
  const gather=ready?clamp((z.t-z.wind)/.259):0;
  const ripple=r*(reduced?.51:.29+.35*gather+.073*heat);
  for(const angle of [-1.192,1.964])
   shape(circular(ripple,angle,2.227,17),null,'#bee9dbce',1.76,false);
  if(ready&&!reduced){
   for(let i=0;i<6;i++){
    const a=i*tau/6+.42,dist=(.241+.476*gather)*r;
    const at=(u,h)=>project({x:z.x+u*cos(a),y:z.y+u*sin(a)},h);
    const h=.065+(.27+.093*(i%2))*4*gather*(1-gather);
    d.segment(...at(dist-.079,Math.max(.042,h-.073)),...at(dist,h),'#d6fff2dc',2.12);
   }
  }
 }
 if(falling&&!ready)molten(d,z,project,reduced);
}

function sweep(d,z,pad,path,ready,reduced){
 const rim=z.r+pad,extent=z.reach+pad;
 const arc=(x,y,t)=>path(x*cos(t)-y*sin(t),x*sin(t)+y*cos(t));
 const angle=z.spin*(z.life-Math.max(z.t,z.wind));
 // This is a rotating strip fixed at the gecko's old tail. The remote
 // glint traces only the travel that is left, never a filled fan.
 for(let i=0;i<7;i++){
  const a=angle*i/7,b=angle*(i+.62)/7;
  d.segment(...arc(extent,0,a),...arc(extent,0,b),'#b7ddd3aa',1.42);
 }
 const spin=Math.sign(angle);
 const edge=arc(extent,0,angle);
 d.shape([arc(extent-.14,-spin*.254,angle),edge,arc(extent+.14,-spin*.254,angle)],
   null,'#a8ddd8',1.76,false);
 const zone=[path(-pad,-rim),path(extent,-rim),path(extent,rim),path(-pad,rim)];
 d.shape(zone,ready?'#dc894664':'#ae6d4534','#16171ad7',4.08);
 d.shape(zone,null,ready?'#ffe3a8':'#dfac69',ready?2.54:1.62);
 const pull=ready||reduced?.36:.71-.43*clamp(z.t/z.wind);
 for(let x=.647;x<z.reach-.41;x+=.866)
  d.shape([path(x-.132,-spin*rim*pull),path(x,spin*rim*.474),path(x+.132,-spin*rim*pull)],
   null,'#ffe7b990',1.38,false);
}

export function paintGlass(d,s,z,path,circular,reduced,project){
 if(z.hit||z.cut||z.t>=z.life)return;
 const ready=z.t>=z.wind,pad=s.p.r*.226,r=z.r+pad;
 if(z.kind==='bead')return fall(d,s,z,circular,ready,reduced,project);
 if(z.kind==='tailglint')return sweep(d,z,pad,path,ready,reduced);
 if(z.kind==='shadow'){
  const arc=circular(r,z.a-z.reach,2*z.reach,52),fan=[path(0,0),...arc];
  d.shape(fan,ready?'#eb985563':'#5e37582f','#1b1721c1',4.38);
  d.shape(fan,null,ready?'#ffe3a2':'#de9e75',ready?2.47:1.61);
  // Unlike the opening fan, this afterimage stays at the old pivot.
  const length=ready||reduced?.877:.41+.478*clamp(z.t/z.wind);
  for(let i=-2;i<=2;i++){
   const a=i*z.reach/2.67;
   d.segment(...path(.55*cos(a),.55*sin(a)),...path(r*length*cos(a),r*length*sin(a)),
     '#ebb38488',1.26);
  }
  return;
 }
 const x=z.reach+pad;
 const zone=[path(-pad,-r),path(x,-r),path(x,r),path(-pad,r)];
 // All of this connecting strip strikes together. Thin glass faces
 // close on both sides, never a moving bolt that implies a safe end.
 const heat=clamp(1-(z.wind-z.t)/.654);
 d.shape(zone,ready?'#ffb45362':'#ba6d4324','#11151bc9',3.64);
 d.shape(zone,null,ready?'#ffe6b1':'#dc9a68c9',ready?2.52:1.35);
 for(const side of [-1,1]){
  const y=side*r,inner=ready||reduced?.49:.795-.722*heat;
  for(let a=.45;a<x-.27;a+=.924)
   d.shape([path(a-.231,y),path(a+.231,y),path(a+.103,y*inner)],
     ready?'#ffe7aa':'#ffd099a0');
 }
}
