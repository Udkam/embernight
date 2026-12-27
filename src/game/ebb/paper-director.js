import {areas,clamp,mix,direction} from '../land.js';
const ease=u=>clamp(u)**2*(3-2*clamp(u));
export function foldBeat(t,reduced=false,first=true){
 const u=ease((t-.66)/2.37);
 const inkGap=reduced?(first?0:1):ease((t-.891)/.847);
 return {pleat:reduced?.46:u,inkGap,boat:reduced?(first?0:.85):ease((t-1.812)/1.626),look:reduced?(first?.071:.739):ease((t-1.713)/1.598)};
}
export function paperFrame(s,frame,subject,actor,reduced,portrait){
 const t=s.cut.elapsed,o=areas.Landscape,p=s.p,first=s.cut.index===0,f=foldBeat(t,reduced,first);
 const open=f.pleat,look=f.look;

 if(s.spring&&s.tide.arc?.scroll?.inside){
   // The same crease and boat appear before, during and after this shot.
   const master=actor('Shanshui',o.x-1.76,o.y-.67,t,.52,1);
   Object.assign(master,{delta:true,flank:1,book:0,posture:'brush',phase:1,
     paperScene:.35+.57*open,a:direction(master,{x:o.x,y:o.y+1.35})});
   Object.assign(subject,{x:o.x+1.67,y:o.y+2.05,a:direction({x:o.x+1.67,y:o.y+2.05},master)});
   const shot=frame(o.x-.35+.52*look,o.y+.04,1.73,
     (15.4-.88*look)*(portrait?1.19:1),reduced?0:.29-.39*look,.39+.19*look,false);
   shot.actors.push(master);shot.paperMotion=f;
   return shot;
 }

 const master=actor('Shanshui',o.x-2.83+.25*open,o.y-2.891+.52*open,t,1.39,1);
 Object.assign(master,{delta:true,book:0,posture:'brush',phase:1,a:direction(master,p),paperScene:.39+.61*open});
 Object.assign(subject,{x:p.x,y:p.y,a:direction(p,master)});
 const n=portrait?1.19:1;
 const shot=first?frame(o.x-1.693+.18*open,o.y-.701+.21*open,.47-.088*open,11.38*n,reduced?0:.191,.541,true):
   frame(o.x+mix(-1.03,1.781,look),o.y+mix(1.18,3.87,look),.477+.343*look,(13.436+4.94*look)*n,
     reduced?0:.133-.179*look,.679+.072*look,false);
 shot.actors.push(master);shot.paperMotion=f;
 return shot;
}
