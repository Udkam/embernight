const {min,max,abs,cos,sin,hypot}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
export const kettleYard='Simmer',kettleActor='Brewer';
// One larger, differently shaped court. On the east the broken delivery
// apron cuts back to the old landing; west and south retain the two channels.
export const kettleFloor=[
 [-16.87,-3.73],[-16.52,-8.62],[-13.19,-12.82],[-7.23,-13.83],
 [-1.23,-12.88],[7.26,-12.71],[12.55,-11.98],[16.72,-8.18],
 [17.31,-4.31],[16.82,-.53],[17.39,3.73],[15.23,8.74],
 [12.32,11.72],[7.81,14.49],[2.80,15.88],[-6.76,15.42],
 [-11.48,12.69],[-14.49,9.38],[-16.78,5.08],
];
export const kettleRim=id=>id===kettleYard;
export function kettleStone(x,y){
 const rim=clamp((y-6.97)*.169,0,1),path=clamp((abs(y+3.41+.239*x)-2.17)*.244,0,1);
 const q=clamp(.35*rim+.63*path+.14*sin(x*.26+y*.45),0,1);
 return [125-22*q,104-13*q,72+3*q].map(d=>Math.round(d).toString(16)).join('');
}
export function kettleFrame(o,p,e,aspect,leaf=null){
 const bounds=[p,e];
 if(leaf&&hypot(leaf.x-p.x,leaf.y-p.y)<11.3)bounds.push(leaf);
 const dx=max(...bounds.map(q=>q.x))-min(...bounds.map(q=>q.x));
 const dy=max(...bounds.map(q=>q.y))-min(...bounds.map(q=>q.y));
 const midX=(p.x+e.x)*.5,midY=(p.y+e.y)*.5;
 if(aspect<.928)return {phi:1.012,x:p.x+clamp((midX-p.x)*.86,-7.08,7.08),z:p.y+clamp((midY-p.y)*.872,-6.31,6.31)-.53,
  w:clamp(max(18.8,dx+8.31,(dy+8.4)*aspect),18.8,30.14)};
 return {phi:.827,x:o.x+.23+clamp((midX-o.x)*.226,-2.29,2.29),z:o.y+.54+clamp((midY-o.y)*.241,-2.82,2.82),
  w:max(39.18,aspect*20.72,dx+8.9)};
}
export function kettleSettlingBed(b){
 // The filter beds are impressed in the playable floor: no wells or props
 // obstruct combat. The actual lock and readiness live in the old waterways.
 const run=[
  [-7.83,11.38],[-5.43,12.32],[-2.66,12.94],[.63,12.73],
  [4.45,11.83],[7.06,10.53],[9.27,8.98]
 ];
 for(let i=1;i<run.length;i++){
  const p=run[i-1],q=run[i];
  b.line(p,q,.177,.013,'504136');
  b.line([p[0],p[1]+.14],[q[0],q[1]+.14],.115,.016,'92856a');
  b.line([p[0],p[1]+.27],[q[0],q[1]+.27],.067,.019,'5c5341');
 }
 // Only one continuous brick intake structure beyond the accessible
 // south-east lip. No near-camera canopy obscures the player or leaf marks.
 const ribs=[[1.08,16.36,.06],[2.81,16.76,1.13],[5.79,16.15,1.79],
  [8.45,15.13,1.91],[10.38,13.82,1.61],[12.84,12.88,.68]];
 const at=(x,y,h)=>[x,h,y];
 for(let i=1;i<ribs.length;i++){
  const [x,y,h]=ribs[i-1],[X,Y,H]=ribs[i];
  b.facet([at(x,y,-1.28),at(X,Y,-1.28),at(X,Y,H),at(x,y,h)],'453b33',false,0,.878+(i%3)*.039);
  b.facet([at(x,y,h),at(X,Y,H),at(X+.51,Y+.88,H-.093),at(x+.51,y+.88,h-.093)],'978261',true,0,.91);
  if(h<.5||H<.5)continue;
  for(let j=0;j<4;j++){
   const q=.201+j*.263;
   b.facet([at(x+.015,y-.029,h-q),at(X+.015,Y-.029,H-q),at(X+.015,Y-.029,H-q+.031),at(x+.015,y-.029,h-q+.031)],
    '635144',false,0,.89);
  }
 }
}
