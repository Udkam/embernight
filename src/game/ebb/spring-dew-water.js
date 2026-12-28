// Coordinates follow vapor's ribbons: world x, world z, height in metres.
// The slate is at .004 m and its raised lips reach .066 m.
const {cos,sin,PI,hypot,min,max}=Math;
const tau=2*PI,gravity=9.81;
export const wet=.077;
export const unit=t=>min(1,max(0,t));
export const sea=[.026,.105,.124],jade=[.188,.677,.581],glass=[.643,.982,.928],
  clay=[.483,.099,.054],coral=[.958,.314,.134],straw=[1,.828,.485];

export function point(o,a,r,h,c,k){
 return [o.x+cos(a)*r,o.y+sin(a)*r,h,c,k];
}

// For a locked burst the last fraction of a second begins with downward
// velocity. At impact the bottom of the bead reaches the actual slate.
export function fallHeight(left,span){
 const t=min(.57,span),age=t-min(t,max(0,left));
 return wet+(t-age)*(1.91+.5*gravity*(t+age));
}

// A short, tapered caustic. The two ends disappear into the same surface.
export function arc(batch,o,a,span,r,width,c,k,n=9){
 let prev;
 for(let i=0;i<=n;i++){
  const t=i/n,v=sin(t*PI),b=a+span*t;
  const edge=r+width*.34*sin(t*7);
  const row=[point(o,b,edge-width*v,wet+.009,c,0),point(o,b,edge,wet+.009,c,k*v)];
  if(prev)batch.ribbon(prev[0],prev[1],row[0],row[1]);
  prev=row;
 }
}

// The falling bead is a small closed volume with a dark refractive belly,
// a bright waterline and a trailing point. No camera-facing sprites.
function bead(ctx,o,h,r,length,k,warm=false){
 const {dye,trace,visibility,spare}=ctx;
 k*=visibility(o,h+r);
 if(k<.016)return;
 const light=warm?straw:glass,top=[o.x,o.y,h+length,light,.18*k];
 const bottom=[o.x,o.y,h,light,.91*k],count=spare?6:9;
 let prev;
 for(let j=0;j<=count;j++){
  const a=tau*j/count,shine=max(0,cos(a-2.52))**6;
  const b=point(o,a,r,h+r,shine>.3?light:sea,.84*k);
  const c=point(o,a,r*.78,h+r*1.68,shine>.3?light:warm?coral:jade,.74*k);
  if(prev){
   dye.ribbon(bottom,bottom,prev[0],b);
   dye.ribbon(prev[0],b,prev[1],c);
   dye.ribbon(prev[1],c,top,top);
  }
  prev=[b,c];
 }
 const sh=(a,t,w)=>point(o,a,r*w,h+length*t,light,k);
 trace.ribbon(sh(.6,.28,1.07),sh(1.42,.27,1.04),sh(.87,.55,.76),sh(1.16,.74,.43));
}

// The seedling throws the bead towards a moving aim. Once locked, the
// centre stays fixed. In reduced motion keep only the change in height.
export function drop(ctx,o,left,span,r,source){
 if(left<=0)return;
 const remaining=min(.57,span),age=span-left;
 const grow=unit(age/.16),descent=unit(1-left/remaining);
 const launch=unit(age/max(.01,span-remaining));
 const reach=source&&!ctx.still?(1-launch)**2:0;
 const at=reach?{x:o.x+(source.x-o.x)*reach,y:o.y+(source.y-o.y)*reach}:o;
 const h=fallHeight(left,span)+(source?sin(PI*launch)*.63:0);
 const radius=r*grow*(1-.18*descent);
 if(ctx.still){
  bead(ctx,o,wet+.28*(1-descent),radius*.8,radius*1.96,.75,true);
  return;
 }
 bead(ctx,at,h,radius,radius*(2.32+1.29*descent),.98,true);
 if(!ctx.spare&&descent>.14){
  bead(ctx,at,h+radius*3.99,radius*.25,radius*.81,.68*descent);
 }
 // A reflection tightens just before the impact.
 arc(ctx.trace,o,1.22,1.53,.13+.32*(1-descent),.102,straw,.67*grow);
}

// Every jet has a finite ballistic flight with its own landing point.
// The wave separates into short eddies; it never paints a second perimeter.
export function splash(ctx,o,age,r,a,k=1){
 if(age<0||age>=.52)return;
 const {dye,trace,spare,still,visibility}=ctx;
 const t=unit(age/.52);
 const front=still?.78:1-(1-t)**2.55;
 const n=spare?4:7;
 for(let j=0;j<n;j++){
  const b=a+tau*(j+.14*sin(j*8.7))/n;
  const reach=r*(.75+.16*cos(j*8.94));
  const rim=(.15+.85*front)*reach;
  arc(trace,o,b,.78*tau/n,rim,.119-.081*t,glass,(1-t)*.84*k,spare?5:8);
  if(still)continue;
  const flight=.32+.127*sin(1.75+j*2.181),u=age/flight;
  if(u>=1)continue;
  const height=.5*gravity*age*(flight-age);
  const roof=.24*(1-u)**2;
  const strength=k*(1-u*u);
  // A paper-thin curling sheet separates into individual spray.
  const row=(angle,top)=>{
   const radius=reach*(.21+.68*u+(top?.081:0));
   return point(o,angle,radius,wet+(top?roof+height:.012),
      top?glass:jade,top?.52*strength:.04*strength);
  };
  dye.ribbon(row(b,false),row(b+.43,false),row(b+.05,true),row(b+.33,true));
  for(let i=0;i<(spare?1:3);i++){
   const dir=b+i*.134,extent=reach*(.224+u*(.84-.084*i));
   const x=o.x+cos(dir)*extent,y=o.y+sin(dir)*extent;
   const h=wet+height*(1-.22*i)+roof*(1.2-.27*i);
   const w=(.042-.006*i)*(1-.37*u),shine=strength*visibility({x,y},h);
   if(shine<=.02)continue;
   const dx=sin(dir)*w,dy=cos(dir)*w;
   const tip=[x,y,h+.051,glass,shine],foot=[x,y,h-.026,glass,shine*.2];
   const side=v=>[x+dx*v,y-dy*v,h+.006,glass,shine];
   trace.ribbon(foot,side(-1),side(1),tip);
  }
 }
}

// Solid geometry already depth-tests the ground against both actors.
// Dim elevated spray crossing the hero's face from the camera side only.
export function waterContext(p,frame,dye,trace){
 const phi=frame.phi??.65,theta=frame.theta??0;
 const c=cos(theta),s=sin(theta),up=cos(phi),forward=sin(phi);
 const bottom=(p.floor||0)+(p.z||0);
 return {dye,trace,still:!!frame.reduced,spare:!!frame.reduced||frame.quality===0,
  visibility(o,h){
   const x=o.x-p.x,y=o.y-p.y,along=x*s+y*c,side=x*c-y*s;
   const height=up*(h-bottom)-forward*along;
   if(along<-.05||height<0||height>up*2.23)return 1;
   return .09+.91*unit((hypot(side,(height-up*1.13)*.72)-.42)/.39);
  }};
}
