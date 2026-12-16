import {reactionLook} from './strike-read.js';
const pigment={glance:'#c7d2e6',edge:'#fff1ce',cast:'#9cffe3',weight:'#eee1bd',
 break:'#ffc769',guard:'#eed08d',perfect:'#fff0a1',chip:'#bccbec',wound:'#ffaa91'};
const plate='#132832';
const unit=(radius,list)=>list.map(([x,y])=>[x*radius,y*radius]);

// Distinct forms remain distinguishable with color or motion off. Everything
// stays at the point the simulation produced; no screen flash is required.
export function drawStrikeMark(d,f,x,y,px,t,opts){
 const r=reactionLook(f);if(!r)return false;
 const kind=f.response,hot=pigment[kind],u=Math.max(0,Math.min(1,t)),k=1-u;
 const calm=!!opts.reduced,quiet=opts.tell?.68:1;
 const size=Math.min(42,Math.max(12,px*r.width*(.56+.25*u)))*quiet;
 const gold=kind==='perfect'||kind==='guard';
 const show=Math.min(1,(1-u)*6.2),grow=calm?1:.90+.20*u;
 const m=(list,stroke=2)=>{const p=unit(size*grow,list);
   d.shape(p,null,plate,stroke+2.35,false);d.shape(p,null,hot,stroke,false);
 };
 const circle=(x,y,r)=>d.circle(x*size,y*size,r*size,null,hot,2.1);
 d.group(()=>{
   if(gold){
     circle(0,0,kind==='perfect'?.69:.55);
     if(kind==='perfect')circle(0,0,.91);
     m([[-.97,0],[-.386,0],[0,-.397],[.386,0],[.97,0]],2.08);
     if(!calm&&!opts.tell)d.glow(0,0,size*1.42,hot+'36');
   }else if(kind==='glance'||kind==='chip'){
     const y=kind==='chip'?.29:.18;
     m([[-.818,-y],[-.344,-.034],[.567,.49]],1.76);
     m([[-.637,.318],[-.191,.22],[.391,.013]],1.35);
   }else if(kind==='weight'||kind==='break'){
     m([[-1.013,-.432],[-.382,-.10],[-.104,-.185],[.222,.04],[.849,-.319]],2.91);
     m([[-.917,.375],[-.341,.214],[-.08,.095],[.317,.192],[.929,.467]],1.89);
     if(kind==='break'){
       m([[-.198,-.75],[.09,-.23],[-.221,.083],[.157,.481],[.211,.773]],2.51);
       if(!calm&&!opts.tell)d.glow(0,0,size*1.063,hot+'42');
     }
   }else if(kind==='wound'){
     m([[-.866,.529],[-.386,-.071],[-.109,.109],[.187,-.257],[.541,-.609]],2.73);
     m([[.103,.694],[.361,.274],[.659,.079]],1.66);
   }else{
     m([[-1.04,.221],[-.583,.084],[.062,-.156],[.724,-.24]],2.12);
     m([[-.728,.53],[-.315,.302],[.388,.104]],1.413);
     if(kind==='cast')d.diamond(0,0,size*.257,hot,plate,1.306);
   }
 },x,y,calm?0:f.a,show*(opts.tell?.7:kind==='wound'?.8:.91));
 return true;
}
