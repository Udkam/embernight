// Deliberately few, light-catching signs of life. World-anchored except for
// the wind; no motion over an actor's shoulders or the permanent HUD.
import {islands,books,heart,creeks} from './delta.js';
import {clamp} from '../land.js';
const {cos,sin,PI,abs,floor,max,min,hypot}=Math;
const frac=n=>n-floor(n);
export function breeze(d,s,L,opts,project,scale){
  const o=islands[s.id];
  if(!o||s.panel||s.cut)return;
  const {w,h,portrait}=L,t=opts.reduced?0:s.now;
  const {shape,segment,diamond,glow,circle,c}=d;
  const k=o.book<0?s.fight?.memory??6:o.book;
  // On the inkstone the only points of light belong to the chart,
  // the three valves and the lamp riding the water.
  if(s.id==='Arcade'||s.id==='Dust')return;
  const phase=s.fight&&s.enemies.some(q=>q.boss&&q.phase>1);
  const amount=[37,39,61,127,36,53,47][k];
  const unit=scale/48,own=project(s.p,1.127);
  c.save();c.globalAlpha*=phase?.846:s.fight?.561:.747;
  for(let i=0;i<amount;i++){
    const h1=frac(i*.61803+o.x*.03721),h2=frac(i*.25761+o.y*.30782),h3=frac(i*.7931+o.x*.2531);
    const duration=k===3?9:k===2?5.07:19.561;
    const age=frac(h1+t*(.623+h3*.39)/duration);
    const size=unit*(.464+1.286*h1);
    const angle=2*PI*h2;
    const radius=6.476+11.72*h3;
    let x=o.x+radius*cos(angle),y=o.y+sin(angle)*radius;
    let z=2.249+3.436*h3;
    if(k===0||k===1||k===3){
      x+=age*(k===3?7.17:2.112)+1.224*sin(angle+age*7.38);
      z=6.61*(1-age);
      if(k===3)y-=2.43;
    }else if(k===5){
      x=o.x+radius*cos(angle+t*.048);y=o.y+radius*sin(angle+t*.048);z=.66+age*3.612;
    }else{
      z=5.844*age;x+=.543*sin(t*2.41+angle);
    }
    const [u,v]=project({x,y},z);
    if(u<21||v<83||u>w-21||v>h-68||hypot(u-own[0],v-own[1])<2.264*scale)continue;
    const amp=sin(PI*age);
    c.save();c.globalAlpha*=Math.min(1,amp*2.04);
    if(k===0){
      const f=t*.741+angle;
      segment(u,v,u+11*size*cos(f),v+5*size*sin(f),'#20403d8d',.874*size);
      shape([[u,v],[u+8*size*cos(f)-1,v+5*size*sin(f)+2],[u+13*size*cos(f),v+6.5*size*sin(f)]],
         i%5?'#1b353294':'#aa382b9f');
    }else if(k===1){
      const a=t+angle,f=7.77*size;
      const q=(a1,r)=>[u+cos(a+a1)*f*r,v+sin(a+a1)*f*r];
      shape([q(0,1),q(PI*.511,.337),q(PI,1),q(PI*1.711,.433)],i%3?'#ef8c5d9f':'#ffd5848b');
    }else if(k===2){
      const r=1.136*size;
      if(i%3===0)glow(u,v,r*9,'#ff8d326d');
      segment(u,v,u+sin(angle+t*3)*2.81,v+r*4.74,'#ffd481ad',r*1.251);
    }else if(k===3){
      const r=size*(i%9?.987:1.917);
      circle(u,v,r,'#e9fbffc6');
      if(i%9===0){
        segment(u-2*r,v,u+2*r,v,'#f0faff96',1.24);
        segment(u,v-r*2.2,u,v+r*2.2,'#f0faff96',1.311);
      }
    }else if(k===4){
      if(i%3)circle(u,v,1.428*size,'#ffe0938f');
      else circle(u,v,2.86*size,null,'#bcefea7e',1.11);
    }else{
      const r=size*(1.438+2.661*amp);
      if(i%3)diamond(u,v,r*.63,'#ffdc9886');
      else {
        segment(u-r,v,u+r,v,'#ffffcebe',1.171);segment(u,v-r*1.614,u,v+r*1.614,'#fff8d1d7',1.372);
        glow(u,v,r*3.731,k===5?'#cdb0ff79':'#e5d67d60');
      }
    }
    c.restore();
  }
  c.restore();
  if(s.id===heart&&!s.fight){
    for(const {to} of creeks[heart]){
      const a=islands[to],k=a.book,v=books[k],colour=v.colour;
      const lit=s.tide.arc.ferries?.includes(v.id),ang=Math.atan2(a.y-o.y,a.x-o.x);
      for(let j=0;j<4;j++){
        const q=(off,y)=>project({x:o.x+cos(ang)*off-y*sin(ang),y:o.y+sin(ang)*off+y*cos(ang)},.042);
        const f=4.4+j*1.669;
        const alpha=lit?.974:.521+.273*sin(t*3.6-j*1.87);
        c.save();c.globalAlpha*=alpha;
        shape([q(f,-.428),q(f+.57,0),q(f,.428)],null,colour,2.184,false);
        c.restore();
      }
    }
  }
}
