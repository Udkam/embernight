import {orreryRoom} from './orrery-harbor.js';
const {cos,sin,PI,abs}=Math;
const at=(r,a,p=[0,0])=>[p[0]+r*cos(a),p[1]+r*sin(a)];

export function orreryColor(x,y){
 // Ancient tide-marked boards: clear heart, dark usable seat on either rail.
 if(abs(x)>12.09+.38*sin(y*.276))return x<0?'3a474f':'3c454e';
 return abs(y)>11.05?'49505a':'4a515a';
}
export function paintOrrery(b,o){
 if(o.id!==orreryRoom)return;
 // One engraved astrolabe in the floor, interrupted where four working
 // gangways approach; sparse dots are actual inlays rather than lamps.
 for(let k=0;k<4;k++){
  const a=k*PI*.5+.216,z=(k+1)*PI*.5-.216;
  b.ring([0,0],7.53,.121,.018,'776f63',22,.038,a,z);
  b.ring([0,0],7.11,.041,.022,'6c665d',22,.038,a,z);
  for(let n=0;n<3;n++){
   const theta=a+(z-a)*(n+1)/4;
   b.line(at(7.19,theta),at(n===1?6.53:6.85,theta),.099,.024,'847664',.038);
  }
 }
 const centre=[[0,-1.16],[.313,-.316],[1.16,0],[.313,.316],[0,1.16],[-.316,.316],[-1.16,0],[-.316,-.316]];
 for(let j=0;j<centre.length;j++)
  b.line(centre[j],centre[(j+1)%centre.length],.084,.021,'9d927a',.046);
 for(const s of [-1,1])for(const y of [-6.8,1.31,8.22]){
  const a=[s*13.31,y-.55],d=[s*14.67,y+.36],inner=[s*13.89,y+.47];
  b.line(a,d,.058,.021,'5a636a',0);b.line(inner,d,.041,.020,'686463',0);
 }
}
