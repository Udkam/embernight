import {carpentry,frame} from '../ebb/festival-joinery.js';
import {timberHeel,fittings} from './keel-fit-bench.js';
const {PI,sin,cos}=Math;
function glazing(b,x,y,z,w,h,heat){
 const {beam,face}=carpentry(b);
 const at=frame(x,y,z);
 face([at(0,0,0),at(w,0,0),at(w,h,0),at(0,h,0)],heat?'e79b4d':'8c5b38',heat?.521:.144);
 for(const r of [0,.42,1])beam(at(0,h*r,.042),at(w,h*r,.042),.086,.059,'483021');
 for(const r of [0,.24,.48,.74,1])beam(at(w*r,0,.053),at(w*r,h,.053),.052,.066,'543523');
}
function roof(b,x0,x1,z,h,depth,top){
 const {beam,face}=carpentry(b),spans=14;
 const p=(t,u,d)=>[x0+(x1-x0)*t,h+top*(1-u)**1.47+.357*(2*t-1)**8+u*.087*sin(t*5),z+d*depth*u];
 for(const d of [-1,1])for(let i=0;i<spans;i++){
  const a=i/spans,c=(i+1)/spans;
  for(let k=0;k<5;k++){
   const u=k/5,v=(k+1)/5;
   face([p(a,u,d),p(c,u,d),p(c,v,d),p(a,v,d)],['374039','384039','40443c'][i%3],0,.89+k*.033);
   if(!(i%2))beam(p(a,u,d),p(a,v,d),.085,.066,'5d5944');
  }
  beam(p(a,1,d),p(c,1,d),.161,.26,'71462b');
  if(d===1)beam(p(a,0,d),p(c,0,d),.32,.214,'4b4233');
 }
}
export function timberLoft(b){
 const {beam,face,lathe,cord}=carpentry(b);
 // The sill continues uphill under the house. Only the east footpath
 // changes after the win. The workshop and its foundation never move.
 const u=-33.12,v=-25.29,z=34.93;
 for(const d of [u,v]){
  beam([d,-5.6,z-.41],[d,4.94,z-.41],.662,.661,'382c21');
  beam([d,-.71,z-.17],[d,2.91,z+.71],.394,.425,'5c4832');
 }
 beam([u,-1.48,33.17],[v,-1.48,33.17],3.74,5.61,'3c3c35');
 beam([u-.42,1.276,33.36],[v+.19,1.276,33.36],3.34,.368,'69513b');
 beam([u-.21,1.46,z-.14],[v,1.46,z-.14],.281,.256,'96724b');
 beam([u,5.32,33.25],[v,5.32,33.25],3.46,.32,'493322');
 beam([u,3.1,32.17],[v,3.1,32.17],.271,3.661,'40332d');
 beam([u,6.16,33.46],[v,6.16,33.46],3.15,2.35,'61452d');
 beam([u-.58,5.24,34.992],[v+.32,5.24,34.992],.27,.271,'956840');
 // Open lower storey. A row of high windows shares the stove's flue.
 const hearth=frame(-27.68,1.47,33.42);
 lathe(hearth,[[0,.899],[.71,.872,'42382d'],[.835,.801,'92633b'],
  [.89,.705,'d57c32',.278],[.928,.66,'ed9c45',.54]],12);
 beam(hearth(-.538,.834,-.338),hearth(-.53,3.57,-.338),.837,.786,'483934');
 beam(hearth(-.546,3.97,-.338),hearth(-.519,7.37,-.338),.837,.872,'4a4035');
 beam(hearth(-.532,7.21,-.335),hearth(-.525,7.314,-.335),.994,.963,'74553a');
 for(let i=0;i<4;i++){
  const r=i*PI*.47;
  lathe(frame(...hearth(.29*cos(r),.806,.261*sin(r))),[[0,.156],[.215,.159,'c65b20',.411],
   [.474+i*.038,.101,'ffb54a',.713],[.519+i*.061,.021,'ffe29d',.861]],6);
 }
 glazing(b,-32.72,5.572,35.071,2.36,1.387,true);
 glazing(b,-29.926,5.572,35.076,1.507,1.387,false);
 glazing(b,-27.75,5.572,35.076,1.86,1.387,true);
 glazing(b,-31.91,2.68,32.33,2.99,1.642,true);
 for(const d of [u+.16,v-.21]){
  beam([d,1.26,34.98],[d,7.46,34.98],.265,.283,'634025');
  beam([d,3.57,34.98],[d+(d< -30?1.27:-1.27),5.24,34.98],.214,.215,'916142');
 }
 roof(b,-33.79,-24.726,33.437,7.089,2.26,1.411);
 // The saw bench is outside the landing silhouette. Its long plank bends
 // in the steam above the stove and reaches the curve of the missing rib.
 beam([-32.84,2.13,34.37],[-28.63,2.13,34.37],.701,.214,'945f35');
 for(const x of [-32.47,-29.06])beam([x,1.301,34.31],[x,2.22,34.31],.303,.691,'4f3828');
 let prev=timberHeel;
 for(let i=8;i<=15;i++){
  const t=i/15,q=[-32.7+5.54*t,2.319+.833*t**3,34.45-.981*t*t];
  beam(prev,q,.245,.194,'d59d5b');
  prev=q;
 }
 fittings(b);
 const heel=frame(-30.01,1.48,34.78);
 for(const [x,z,d] of [[.244,.247,.52],[.438,.327,.28],[-.153,.266,-.31]]){
  face([heel(x,.003,z),heel(x+d*.621,.012,z-.044),heel(x+d,.015,z+.059),
   heel(x+d*.271,.011,z+.096)],'e7a657',.171);
 }
 // A cured sail on the outer landing keeps the home tied to its work.
 const rope=cord([-33.04,6.829,35.36],[-30.38,6.751,35.389],.244,.028,'b89d6d');
 for(let k=0;k<3;k++){
  const p=rope(.172+k*.21),q=rope(.372+k*.21);
  const low=v=>[v[0]-.106,v[1]-1.062+.046*k,v[2]+.212];
  face([p,q,low(q),low(p)],k===2?'98724b':'ad9162');
 }
}
export function shaving(b){
 const {face}=carpentry(b);
 // A single shaving curls over the lip of the bench, flattening at the
 // end of the run. Its tail lies on the same floor as the step outside.
 const heel=frame(-30.01,1.48,34.78);
 const curl=t=>heel(.243*t+.085*sin(t*PI*4),.791*(1-t)+.019*sin(t*PI*3),.329*t-.079*cos(t*PI*4));
 const edge=(t,d)=>{const q=curl(t);q[0]+=d*(.063-.027*t);q[2]+=d*.044*sin(4*PI*t);return q;};
 for(let k=0;k<18;k++){
  const t=k/18,l=(k+1)/18;
  face([edge(t,-1),edge(t,1),edge(l,1),edge(l,-1)],k%9<4?'d99240':'f9b860',.27);
 }
}
export function smith(b){
 // Warm bounce is strongest on the cheek and sleeve nearest the stove.
 // Paint it on the figure itself so a distant lantern or a low active
 // light budget cannot leave the worker silhouetted against a window.
 const at=frame(-30.383,1.484,33.95,-.133);
 const {beam,lathe}=carpentry({facet(points,c,up,lit,shade){
  const x=points.reduce((n,p)=>n+p[0],0)/points.length+30.383;
  const y=points.reduce((n,p)=>n+p[1],0)/points.length;
  const sun=Math.min(1,Math.max(0,.54+x*2.74));
  const fire=y>2.917&&y<3.221?.105+.314*sun:y>2.26?.033+.193*sun:0;
  b.facet(points,c,up,Math.max(lit,fire),shade);
 }});
 lathe(at,[[.036,.224],[.491,.314,'403533'],[.928,.257,'67402b'],[1.234,.312,'75553a'],
  [1.421,.232,'887355'],[1.458,.095,'58341f']],9);
 lathe(at,[[1.343,.112],[1.502,.151,'be7945'],[1.68,.204,'edaf73'],[1.766,.223,'704a35'],
  [1.872,.181,'352b24'],[1.906,.084,'403027']],9);
 lathe(frame(...at(-.063,1.817,-.115)),[[0,.073],[.109,.133,'352c25'],[.164,.047,'403229']],8);
 beam(at(-.176,1.736,.153),at(.177,1.751,.153),.063,.076,'d2aa6b');
 for(const d of [-1,1])beam(at(d*.054,1.637,.187),at(d*.115,1.638,.188),.035,.038,'4a3028');
 for(const d of [-1,1]){
  beam(at(d*.25,1.327,0),at(d*.409,1.074,.15),.187,.173,'866540');
  beam(at(d*.409,1.074,.15),at(.302+d*.285,.923,.461),.139,.148,'b07948');
  beam(at(.314+d*.28,.923,.437),at(.362+d*.279,.891,.526),.113,.138,'b88256');
 }
 beam(at(-.062,.915,.525),at(.733,.928,.518),.171,.102,'a06c37');
 beam(at(.182,.934,.557),at(.338,1.061,.557),.111,.061,'563f29');
}
export function easternSill(b,open){
 const {beam,face}=carpentry(b);
 // Narrow bearing at the top of the inclined planks. The workshop
 // can be seen from across the inlet even while the runway is raised.
 if(open)for(const [x,y] of [[-32.69,35.29],[-26.742,35.31]]){
  beam([x,-5.32,y],[x,1.432,y],.451,.438,'453529');
  beam([x,-1.38,y],[x,1.221,y+1.438],.387,.364,'4c392d');
 }
 if(open)return;
 // The working load is still racked against the loft, clear of the
 // arena. The open water underneath reads as closed from both piers.
 for(let i=0;i<9;i++){
  const x=-32.25+i*.627;
  const cap=4.024+.364*sin(i*.414);
  beam([x,1.34,35.34],[x+.051,cap,36.847],.592,.165,i%2?'805634':'66422a');
 }
 for(const d of [0,1])beam([-32.4,1.94+1.43*d,35.82+.724*d],[-26.995,1.94+1.44*d,35.82+.724*d],.157,.191,'4c3226');
}
