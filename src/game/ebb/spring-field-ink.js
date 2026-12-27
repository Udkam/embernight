import {springFields,springFieldAt} from './spring-fields.js';
const {hypot,abs,PI,sqrt}=Math;

// The compass uses the same variable-radius walks as collision. A single
// outline and fill prevent overlapping stations from reading as stepping stones.
function banks(c,points,pad){
  c.beginPath();
  let prev;
  for(const p of points){
    const [x,y,r]=p;
    c.moveTo(x+r+pad,y);
    c.arc(x,y,r+pad,0,2*PI);
    if(prev){
      const [a,b,w]=prev;
      const dx=x-a,dy=y-b,d=hypot(dx,dy);
      if(d>abs(w-r)){
        const u=(w-r)/d,v=sqrt(1-u*u);
        const ax=(u*dx+v*dy)/d,ay=(u*dy-v*dx)/d;
        const bx=(u*dx-v*dy)/d,by=(u*dy+v*dx)/d;
        c.moveTo(a+(w+pad)*ax,b+(w+pad)*ay);
        c.lineTo(x+(r+pad)*ax,y+(r+pad)*ay);
        c.lineTo(x+(r+pad)*bx,y+(r+pad)*by);
        c.lineTo(a+(w+pad)*bx,b+(w+pad)*by);
        c.closePath();
      }
    }
    prev=p;
  }
  c.fill();
}
export function fieldRadar(d,p,co,k){
  const c=d.c;
  for(const q of springFields){
    const [l,r,t,b]=q.bounds;
    if(p.x<l-51||p.x>r+51||p.y<t-35||p.y>b+35)continue;
    const outline=q.points.map(([x,y,,w])=>[...co({x,y}),w*k]);
    const high=q.id==='WindField';
    c.fillStyle=high?'#c6b1cc':'#ccae75';
    banks(c,outline,.81);
    c.fillStyle=high?'#4a4662':'#18505a';
    banks(c,outline,0);
  }
}
export function fieldName(s){
  return s.spring&&!s.fight?springFieldAt(s.p.x,s.p.y)?.field.name:null;
}
