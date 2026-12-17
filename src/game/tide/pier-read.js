const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{const x=clamp(n);return x*x*(3-2*x);};
export const pierRouteCenter=y=>.30*Math.sin((y-48.4)*.175)-.05;
export function pierRead(x,y){
 const t=y-47,off=x-pierRouteCenter(y);
 const width=1.28+1.14*smooth((y-49.2)/10.6);
 const north=y>46.48&&y<66.79,east=off>0;
 const distance=Math.abs(off),inside=north&&distance<width;
 const row=Math.floor(t/.725),
     across=Math.abs(Math.sin((off*(east?.91:.98)+((row&1)*.39))*3.08)),
     joint=Math.abs(Math.sin(t*4.333))<.118||across<.095;
 const glow=inside?Math.max(.02,1-(distance/width)**4):0;
 const yard=off<0&&y>53.1&&y<63.66;
 const gradeShade=.938+.069*Math.cos(off*.173-t*.518)+.024*Math.sin(x*4.4-y*2.87);
 const color=inside?(distance>width-.19?'796950':glow>.66?'a38a64':'947b56'):
  yard?'655d52':y>63?'796a54':'6f695c';
 return {inside,x,y,color,shade:gradeShade+(inside&&joint?-.265:0)+(inside?-.03:0)};
}
export function pierLead(s,p,portrait){
 if(s.id!=='Docks'||s.fight||s.cut||s.tide.letter||p.floor<-.08)return 0;
 // Relax the composition into the existing meet/trade triggers with no
 // view change in combat or once the player has left this natural fork.
 const u=smooth((p.y-51.06)/6.24),side=1-smooth((Math.abs(p.x)-2.13)/5.94);
 return -(portrait?1.12:2.01)*u*side;
}
