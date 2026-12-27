import {clear,lineFree} from '../land.js';

const {cos,sin,hypot,PI}=Math;

// The same paper plane as the other ground strokes in brush.js. Measure
// transverse distances before projection so the exits survive camera turns.
export function paperPlane(project,q,a){
 const u=cos(a),v=sin(a);
 const world=(x,y)=>({x:q.x+u*x-v*y,y:q.y+v*x+u*y});
 const at=(x,y)=>project(world(x,y),.067);
 at.world=world;
 return at;
}

// brush.js already protects the faces. Reserve a smaller patch for the
// planted feet, or the returning painter once the ink has lifted. Cut each
// actor separately so overlapping masks cannot fill one another back in.
export function sparePaper(c,project,q,height,wide,high){
 const h=(q.z||0)+height,[x,y]=project(q,h);
 const unit=hypot(project({x:q.x+1,y:q.y},h)[0]-x,project({x:q.x,y:q.y+1},h)[0]-x);
 const span=32*unit+16,rx=wide*unit;
 c.beginPath();
 c.rect(x-span,y-span,2*span,2*span);
 c.moveTo(x+rx,y);c.ellipse(x,y,rx,high*unit,0,0,2*PI,true);
 c.clip();
}

// A split, outward-facing paper fold is reserved for sidesteps. Both
// halves start outside the red edge, also in the reduced motion option.
export function paperExit(shape,s,plane,x,y,side,scale=1,dry){
 const base=plane.world(x,side*y),tip=plane.world(x,side*(y+.55*scale)),r=s.p.r+.08;
 if(!clear(tip,r,s.id)||!lineFree(s.id,base,tip,r)||dry&&!dry(base,tip))return;
 const at=(dx,dy)=>plane(x+dx*scale,side*(y+dy*scale));
 const fold=[at(-.33,.22),at(0,.55),at(.33,.22),at(.12,.25),at(0,.34),at(-.12,.25)];
 const seam=[at(-.21,0),at(0,.167),at(.21,0)];
 shape(fold,'#ceffeb','#123337',2.12);
 shape(seam,null,'#193639',4.35,false);
 shape(seam,null,'#fff4cf',1.97,false);
}
