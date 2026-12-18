import {driftActions,roofHeight,driftHeight} from './drift.js';
import {roofs,driftPos} from './drift-layout.js';
import {jawWait,jawNear,jawReach,jawHalf} from './drift-jaw.js';
import {ahead,clamp,dist,sin,cos} from '../land.js';
import {driftCueFrame} from './drift-guide.js';
const paper='#26323bdd',cream='#f1ddae',chalk='#def0e0';
const roofGlyph=(d,x,y,scale=1)=>{
  d.shape([[x-6.2*scale,y+2.3*scale],[x,y-4.6*scale],[x+6.2*scale,y+2.3*scale]],null,chalk,1.72,false);
  d.segment(x-3.8*scale,y+3.8*scale,x+3.8*scale,y+3.8*scale,chalk,1.45);
};
const ropeGlyph=(d,x,y,active=true,scale=1)=>{
  const c=active?cream:'#93bebe';
  d.diamond(x-2.8*scale,y,3.19*scale,paper,c,1.67);d.diamond(x+2.8*scale,y,3.19*scale,paper,c,1.67);
};
export function driftBeaconLayer(d,s,view,L){
 if(!s.fight?.drift)return;
 const project=(p,h)=>{const q=view.project(p.x,p.y,h);return [q.x/L.u,q.y/L.u];};
 const cue=driftCueFrame(s,project,L);if(!cue)return;
 const {edge:g,target:z}=cue;
 if(!g){
   if(cue.kind==='roof')roofGlyph(d,...z);
   return;
 }
 const {x,y,a}=g;
 const tone=cue.kind==='rope'?cream:chalk;
 d.shape([[x-16,y-9],[x-9,y-16],[x+9,y-16],[x+16,y-9],[x+16,y+9],[x+9,y+16],[x-9,y+16],[x-16,y+9]],'#0f272eec',tone,1.91);
 if(cue.kind==='rope')ropeGlyph(d,x,y,true,1.48);else roofGlyph(d,x,y,1.48);
 const p=(offset,r)=>[x+cos(a+offset)*r,y+sin(a+offset)*r];
 d.shape([p(-.365,17.65),p(0,23.46),p(.365,17.65)],tone,'#1a3035',1.6);
}

export function driftSights(d,s,project,L){
  const q=s.fight?.drift;if(!q)return;
  const g=q.jaw;
  if(g&&g.age<jawWait+.10){
    const f=clamp(g.age/jawWait),at=p=>project(p,driftHeight(s,p)+.075);
    for(const k of [-1,1]){
      const side=g.a+k*jawHalf,jaw=[];
      // Sample the edge on the actual tilted deck. Embellish inward: a
      // curved marking outside the reach mislabels a valid short sidestep.
      for(let i=0;i<=12;i++)jaw.push(at(ahead(g,side,jawNear+(jawReach-jawNear)*i/12)));
      d.shape(jaw,null,'#241d27',7.2,false);
      d.shape(jaw,null,f<.66?'#ffc3a1':'#fff1ca',3.5,false);
      for(const [r,length] of [[jawReach,.29],[jawReach-.52,.19]]){
        const tip=ahead(g,side,r);
        const tooth=[tip,ahead(tip,g.a-k*1.7,length),ahead(g,side,r-length)].map(at);
        d.shape(tooth,'#fce7cb','#3a2224',1.25);
      }
    }
  }
  const [x0,y0]=driftPos;
  for(const post of driftActions(s)){
    const [x,y]=project(post.pos,driftHeight(s,post.pos)+(post.id==='driftAxle'?.62:.82)),close=dist(post.pos,s.p)<4.42;
    if(x<21||x>L.w-21||y<119||y>L.h-102)continue;
    const unsafe=post.id==='driftAxle',paint=unsafe?'#ffd4a1':post.on?'#f7e2ad':'#93bebe';
    if(unsafe)d.diamond(x,y,6.11,paper,paint,1.7);
    else ropeGlyph(d,x,y,post.on);
    if(close){
      d.shade(x,y-23,106,24,.789);
      d.text(unsafe?'蓄重击 · 转轴':post.on?'松缆':'缆未松',x,y-23,14.2,paint,'center','serif',630,98,2.64);
    }
  }
  if(q.phase!==2||q.floodMark<=0||q.cords===7)return;
  const crest=1-clamp(q.floodMark/1.319);
  for(const r of roofs){
    const at=(x,y)=>{const v={x:x+x0,y:y+y0};return project(v,driftHeight(s,v)+.074);};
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
