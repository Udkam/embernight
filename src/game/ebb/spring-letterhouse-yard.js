import {carpentry,frame} from './festival-joinery.js';
import {paperCourtyard,springPaperStations} from './paper-home-layout.js';

const {sin,cos,PI}=Math;
const ink='223239',brass='ae8953',oak='604534',jade='4d7168';
const timber=['714e36','62442f','573c30','795739','644331'];

export {landing} from './spring-wetstone.js';

// A shallow, asymmetric tiled roof. Its ridge turns up more slowly than
// the downward faces of the tiles, opening a narrow slot of rim light.
function tile(u,v,bump=0){
 // The clay lips extend past both drip lines onto a flat sill.
 const end=(u*2-1)**4,k=Math.max(0,v>.58?(1-v)/.42:v/.58);
 return [.18+(u-.5)*(14.63-1.92*k)+.42*v+.117*sin(PI*k),
  3.638+1.503*k**1.66+(1.068-.523*k-.134*u)*end+.151*u+.085*v+bump
   +.083*sin(u*7.2-.46)*k-.059*sin(u*11.3)*k*(1-k),
  -3.28-5.87*v+.31*(u-.5)-.315*end];
}

// A narrow folding bench on the east bearing post. The two raking
// braces meet the existing plinth, leaving the paving free of new feet.
function foldingBench({face,beam,lathe},x,z){
 const at=frame(x-1.37,.821,z+.898,.021),foot=[x,.385,z+.156];
 // A return of the long sorting counter, dovetailed into the right post.
 beam([x-3.342,.81,z-.392],at(-1.355,.016,-.126),.202,.141,'573a2d');
 beam([x,.77,z-.381],at(1.334,-.058,.392),.153,.168,'634332');
 beam([x-2.781,.78,z-.353],at(-1.377,-.095,.401),.158,.153,'694832');
 for(let j=0;j<3;j++){
  const v=-.66-.247*j;
  beam(at(-1.419,0,v),at(1.33,0,v),.244,.095,j%2?'69452f':'765036');
 }
 beam(at(-1.396,-.326,.317),at(1.382,-.326,.317),.292,.352,'503628');
 for(const d of [-1,1]){
  const a=d*.682;
  beam(at(a-.625,-.318,.471),at(a+.625,-.318,.471),.068,.258,d<0?'724f35':'614530');
  beam(at(a-.139,-.308,.525),at(a+.139,-.308,.525),.064,.053,'ae8250');
 }
 for(const d of [-1,1]){
  beam(foot,at(d*.994,-.137,.224),.12,.13,'56392b');
  beam(at(d*.994,-.105,-.514),at(d*.994,-.105,.528),.167,.136,'533a2d');
  beam(at(d*1.429,.024,-.542),at(d*1.429,.024,.543),.096,.163,'704933');
  beam(at(d*1.429,.091,-.536),at(d*1.429,.091,.543),.114,.031,brass);
 }
 for(let i=0;i<4;i++){
  const v=(i-1.5)*.268;
  beam(at(-1.411,0,v),at(1.411,0,v),.264,.098,i%2?'7e593b':'775237');
 }
 beam(at(-1.43,-.114,.452),at(1.43,-.114,.452),.101,.142,oak);
 beam(at(-1.42,-.12,.513),at(1.42,-.12,.513),.031,.033,'99744a');
 // Fine folded edges, staggered sheets and a half-finished paper boat.
 for(let i=0;i<4;i++){
  const angle=.08*sin(i*2.7),h=.068+i*.039;
  const left=at(.527,h,-.034-angle),right=at(1.262,h,-.034+angle);
  beam(left,right,.667,.036,['9c9279','e9daba','beb79f','dfdfc9'][i]);
 }
 beam(at(.983,.226,-.38),at(.844,.226,.31),.082,.038,'90422e');
 const weight=frame(...at(.762,.228,-.189));
 lathe(weight,[[0,.091],[.045,.123,'334044'],[.126,.091,'456057'],[.137,.076,'6a7665']],9);
 const p=(u,h,v)=>at(u-.469,h+.056,v);
 for(const d of [-1,1]){
  const base=p(.044,.097,d*.243),lip=p(-.05,.303,d*.325);
  const stem=p(.041,.673,.004);
  for(const side of [-1,1]){
   const toe=p(side*.48,.003,d*.202),tip=p(side*.761,.377,d*.029);
   face([base,toe,tip,lip],d===side?'b2b7a9':'ced4c5');
   face([lip,tip,p(side*.491,.293,d*.183)],'eee7d2');
   face([p(side*.486,.278,d*.156),lip,stem],d<0?'a4b6ae':'e5decc');
   face([toe,p(.042,.001,d*.216),base],'948c77');
  }
 }
 // A soft page hangs partway over the lip, tracing the fold of the
 // unfinished boat. Its turn rests on the board instead of floating.
 const stock=(u,h,v)=>at(.18+u-.079*v,.064+h,v);
 let last;
 for(const [h,v] of [[0,-.157],[.002,.391],[0,.526],[-.031,.557],[-.211,.579],[-.342,.624]]){
  const edge=[stock(-.214,h,v),stock(.21,h+.013,v)];
  if(last)face([...last,edge[1],edge[0]],'d1c9ae');
  last=edge;
 }
 beam(stock(-.034,.026,.019),stock(.093,.026,.413),.047,.042,'5c483a');
}

// Each pan lap overhangs the next course. Round cover tiles sit astride
// the two lips. Front edges have a separate, shaded drip and end-grain.
function clayRoof({face,beam}){
 const bays=26,rows=[0,.077,.155,.237,.319,.411,.495,.58,.684,.789,.891,1];
 const clay=['3d4953','364451','47525a','3a4652','414d57','35444d'];
 const pan=[[0,.014],[.29,-.054],[.696,-.057],[1,.015]];
 const roll=[[-.188,.009],[-.131,.119],[0,.154],[.124,.124],[.19,.01]];
 for(let i=0;i<bays;i++){
  const x=i/bays,next=(i+1)/bays;
  for(let j=1;j<rows.length;j++){
   const edge=rows[j-1],head=rows[j];
   const wobble=.0032*sin(i*7.314+j*2.7)+.0017*cos(i*4.27+j);
   const on=(p,r,m=0)=>tile((i+p[0])/bays,r,p[1]+m);
   const salt=cos(i*1.736+j*2.931);
   const tone=clay[(i*i+3*i+j*7+Math.floor(2*salt+2))%6];
   // The ridge hides the uphill lips on the rear slope. Keep its full
   // curved silhouette and the concave pans, without the hidden returns.
   if(edge>=.58){
    const half=[.5,-.057];
    for(const [a,c,shade] of [[pan[0],half,.56],[half,pan[3],.67]])
     face([on(a,edge),on(c,edge),on(c,head),on(a,head)],tone,0,shade);
    if(i)for(const a of [roll[0],roll[4]])
     face([on(a,edge),on(roll[2],edge),on(roll[2],head),on(a,head)],'374852',0,.69);
    continue;
   }
   const foot=edge-Math.max(.0005,.0021+wobble),lap=head+.0014;
   const value=.68+.42*edge+.037*salt+.048*cos(i*2.77);
   for(let k=1;k<pan.length;k++){
    const a=pan[k-1],c=pan[k];
    const lead=on(a,foot,.039),lip=on(c,foot,.039);
    face([lead,lip,on(c,lap),on(a,lap)],tone,0,value*[0,.814,1,1.071][k]);
    const step=j===1?.071:.013;
    face([lead,lip,on(c,foot,-step),on(a,foot,-step)],j===1?'252f37':'1e2933');
   }
   if(i>0){
    const end=foot-(j===1?.021:.004);
    for(let k=1;k<roll.length;k++){
     const a=roll[k-1],c=roll[k];
     const lead=on(a,end,.029),lip=on(c,end,.029);
     face([lead,lip,on(c,lap),on(a,lap)],k===1?'303e45':k===4?'26333e':'53606a',
      0,value*[0,.79,1.06,.91,.724][k]);
     if(j===1)face([lead,lip,on(c,end,-.059),on(a,end,-.059)],'394952');
     else if(k>1&&k<4)face([lead,lip,on(c,end,-.007),on(a,end,-.007)],'22313e');
    }
    if(j===1){
     const base=tile(x,end,.025);
     const rim=(a,r,d)=>[base[0]+r*cos(a),base[1]+r*sin(a),base[2]+d];
     for(let k=0;k<8;k++){
      const a=k*PI/4,c=(k+1)*PI/4;
      face([rim(a,.111,.021),rim(c,.111,.021),rim(c,.052,.004),rim(a,.052,.004)],'536169');
      face([rim(a,.052,.004),rim(c,.052,.004),base],'1d2b35');
     }
    }
   }
  }
  const fascia=(v,h)=>[tile(x,v,h),tile(next,v,h)];
  const strip=(v,h,z,r,c)=>face([...fascia(v,h),...fascia(z,r).reverse()],c);
  strip(.004,-.058,.004,-.186,'473227');
  strip(.003,-.186,.003,-.214,'946a3f');
  strip(.003,-.215,.193,-.22,'382925');
  strip(.58,.252,.536,.035,'303c44');
  strip(.58,.252,.623,.034,'24333b');
  beam(tile(x,.58,.273),tile(next,.58,.273),.211,.123,i%5?'51626a':'495a62');
  if(i%2===0){
   const m=(x+next)*.5;
   beam(tile(m,.007,-.216),tile(m,.174,-.2),.129,.112,oak);
  }
 }
 // Raised ridge ends spring from the curved verge like a brushstroke.
 // One has a second backward turn, opposite the willow.
 for(const side of [0,1]){
  const dir=side*2-1;
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],c=rows[j];
   beam(tile(side,a,.035),tile(side,c,.035),.193,.238,'2f404a');
   face([tile(side,a,.164),tile(side,c,.164),tile(side-.008*dir,c,.096),tile(side-.008*dir,a,.096)],'5e6970');
  }
  const [x,y,z]=tile(side,.58,.153);
  const curve=[[-1.42,-.389,.054],[-.917,-.158,.174],[-.51,.008,.242],
   [-.108,.216,.306],[.173,.427,.263],[.326,.677,.174],
   [.374,.889+.161*side,.075],[.301,1.009+.157*side,.011]];
  const point=([u,v,r],a)=>[x+dir*(u-r*sin(a)*.46),y+v+r*sin(a),z+r*cos(a)*.947];
  for(let i=1;i<curve.length;i++){
   const p=curve[i-1],q=curve[i];
   for(let j=0;j<7;j++){
    const a=2*PI*j/7,c=2*PI*(j+1)/7;
    face([point(p,a),point(q,a),point(q,c),point(p,c)],
     j===1?'69747b':j===2?'485762':j===0?'384955':'22333d');
   }
   face([point(p,.293),point(q,.293),point(q,.483),point(p,.483)],'8f8163');
  }
  const tip=tile(side,.004,.005);
  beam([x-dir*.49,y-.147,z+.274],[x+.101*dir,y+.144,z],.242,.193,ink);
  beam(tip,[tip[0]+dir*.153,tip[1]+.216,tip[2]+.097],.143,.138,'445763');
  if(side)beam(point(curve[4],2.35),point(curve[2],1.22),.112,.164,'37454e');
 }
}

// Keep the centre of the gallery open behind the player. Slatted side
// bays hold the ledge, the receiving window and the paper boat bench.
function gallery({beam,face}){
 const rail=frame(.22,0,-4.341,.011);
 for(const [lo,hi] of [[-5.434,-2.494],[-.504,5.519]]){
  const a=rail(lo,.77,.012),b=rail(hi,.77,.012);
  beam(a,b,.858,.21,'5d4535');
  beam(rail(lo,.769,.455),rail(hi,.769,.455),.071,.063,'ae8052');
  beam(rail(lo,.614,.151),rail(hi,.614,.151),.332,.141,'352c28');
  for(const x of [lo,hi]){
   beam(rail(x,.088,-.104),rail(x,3.201,-.104),.194,.212,'543a2d');
   beam(rail(x,.155,-.128),rail(x,.651,.373),.126,.115,'705139');
  }
  const n=Math.round((hi-lo)/.487);
  for(let i=0;i<n;i++){
   const x=lo+(hi-lo)*i/n,w=(hi-lo)/n;
   const at=(u,v)=>rail(x+u*w,v,-.173);
   face([at(0,.137),at(.99,.137),at(.99,3.171),at(0,3.171)],
    ['453832','4b3930','554335','403637'][i%4]);
   if(i%3===1)beam(rail(x,.21,-.108),rail(x,3.204,-.108),.119,.123,'372c27');
   if(hi>0&&i>6&&i%2)beam(rail(x,.909,-.112),rail(x,2.995,-.112),.072,.096,'775943');
  }
  for(const h of [.184,.952,2.751])
   beam(rail(lo,h,-.041),rail(hi,h,-.041),.091,.099,'634732');
 }
 // The receiving frame faces the road. Return rails and paper lattice
 // join it to the pillar without crossing the face of the arriving sheet.
 const {desk:[x,z],yaw}=springPaperStations.archive,at=frame(x,0,z,-yaw);
 for(const [h,w] of [[.398,.174],[1.984,.123]]){
  beam(at(-.728,h,-.04),[-5.222,h,-3.945],w,.111,'5b3f2f');
  beam(at(.728,h,-.04),rail(-3.658,h,.016),w,.113,'604434');
 }
 for(const s of [-1,1]){
  beam(at(s*.695,.302,-.217),at(s*.695,2.031,-.221),.168,.15,'604334');
  beam(at(s*.684,.491,-.176),at(s*.684,1.999,-.176),.107,.093,'77553e');
 }
 face([at(-.718,.415,-.281),at(.718,.415,-.281),at(.718,2.058,-.281),at(-.718,2.058,-.281)],'354342');
 for(const u of [-.472,-.302,.304,.477])
  beam(at(u,.462,-.163),at(u,2.013,-.163),.059,.052,'805d3b');
 for(const h of [.786,.968,1.512,1.813])
  beam(at(-.67,h,-.149),at(.67,h,-.149),.047,.059,'745237');
 beam(at(-.838,.536,.026),at(.838,.536,.026),.349,.068,'956c42');
 beam(at(-.748,2.08,-.18),at(.748,2.08,-.18),.31,.132,'573b2a');
 // A stack of stitched packets set against the shadowed right return.
 for(let i=0;i<4;i++){
  const x=1.871+.084*cos(i*3.7),y=.918+i*.088;
  beam(rail(x,y,-.031),rail(x+.73,y,.014),.492,.084,i===3?'817557':'958d76');
 }
 beam(rail(2.354,1.242,-.279),rail(2.287,1.242,.261),.079,.038,'83412e');
}

export function paperEaves(b){
 const kit=carpentry(b),{beam,lathe,cord}=kit;
 clayRoof(kit);
 gallery(kit);
 for(const [x,z] of paperCourtyard){
  if(z>0)continue;
  if(x>0)foldingBench(kit,x,z);
  const at=frame(x,0,z);
  lathe(at,[[.68,.238],[.84,.214,'3b342d'],[2.98,.186,timber],[3.06,.229,brass],
   [3.22,.242,oak],[3.37,.278,ink],[3.88,.223,oak]],12);
  for(const sign of [-1,1]){
   beam(at(0,2.22,0),at(sign*1.12,3.25,0),.132,.151,oak);
   beam(at(sign*.47,2.64,-.012),at(sign*.48,3.28,-.012),.126,.086,'765034');
   beam(at(0,3.45,0),at(sign*1.05,3.68,-.23),.272,.231,'644331');
   beam(at(sign*.31,3.41,-.19),at(sign*.77,3.594,-.39),.123,.139,'96734d');
  }
  beam(at(0,3.15,-.55),at(0,3.15,.56),.282,.246,oak);
  beam(at(0,3.27,-.82),at(0,3.27,.73),.211,.182,jade);
  beam(at(0,2.85,0),at(0,4.81,-2.78),.201,.232,'594235');
 }
 const cross=frame(.22,0,-3.922,.011);
 for(const [h,w,thick,tone] of [[3.22,.3,.26,ink],[3.32,.329,.045,brass],[3.49,.328,.267,oak]]){
  beam(cross(-6.69,h,0),cross(6.756,h,0),w,thick,tone);
 }
 // The bowed hemp rope continues all the way to the pegs.
 cord(cross(-5.36,3.05,.147),cross(5.44,3.07,.147),.316,.039,'b09c76',22);
 for(const a of [-4.69,4.49]){
  const hook=cross(a,3.09,.141);
  beam(hook,cross(a,2.32,.141),.06,.059,brass);
  const at=frame(...cross(a,2.2,.141));
  lathe(at,[[-.464,.137],[-.413,.197,ink],[-.375,.192,brass],[-.31,.262,'9e633d'],
   [-.091,.294,['cd9855','ae8052'],.214],[.108,.237,'c5925a',.174],
   [.144,.183,'b07242'],[.187,.164,ink],[.217,.127,brass]],10);
  for(let j=0;j<5;j++){
   const p=j*PI*.4,edge=(h,r)=>at(cos(p)*r,h,sin(p)*r);
   beam(edge(-.371,.194),edge(-.091,.279),.019,.022,'7b4d31');
   beam(edge(-.091,.279),edge(.161,.19),.019,.022,'7b4d31');
  }
  beam(at(0,-.431,0),at(.032,-.574,0),.041,.047,'783728');
 }
}
