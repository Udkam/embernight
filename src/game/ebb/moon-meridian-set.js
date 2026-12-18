import * as T from '../../vendor/three.min.js';
import {crossings,islands} from './delta.js';
import {moonCrest} from './observatory-way.js';
import {moonmeridianKit} from './moon-meridian-geometry.js';

export const moonStation=Object.freeze({id:'Moonpool',x:-7,y:-5,r:.811});
export function moonBearing(){
 const room=islands[moonStation.id],way=crossings[moonCrest].observatory.points;
 const [x,y]=way.find(q=>q[2]>1);
 return Math.atan2(x-room.x-moonStation.x,y-room.y-moonStation.y);
}
export function moonMeridianModel(batch,mat){
 const q=new T.Group(),b=batch();
 q.name='MoonpoolMeridian194';
 q.position.set(moonStation.x,-.017,moonStation.y);
 q.rotation.y=moonBearing();
 for(const p of moonmeridianKit){
   const v=k=>p.points.slice(k*3,k*3+3).map(c=>c/10000);
   for(let i=0;i<p.indices.length;i+=3)b.facet(p.indices.slice(i,i+3).map(v),p.colour,false,0,.94);
 }
 q.add(b.bake(mat));
 return q;
}
