import {Vector4} from '../../vendor/three.min.js';
import {carpentry} from './festival-joinery.js';
import {fit,clearSkin} from './ink-quay-paint.js';
const {sin,cos,max,min,pow,abs}=Math;
// Smooth the bends in both the laid paper and its brushed strokes.
// Interpolate each control point, keeping the original ends fixed.
export function fairPoint(points,i,t){
 const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(i+2,points.length-1)];
 return b.map((p,j)=>{
   const m=.46*(c[j]-a[j]),n=.46*(d[j]-p),delta=c[j]-p;
   return p+t*(m+t*(3*delta-2*m-n+t*(m+n-2*delta)));
 });
}
const groundCoat=`
 {
   vec2 bed=world.xz-vec2(341.,-104.);
   float wool=grit(vec2(bed.x*.47,bed.y*1.41));
   float oak=grit(vec2(bed.x*.87,bed.y*8.37+world.y*4.97));
   float lip=max(abs(bed.y)*.091,abs(bed.x)*.071);
   float sodden=smoothstep(.731,1.13,lip+.257*wool-.139*scuff);
   float jet=1.-smoothstep(-1.12,.216,world.y-.361*wool);
   float way=length(vec2(bed.x*.73,bed.y-10.47));
   float toe=1.-smoothstep(1.03,3.34,way);
   float press=length(bed-vec2(6.49,4.783));
   float cool=length(bed-vec2(-7.,-4.));
   float indent=1.-smoothstep(.546,1.638,min(press,cool)-.367*coarse);
   c*=vec3(1.029,.982,.944)*(.793+.232*oak+.171*wool);
   c*=1.-.419*indent-.11*sodden;
   c+=vec3(.058,.036,.018)*toe*scuff;
   c=mix(c,c*vec3(.31,.476,.639)+vec3(.011,.026,.041),jet);
   c+=vec3(.039,.055,.054)*(1.-smoothstep(.01,.124,abs(world.y+1.046+.063*wool)));
 }`;
const fibreCoat=`
 {
   vec2 sheet=world.xz-vec2(341.,-104.);
   vec2 pith=vec2(sheet.x+.144*sheet.y,sheet.y+world.y*.82);
   float straw=grit(pith*vec2(12.33,6.71)+.624*coarse);
   float curl=grit(pith*vec2(.291,1.04));
   float wickUp=grit(pith*.338+.136*scuff);
   float deckle=grit(vec2(5.73*pith.x,pith.y*.181));
   float fibre=grit(pith*vec2(21.07,8.127)+.428*straw);
   float fade=abs(pith.x+.213+1.07*wickUp+curl*.249);
   float yellow=smoothstep(3.874,6.035,fade-1.16*deckle);
   float trough=smoothstep(7.31,11.28,pith.y+.81*wickUp+.67*straw);
   float tideLine=1.-smoothstep(.03,.103,abs(trough-.52));
   float wet=clamp(.574*yellow+.947*trough+.242*wickUp-.116*scuff,0.,1.);
   float idle=1.-proofDye.w;
   float pool=1.-smoothstep(-.862,.118,world.y-.471*wickUp);
   float shade=1.-smoothstep(.63,1.36,length((sheet-vec2(6.03,-11.687))/vec2(9.2,4.17)));
   float crease=abs(pith.x-3.5+.037*deckle);
   vec3 stock=c*vec3(1.243,1.012,.947)*(.674+.281*wickUp+.136*fibre+.119*scuff+.135*straw);
   stock*=1.-.231*shade-.06*tideLine-.114*(1.-smoothstep(.02,.084,crease));
   stock+=vec3(.073,.049,.032)*(1.-smoothstep(.023,.099,abs(crease-.094)))*straw;
   vec3 back=stock*vec3(.411,.517,.633)+vec3(.004,.024,.047);
   stock=mix(stock,back,clamp(wet+pool*.772,0.,1.));
   stock+=vec3(.037,.031,.021)*smoothstep(.679,.78,fibre)*smoothstep(.43,.727,straw);
   float middle=length((sheet-vec2(.31,-.79))/vec2(6.58,8.52));
   float dryFoot=1.-smoothstep(.458,1.071,middle+.113*wickUp);
   vec3 bark=vec3(.372,.239,.138)*(.789+.162*wickUp+.131*scuff+.079*straw);
   float clearStock=smoothstep(-.74,.264,world.y-.17*wickUp);
   stock=mix(stock,bark,(.347+.273*dryFoot)*clearStock);
   stock+=vec3(.068,.044,.027)*dryFoot*idle;
   float height=smoothstep(.23,2.96,world.y);
   // On the reeled end, the pen has already passed over the opposite
   // face. Water darkens the vertical strokes and blurs the two rulings.
   vec2 page=vec2(sheet.x-.14*world.y+.014*straw,world.y+.197*curl);
   float suspended=smoothstep(.08,1.26,world.y);
   float rule=1.-smoothstep(.019,.044,abs(abs(page.x-3.969)-3.694));
   float edgeMark=smoothstep(2.331,3.018,page.x)*smoothstep(.231,.696,wickUp);
   float run=grit(vec2(3.787*page.x,.4*page.y));
   float pin=grit(vec2(4.231*page.x,8.12*page.y)+.143*straw);
   float nick=grit(vec2(14.717*page.x,2.533*page.y));
   float bleed=smoothstep(.531,.725,.43*pin+.36*nick+.29*run);
   float ghost=smoothstep(.131,.326,abs(fract(page.x*1.141)-.5));
   stock*=1.-suspended*(.29*rule+.417*ghost*bleed+.211*edgeMark*run);
   float edgeWet=smoothstep(.41,.83,run+.24*straw);
   stock+=vec3(.067,.071,.051)*suspended*(.35+.65*edgeWet);
   float warp=1.-smoothstep(.042,.15,abs(sin(pith.x*2.41+.782*curl)));
   float seam=1.-smoothstep(.031,.097,abs(sin(pith.x*7.31+.173*scuff)));
   stock*=1.-height*(.113*seam+.161*warp);
   stock=mix(stock,stock*vec3(.547,.585,.634),proofDye.w*.73);
   vec3 d=vec3(length(sheet-vec2(0.,-6.61)),length(sheet-vec2(-4.88,3.42)),length(sheet-vec2(5.43,2.34)));
   vec3 flood=vec3(1.)-smoothstep(vec3(.117),vec3(1.),(d-.346*deckle-.41*wickUp)/(vec3(1.15)+.842*proofDye.xyz));
   stock*=1.-.311*idle*max(flood.x,max(flood.y,flood.z));
   stock+=idle*(flood.x*proofDye.x*vec3(.006,.047,.036)+flood.y*proofDye.y*vec3(.077,.017,.006)+flood.z*proofDye.z*vec3(.075,.051,.011));
   c=stock;
 }`;
export function stockSkin(light,dyed){
 const m=clearSkin(light),key='if(wick.w>.001)';
 if(!m.fragmentShader?.includes(key))return m;
 const head=dyed?'uniform vec4 proofDye;\n':'';
 if(dyed)m.uniforms.proofDye={value:dyed};
 m.fragmentShader=head+m.fragmentShader.replace(key,(dyed?fibreCoat:groundCoat)+key);
 return m;
}
// Thick handmade paper, one continuous surface. The west shoulder
// narrows before it reaches either route to the landscape scroll.
const bed=(u,z)=>{
 const taper=pow(max(0,(-z-3.56)/6.54),1.724);
 const x=.286-.12*z+u*6.892+.18*cos(.56*z)+taper*(2.723-u*2.24);
 const rough=(.129*sin(4.762*z+.892*u)+.162*cos(2.181*z-.406*u))*pow(abs(u),8);
 return [x+rough,.018+.004*cos(7.71*u+z)*sin(z),z];
};
function sheetMesh(b){
 const {face}=carpentry(b);
 let prev;
 const row=(at,tone,shade=1)=>{
   const next=Array.from({length:41},(_,i)=>at(i*.05-1));
   if(prev)for(let i=0;i<40;i++){
     const brightness=shade*(.979+.025*sin(i*4.227)+.012*cos(3.171*i));
     face([prev[i],prev[i+1],next[i+1],next[i]],tone,0,brightness);
   }
   prev=next;
 };
 // Follow the axis of the hanging reel. Unequal fold depths depend
 // on the distance to the two end bearings, instead of a row of strips.
 const tail=([z,h,bend,fold],u)=>{
   const [x]=bed(u,-10.1);
   const slack=1-u*u;
   const ripple=.446*cos(6.147*u)+.384*sin(9.74*u+.814)+.123*cos(14.1*u);
   return [x+fold*(.281*u+.139*ripple),h-bend*slack+.214*fold*ripple,
     z+.113*x+fold*(.772*ripple+.229*u)];
 };
 const profile=[[-16.12,2.616,.16,.26],[-16.369,3.747,.13,.114],[-16.284,4.318,.092,.028],
    [-15.837,4.653,.081,.029],[-15.22,4.684,.061,.021],[-14.708,4.34,.061,.083],
    [-14.586,3.814,.17,.244],[-14.54,2.73,.376,.471],[-14.16,1.67,.406,.712],
    [-13.951,.88,.316,.592],[-13.367,.422,.233,.282],[-12.371,.098,.053,.097]];
 for(let j=0;j<profile.length-1;j++)for(let i=j===0?0:1;i<=3;i++){
   const section=fairPoint(profile,j,i/3);
   row(u=>tail(section,u),'c2ae83',1.02);
 }
 for(let j=0;j<=43;j++)row(u=>bed(u,-10.1+j*.453),'bda67e');
 // Separate tongues, trimmed by the pressure of the actual southern
 // bridge. They fall to either side instead of covering a false step.
 for(let j=0;j<=10;j++){
   const t=j/10;
   row(u=>{
     const p=bed(u,9.379);
     const gap=min(1,max(0,(abs(p[0]) - 2.446)*1.793));
     const whisker=sin(21.821*u)+.51*cos(51.634*u)+.33*sin(121.3*u);
     const d=9.379+t*(.582+gap*(4.126+.662*whisker));
     const lift=max(0,d-10.426-.029*p[0]);
     const drop=max(0,d-12.263-.03*p[0]-.303*sin(27*u));
     return [p[0]+.078*sin(16.84*u)*t*gap-.208*drop,
       .018-.082*t*(1.-gap)-.061*lift-.881*drop+.068*drop*whisker,d];
   },'b09c75',.993-.127*t);
 }
}
export function hangSheet(group,batch,light){
 const roll=batch(),dye=new Vector4(),coat=stockSkin(light,dye);
 sheetMesh(roll);
 fit(group,roll,coat,'SaturatedLedger');
 return p=>dye.set(...p.dyes,+p.live);
}
