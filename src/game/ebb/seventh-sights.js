// Grounded cast marks, a distinct glyph for each verb, and one directional
// breadcrumb to the actual physical refuge. No extra hits or camera movement.
import {activeBell,bellScenes} from './seventh-score.js';
import {ahead,direction,dist,pathAround,TAU,PI} from '../land.js';
const symbols={cut:'折',slip:'断',vent:'阀',shove:'灯',back:'齿',bend:'棱',echo:'借'};
function clockTrace(d,z,project){
 const pre=z.wind-z.t,pulse=pre<.16;
 const shade=z.clockBeat===2?'#ffe3a0':'#ffd9c3';
 const draw=(p,q,w=2.43)=>{
   const a=project(p,.108),b=project(q,.108);
   d.segment(...a,...b,'#231c2b',w+3.1);
   d.segment(...a,...b,shade,w);
 };
 if(z.clockBeat===1){
   for(const f of [.12,.32,.52,.72,.92]){
     const p=ahead(z,z.a,z.reach*f);
     draw(ahead(p,z.a+PI*.5,z.r*.88),ahead(p,z.a-PI*.5,z.r*.88));
   }
   return;
 }
 if(z.clockBeat===4){
   // The old footing is a locked disc, not a line to the actor's back.
   // These unfilled, concentric caps trace that boundary without implying
   // a preferred escape side or redrawing the generic ground fill.
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const a=i*TAU/4-.188+j*.094,b=a+.094;
     draw(ahead(z,a,z.r),ahead(z,b,z.r),pulse?2.92:2.11);
   }
   const [x,y]=project(z,.108);
   d.shape([[x-10,y-14],[x+10,y-14],[x+4,y+13],[x-4,y+13]],'#34202a',shade,2.6);
   return;
 }
 const n=z.clockBeat===2?4:8;
 for(let i=0;i<n;i++){
   const a=i*TAU/n,b=a+TAU/(n*3);
   draw(ahead(z,a,z.r*.88),ahead(z,b,z.r*.985),pulse?3.46:2.31);
 }
 const [x,y]=project(z,.122),spans=z.clockBeat===2?[0]:[-7,7];
 spans.forEach(dx=>d.circle(x+dx,y,pulse?4.28:3.23,shade,'#241521',1.25));
}
function traceCadence(d,s,project){
 for(const z of s.fight.strokes.filter(k=>k.listen&&!k.fired&&!k.cut)){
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
  if(q.name==='chain'){clockTrace(d,z,project);return;}
  if(q.name==='coda'){
    const p=pathAround(s.id,s.p,q.p)[0]||q.p;
    if(dist(s.p,q.p)<=z.r+s.p.r*.226||dist(s.p,p)<.7)return;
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
