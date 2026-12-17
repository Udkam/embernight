// Grounded cast marks, a distinct glyph for each verb, and one directional
// breadcrumb to the actual physical refuge. No extra hits or camera movement.
import {activeBell,bellScenes} from './seventh-score.js';
import {ahead,direction,dist,pathAround,TAU,PI} from '../land.js';
const symbols={cut:'折',slip:'断',vent:'阀',shove:'灯',back:'齿',bend:'棱',echo:'借'};
function traceCadence(d,s,project){
 for(const z of s.fight.strokes.filter(k=>k.listen&&!k.fired)){
   const double=z.listen==='double',future=double&&z.second&&z.t<z.wind-.63;
   const front=z.listen==='cross';
   const shape=front?Array.from({length:5},(_,i)=>{
     const q=ahead(z,z.a,(i+.5)*z.reach/5);
     return [project(ahead(q,z.a+PI*.5,z.r*.83),.11),project(ahead(q,z.a-PI*.5,z.r*.83),.11)];
   }):Array.from({length:8},(_,i)=>{
     const a=z.a+TAU*i/8;
     return [project(ahead(z,a,z.r*.79),.11),project(ahead(z,a,z.r*1.025),.11)];
   });
   const tone=future?'#e6c59b':'#fff0c9';
   for(const points of shape){d.shape(points,null,'#281c20',5.9,false);d.shape(points,null,tone,future?1.49:2.56,false);}
   if(double){
     const [x,y]=project(z,.13);
     for(const dx of z.second?[-6,6]:[0])d.circle(x+dx,y,3.27,tone,'#27171a',1.3);
   }
 }
}
export function bellSights(d,s,project){
  const u=activeBell(s),q=u?.live;
  if(!q)return;
  if(q.name==='listen'){traceCadence(d,s,project);return;}
  const z=s.fight.strokes?.find(k=>k.id===q.mark);
  if(!z||z.cut||z.fired)return;
  if(q.name==='coda'){
    const p=pathAround(s.id,s.p,q.p)[0]||q.p;
    if(dist(s.p,q.p)<z.r+.18||dist(s.p,p)<.7)return;
    const f=direction(s.p,p);
    for(let j=0;j<3;j++){
      const t=ahead(s.p,f,1.17+j*.532);
      if(dist(s.p,t)>dist(s.p,p)+.08)break;
      const cap=project(ahead(t,f,.258),.17),l=project(ahead(t,f+PI*.531,.184),.11),r=project(ahead(t,f-PI*.531,.184),.11);
      d.shape([l,cap,r],null,'#1a3b44e7',4.61,false);
      d.shape([l,cap,r],null,'#fff3c7',2.37,false);
    }
    return;
  }
  const tone=q.reply?'#bcffc5':q.i<0?'#ffe6a4':bellScenes[q.i][2];
  const p=q.name==='back'?q.side:q.p;
  const [x,y]=project(p,.161);
  const glyph=symbols[q.name],n=q.name==='vent'?5:q.name==='shove'?8:q.name==='bend'?3:4;
  const outline=Array.from({length:n},(_,i)=>project(ahead(p,q.a+TAU*i/n,.746),.141));
  d.shape(outline,'#0d263a9e','#0b1d2d',4.61);
  d.shape(outline,null,tone,2.29);
  const [a,b]=project(p,.582);
  d.segment(x,y,a,b,'#173241',4.58);
  d.segment(x,y,a,b,tone,1.65);
  d.circle(a,b,10.8,'#122d3d',tone,1.85);
  d.text(glyph,a,b+4.1,13.1,'#fdf0d4','center','serif',730,16,.42);
}
