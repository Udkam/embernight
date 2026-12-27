import {scrollFrame,signing} from './spring-scroll-space.js';
import {scrollPlaces,scrollSelection} from './spring-scroll-compass.js';
import {scrollWashMap} from './spring-scroll-relief.js';

const {max,min,round,hypot,atan2}=Math;
const paper='#f3e4bc',ink='#0b252d',teal='#a3d4c7',gold='#eab46c',red='#903e28';

export function scrollChart(d,s,L,opts){
  const {c,rect,text,region,circle,segment}=d,{w,h}=L,f=scrollFrame(s),m=s.panel;
  const rows=scrollPlaces(s),selected=scrollSelection(rows,m,f);
  const top=83,sidebar=min(386,max(278,w*.265)),right=w-sidebar,bottom=h-48;
  const height=bottom-top,cx=right*.5,cy=top+height*.5;
  const zoom=m.detail?41:101,scale=height/zoom;
  const x=f.x,z=!m.detail&&hypot(f.x,f.z+20)<38?-20:f.z;
  const project=p=>[cx+(p.x-x)*scale,cy+(p.z-z)*scale];
  rect(0,0,w,h,ink);
  c.save();
  c.beginPath();c.rect(0,top,right,height);c.clip();
  const bath=scrollWashMap(c,m,f,x,z,right/scale,zoom,!!s.tide.arc.inkFerry);
  if(bath)c.drawImage(bath,0,top,right,height);
  const [ax,ay]=project(f);
  const [tx,ty]=project(selected);
  const path=f.trail;
  if(path.length>1){
    c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.moveTo(...project(path[0]));
    for(let i=1;i<path.length;i++)c.lineTo(...project(path[i]));
    c.lineWidth=5.5;c.strokeStyle='#f2dbac95';c.stroke();
    c.lineWidth=2.5;c.strokeStyle='#225460';c.stroke();
  }
  c.save();c.setLineDash([4,7]);segment(ax,ay,tx,ty,'#934432',2.1);c.restore();
  // Give priority to the player and active destination. Let courtyards
  // share a stretch of river without stacking labels on top of each other.
  const occupied=[[ax,ay,20,20],[34,top+36,20,21]];
  for(const row of [selected,...rows.filter(q=>q!==selected)]){
    const [a,b]=project(row);
    if(a<-12||b<top-12||a>right+12||b>bottom+12)continue;
    const hot=row===selected,style=hot?red:ink;
    const k=hot?9:6,r=max(33,row.name.length*9.3+13);
    const offset=(a<right*.5?-1:1)*(r+22);
    const place=[[offset,-15],[-offset,-15],[0,-33],[0,33],[offset,29],[-offset,29]]
      .map(([dx,dy])=>[a+dx,b+dy])
      .find(([u,v])=>u>r+4&&u<right-r-4&&v>top+18&&v<bottom-18&&
        occupied.every(([xx,yy,w,h])=>Math.abs(xx-u)>=w+r+7||Math.abs(yy-v)>=h+20));
    if(hypot(a-ax,b-ay)>15)d.diamond(a,b,k,style,paper,1.5);
    if(!place)continue;
    const [u,v]=place;
    occupied.push([u,v,r,16]);
    segment(a,b,u,v,style,1.3);
    c.save();
    c.beginPath();
    c.moveTo(u-r-5,v-12);c.lineTo(u-r+8,v-15);c.lineTo(u+r+4,v-15.5);
    c.lineTo(u+r-1,v-8);c.lineTo(u+r+3,v-7);c.lineTo(u+r-2,v+12);
    c.lineTo(u+r+1,v+14);c.lineTo(u-r-2,v+16);c.lineTo(u-r+1,v+6);
    c.lineTo(u-r-4,v+7);c.lineTo(u-r+1,v-9);c.closePath();
    c.fillStyle=hot?red:'#112f31ed';c.fill();c.restore();
    text(row.name,u,v,17.2,paper,'center','serif',590,2*r-8);
    region('scroll/'+row.id,u-r,v-21,2*r,42,row.name);
  }
  const off=tx<25||tx>right-25||ty<top+25||ty>bottom-25;
  if(off){
    const dx=tx-ax,dy=ty-ay,t=min(dx?(dx>0?right-27-ax:27-ax)/dx:Infinity,
      dy?(dy>0?bottom-27-ay:top+27-ay)/dy:Infinity);
    if(t>0&&t<1)d.group(()=>d.shape([[11,0],[-8,-7],[-5,0],[-8,7]],red,paper,1.2),
      ax+dx*t,ay+dy*t,atan2(dy,dx));
  }
  circle(ax,ay,11,ink,paper,2);
  d.group(()=>d.shape([[10,0],[-6,5],[-3,0],[-6,-5]],teal),ax,ay,s.p.a);
  c.restore();
  const rail=right+sidebar/2,step=min(60,(height-197)/max(3,rows.length)),active=!f.combat&&!signing(s);
  segment(right,top,right,h,'#d9bd817d',1.3);
  text('无 边 卷',rail,top+32,28,paper,'center','serif',630);
  text(f.combat?'墨堤已合，战后可收卷':'纸背浮出的是附近的山水',rail,top+64,16,teal,'center','serif',520);
  rows.forEach((row,i)=>{
    const hot=row===selected,b=top+95+i*step;
    const d=hypot(row.x-f.x,row.z-f.z);
    if(hot)rect(right+15,b-1,sidebar-30,step-4,'#28484b');
    if(hot)rect(right+15,b-1,3,step-4,gold);
    text(row.name,right+31,b+step*.45,18.6,hot?paper:teal,'left','serif',570,sidebar-128);
    text(d<1000?round(d)+' 米':(d/1000).toFixed(1)+' 千米',w-32,b+step*.45,
      16.4,hot?gold:teal,'right','serif',540,80);
    region('scroll/'+row.id,right+16,b-1,sidebar-32,step-4,row.name);
  });
  if(active){
    rect(right+24,h-158,sidebar-48,50,red);
    text((opts.pad?'A':'Enter')+'　循声引路',rail,h-133,19.5,paper,'center','serif',640);
    region('scrollRoute',right+24,h-158,sidebar-48,50,'循声引路');
    text('折回白渡',rail,h-74,18.5,gold,'center','serif',580);
    region('scrollReturn',right+24,h-100,sidebar-48,48,'折回白渡');
  }
  circle(34,top+40,19,ink,paper,1.2);
  text('北',34,top+40,18,paper,'center','serif',650);
  text('墨线是来路　　朱点指方向　　空格 '+(m.detail?'看全境':'看近处'),cx,h-24,16.4,teal,'center','serif',520);
  text('↑ ↓　选地点',rail,h-24,16.2,teal,'center','serif',520);
}
