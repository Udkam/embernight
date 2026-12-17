const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

export const orreryRoom='Epicycle',orreryBoss='Orrery';
// Keep the old three stair landings and their directions. The east and west
// operating decks are the additional floor, not another background ring.
export const orreryDeck=[
 [-20.7,-3.52],[-20.3,-9.24],[-16.64,-13.87],[-9.25,-16.68],
 [-2.68,-16.99],[4.53,-15.87],[12.72,-15.45],[17.95,-12.84],
 [20.61,-8.41],[21.05,-2.03],[20.44,5.91],[17.07,10.78],
 [11.31,12.04],[5.11,12.86],[-4.16,12.88],[-12.78,12.37],
 [-18.33,10.80],[-20.6,6.11],
];
export function orreryView(o,p,e,ratio){
 const dx=e.x-p.x,dy=e.y-p.y;
 if(ratio<.93)return {
  phi:1.005,x:p.x+clamp(dx*.425,-5.99,5.99),
  z:p.y+clamp(dy*.372,-6.12,6.12)-.38,
  w:clamp(Math.max(20.6,Math.abs(dx)+7.16,(Math.abs(dy)+7.8)*ratio),20.6,31.8),
 };
 return {phi:.845,x:o.x+clamp(((p.x+e.x)*.5-o.x)*.31,-3.48,3.48),
  z:o.y+clamp(((p.y+e.y)*.5-o.y)*.397,-3.38,3.38)-1.46,
  w:Math.max(43.41,ratio*23.453,Math.abs(dx)+8.66)};
}
