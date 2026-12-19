import {skyShutter,shutterOutline,shutterEdge} from './orrery-shutter.js';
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
export function paintMooring(d,z,point,t,ready,pad=0,reduced=false){
 if(z.kind!=='mooringCast'||z.orreryPort==null)return false;
 if(z.hit||z.cut||z.t>=z.life)return true;
 const reach=z.reach,w=z.r+pad,shade=ready?'#fff0b8':t>.77?'#f6ac7b':'#e8caa1';
 const band=[point(-pad,-w),point(reach+pad,-w),point(reach+pad,w),point(-pad,w)];
 d.shape(band,ready?'#c96b3b69':'#a48b503d','#251f35',5.45);
 d.shape(band,null,shade,ready?3.2:1.8);
 // Both ends close together. A running crossbar would wrongly suggest
 // standing behind it was safe, or that the mooring could be cut.
 const slack=ready?0:reduced?.4:1-t*t;
 for(const side of [-1,1]){
  const at=(u,n)=>point(u,side*w*n);
  for(const x of [0,reach]){
   const step=x===0?1:-1;
   d.shape([at(x,.19),at(x+.33*step,.59),at(x+.69*step,.59),at(x+.82*step,.28)],
    null,shade,2.11,false);
  }
  const n=Math.max(3,Math.floor(reach/1.38));
  for(let i=1;i<n;i++){
   const u=reach*i/n,k=.14+.5*slack;
   d.shape([at(u-.2,k+.17),at(u,k),at(u+.2,k+.17)],null,shade,1.77,false);
  }
 }
 if(ready)d.segment(...point(0,0),...point(reach,0),shade,2.48);
 return true;
}

export function paintShutter(d,z,project,t,ready){
 if(z.kind!==skyShutter)return false;
 if(z.hit||z.cut||z.t>=z.life)return true;
 ready=ready&&(!z.verbBeat||z.verbThrown);
 const outline=shutterOutline(z),shape=outline.map(p=>project(p));
 // The empty part of each copper cup's ray is its real safe back,
 // not a painted decal; keep the existing star compass legible through it.
 d.shape(shape,ready?'#d4a66d61':'#ba8a5437','#231f2bbf',ready?5:4);
 d.shape(shape,null,ready?'#fff1bd':'#e0b679',ready?2.6:1.7);
 // Highlight only the real tangencies, from behind a cup to the rim.
 // The dark sector stays empty right up to the exact silhouette.
 const range=q=>Math.hypot(q.x-z.x,q.y-z.y);
 for(let i=0;i<shape.length;i++){
  const j=(i+1)%shape.length;
  if(Math.abs(range(outline[i])-range(outline[j]))>1.06)
   d.segment(...shape[i],...shape[j],ready?'#fffbe2':'#ffe8c5',2.38);
 }
 const eye=project(z);
 d.circle(eye[0],eye[1],ready?12:8,'#393151da',ready?'#ffeab1':'#ba9c79',2);
 for(let i=0;i<6;i++){
  const a=i*PI/3,r=Math.min(shutterEdge(z,a)-.09,.8+4.7*t);
  if(r<.3)continue;
  const p=project({x:z.x+r*cos(a),y:z.y+r*sin(a)});
  d.segment(...eye,...p,ready?'#efd7a27b':'#d2bc8957',ready?1.8:1.2);
 }
 return true;
}
