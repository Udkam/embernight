const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

export const rookRoom='Turret',rookBoss='GearRook',rookKey='undertow'+rookRoom;
export function rookMarch(e,p){
 const x=p.x-e.x,y=p.y-e.y;
 return Math.abs(x)>=Math.abs(y)?(x<0?Math.PI:0):(y<0?-Math.PI/2:Math.PI/2);
}
export function validRook(s){
 const b=s.fight;
 if(!b||b.rookRails==null)return true;
 return b.rookRails===1&&s.id===rookRoom&&[rookKey,'encore'+rookRoom].includes(b.key)&&
   s.enemies.every(e=>e.model!==rookBoss||e.attack?.id!=='turretMarch'||
     e.attack.locked===true&&Number.isFinite(e.attack.a)&&Math.abs(Math.sin(e.attack.a*2))<1e-5);
}
export const rookYard=[
 [-16.87,-5.24],[-16.51,-12.16],[-13.38,-14.12],[-5.14,-14.28],[11.47,-13.52],
 [14.93,-12.51],[15.29,-6.51],[15.29,11.83],[14.91,15.41],[12.48,17.52],
 [6.17,18.61],[-7.71,18.16],[-14.55,16.11],[-16.82,11.76],
];
export function rookFrame(o,p,e,aspect){
 const dx=e.x-p.x,dy=e.y-p.y,midX=(p.x+e.x)*.5,midY=(p.y+e.y)*.5;
 if(aspect<.928){
  return {phi:1.017,
    x:p.x+clamp(dx*.44,-7.25,7.25),z:p.y+clamp(dy*.34,-6.3,6.3)-.57,
    w:clamp(Math.max(18.8,Math.abs(dx)+7.9,(Math.abs(dy)+8.8)*aspect),18.8,29.38)};
 }
 return {phi:.803,x:o.x-.83+clamp((midX-o.x)*.23,-2.72,2.72),
  z:o.y+1.83+clamp((midY-o.y)*.28,-3.18,3.18),
  w:Math.max(38.36,aspect*21.14,Math.abs(dx)+7.94)};
}
