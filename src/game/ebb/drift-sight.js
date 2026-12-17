import {driftActions,roofHeight,driftHeight} from './drift.js';
import {roofs,driftPos} from './drift-layout.js';
import {clamp,dist} from '../land.js';

export function driftSights(d,s,project){
  const q=s.fight?.drift;if(!q)return;
  const [x0,y0]=driftPos;
  for(const post of driftActions(s)){
    const [x,y]=project(post.pos,.42),close=dist(post.pos,s.p)<5.22;
    const unsafe=post.id==='driftAxle',paint=unsafe?'#ffd4a1':post.on?'#f7e2ad':'#93bebe';
    d.diamond(x,y,7.5,'#202f37e0',paint,post.on?2.8:1.58);
    if(post.on)d.diamond(x,y,3.63,paint);
    if(close){
      d.shade(x,y-23,106,24,.789);
      d.text(unsafe?'蓄重击 · 转轴':post.on?'松缆':'缆未松',x,y-23,14.2,paint,'center','serif',630,98,2.64);
    }
  }
  if(q.phase!==2||q.floodMark<=0||q.cords===7)return;
  const crest=1-clamp(q.floodMark/1.319);
  for(const r of roofs){
    const at=(x,y)=>project({x:x+x0,y:y+y0},.11);
    const dry=driftHeight(s,{x:x0+r.x,y:y0+r.y})>=q.water+.163;
    const a=at(r.x-r.w,r.y-r.top),b=at(r.x+r.w,r.y-r.top),
      c=at(r.x+r.w,r.y+r.top),e=at(r.x-r.w,r.y+r.top);
    // The tile surface stays visible. A dry terrace has two open white
    // eaves, never an overpainted rectangle which can hide its occupants.
    const col=dry?'#e6ecd1':'#759895';
    d.shape([e,a,b,c],null,col,dry?2.277:1.102,false);
  }
  for(const side of [-1,0,1]){
    const y=y0+(crest-.5)*18.5+side*.496;
    const row=[];
    for(let i=0;i<=24;i++){
      const x=x0-11.5+i*23/24;
      const p={x,y:y+Math.sin(i*.54+crest*4)*.281};
      if(roofHeight(s,p)>.51&&driftHeight(s,p)>=q.water+.132){
        if(row.length>1)d.shape(row,null,'#bfe4edc2',1.88,false);
        row.length=0;continue;
      }
      row.push(project(p,.126));
    }
    if(row.length>1)d.shape(row,null,'#bfe4edc2',1.88,false);
  }
}
