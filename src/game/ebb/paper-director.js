import {areas,clamp,mix,direction} from '../land.js';
const ease=u=>clamp(u)**2*(3-2*clamp(u));
export function foldBeat(t,reduced=false){
 const u=ease((t-.66)/2.37);
 return {pleat:reduced?.46:u,boat:ease((t-1.35)/2.11),look:ease((t-1.873)/1.435)};
}
export function paperFrame(s,frame,subject,actor,reduced,portrait){
 const t=s.cut.elapsed,o=areas.Landscape,p=s.p,f=foldBeat(t,reduced);
 const first=s.cut.index===0,open=f.pleat,look=reduced?(first?.071:.718):f.look;
 if(reduced)f.boat=first?.17:.85;
 const master=actor('Shanshui',o.x-2.83+.25*open,o.y-2.891+.52*open,t,1.39,1);
 Object.assign(master,{delta:true,book:0,posture:'brush',phase:1,a:direction(master,p),paperScene:.39+.61*open});
 Object.assign(subject,{x:p.x,y:p.y,a:direction(p,master)});
 const n=portrait?1.19:1;
 const shot=first?frame(o.x-2.782+.190*open,o.y-1.22-.089*open,.435-.088*open,10.72*n,reduced?0:.197,.507,true):
   frame(o.x+mix(-1.36,3.052,look),o.y+mix(-.862,5.12,look),.585+.382*look,(12.59+9.38*look)*n,
     reduced?0:.133-.179*look,.679+.072*look,false);
 shot.actors.push(master);shot.paperMotion=f;
 return shot;
}
