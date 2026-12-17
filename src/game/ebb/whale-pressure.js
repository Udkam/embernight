import {TAU,clamp,sin,cos} from '../land.js';
import {penAngle} from './strokes.js';

export const whaleCourt='Bronchus';
const normal=a=>((a%TAU)+TAU)%TAU;
const range=(low,high,n)=>Array.from({length:n+1},(_,k)=>low+(high-low)*k/n);
const smooth=u=>{const x=clamp(u);return x*x*(3-2*x);};

export function whaleBaffles(z){
 if(!z||z.shape!=='lee'||z.cut||z.t>=z.life)return [];
 const wind=z.wind-z.t;
 const raised=smooth(z.t/.56);
 const drop=wind<=0?.22*smooth(-wind/.22):0;
 return z.ribs.map(({bearing,radius,gap})=>({
  angle:penAngle(z)+bearing,radius,gap,fold:1-raised,
  strain:drop,asset:gap<.48?'Tight':'Open'
 }));
}

export function pressureShape(z){
 const ribs=z.ribs.map(q=>({...q,start:normal(q.bearing-q.gap)})).sort((a,b)=>a.start-b.start);
 const outline=[];
 for(let i=0;i<ribs.length;i++){
  const low=ribs[i].start,high=low+ribs[i].gap*2;
  const ends=i+1<ribs.length?ribs[i+1].start:ribs[0].start+TAU;
  outline.push(...range(low,high,10).map(a=>[a,ribs[i].radius]));
  outline.push(...range(high,ends,Math.max(1,Math.ceil((ends-high)*9))).map(a=>[a,z.r]));
 }
 return outline;
}

export function whaleBrief(s){
 if(s.id!==whaleCourt||!s.fight)return null;
 const fields=s.fight.strokes||[];
 const breath=fields.find(z=>!z.cut&&z.kind==='flux'&&z.t<z.life);
 const pressure=fields.find(z=>!z.cut&&z.shape==='lee'&&z.t<z.life);
 const salt=fields.find(z=>!z.cut&&!z.hit&&z.kind==='brine'&&z.t<z.life);
 if(breath)return '吸气时先横移，铜肋背面能藏身';
 if(pressure&&pressure.t<pressure.wind)return '绕到铜肋外侧，别停在肋前';
 if(salt&&salt.t<salt.wind)return '吐浪已过，还有一道盐浪';
 return null;
}

// Real cover is an arc carried by z.ribs. The back water is left unpainted;
// do not promise a path around obstacles, the player's stride is unchanged.
export function drawWhaleIntake(d,z,path,reduced){
 const polar=(a,r)=>path(cos(a)*r,sin(a)*r);
 const cold='#a2e0dcac',hush='#a4d8ce68';
 const active=z.t>=z.wind,through=active?clamp((z.t-z.wind)/(z.life-z.wind)):0;
 const lip=z.r*(active?.955:.981);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  d.shape(range(a,a+.113,5).map(v=>polar(v,lip)),null,hush,1.5,false);
 }
 for(let i=0;i<9;i++){
  const a=TAU*(i+.3)/9;
  const run=z.r*(reduced?(active?.55:.71):.75-.48*smooth(through));
  d.shape(range(a-.087,a+.087,7).map(v=>polar(v,run)),null,active?cold:hush,active?2.43:1.61,false);
 }
}

export function drawWhalePressure(d,z,path,progress,ready){
 const polar=(a,r)=>path(cos(a)*r,sin(a)*r);
 const {shape,segment}=d;
 const hull=pressureShape(z).map(([a,r])=>polar(a,r));
 const wash=ready?'#c777426b':'#9b532333';
 shape(hull,wash,null,0);
 const wave=ready?.61+.36*smooth((z.t-z.wind)/(z.life-z.wind)):.18+.42*smooth(progress);
 const wake=ready?'#fcdfaf':'#cf9b77';
 for(let i=0;i<26;i++){
  const a=i*TAU/26, near=z.ribs.find(q=>Math.abs(Math.atan2(sin(a-q.bearing),cos(a-q.bearing)))<q.gap),end=near?.radius??z.r;
  const p=end*(near?Math.min(.93,wave+.08):wave);
  if(p>1.2)segment(...polar(a,Math.max(.68,p-(near?.32:1.12))),...polar(a,p),wake,ready?2.07:1.23);
 }
 for(const {bearing:a,radius:r,gap:g} of z.ribs){
  // Grounded highlights on the baffle's real lip. The extended sides are
  // omitted: far enough from the rib a useful step remains the player's call.
  const lip=range(a-g,a+g,12);
  shape(lip.map(v=>polar(v,r)) ,null,'#16282c',3.76,false);
  shape(lip.map(v=>polar(v,r)),null,ready?'#ffe4a0':'#cef9dd',1.68,false);
  for(const edge of [a-g,a+g]){
   segment(...polar(edge,r),...polar(edge,r+.57),'#e4e4c4',1.79);
  }
 }
}
