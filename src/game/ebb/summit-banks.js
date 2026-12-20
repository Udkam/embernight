import {carpentry,interp} from './festival-joinery.js';
import {shale,brokenRidge} from './summit-snow.js';

// All casts below use the actual Moraine polygon. Only the transverse
// clefts rise above it, leaving the two grade mouths and three older
// shoulders open even when the lower route is closed.
export function cleftBanks(b,o){
 const {face}=carpentry(b),ends=o.edge;
 for(const [i,start] of ends.entries()){
  const end=ends[(i+1)%ends.length],rows=[];
  const steps=Math.ceil(Math.hypot(start[0]-end[0],start[1]-end[1])/1.76);
  for(let j=0;j<=steps;j++){
   const t=j/steps,[x,z]=interp(start,end,t),r=Math.hypot(x,z);
   const at=(side,h)=>[x+x/r*side,h,z+z/r*side];
   const l=Math.sin(x*1.41+z*.823),g=Math.cos(z*.977-.79*x);
   rows.push([at(0,-.009),at(.161+.122*g,-.133),at(.498+.22*l,-.45-.25*g),
    at(1.34+.66*g,-1.097-.231*l),at(2.63+.617*l,-1.565),at(3.38+.43*g,-3.84)]);
  }
  shale(b,rows,['8c979a','708188','4d606a','3d4d56','243644']);
 }
 // The grey wall on the left descends to the old floating street. Across
 // the valley, ochre seams emerge in the foothills of the biscuit kiln.
 const cut=(curve,palette)=>{
  const wall=curve.map(([x,z,u,v,h],i)=>{
   const point=(t,y)=>[x+u*t-o.x,y,z+v*t-o.y];
   const g=.811+.116*Math.sin(x*1.847+z*.55);
   return [point(-.039,-2.31),point(0,h*.26),point(.187,h*.45),point(.301,h*.46),
    point(.648,h*g),point(.672,h+.059),point(.886,h+.176*g),point(1,h*.45),point(1.118,-2.77)];
  });
  shale(b,wall,palette);
  for(const row of [wall[0],wall.at(-1)])face(row,palette[1]);
 };
 const snow=['3b454e','58656e','839297','4f5964','8e9a9e','a8b3ad','556675','343d44'];
 cut([[327.64,65.211,-1.47,-.218,.17],[327.18,63.962,-2.79,-.91,1.573],
  [326.99,63.294,-3.61,-1.641,2.338],[328.27,61.361,-5.719,-1.22,3.874],
  [329.63,59.62,-4.429,-1.86,4.565],[330.56,58.296,-3.976,-1.443,3.56],
  [330.74,57.878,-3.776,-.827,1.62]],snow);
 cut([[353.78,63.281,2.507,.086,.179],[353.923,65.16,3.611,1.27,1.519],
  [354.29,67.351,5.91,.35,3.368],[353.83,69.897,6.87,2.016,2.413],
  [353.014,72.524,5.19,2.921,1.543],[352.327,75.191,6.226,1.147,.906],
  [350.504,78.736,4.824,.516,.457],[349.291,78.882,3.367,3.14,.251]],
 ['462f27','695247','938477','645248','796960','a1a49c','52494a','333640']);
 // Low, fractured ice skirts the lip. The suspended cable lands in the
 // gap. Keep the water between the two tiers visibly lower than both.
 brokenRidge(b,[-12.076,-.86,7.521],[-13.88,.619,8.86],[-10.631,-.314,11.347],[-15.996,-.827,10.53]);
 brokenRidge(b,[-10.711,-.172,10.407],[-8.923,.286,11.779],[-3.11,-.461,12.518],[-9.22,-.783,13.339]);
 brokenRidge(b,[-5.29,-.174,12.27],[-3.07,.109,12.615],[-1.468,-.36,12.676],[-4.63,-.814,13.934]);
}

// The wind-scoured snow runs to the same polygon as the walking surface.
export function hollow(b,o){
 const {face}=carpentry(b);
 face(o.edge.map(([x,z])=>[x,-.008,z]),'71858b');
 for(const [i,[x,z]] of o.edge.entries()){
  const [a,d]=o.edge[(i+1)%o.edge.length];
  face([[x,-.009,z],[a,-.009,d],[a,-3.61,d],[x,-3.61,z]],'3c4e5a');
 }
}
