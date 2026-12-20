import {groveBank,groveBankBounds} from './grove-bank.js';
import {section} from './town-layout.js';

// The exposed shoulder, the old paper landing and the saddle make one
// connected bank. Follow its signed edge on the same survey as townFoot;
// a line of uniform width would pave the two inlets beside the saddle.
export function rootChart(){
 const [x0,x1,y0,y1]=groveBankBounds,h=.19;
 const at=(i,j)=>{
  const x=x0+h*i,y=y0+h*j;
  const edge=x<x0||x>x1||y<y0||y>y1?-h:section(groveBank,x,y).edge;
  return {i,j,x,y,edge};
 };
 const [x,y]=groveBank.points[4];
 let b=at(Math.round((x-x0)/h),Math.round((y-y0)/h));
 let a=at(b.i-1,b.j);
 while(a.edge>=0){b=a;a=at(b.i-1,b.j);}
 const start=a,next=b,outline=[];
 // Keep the dry corner on the right and move to the next straddling
 // edge. Grid indices make the closing test exact after a full circuit.
 do{
  const t=a.edge/(a.edge-b.edge);
  const q=[a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t];
  const r=outline.at(-1),p=outline.at(-2);
  if(p&&Math.abs((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))<.00028)outline.pop();
  outline.push(q);
  const dx=a.j-b.j,dy=b.i-a.i,c=at(b.i+dx,b.j+dy);
  if(c.edge<0)a=c;
  else{
   const d=at(a.i+dx,a.j+dy);
   if(d.edge>=0)b=d;
   else{a=d;b=c;}
  }
 }while(a.i!==start.i||a.j!==start.j||b.i!==next.i||b.j!==next.j);
 return {name:groveBank.id,home:'Grove',requires:'groveRoot',outline};
}
