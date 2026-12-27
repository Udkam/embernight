import {gradeProfile} from './graded-path.js';
import {ebbEstuarySurface as sea} from './depth.js';

const {min,max,cos,sin}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const stone=['71756a','7f7b69','787363','72746a','89806b','6e7268','857c6c'];
const edge=['504d46','514e44','65604f','534f45','55554e'];
const first=115.48,last=123.84;
const section=(d)=>(d-first)/(last-first);

// The crest bends and widens as it crosses the low paper lane. Measure
// both edges at each section of the survey, including the old flared lip.
// Reversing the section for each side would twist the stones on the bend.
function span(o){
 // Allow the eastern heel to turn back onto the press floor. Its ramp
 // already starts 0.86 m inside the apparently straight dry stone sill.
 const loZ=114.48,hiZ=124.28,count=105;
 const ribs=Array.from({length:count+1},(_,i)=>{
  const z=-mix(loZ,hiZ,i/count);
  const x=312.1+.362*(-z-116);
  return [-1,1].map(sign=>{
   let lo=0,hi=6;
   for(let n=0;n<13;n++){
    const mid=(lo+hi)*.5;
    if(gradeProfile(o,x+sign*mid,z).edge>0)lo=mid;else hi=mid;
   }
   return x+sign*(lo+hi)*.5;
  });
 });
 return (t,u,h,over=0)=>{
  const d=mix(first,last,t);
  const v=max(0,min(count,(d-loZ)*count/(hiZ-loZ))),i=min(count-1,Math.floor(v));
  const pos=k=>mix(ribs[i][k],ribs[i+1][k],v-i);
  const x=mix(pos(0),pos(1),u);
  return [x+over,gradeProfile(o,x,-d).floor+h,-d];
 };
}

// Each flag has its own worn arris. The continuous underlying grade still
// fills the deep joints, and the two ends sink under the existing floors.
function paving(b,at,profile){
 // The sloped joints change angle within a single large flag. Follow
 // that curve between its corners so a paw doesn't sink into the face.
 const floor=p=>gradeProfile(profile,p[0],p[2]).floor;
 const half=(a,c)=>{
  const p=a.map((v,k)=>(v+c[k])*.5);
  p[1]+=floor(p)-(floor(a)+floor(c))*.5;
  return p;
 };
 const rows=[0,.093,.187,.27,.339,.438,.538,.615,.706,.791,.888,1];
 const rim=[[.004,.17],[.057,.044],[.381,0],[.917,.024],[.986,.178],[.993,.58],
            [.963,.922],[.814,.994],[.311,.976],[.054,.937],[.006,.727]];
 const ridge=(j,u)=>{
  const heel=.151+.733*u**4+.04*sin(6.11*u);
  return rows[j]+sin(Math.PI*rows[j])*((u-.5)*.053+.006*sin(10*u+j*.787))
   -max(0,1-rows[j]*4.7)*heel/(last-first);
 };
 for(let j=1;j<rows.length;j++){
  const cuts=j%3===1?[.012,.281,.746,.988]:j%3===2?[.012,.523,.988]:[.012,.166,.582,.988];
  for(let k=1;k<cuts.length;k++){
   const n=j*13+k*7,c=stone[(n+j)%stone.length];
   const p=(u,v,h)=>{
    const x=mix(cuts[k-1],cuts[k],.007+.986*u);
    const t=mix(ridge(j-1,x),ridge(j,x),.016+.968*v);
    const sink=.048*max(0,1-14*(t-ridge(0,x)))+.044*max(0,1-10*(1-t));
    return at(t,x,h-sink);
   };
   const top=.018+.004*sin(n*.576);
   const inlay=rim.map(([x,y],i)=>p(.023+.953*x,.061+.88*y,top+.003*cos(i+n)));
   const skirt=rim.map(([x,y])=>p(x,y,-.018));
   const mid=p(.53,.48,top+.004);
   const spokes=inlay.map(a=>half(a,mid));
   for(const [i,a] of inlay.entries()){
    const next=(i+1)%rim.length,r=spokes[i],s=spokes[next];
    const q=half(a,inlay[next]),f=half(skirt[i],skirt[next]),tone=.982+.017*sin(i+1.86*n);
    for(const face of [[mid,r,s],[a,q,r],[q,s,r],[q,inlay[next],s]])b.facet(face,c,true,0,tone);
    for(const face of [[skirt[i],f,q,a],[f,skirt[next],inlay[next],q]])
     b.facet(face,i>4?'504e43':'85816c',true,0,.934);
   }
  }
 }
}

// Low stones retain the outside of each bank. The waist below the tread
// stays in ink shadow and the old water line passes across the whole run.
function cheeks(b,at,side){
 const cuts=side<0?[section(115.37),.176,.338,.521,.635,.811,.976]:
  [section(114.59),.079,.272,.46,.646,.79,.957];
 for(let i=1;i<cuts.length;i++){
  const strength=.47+.53*sin(Math.PI*(i-.5)/(cuts.length-1));
  const w=.312+.083*sin(i*1.64+side),h=(.127+.054*cos(3.61*i+side))*strength;
  function course(t,trim){
   const pt=(d,y)=>at(t,side<0?0:1,y,side*d);
   const rise=min(1,(t-cuts[0])*6.4,(cuts.at(-1)-t)*9.8);
   const ledge=h*rise-trim-.029*(1-rise),width=w*(.67+.33*rise);
   // The waterline is level even where the stone curves steeply down.
   // Let the outsplayed toe meet it instead of extruding the tread.
   const foot=pt(width+.135*rise,0);
   foot[1]=sea-.35;
   const shoulder=pt(width-.052,-.45);
   shoulder[1]=mix(shoulder[1],sea+.18,.514);
   return [pt(-.039,-.074),pt(.009,ledge*.48),pt(.073,ledge),
    pt(width-.056,ledge+.009),pt(width,ledge*.57),pt(width-.027,-.197),
    pt(width-.114,-.239),pt(width-.083,-.394),shoulder,foot];
  }
  const steps=[.002,.047,.342,.628,.957,.998],cap=edge[(i+(side>0?2:0))%edge.length];
  const colours=['3c403a','81765e',cap,'675f4c','4d483f','353936','3b3e3c','595447','404641'];
  let previous;
  for(const u of steps){
   const row=course(mix(cuts[i-1],cuts[i],u),u<.01||u>.99?.042:0);
   if(previous)for(const [k,col] of colours.entries()){
    const face=[previous[k],row[k],row[k+1],previous[k+1]];
    b.facet(side<0?face:face.reverse(),col,k<4,0,.985+.059*cos(1.85*i+side));
   }
   if(!previous||u===steps.at(-1)){
    const inside=row[0].slice();
    inside[1]=row.at(-1)[1];
    const end=[...row,inside];
    b.facet((side>0)===!!previous?end:end.reverse(),'413f38',false);
   }
   previous=row;
  }
 }
}

// The first leaf folds back over the last stone. The spine is oblique:
// on the west it meets a sloping flag, on the east it rests on wet silt.
// The long edge dips below the fixed .005 m page in a short last turn.
function turnIn(b,at){
 const tones=['626375','868698','dad3c2','b9b5ac','a6aaab','99a4a9','99a4a9','99a4a9'];
 let previous;
 for(let i=0;i<=24;i++){
  const u=i/24;
  const d=123.297-.354*u+.083*sin(7.38*u+.24)+.029*sin(19.43*u);
  const end=123.98+.097*cos(6.85*u);
  const lip=.029+.006*cos(8.7*u);
  const fold=(a,h)=>at(section(a),u,h);
  const row=[fold(d+.042,-.027),fold(d-.009,.002),fold(d,.024),fold(d+.039,lip),
   fold(d+.104,.023),fold(mix(d,end,.36),.021),fold(mix(d,end,.62),.018),
   fold(end-.064,.012),fold(end,-.019)];
  if(previous)for(const [k,tone] of tones.entries())
   b.facet([previous[k],row[k],row[k+1],previous[k+1]],tone,k>0);
  previous=row;
 }
}

export function dressScrollBridge(b,way){
 const at=span(way.ink);
 paving(b,at,way.ink);
 for(const sign of [-1,1])cheeks(b,at,sign);
 turnIn(b,at);
}

// Both materials meet along an irregular diagonal. Fibre and water have
// one origin on the page, including the part turned over the bridge.
export const scrollWick=`
 float soak=grit(q*vec2(.184,.306)+.114*coarse);
 float run=grit(vec2(.83*q.x,6.18*q.y+.64*soak+.174*fine));
 float torn=.414*(soak-.5)+.183*(run-.5)+.095*(fine-.5);
 float ash=grit(vec2(.479*q.x,1.268*q.y)+1.63*soak+.31*run);
 float dye=.48*ash+.36*soak+.16*run;
 vec3 landingDye=vec3(.141,.177,.183)+.091*dye;
`;

// The way bends from the press to the spine of the book. The sloping
// outer arris holds water longer than the polished crown of each flag.
export const scrollFinish=`
 {
 float along=-world.z-119.174;
 float side=world.x-314.007-.194*along-.474*min(0.,along);
 float tread=1.-smoothstep(.6,2.46,abs(side)+.39*(coarse-.5));
 vec2 stoneUV=vec2(side+.17*world.y,along+.587*world.y);
 float worn=grit(stoneUV*vec2(4.83,.863)+.353*coarse);
 float scratch=grit(stoneUV*vec2(14.7,3.81)+1.377*worn);
 float band=grit(vec2(side+.37*along,world.y*6.27-.823*side+.41*along)+.34*worn);
 float moss=smoothstep(.484,.793,.55*coarse+.32*worn+.13*fine)*(1.-tread);
 float glaze=smoothstep(1.24,4.38,along+.82*(worn-.5));
 float top=smoothstep(.59,.94,n.y);
 float stratum=smoothstep(.63,.83,.69*band+.19*worn+.12*fine);
 vec3 wetRock=paint*mix(vec3(.379,.416,.479),vec3(.289,.399,.483),glaze);
 wetRock*=.48+.24*max(n.y,0.)+.31*k*h+.168*(worn-.5)+.084*(scratch-.5);
 wetRock+=vec3(.053,.049,.034)*tread*top;
 wetRock+=vec3(.059,.069,.066)*stratum*(1.-.75*tread);
 wetRock=mix(wetRock,vec3(.049,.096,.076),moss*.56);
 float water=world.y+.17*(band-.5)+.052*(scratch-.5);
 wetRock=mix(wetRock,vec3(.024,.067,.072)+.034*coarse,.81*(1.-smoothstep(-1.11,-.46,water)));
 wetRock+=vec3(.036,.061,.052)*(1.-smoothstep(.022,.116,abs(water+.998)));
 if(along>3.29){
  vec2 q=world.xz-vec2(319.,-137.);
  ${scrollWick}
  float leaf=smoothstep(.45,.565,paint.b);
  float crease=smoothstep(.678,.759,paint.b);
  float transfer=smoothstep(3.14,4.38,along+.157*side+torn);
  vec3 ink=landingDye*(.741+.259*h);
  vec3 curl=mix(ink*vec3(.596,.653,.71),ink,transfer);
  curl+=vec3(.123,.108,.074)*crease*(.41+.73*run);
  curl*=.72+.28*top;
  wetRock=mix(wetRock,ink,.57*transfer*top);
  wetRock=mix(wetRock,curl,leaf);
 }
 float heel=smoothstep(114.58,116.29,-world.z+.327*side+.33*(worn-.5));
 float endWash=heel*(1.-smoothstep(124.1,124.97,-world.z));
 c=mix(c,wetRock,.977*endWash);
 }
`;
