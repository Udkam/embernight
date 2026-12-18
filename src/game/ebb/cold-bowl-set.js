import {coldTurnAngle} from './cold-bowl-turn.js';

// The original model bakes the coal plinth and bisque bowl into one indexed
// mesh. Separate their authored palettes without replacing either surface.
export function mountColdBowlTurn(root){
 const plinth=root.getObjectByName('KilnColdStack99'),geo=plinth?.geometry;
 const index=geo?.index,p=geo?.getAttribute('position'),c=geo?.getAttribute('color');
 if(!index||!p||!c)return null;
 const old=[],body=[],returnFoot=new Set();
 for(let i=0;i<index.count;i+=3){
   const n=index.getX(i),tri=[n,index.getX(i+1),index.getX(i+2)];
   // kiln99.py uses only COAL and SHADE below the vessel.
   const fixed=c.getX(n)<.124&&c.getY(n)<.086&&c.getZ(n)<.071;
   (fixed?old:body).push(...tri);
   if(!fixed)for(const j of tri)returnFoot.add(j);
 }
 if(!old.length||!body.length)return null;
 const seats=[...returnFoot].map(i=>[p.getX(i),p.getY(i),p.getZ(i)]);
 const board=geo.clone(),bisque=geo.clone();
 board.setIndex(old);bisque.setIndex(body);
 const shell=plinth.clone(false);plinth.geometry=board;shell.geometry=bisque;
 shell.name='KilnColdVesselTurn';root.add(shell);
 const floor=Math.min(...seats.map(q=>q[1]));
 return {
   draw(s,reduced){
     const a=coldTurnAngle(s,reduced),cos=Math.cos(a),sin=Math.sin(a);
     shell.rotation.x=a;
     if(a===0){shell.position.set(0,0,0);return;}
     let bottom=Infinity;
     for(const [x,y,z] of seats)bottom=Math.min(bottom,y*cos-z*sin);
     // Keep the actual low contact inside the flat part of the old shelf as
     // the lip rolls. A small contact patch avoids hopping between vertices.
     let cx=0,cz=0,ink=0;
     for(const [x,y,z] of seats){
       const q=Math.max(0,1-(y*cos-z*sin-bottom)/.012);
       cx+=x*q;cz+=(y*sin+z*cos)*q;ink+=q;
     }
     cx/=ink;cz/=ink;
     const dx=Math.max(-.216,Math.min(.216,cx))-cx;
     const dz=Math.max(-.183,Math.min(.183,cz))-cz;
     const h=floor+(.212-floor)*Math.min(1,Math.abs(a)*4);
     const join=Math.min(1,Math.abs(a)*7);
     shell.position.set(dx*join,h-bottom,dz*join);
   },
   shell,plinth
 };
}
