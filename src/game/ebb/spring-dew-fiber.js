import {wet,unit,sea,jade,glass,clay,coral,straw,point} from './spring-dew-water.js';

const {PI,cos,sin,max,min}=Math;
const soot=[.039,.021,.024],wax=[.71,.183,.052],fibre=[.938,.673,.366];
const ease=t=>t*t*(3-2*t);

// A real folded strip over each lobe. A dark valley follows the centre
// vein, the paper curls along its flanks and the free end lifts last.
export function petalFold(ctx,o,a,j,inner,end,left){
 const {dye,trace,still,spare}=ctx;
 const open=ease(unit(1-left/.71)),strike=unit(-left/.51);
 const surge=still?0:sin(PI*Math.sqrt(strike));
 const base=inner+.097,span=end-base;
 const reach=.58+.29*open+.066*surge;
 const n=spare?6:10;
 let prev;
 for(let i=0;i<=n;i++){
  const u=i/n,bulge=sin(PI*u),tip=u*u;
  const d=base+span*reach*u;
  const tilt=.059*sin(PI*u)*sin(j*3+.6-open*2);
  const half=(.071+.17*bulge)*(.64+.36*open)*(.83+.17*cos(j*2));
  const rise=still?.047:(.056+.055*cos(j*3)+.15*open+.35*surge);
  const h=wet+.02+rise*(.5*bulge+1.14*tip);
  const edge=(.12+.27*open+.37*surge)*bulge*(still?.21:1);
  const at=(side,y,c,k)=>{
   const v=point(o,a+tilt+half*side,d,y,c,k);
   v[4]*=ctx.visibility({x:v[0],y:v[1]},y);
   return v;
  };
  const fold=1.1+.33*sin(10*u+j*1.7);
  const strength=.51+.19*open+.13*surge;
  const row=[
   at(-.97,h+edge*fold,open>.95?fibre:coral,.12+.65*bulge),
   at(-.53,h+.48*edge,wax,strength),
   at(.01,h,soot,.74*bulge),
   at(.78,h+edge,clay,strength*bulge),
   at(.91,h+edge*1.13,fibre,.59*bulge),
  ];
  if(prev){
   for(let k=0;k<4;k++)dye.ribbon(prev[k],prev[k+1],row[k],row[k+1]);
   if(i>2)trace.ribbon(prev[3],prev[4],row[3],row[4]);
  }
  prev=row;
 }
}

// The stamp carries a smaller, warped sheet. The centre is pressed down
// first, so its raised corners settle at different times. The border stays
// on the slate, independent of paper height.
export function wetSeal(ctx,z,r,at){
 const {dye,trace,still,spare}=ctx,moon=z.side>0;
 const age=z.t-z.wind,life=z.life-z.wind;
 const push=ease(unit(1+age/.32)),t=unit(age/life);
 const lift=still?0:(1-push)*unit(z.t/.26);
 const size=r*(.53+.125*push);
 const ripple=still?0:sin(PI*t);
 const sheet=(x,y,c,k)=>{
  const crease=.24*y*y+.17*x*x+.15*x*y+.085*sin(5*x+2*y+z.side);
  const h=wet+.033+lift*(.35+crease-.146*x*z.side)+ripple*.116*crease;
  // Quarter turn disambiguates the two characters against the crossing seam.
  const v=at(-size*y,size*x,h,c,k);
  v[4]*=ctx.visibility({x:v[0],y:v[1]},h);
  return v;
 };
 let prev;
 for(let i=0;i<=8;i++){
  const x=i/4-1,hair=sin(i*9.71+z.side);
  const dark=sheet(x,-1+hair*.079,soot,.7);
  const row=[dark,sheet(x,-.86,clay,.9),sheet(x,.22,soot,.79),
   sheet(x,.85,wax,.8),sheet(x,1+.073*cos(i*5),fibre,.85)];
  if(prev){
   for(let j=0;j<4;j++)dye.ribbon(prev[j],prev[j+1],row[j],row[j+1]);
   if(i!==5)trace.ribbon(prev[3],prev[4],row[3],row[4]);
  }
  prev=row;
 }
 // Broken seal script follows the sheet rather than a billboard.
 function pen(x,y,X,Y,w){
  const d=Math.atan2(Y-y,X-x),c=cos(d),s=sin(d);
  let prev;
  for(let i=0;i<=4;i++){
   const u=i*.25,k=sin(PI*u),bias=.023*sin(8*x+3*u)+t*.09*x;
   const pt=(v,col,alpha)=>sheet(x+(X-x)*u-(bias+w*v)*s,
    y+(Y-y)*u+(bias+w*v)*c,col,alpha*(1-.68*t));
   const row=[pt(-.61-.39*k,fibre,.87),pt(.26,straw,.55),pt(1.1-u,coral,.27)];
   if(prev){
    trace.ribbon(prev[0],prev[1],row[0],row[1]);
    trace.ribbon(prev[1],prev[2],row[1],row[2]);
   }
   prev=row;
  }
 }
 pen(-.38,-.58,.47,-.58,.105);pen(-.37,-.65,moon?-.65:-.42,.63,.123);
 pen(.39,-.64,.39,.59,.1);pen(-.4,moon?-.19:-.04,.31,moon?-.19:-.04,.09);
 if(moon)pen(-.46,.21,.33,.21,.084);
 pen(moon?.095:-.39,.51,.49,.53,.123);
 if(still||age<0)return;
 // The imprint is live for only .22 s. Short torn fibres peel from the
 // pressure front, dark on the wet side and warm on the exposed edge.
 for(let i=0;i<(spare?5:11);i++){
  const b=i*2.4+z.side*.66,c=cos(b),s=sin(b);
  const u=unit(t*(1+.187*sin(i*3.8)));
  const d=size*(.65+.245*sin(7.6*i))+r*.41*u,w=.036+.051*(1+sin(8.7*i));
  const y=wet+4*u*(1-u)*(.42+.46*(1+sin(i*3.56)));
  const tilt=b+2.54*u;
  const pt=(v,f,col,k)=>{
   const p=at(d*c+cos(tilt)*w*v-.08*s*f,d*s+sin(tilt)*w*v+.08*c*f,
    y+.22*f*sin(u*PI),col,k*(1-u**3));
   p[4]*=ctx.visibility({x:p[0],y:p[1]},p[2]);
   return p;
  };
  const l=pt(-1,.47,soot,.95),m=pt(.86,.29,wax,.89);
  const root=pt(-.1,0,soot,.87),tip=pt(.48,1.27,fibre,.99);
  dye.ribbon(root,l,m,tip);
  trace.ribbon(m,tip,pt(.96,.78,coral,.74),tip);
 }
}

// A climbing wave of tension runs down the split paper stem. The floor
// underneath always covers the full collision width even at a torn edge.
export function fibreLine(ctx,at,lo,hi,r,u,cuttable,stem,live){
 const {trace,dye,still}=ctx;
 const tint=cuttable?jade:live?straw:coral;
 const n=max(8,Math.ceil((hi-lo)/.222));
 if(!stem){
  const bound=(x,v)=>at(x,v*r,wet+.003,cuttable?sea:clay,live?.49:.31);
  dye.ribbon(bound(lo,-1),bound(lo,1),bound(hi,-1),bound(hi,1));
 }
 let prev;
 for(let j=0;j<=n;j++){
  const t=j/n,x=lo+(hi-lo)*t,arch=sin(PI*t),pulse=unit(1-Math.abs(t-u)*4);
  const w=(stem?.055:.104)*(.8+.22*cos(j*1.87)+.38*pulse);
  const bend=(stem?.13:.09)*arch*sin(11*t+.5);
  const under=wet+.021+(still?.023:arch*(.114+.19*pulse));
  const twist=sin(t*23-(still?0:7*u));
  const top=cuttable?glass:straw;
  const fiber=(v,h,col,k)=>at(x,bend+v*w,under+h*w,col,k);
  const row=[
   fiber(-1,0,sea,.86),fiber(.14,.55+.35*twist,tint,.98),fiber(.83,.17,sea,.69),
   fiber(.11+.95*twist,1.12,top,.69+.3*pulse),
   fiber(.47+.95*twist,.81,tint,.04)
  ];
  if(!stem)for(const side of [-1,1]){
   const edge=at(x,r*side,wet+.01,tint,.21+.32*pulse+.17*sin(j*1.91+side));
   const inner=at(x,(r-min(.88*r,.134+.104*cos(j*3.7+side)))*side,wet+.01,tint,0);
   row.push(edge,inner);
  }
  if(prev){
   dye.ribbon(prev[0],prev[1],row[0],row[1]);dye.ribbon(prev[1],prev[2],row[1],row[2]);
   trace.ribbon(prev[3],prev[4],row[3],row[4]);
   if(!stem)for(const k of [5,7])trace.ribbon(prev[k],prev[k+1],row[k],row[k+1]);
   if(j%3===2){
    const dir=j%2?1:-1;
    const tip=at(x,bend+dir*w*1.47,under+.14+.096*twist,top,.81);
    dye.ribbon(prev[1],row[0],tip,row[3]);
    trace.ribbon(prev[1],tip,row[3],tip);
   }
  }
  prev=row;
 }
}
