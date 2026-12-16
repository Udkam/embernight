// Ribbons and motes in world space. No screen quads or screen shake for a
// tell. The discharge and the accepted guard share one simulation tick.
import { ahead, clamp, cos, sin, dist, TAU, PI, mix } from '../land.js';
import { wards } from './wards.js';
import { inlets } from './inlets.js';
import { echoTime } from './errands.js';

const butter=[1,.867,.403], rose=[.981,.111,.383], celadon=[.15,.884,.729];
const electric=[.167,.534,1], iris=[.516,.277,.973], ochre=[.973,.319,.061];
const palette=[butter,rose,celadon,iris,ochre,electric];
const vector=(p,z,c,a)=>[p.x,p.y,z,c,a];

function echo(s,trial,t,o,{trace,glow,grain,ring,line,white,cyan,hot}) {
  const {u,flash,remain}=echoTime(trial), drum=trial.id==='Drums';
  const c=flash?hot:drum?celadon:electric;
  const r=(drum ? 5.86 : 6.277)*(1-u)+1.198;
  for(let i=0;i<32;i++){
    const a=i*PI/16+.163*t;
    const p=ahead(o,a,r);
    const w=flash ? .137:.053;
    line(p,ahead(o,a+.181,r),w,.139,c,flash?1:.805);
    glow(p,.161,flash ? .51:.253,c,flash ? .418:.239);
    if(i%2) {
      const q=ahead(o,a,r+.353+(flash ? .45:.11));
      line(p,q,.061,.117,c,.972);
    }
  }
  ring(o,.13,drum?2.671:2.023,flash ? white : c,flash ? .949:.391,.373);
  glow(o,1.451,flash?2.067:1.161,c,.319+.48*u);
  if(drum){
    for(let i=-1;i<=1;i++) {
      const done=i+1<trial.hits, now=i+1===trial.hits;
      const q={x:o.x+i*2.873,y:o.y-11.468};
      const hue=done?hot:now?c:cyan;
      glow(q,i===0?3.13:2.47,now&&flash?2.867:1.659,hue,done ? .586:now ? .44+.364*u:.16);
      if(now) for(let j=0;j<16;j++){
        const a=TAU*(j/16+u);
        glow({x:q.x+cos(a)*(1.168+.862*(1-u)),y:q.y},(i===0?3.13:2.47)+sin(a)*1.3,.112,
          hue,flash?1:.59);
      }
    }
    return;
  }
  const hit=s.p;
  const from={x:o.x+.961,y:o.y-9.318}, surge=clamp((u-.322)*1.49);
  for (let j=0;j<3;j++) {
    let left,right;
    for(let i=0;i<=28;i++){
      const t=i/28;
      const k=surge*t;
      const seed=48*j+Math.floor(trial.tick/6)*106;
      const amp=(1.423*(1-surge*.388)+.157*j)*sin(t*PI);
      const x=mix(from.x,hit.x,k)+(grain(i+seed)*2-1)*amp;
      const y=mix(from.y,hit.y,k)+.531*(grain(i+seed+34)-.5)*amp;
      const z=mix(6.984,1.262,k)+.649*sin(PI*k);
      const width=(flash ? .098:.041)*(1-.29*j);
      const col=j?c:white;
      const a=(j ? .597:.842)*(.146+.854*surge);
      const A=[x-width,y,z,col,a], B=[x+width,y,z,col,a];
      if(left)trace.ribbon(left,right,A,B);
      left=A;right=B;
      if(i%6===0)glow({x,y},z,.841-j*.17,c,a*.494);
    }
  }
  if(flash)glow(hit,1.379,1.536,hot,.621+(27-remain)*.011);
}
function river(o,t,open,age,{trace,glow,cyan,white,grain,ring}) {
  // The first droplet reaches the ceiling before the valve finishes
  // turning. A little of the former current falls back into the plunge pool.
  const strength=open ? clamp(age*.78):0;
  const flow=(open ? -t : t);
  for(let i=0;i<78;i++){
    const x=o.x-4.016+grain(716+i)*5.92;
    const u=((grain(i)*12.311+flow*(3.469+grain(i+1)*4.683))%10.286+10.286)%10.286;
    const y=o.y-13.067+grain(20+i)*.257;
    const w=.026+grain(548+i)*.094;
    const z=.096+u;
    const h=.46+2.651*grain(22+i);
    const a=sin(u*PI/10.286)*(.211+strength*.484);
    const c=i%5?cyan:white;
    trace.ribbon([x-w,y,z,c,a],[x+w,y,z,c,a],[x-w*.93,y,z-h,c,0],[x+w*.37,y,z-h,c,0]);
    const m=(t*.719+grain(i))%1;
    const p={x:x+.646*cos(t*2.8+i),y:y+m*2.44};
    glow(p,.148+1.277*sin(m*PI),.36+grain(i)*.518,white,.36*(1-m));
  }
  for(let k=0;k<14;k++){
    const p={x:o.x-5.56+grain(k*31)*10.89,y:o.y-9.68+grain(k*79)*14.69};
    const v=(grain(k)+t*.711)%1;
    ring(p,.103,.122+1.481*v,cyan,.364*(1-v),.103);
    if(open)glow(p,.167+v*5.61,.183,white,.792*sin(v*PI),.361);
  }
}
function conservatory(o,t,age,open,{line,trace,grain,glow,hot,white}) {
  const center={x:o.x,y:o.y-9.734};
  const flow=open?clamp(age*.98):0;
  for(let i=0;i<18;i++){
    const a=i*TAU/18;
    const p={x:center.x+2.724*cos(a),y:center.y+.056};
    const z=5.262+2.761*sin(a);
    const q=ahead(o,a*.824+.5+.363*flow,5.1+3.42*flow);
    const l=ahead(q,a,.62), r=ahead(q,a,-.62);
    const col=palette[i%6];
    const amp=.132+.071*sin(t*1.97+a)+flow*.183;
    trace.ribbon(vector(p,z,col,.025),vector(p,z+.251,col,.038),vector(l,.11,col,amp),vector(r,.112,col,.011));
    for(let k=0;k<3;k++){
      const u=(t*(.177+.11*grain(k+i))+grain(73*k+i))%1;
      const fall={x:mix(p.x,q.x,u)+.672*sin(t*.871+i), y:mix(p.y,q.y,u)};
      glow(fall,mix(z,.121,u),.109+.314*flow,col,.71*sin(u*PI),.266);
    }
    line(ahead(o,a,1.312),ahead(o,a,6.974),.051,.097,col,.368);
  }
  glow(center,5.246,3.49,hot,.381+.273*flow);
  glow(center,5.338,1.071,white,.781);
}
function constellations(o,t,open,age,{trace,glow,hot,grain,white,line}) {
  const source={x:o.x-2.14,y:o.y-14.452};
  const a=PI/2-t*(open ? .71:.26);
  const q=ahead(source,a,19.6), l=ahead(q,a-PI/2,2.271), r=ahead(q,a+PI/2,2.271);
  trace.ribbon(vector(source,8.871,hot,.34),vector(source,9.147,white,.271),
    vector(l,.112,hot,.04),vector(r,.124,butter,.069));
  glow(source,8.827,2.27,hot,.414);
  let last;
  for(let k=0;k<24;k++){
    const angle=TAU*k/24+.026*sin(.763*t+k);
    const sun=ahead(o,angle,5.914+2.081*sin(k*7.155));
    const amp=.846+.13*sin(.873*t+k);
    const col=k%4?hot:white;
    glow(sun,.214,k%3 ? .167:.26,col,amp);
    if(last && (open||k%5)) {
      line(last,sun,.049,.142,col,.471);
      if(k%3===0)line(sun,last,.036,.133,col,.416);
    }
    last=sun;
    if(open){
      const u=(.199*t+grain(k))%1;
      glow(sun,.103+u*4.991,.16,white,sin(u*PI)*amp,.374);
    }
  }
}
function cinders(o,t,open,age,{glow,trace,grain,hot,fire}) {
  for(let j=0;j<67;j++){
    const u=(t*(.661+grain(j)*.69)+grain(1+j))%1;
    const x=o.x+[-12.36,0,6.18,12.36][j%4]+.681*sin(j*11.783+u*5.14);
    const y=o.y-11.44+u*1.752;
    const pos={x,y}, size=.037+grain(411+j)*.082;
    const z=1.113+3.987*u;
    glow(pos,z,size,hot,.863*(1-u),size*2.621);
    glow(pos,z,size*4.15,fire,.325*(1-u));
  }
  if(!open||age>6.9)return;
  const front=clamp(age/3.1), lid=clamp((6.9-age)*.337);
  for(let i=0;i<84;i++){
    const a=i*2.39996;
    const u=(grain(i+11)+t*.853)%1;
    const r=.69+front*(4.473+grain(i)*6.02);
    const q=ahead(o,a,r), amp=sin(u*PI)*lid;
    const z=.14+u*2.47;
    const col=i%3?hot:butter;
    glow(q,z,.186,col,amp,.437);
    trace.ribbon([q.x-.045,q.y,z,col,amp],[q.x+.049,q.y,z+.134,col,amp],
      [q.x+.143,q.y,z-.145,col,amp*.744],[q.x+.172,q.y,z+.021,col,0]);
  }
}
function shower(o,t,{glow,trace,grain,line,white,ring}) {
  for(let j=0;j<128;j++){
    const u=(grain(j*42)+t*(.781+grain(j+177)*.471))%1;
    const x=o.x+(grain(j*63)-.5)*26.32-.768*u;
    const y=o.y+(grain(j*149)-.5)*26.419;
    if(Math.abs(x-o.x)<2.841 && Math.abs(y-o.y)<2.94)continue;
    const z=12.266*(1-u);
    const col=j%7===0?white:j%3?electric:rose;
    const a=(.171+grain(j*113)*.431)*sin(u*PI);
    trace.ribbon([x-.016,y,z,col,a],[x+.021,y,z,col,a],
      [x+.18,y,z+1.2,col,.083],[x+.194,y,z+1.236,col,.134]);
    if(j%5===1&&u>.81){
      const q={x,y}, k=(u-.81)/.19;
      glow(q,.142,.35*(k+.14),col,.521*sin(k*PI));
      if(j%4===1)ring(q,.067,.579*k,white,.51*(1-k),.121);
    }
  }
  for(let j=0;j<14;j++) {
    const u=(t*.311+j*.577)%1;
    const x=o.x+(j%2?1:-1)*(3.196+.12*sin(j*3.18)),y=o.y-11.12+u*20.881;
    line({x,y},{x,y:y-1.727},.089,.062,j%2?rose:celadon,.483);
  }
}
function paper(o,t,open,{trace,glow,grain,white},leaves) {
  for(let i=0;i<54;i++){
    const u=(grain(i)+t*(.133+.18*grain(i+34)))%1;
    const x=o.x+9.142-19.331*u+.662*sin(11.463*i+u*4.3);
    const y=o.y-8.94+17.31*grain(i+41)+1.067*u;
    const z=.171+(1-u)*(2.17+grain(71*i)*3.4);
    const a=TAU*(u*2.47+i*1.717);
    const amp=.676*sin(u*PI);
    const col=leaves?i%5?celadon:butter:i%7?white:rose;
    const pt=(m,n,k)=>[x+.293*m*cos(a)-.111*n*sin(a),y+.264*m*sin(a)+.11*n*cos(a),z+k,col,amp];
    trace.ribbon(pt(-1,0,0),pt(0,.738,.083),pt(0,-1,-.067),pt(.853,.621,.089));
    if(open||i%5===0)glow({x,y},z,.282,col,amp*.519);
  }
}

export function streetLight(s,t,tools) {
  const o=wards[s.id]||inlets[s.id];
  if(!o||dist(o,s.p)>19.1||s.fight)return;
  const city=s.tide.city, id=s.id;
  const open=city?.visited.includes(id);
  const age=city?.pulse?.id===id?s.now-city.pulse.at:64;
  if (city?.trial)echo(s,city.trial,t,o,tools);
  if (id==='Falls')river(o,t,open,age,tools);
  if (id==='Glass')conservatory(o,t,age,open,tools);
  if (id==='Beacon')constellations(o,t,open,age,tools);
  if (id==='Kiln')cinders(o,t,open,age,tools);
  if (['Loom','Radio','Tram','Signs'].includes(id))shower(o,t,tools);
  if (['Scribe','Bamboo','ReedHall','Ink'].includes(id))paper(o,t,open,tools,id==='Bamboo');
}
