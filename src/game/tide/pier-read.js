const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{const x=clamp(n);return x*x*(3-2*x);};
export const pierRouteCenter=y=>.30*Math.sin((y-48.4)*.175)-.05;
export const pierRouteWidth=y=>1.28+1.14*smooth((y-49.2)/10.6);
export function pierRead(x,y){
 const off=x-pierRouteCenter(y),width=pierRouteWidth(y);
 const north=y>46.48&&y<66.79;
 const distance=Math.abs(off),inside=north&&distance<width;
 // Low-frequency variations only. Plank joints have real edges in the
 // geometry, so they do not alias against the quarter-metre terrain grid.
 const shoulder=smooth((distance-width)/2.2);
 const color=inside?'5f4633':off<0?'343e41':'434744';
 const shade=.883+.026*Math.cos(off*.173-y*.518)-.107*shoulder+.043*Math.sin(x*.55+y*.23);
 return {inside,x,y,color,shade};
}
export function pierLead(s,p,portrait){
 if(s.id!=='Docks'||s.fight||s.cut||s.tide.letter||p.floor<-.08)return 0;
 // Relax the composition into the existing meet/trade triggers with no
 // view change in combat or once the player has left this natural fork.
 const u=smooth((p.y-51.06)/6.24),side=1-smooth((Math.abs(p.x)-2.13)/5.94);
 return -(portrait?1.12:2.01)*u*side;
}
