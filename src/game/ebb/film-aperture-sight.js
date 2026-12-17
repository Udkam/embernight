import {filmAperture} from './film-aperture.js';
import {clamp,ahead,sin,PI} from '../land.js';
const pale='#f8efd0',wax='#182529',fibre='#adfff1';

function tooth(d,x,y,glyph,solid=true){
 const outline=[[x-8,y-5],[x-5,y-5],[x-5,y-9],[x+5,y-9],[x+5,y-5],[x+8,y-5],[x+8,y+6],[x-8,y+6]];
 d.shape(outline,solid?wax:null,glyph,1.48);
 d.segment(x-3.8,y+.3,x+3.8,y+.3,glyph,1.32);
}
export function filmRails(d,s,project,L,reduced=false){
 const v=filmAperture(s);
 if(!v)return;
 const q=(x,height=.106)=>project(x,height);
 const f=clamp(v.t/v.wind),axis=v.angle+PI*.5;
 // Only two short tracks at the true remaining side of each strip. No glow
 // over the figures, and no emitted strip can suggest a false floor.
 for(const side of [v.left,v.right]){
   const a=q(ahead(side,axis,-1.51)),b=q(ahead(side,axis,1.51));
   d.segment(...a,...b,'#15252ae4',5.51);
   d.segment(...a,...b,pale,2.03);
   const m=q(side,.148);
   if(m[0]>16&&m[0]<L.w-16&&m[1]>129&&m[1]<L.h-95)tooth(d,...m,pale);
 }
 if(v.wire&&v.shadow){
   const wire=v.wire;
   for(let i=0;i<8;i++){
     const a=q(ahead(wire,wire.a,wire.reach*(i+.19)/8),.178);
     const b=q(ahead(wire,wire.a,wire.reach*(i+.607)/8),.178);
     d.segment(...a,...b,'#133539ec',4.8);
     d.segment(...a,...b,fibre,1.84);
   }
   const k=q(ahead(wire,wire.a,wire.reach*.51),.229);
   d.circle(...k,reduced?6.1:5.79+.6*sin(f*PI),wax,fibre,1.55);
   d.segment(k[0]-2.75,k[1]-3.72,k[0]+2.75,k[1]+3.72,fibre,1.29);
 }
}
