import {carpentry,interp} from './festival-joinery.js';
const {sin,cos,PI,floor,min}=Math;

// Brush paths follow the bent surface, including the two characters which
// have dried first. Letter and ledger use the same hand at human scale.
const wait=[
 [[.23,.06],[.05,.29]],[[.17,.17],[.44,.14]],[[.29,.17],[.33,.29]],
 [[.62,.03],[.46,.26]],[[.56,.14],[.94,.09]],[[.72,.13],[.79,.22]],
 [[.21,.37],[.76,.31]],[[.46,.23],[.51,.49]],[[.05,.55],[.93,.44]],
 [[.08,.71],[.94,.6]],[[.69,.47],[.71,.93],[.55,.84]],[[.27,.75],[.38,.84]]
];
const me=[
 [[.44,.04],[.12,.19]],[[.07,.43],[.91,.29]],[[.31,.15],[.34,.94],[.16,.81]],
 [[.06,.74],[.52,.48]],[[.55,.04],[.64,.62],[.82,.9],[.94,.93],[.93,.71]],
 [[.81,.43],[.69,.69],[.44,.9]],[[.76,.08],[.86,.19]]
];
export function wetHand(b,pen,size=1){
 const {beam}=carpentry(b);
 for(const [i,glyph] of [wait,me].entries())for(const stroke of glyph)
   for(let j=1;j<stroke.length;j++){
     const ink=([x,y])=>pen(x,y+1.12*i);
     beam(ink(stroke[j-1]),ink(stroke[j]),size*(j===1?.078:.056),size*.035,'2c3026');
   }
}

// A book of land registers swelled around its stitches. A fallen pair of
// drying beams catches the open leaves, one board hanging down into the tide.
// at() takes book-space metres. The thin lips cannot interfere with the forks.
export function drownedBook(b,at){
 const {beam,cord,face}=carpentry(b);
 const spine=(v,h=0)=>at(.37-.8*v,h+.34+v*1.81+.26*sin(PI*v),2.73-v*6.38);
 const bend=(side,u,v,k)=>{
   // The torn head and tail shrink back from the wet tips in ragged V cuts.
   const bite=(side<0?.117:.077)*u*(.57+.43*sin(77*u+side*.77+k*1.21));
   v+=bite*(1-v)**4-.69*bite*v**4;
   const rise=sin(PI*u),tip=sin(PI*u*.74),outer=u**3;
   const wrinkle=sin(17*u+2.8*v)*sin(5*v+.79*u);
   // The two sides are unequal. The older leaves slip forward under their own weight.
   const x=.37-.8*v+side*(.078+u*(side<0?4.65:5.02)+.19*rise-.33*k*outer);
   const z=2.73-v*6.38+u*(side<0?.62:-.662)+.31*rise+outer*.26*sin(7*v+k)+.37*(1-k)*u;
   const fall=side<0?-u*(1.84-.61*v)+1.42*rise:.96*tip+1.768*v*outer-1.46*outer*(1-v);
   const swell=.776*rise+.75*tip*v+.18+.36*u+.084*wrinkle;
   const h=.34+v*1.81+.26*sin(PI*v)+fall+k*swell+.071*wrinkle;
   return at(x,h,z);
 };
 const slices=[-.25,0,.18,.39,.54,.81,1],paper=['304b48','78755c','95805a','b09467','a79668','cfa86d','e4c997'];
 const n=18,m=11;
 for(const side of [-1,1]){
   let prev;
   for(const [layer,k] of slices.entries()){
     const leaf=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>bend(side,i/n,j/m,k)));
     const last=layer===slices.length-1,cover=!layer;
     for(let i=0;i<n;i++)for(let j=0;j<m;j++){
       if(!last&&!cover&&j>1&&i<n-1)continue;
       const corners=[leaf[i][j],leaf[i+1][j],leaf[i+1][j+1],leaf[i][j+1]];
       face(corners,paper[layer],0,last?.91+.046*cos(i*3+j*1.27):.76);
     }
     // Stepped fore-edges: bundles of wet sheets separated by dark seams.
     if(prev){
       for(let i=0;i<n;i++)for(const j of [0,m])
         face([prev[i][j],leaf[i][j],leaf[i+1][j],prev[i+1][j]],paper[layer],0,layer%2?.59:.76);
       for(let j=0;j<m;j++)for(const i of [0,n])
         face([prev[i][j],leaf[i][j],leaf[i][j+1],prev[i][j+1]],paper[layer],0,.72);
     }else for(let i=0;i<n;i++)beam(leaf[i][0],leaf[i+1][0],.157,.175,'254345');
     prev=leaf;
   }
   // Barycentric evaluation keeps the writing attached to the top triangles.
   const top=(u,v)=>{
     const i=min(n-1,floor(u*n)),j=min(m-1,floor(v*m)),a=u*n-i,d=v*m-j;
     const p=prev[i][j],q=prev[i+1][j+1],r=a>d?prev[i+1][j]:prev[i][j+1];
     return p.map((x,k)=>x+(q[k]-x)*min(a,d)+(r[k]-x)*Math.abs(a-d)+(k===1?.033:0));
   };
   // Whole missing columns and smeared footnotes leave open paper at the fold.
   const stroke=(u,v,end,w,tint)=>{
     const steps=Math.ceil((v-end)*m)+1;
     for(let j=1;j<=steps;j++){
       const pen=t=>top(u+.009*sin(14*t+u*5),v-(v-end)*t);
       beam(pen((j-1)/steps),pen(j/steps),w,.021,tint);
     }
   };
   for(const u of [.087,.93])stroke(u,.893,.094,.021,'936d47');
   const cols=side===1?[.172,.242,.66,.742,.853]:[.178,.265,.329,.552,.627,.705,.83];
   for(const [i,u] of cols.entries()){
     const r=.844-.035*Math.abs(sin(71*u));
     for(let j=0;j<8;j++){
       const ink=i*41.83+j*7.519,wet=sin(ink),v=r-j*.081;
       if(v<maxEnd(u)||wet<-.743)continue;
       const span=.021+.006*cos(ink*5.93);
       const brush=(x,y)=>top(u+x*span,v-.023+.024*y);
       const scribe=(x,y,r,z)=>beam(brush(x,y),brush(r,z),.033,.027,'5b4936');
       if(wet<-.24){
         // Ink underneath the scraped seal ran down through several rows.
         stroke(u+.007*wet,v,v-.074-.034*wet,.069+.031*(i%3),'6c563a');
         continue;
       }
       if(wet>.64){
         scribe(-1,.71,.98,.84);scribe(-1,0,.84,.12);scribe(-1,-.82,1,-.78);
         if(i%2)scribe(-.23,1,.01,-.92);
       }else if(wet>.04){
         scribe(-.77,.031,.923,.35);scribe(-.216,1,.028,-.96);
         scribe(-.143,.14,-.92,-.76);scribe(-.072,.14,.947,-.728);
       }else{
         scribe(-.89,.88,.78,.86);scribe(-.94,.91,-.87,-.99);
         scribe(.78,.85,.69,-.83);scribe(-.82,-.78,.88,-.74);
       }
     }
   }
   if(side===1)wetHand(b,(x,y)=>top(.309+x*.273,.819-y*.216),1.19);
   if(side<0){
     // A half-lost mark from the register, its centre washed through.
     const seal=(x,y)=>top(.352+x*.161,.137+y*.128);
     const rim=[[0,.02],[.02,.97],[.96,1],[.987,.43],[.95,.058],[.17,0]];
     for(let j=1;j<rim.length;j++)beam(seal(...rim[j-1]),seal(...rim[j]),.058,.037,'8f4021');
     for(const [x,y] of [[.24,.67],[.52,.38],[.73,.83]])beam(seal(x,.18),seal(x,y),.098,.031,'a55931');
   }
   // A torn corner curls off the lower sheet at the front. Water stained
   // edges sink below the outline rather than ending in a rectangular board.
   if(side===-1){
     const lip=(u,s)=>{
       const v=top(u,.053),curl=sin(PI*(u-.2)/.782);
       return [v[0]+s*.31*curl,v[1]-s*(1.04+1.38*curl+.48*sin(42*u)),v[2]+s*(.431+.28*curl)];
     };
     for(let i=0;i<16;i++){
       const u=.224+i*.046,v=u+.046;
       if(i===8||i===11||i===3)continue;
       face([lip(u,0),lip(v,0),lip(v,.67),lip(u,.67)],i%3?'b4a370':'a99971');
       face([lip(u,.67),lip(v,.67),lip(v,1),lip(u,1)],'736749');
     }
   }
 }
 for(let i=0;i<12;i++){
   const t=i/12,s=(i+1)/12;
   beam(spine(t,.04),spine(s,.04),.355,.39,'233a39');
   if(i%3===1){
     const left=bend(-1,.071,t,1.06),right=bend(1,.071,t-.025,1.06);
     const root=spine(t-.022,.217);
     cord(left,root,.037,.058,'714831',3);
     cord(root,right,.046,.061,'704a32',4);
     if(i===4)cord(left,spine(.04,-.428),.426,.066,'422c22',6);
   }
 }
 cord(spine(0,.21),at(.76,-1.337,3.741),.23,.071,'302827',5);
 function maxEnd(u){return .123+.12*(1+sin(4.63*u+sin(44*u)));}
}
