import {carpentry,interp} from '../ebb/festival-joinery.js';

// The Grove's east face goes from (-20,20) to (-25,27). The submerged
// cheeks butt into that face, with a wide throat left for the towpath.
// The road itself is 11 mm below the mud, so individual coping stones
// run under both surfaces before their chipped crowns break through.
const {sin,cos,hypot}=Math;
const den=hypot(5,7);
function sill(u,v,h){
 return [-21.8+(7*v-5*u)/den,h,22.52+(5*v+7*u)/den];
}
const silt=['544932','69563d','624f35','5c503a','58513a'];
const stone=['615c49','736248','67573e','716047'];
export function wetThroat(b){
 const {face}=carpentry(b);
 for(const row of [
  [[-3.077,-.138,-.15],[-2.84,.532,.285],[-2.24,.713,.467],[-1.927,.42,.281],[-1.453,.366,.021],[-1.02,.252,-.15]],
  [[2.09,.136,-.127],[2.571,.214,.013],[3.114,.532,.312],[3.511,.744,.517],[4.121,.61,.304],[5.26,.517,.177],[5.491,.232,-.073]],
 ]){
  let prior;
  for(const [u,v,h] of row){
   const rim=[
    sill(u,-.434,-.092),sill(u,-.066,Math.min(.031,h)),sill(u+.062,.266*v,h*.76),
    sill(u,.76*v,h),sill(u-.022,v,h*.61-.12),sill(u+.026,v+.077,-.611),
    sill(u,v+.176,-1.51),sill(u,v+.232,-4.56),
   ];
   if(prior)for(let i=1;i<rim.length;i++)face([prior[i-1],prior[i],rim[i],rim[i-1]],
    ['','4d412f','655339','685231','444329','50412e','333628','26332e'][i]);
   prior=rim;
  }
 }
 const ends=[[-1.498,-.527,.589],[-1.154,-.788,1.096],[-.551,-1.055,1.389],
  [-.154,-.816,1.03],[.548,-1.406,.53],[.926,-1.198,.842],[1.643,-.84,1.618],
  [2.056,-.611,1.293],[2.39,-.583,.842],[2.594,-.39,.217]];
 let prior;
 for(const [i,[u,l,r]] of ends.entries()){
  const rim=[sill(u,l,-.064),sill(u+.086,l*.49,-.004),sill(u,0,.006+.006*sin(5*u)),
    sill(u-.041,.43*r,-.005),sill(u+.01,r,-.056)];
  if(prior)for(let j=1;j<rim.length;j++)
   face([prior[j-1],prior[j],rim[j],rim[j-1]],silt[(i+j)%5],0,.87+.08*cos(j*u));
  prior=rim;
 }
 // One side of the old stone drain has sunk, the other is lifted
 // with the willow. Keep the original stops and leave room to swing.
 for(const [i,[u,w,d,l]] of [[-1.27,.34,.382,.53],[-.778,.533,.421,.734],[-.12,.348,.254,.451],
    [.816,.43,.112,.289],[1.586,.838,.49,.864],[2.243,.353,.282,.527]].entries()){
  const rim=[[-.48,-.89],[.312,-1],[.532,-.571],[.48,.974],[-.401,.885],[-.526,.451]];
  const loop=t=>rim.map(([x,y])=>sill(u+w*x*t+.169*y,d+l*y*t,t>1?-.061:.012+.014*y+.006*cos(i)));
  const lip=loop(.905),edge=loop(1.059);
  face(lip,stone[i%4]);
  for(let j=0;j<lip.length;j++){
   const next=(j+1)%lip.length;
   face([lip[j],edge[j],edge[next],lip[next]],j===3?'988058':'463b2a');
  }
 }
 for(const run of [
  [[4.679,.112,.086,.184],[4.163,.283,.31,.168],[3.496,.537,.563,.15],
   [2.98,.224,.269,.122],[2.622,-.181,.083,.088],[1.99,-.296,.022,.04],[1.513,-.301,-.021,.013]],
  [[3.531,.408,.529,.147],[3.44,.046,.156,.103],[3.121,-.609,.022,.063],[2.764,-.76,-.029,.021]],
  [[-2.531,-.562,-.022,.073],[-2.312,-.063,.076,.106],[-2.093,.219,.37,.132],
   [-1.667,.097,.183,.089],[-1.407,-.146,.036,.064],[-.83,-.378,-.021,.013]],
 ]){
  let section;
  for(const [x,y,h,r] of run){
   const rim=[sill(x,y-r,-.107),sill(x,y-r,h-r*.27),sill(x,y,h+.021),sill(x,y+r,h-r*.391),sill(x,y+r,-.113)];
   if(section)for(let j=1;j<rim.length;j++)
    face([section[j-1],section[j],rim[j],rim[j-1]],['','332c21','644a2a','755637','413423'][j]);
   section=rim;
  }
 }
 // Shore grass overhangs the eroded face, never the middle of the lane.
 for(const [x,y,h] of [[4.383,.282,.278],[3.278,.34,.454],[-2.17,.315,.408]]){
  const root=sill(x,y,h-.152);
  for(let i=0;i<8;i++){
   const a=2.87*i+x,r=.167+.061*cos(7*a),u=sin(a)*r,v=cos(a)*r;
   const top=sill(x+u*1.54,y+v*1.54,h+.348+.324*cos(i*4.38));
   const fold=interp(root,top,.6);fold[1]+=.117;
   face([root,sill(x+u-v*.213,y+v+u*.213,fold[1]),top,fold],i%2?'707142':'625e2b');
   face([root,fold,top,sill(x+u+v*.26,y+v-u*.26,fold[1])],i%3?'444827':'596038');
  }
 }
}
