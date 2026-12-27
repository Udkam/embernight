// Pigment weights for the three passes of the same block. They are
// combined with actual paper grain, wear and shadows by the floor shader.
// All strokes stay below the soles of the actors and the warning decals.
const {sin,cos,hypot,PI}=Math;
const colour=(ink,jade=0,cinnabar=0)=>(ink<<16)|(jade<<8)|cinnabar;
const soot=colour(232),dusk=colour(157),bloom=colour(12,167),seal=colour(0,0,239);

function cutter(b){
 const point=([x,z],y)=>[(x+.134*z)/1.017956,y,(z-.134*x)/1.017956];
 const face=(points,y,c)=>b.facet(points.map(p=>point(p,y)),c,true);
 function stroke(points,y,c){
  let last;
  for(let i=0;i<points.length;i++){
   const [x,z,w]=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)];
   const u=after[0]-before[0],v=after[1]-before[1],r=w/hypot(u,v);
   const left=[x-v*r,z+u*r],right=[x+v*r,z-u*r];
   if(last)face([last[0],last[1],right,left],y,c);
   last=[left,right];
  }
 }
 return {face,stroke};
}

// Two passes across separate mountain shoulders. Leave gaps where the
// colour has run out; the third pass picks up only the steep faces.
function cliffs({face,stroke},summits,sign){
 const ridge=[summits[0]];
 for(let i=1;i<summits.length;i++){
  const [x,z,h]=summits[i-1],p=summits[i];
  for(const t of [.284,.638,1]){
   const q=x+(p[0]-x)*t;
   const lift=t===1?0:.173*sin(q*5.7+i)+.067*cos(7*i+t);
   ridge.push([q,z+(p[1]-z)*t+lift,h+(p[2]-h)*t-lift]);
  }
 }
 for(let i=1;i<ridge.length;i++){
  const a=ridge[i-1],d=ridge[i],x=a[0],z=a[1];
  const trail=p=>[p[0]+sign*.22,p[1]+p[2]+.138*cos(p[0]*3.411)];
  const lo=trail(a),hi=trail(d);
  const outer=p=>[p[0]-.16*sign,p[1]-.35-.26*cos(p[0])];
  face([outer(a),outer(d),hi,lo],.006,colour(35,51));
  face([a,d,hi,lo],.007,colour(31+Math.floor(19*cos(x*2)),123+Math.floor(34*sin(x*2.2))));
  if(sign*(d[1]-z)<-.1){
   face([a,d,[hi[0]-.22*sign,hi[1]-.14],[(lo[0]+x)*.5,lo[1]-.093]],.008,colour(116,45));
   stroke([[x,z,.043],[x+.31*sign,z+a[2]*.47,.072],lo.concat(.014)],.009,dusk);
  }
  if(i%3!==1)continue;
  const f=d[0]-x;
  for(let j=0;j<3;j++){
   const k=.16+j*.238,base=x+f*k,h=z+(d[1]-z)*k;
   const fall=(.3+.44*sin(j*2.77+i)**2)*a[2];
   stroke([[base,h,.034],[base+.22*sign,h+fall*.36,.048],
    [base+.019*sign,h+fall*.79,.019],[base+.18*sign,h+fall,.003]],.01,colour(105,39));
  }
 }
}

// A dry split brush skips across the cotton fibres and under the three
// physical weights. These elongated washes never cross the centre.
function shoals({stroke}){
 const shores=[
  [[-12.29,6.51,.071],[-10.69,6.37,.545],[-9.72,5.79,.463],[-8.52,5.46,.602],
   [-7.57,4.27,.377],[-6.74,3.45,.721],[-5.82,3.13,.815],[-4.81,3.18,.353],[-3.378,2.94,.015]],
  [[4.403,3.595,.014],[5.53,3.377,.197],[6.265,3.384,.476],[7.15,3.19,.387],
   [8.41,3.472,.314],[9.64,3.046,.363],[10.94,2.584,.648],[11.78,2.776,.417],[12.687,2.329,.094]],
  [[-8.693,-4.76,.037],[-7.13,-4.939,.271],[-5.844,-6.163,.174],[-4.83,-6.19,.383],
   [-3.35,-6.862,.448],[-2.589,-6.761,.276],[-1.557,-7.016,.021]]
 ];
 for(const nodes of shores){
  // Vary the angle and pressure along a continuous bend, with separate
  // dry strokes breaking away where the brush runs short of pigment.
  const line=[nodes[0]];
  for(let i=1;i<nodes.length;i++){
   const a=nodes[Math.max(0,i-2)],b=nodes[i-1],c=nodes[i],d=nodes[Math.min(i+1,nodes.length-1)];
   for(const t of [.2,.4,.6,.8,1]){
    line.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+
     t*(3*(v-c[k])+d[k]-a[k])))));
   }
  }
  stroke(line,.0112,colour(32,74));
  for(let k=0;k<5;k++){
   const stripe=line.map(([x,z,w],i)=>[x+.128*cos(.37*i+k),z+w*(.463*k-.944)+.14*cos(.316*i+k),
    w*(.009+.115*sin(.64*i+.765*k)**4)]);
   stroke(stripe,.012,colour(93+13*(k%3),48));
  }
 }
}

function pine({stroke},x,z,s,lean){
 const brush=(row,c=soot)=>stroke(row.map(([u,v,w])=>[x+lean*s*u,z+s*v,s*w]),.013,c);
 brush([[-.57,.09,.143],[.08,-.31,.173],[.27,-1.09,.152],[-.21,-1.96,.126],
  [-.264,-2.525,.11],[.293,-2.86,.093],[.46,-3.31,.073],[.337,-3.794,.06],[.99,-4.12,.016]]);
 brush([[-.41,.07,.088],[.66,-.065,.056],[.96,-.32,.005]],dusk);
 // Keep the branch asymmetrical. The old tree on the other bank bends
 // the same way as the print on this sheet and the fork inside the window.
 for(const [u,v,d,raise,w] of [
  [.16,-.921,1.46,-.59,1.03],[-.07,-1.75,-1.12,-.21,.864],
  [-.23,-2.31,1.27,.04,1.31],[.32,-2.91,-.724,-.432,.667],
  [.431,-3.21,1.64,-.394,.863],[.343,-3.717,.54,-.62,.906]
 ]){
  const a=u+d,b=v+raise;
  brush([[u,v,.07],[u+.4*d,v+.58*raise+.082,.054],[a-.37*d,b+.083,.041],[a,b,.016]]);
  brush([[a-.54*d,b+.096,.033],[a-.38*d,b-.204,.021],[a-.12*d,b-.262,.005]]);
  for(let j=0;j<7;j++){
   const l=(j-3)*.17*w,x0=a+l-.29*d,h=b-.13-.203*cos(j*.746-2);
   brush([[x0-.221*w,h+.123,.027],[x0-.093*w,h,.129*w],[x0+.17*w,h+.046,.123*w],
    [x0+.334*w,h+.107,.018]],j%3===1?colour(151,61):colour(199,34));
  }
 }
}

function rosette(b,x,z,angle,size,colour,y){
 const at=(u,v)=>[x+size*(cos(angle)*u-sin(angle)*v),z+size*(sin(angle)*u+cos(angle)*v)];
 for(const [u,v,w,h] of [[0,.092,.176,.136],[-.183,-.054,.059,.085],
  [-.069,-.152,.063,.101],[.068,-.159,.064,.1],[.184,-.063,.06,.086]]){
  const ring=Array.from({length:13},(_,i)=>{
   const t=i*PI*2/13;
   return at(u+w*cos(t),v+h*sin(t)+.012*cos(3*t));
  });
  b.facet(ring.map(([a,c])=>[a,y,c]),colour,true);
 }
}

export function printSheet(b,o){
 b.cap(o.edge,.004,0);
 const kit=cutter(b),{stroke}=kit;
 shoals(kit);
 cliffs(kit,[[-12.81,-4.37,2.59],[-12.22,-6.29,3.86],[-11.26,-7,4.13],
  [-10.8,-6.87,4.173],[-9.77,-4.93,2.716],[-9.14,-5.55,3.492],
  [-8.53,-4.66,2.55],[-7.59,-4.74,2.43],[-6.85,-3.63,1.33],[-5.68,-2.75,.56]],1);
 cliffs(kit,[[4.12,-4.16,.76],[5.16,-4.426,1.06],[6.234,-5.58,2.367],
  [6.94,-5.33,1.85],[7.76,-6.89,3.476],[8.24,-7.14,3.922],[8.7,-6.644,3.82],
  [9.06,-5.28,2.649],[9.92,-4.51,2.161],[10.614,-5.71,3.789],
  [11.237,-4.444,2.688],[11.93,-4.09,2.381],[12.79,-4.55,3.178]],-1);
 pine(kit,-10.72,6.72,1.383,1);
 pine(kit,11.61,2.83,.794,-1);
 stroke([[-12.82,6.85,.347],[-11.31,6.624,.423],[-10.512,6.51,.378],
  [-9.81,6.57,.181],[-8.611,6.178,.166],[-7.18,6.472,.015]],.014,soot);
 for(const [x,y,w] of [[-11.61,7.724,5.47],[-10.52,7.19,2.61],[-9.42,7.643,3.73],
  [3.25,6.891,8.04],[6.61,6.22,6.188],[8.39,5.683,3.81],[7.48,5.951,3.061]]){
  stroke([[x,y,.027],[x+w*.23,y+.043,.067],[x+w*.694,y-.081,.032],[x+w,y-.022,.006]],.011,bloom);
 }
 for(const [x,z,s] of [[-4.68,-3.86,1.17],[-3.62,-4.401,.818],[2.97,-4.21,.614]]){
  stroke([[x-.434*s,z-.161*s,.01],[x-.16*s,z-.13*s,.055*s],[x,z,.035*s],
   [x+.18*s,z-.22*s,.049*s],[x+.39*s,z-.234*s,.004]],.013,soot);
 }
 // A partial seal, no characters and no square outline like the attack.
 rosette(b,10.81,5.05,.23,2.031,seal,.015);
}

// This smaller, uneven pair of steps only emerges once the official has
// raised the old block. They lead to the existing receipt at (-7,-3.32).
export function oldPrint(b){
 for(const [x,z,a,r] of [[-1.43,-.32,-1.31,.93],[-2.12,-.952,-1.035,.8],
  [-3.19,-.99,-.94,.879],[-3.8,-1.64,-.865,.812],[-4.954,-1.913,-.963,.878],
  [-5.718,-2.61,-1.172,.796]]){
  rosette(b,x,z,a,r,colour(0,0,195),.018);
 }
}
