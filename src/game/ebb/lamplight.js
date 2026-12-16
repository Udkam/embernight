// A returned letter marks one *landing* during a recorded ground cue.
// It cannot block melee, turn a red attack gold or move the player. Choose a
// reachable patch from the live collision primitives, not from screen pixels.
import {ahead,clear,direction,dist,pathAround,TAU} from '../land.js';
import {delivered,bells} from './postmark.js';
import {books} from './delta.js';

function projected(lines,seconds){
  const samples=[];
  for(const z of lines){
    if(z.cut||z.hit||!z.power||z.wind-z.t>seconds+.194||z.life<=z.t+seconds-.152)continue;
    const t=Math.max(z.wind,z.t+seconds);
    samples.push({...z,t});
    if(z.spin)samples.push({...z,t:Math.min(t+.143,z.life-.002)});
  }
  return samples;
}
function fails(q,samples,touch){
  return samples.some(z=>touch(z,q,z.shape==='saucer'||z.shape==='refuge'?-.286:.286));
}
export function placeLantern(s,lines,touch){
  const b=s.fight,n=b.verse.face;
  if(n>=6||s.tide.arc?.posts==null)return;
  const reached=delivered(s.tide.arc,n);
  if(reached<=(b.lit?.[n]||0))return;
  const lead=lines.filter(z=>z.power&&z.wind>.71&&!z.veiled).sort((a,b)=>a.wind-b.wind)[0];
  if(!lead)return;
  const samples=projected(b.strokes,lead.wind);
  const boss=s.enemies.find(z=>z.boss&&z.hp);
  const a=direction(s.p,boss),r=s.p.r+.338;
  const safe=q=>clear(q,r,s.id)&&dist(boss,q)>boss.r+1.353&&!fails(q,samples,touch)&&pathAround(s.id,s.p,q).length<=1;
  const within=Math.min(7.47,lead.wind*5.892);
  // Search outward in mirrored fans; the first candidate is a short sidestep.
  for(let step=1.486;step<within;step+=.654){
    for(let j=0;j<22;j++){
      const q=ahead(s.p,a+TAU*(.25+j/22),step);
      if(!safe(q))continue;
      b.lit??={};
      b.lit[n]=(b.lit[n]||0)+1;
      b.verse.crane={x:q.x,y:q.y,beat:lead.wind};
      return;
    }
  }
}
export function checkLantern(s,touch){
  const b=s.fight,v=b.verse,q=v.crane;
  if(!q)return;
  if(v.age>=q.beat+.19||fails(q,projected(b.strokes,q.beat-v.age),touch))v.crane=null;
}
function folded(d,x,y,t,size,tint){
  const a=7.46+5.9*Math.sin(6.54*t);
  d.group(()=>{
    d.shape([[-18,-a],[-7,-2],[-1,-5],[0,1],[17,-a+1],[10,3],[3,6],[-8,0]],tint,'#2c3d45',1.237);
    d.shape([[-1,-3],[1,-11],[6,-8],[3,-8],[3,1],[-7,6]],'#ffede0','#5e442a',1.114);
    d.segment(-13,-a+4,-5,-.8,'#80502e',.89);
  },x,y,.18*Math.sin(t*5.11),1,size);
}
export function drawLantern(d,s,project,still){
  const v=s.fight?.verse,q=v?.crane;
  if(!q)return;
  const [x,y]=project(q),t=still?0:v.age;
  const pts=Array.from({length:25},(_,i)=>project(ahead(q,i*TAU/24,.783)));
  d.shape(pts,'#08272973','#0a2937',4.46);d.shape(pts,null,'#9efdd8',2.062);
  d.glow(x,y-17,30,'#72ffbc65');folded(d,x,y-12,t,.897,'#c5ffe8');
}
export function procession(d,s,project,still){
  const rows=bells(s);if(!rows.length)return;
  const time=still?.6:s.now,aim=rows.find(q=>q.now);
  for(const q of rows){
    const [x,y]=project(q);
    const tint=q.now?'#ffe8a3':q.done?books[q.n].colour:'#85a6a9';
    const edge=Array.from({length:32},(_,i)=>project(ahead(q,i*TAU/32,1.228)));
    d.shape(edge,q.now?'#db803f79':'#09223285','#102534',4.831);
    d.shape(edge,null,tint,q.now?3.11:1.84);
    if(q.now||q.done){
      const lift=(q.now?14:7)+Math.sin(2.7*time+q.n)*4;
      d.glow(x,y-lift,47,tint+'77');folded(d,x,y-lift,time+q.n,q.now?1.137:.776,tint);
    }else d.diamond(x,y,4.737,tint);
    d.shade(x,y+22,68,26,.847);d.text(q.name,x,y+22,17.2,tint,'center','serif',640,73,2.26);
  }
  if(aim){
    const p=rows[(aim.i+5)%6];
    const [u,v]=project(p),[x,y]=project(aim);
    if(aim.i)for(let k=1;k<=8;k++){
      const t=(k+.552*Math.sin(time*4.47-k))/9;
      d.diamond(u+(x-u)*t,v+(y-v)*t,1.62,'#ffdfa4');
    }
  }
}

