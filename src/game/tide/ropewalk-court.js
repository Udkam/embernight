import {carpentry,frame} from '../ebb/festival-joinery.js';

const {cos,sin,PI}=Math;
function revet(b,p,y,r=.103,fall=()=>0){
 const {face}=carpentry(b);
 const middle=p.reduce(([a,c],[x,z])=>[a+x/p.length,c+z/p.length],[0,0]);
 let ring;
 for(const [h,d,c] of [[-5.52,.062],[-3.781,.034,'344039'],[y-.491,0,'4b5145'],[y-.185,-.008,'534d40'],[y-.139,.018,'857156'],[y,.014,'645742']]){
  const top=p.map(([x,z],i)=>[x+(x-middle[0])*d,h+r*sin(i*3.74)-fall(x,z)*Math.max(0,1+h*.22),z+(z-middle[1])*d]);
  if(ring)for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length;
   face([ring[i],ring[j],top[j],top[i]],c,0,.875+.086*sin(i*4.43));
  }
  ring=top;
 }
 for(let i=0;i<p.length;i++)face([ring[i],ring[(i+1)%p.length],[middle[0],y,middle[1]]],'564b40');
}

// Back to back with the steam box, the drying house looks into the
// sheltered triangular reach. Its low rear roof clears the forest stairs.
function cordHouse(b){
 const {beam,face,cord}=carpentry(b);
 const wall=frame(-23.897,0,34.697,.092);
 const at=(u,h,v)=>wall(u*.637,h,v);
 revet(b,[[-25.51,31.98],[-23.68,27.11],[-21.8,27.97],[-22.127,31.254],[-21.91,34.84],
  [-21.76,36.82],[-21.82,38.993],[-22.57,38.04],[-24.53,36.51],[-25.901,34.68]],-.622,.159,
  (x,z)=>Math.max(0,z-35.715)*(.901+.412*cos(x*1.542)));
 // The rear sill sits on two masonry shoulders. Space beneath the front
 // door is the berth for a loaded lighter, not a second walkable edge.
 beam(at(-2.69,-.527,-1.16),at(2.33,-.527,-1.16),3.03,1.241,'444033');
 beam(at(-2.691,.024,-.317),at(2.33,.024,-.317),2.183,.286,'533c28');
 beam(at(-2.855,.191,1.35),at(2.721,.191,1.35),1.497,.304,'574333');
 beam(at(-2.926,.21,2.121),at(2.68,.21,2.121),.157,.334,'8a5c37');
 beam(at(-2.67,1.661,-1.51),at(2.34,1.661,-1.51),.277,2.872,'403328');
 beam(at(-2.64,1.941,-.225),at(2.33,1.941,-.225),.097,3.532,'3b2b22');
 for(const [u,v] of [[-2.74,-1.447],[1.42,2.42]]){
  beam(at(u,2.011,1.05),at(v,2.011,1.05),.242,3.382,'57422f');
  for(let j=0;j<3;j++){
   const x=u+.215+(v-u)*.262*j;
   face([at(x,1.216,1.18),at(x+.21,1.216,1.18),at(x+.21,2.218,1.18),at(x,2.218,1.18)],
    u>0?'735335':'c99454',u>0?.034:.233);
  }
  beam(at(u,1.638,1.198),at(v,1.638,1.198),.056,.072,'533625');
 }
 for(const u of [-2.73,-1.47,1.397,2.411]){
  beam(at(u,-3.01,1.284),at(u,4.211,1.284),.198,.201,'61432e');
  beam(at(u,-.856,1.289),at(u,.198,2.019),.192,.246,'845837');
  beam(at(u,2.603,1.291),at(u,3.865,1.656),.16,.163,'96663b');
 }
 // Splice table. The tool and the forearms have a common moving shoe.
 beam(at(-1.447,.89,1.037),at(1.456,.89,1.037),.639,.18,'805333');
 beam(at(-1.461,.573,1.213),at(1.44,.573,1.213),.131,.59,'543522');
 beam(at(-1.477,.992,1.363),at(1.463,.992,1.363),.073,.111,'c88748');
 beam(at(-1.32,1.913,-.151),at(1.317,1.913,-.151),.128,1.812,'d49349',.417);
 for(const x of [-1.211,-.73,.813,1.083])
  beam(at(x,.989,-.066),at(x,2.533,-.066),.094,.058,'633925');
 beam(at(-2.911,3.748,1.313),at(2.648,3.748,1.313),.337,.423,'71462c');
 // The whole building faces south. Pitch changes toward the slip where
 // the strings hang, then turns up into a drip edge over the near wall.
 const roof=(t,k)=>at(-3.175+(k===0?5.582:6.105)*t,[1.727,2.736,3.968,4.762,4.071,4.069][k]+.247*(2*t-1)**6,
  [-3.106,-1.787,-.482,.639,1.429,1.784][k]);
 for(let i=0;i<12;i++){
  const u=i/12,v=(i+1)/12;
  for(let k=0;k<5;k++){
   face([roof(u,k),roof(v,k),roof(v,k+1),roof(u,k+1)],['3b453e','42483c','36443e'][i%3]);
   if(i%3===0||i===11)beam(roof(u,k),roof(u,k+1),.111,.096,'565742');
  }
  for(const n of [0,3,5])beam(roof(u,n),roof(v,n),.236,.177,n===5?'91613c':'484834');
 }
 // Tarred hemp unwinds from a hanging hank under the eave. The low end
 // enters the wet storey, while the dry end is actually fed onto the table.
 const peg=at(-2.32,2.754,1.605);
 beam(at(-2.32,2.75,1.05),at(-2.32,2.75,1.808),.11,.147,'c39256');
 for(let i=0;i<7;i++){
  let last;
  for(let j=0;j<=17;j++){
   const a=j*2*PI/17;
   const h=.982+.057*sin(i*3.11);
   const p=at(-2.305+i*.025+(.082+.026*i)*sin(a)+.06*sin(a*2),peg[1]+h*(cos(a)-1),1.431+.093*cos(a)+.061*i);
   if(last)beam(last,p,.065,.072,['7e532f','a87c45','c8a063'][i%3]);
   last=p;
  }
 }
 for(let j=0;j<3;j++){
  const left=at(-1.309,1.045,1.002+j*.119),right=at(1.386,1.045,.998+j*.119);
  cord(at(-2.06,1.23,1.691+j*.056),left,.166,.053,'a87e4e',5);
  beam(left,right,.052,.055,'d0a463');
  const cheek=at(1.303+j*.112,.327,2.212),tail=at(1.571+j*.103,-2.973,2.563+j*.068);
  cord(right,cheek,.081,.054,'b28c4d',5);
  cord(cheek,tail,.118,.064,'886739',6);
 }
 return at;
}

// The low salt shed faces the original high drying terrace to the south.
// One patch is being retted; the last, split part of the same net drains
// through the open bay. The three upright practice grids are gone.
function netCellar(b){
 const {beam,face,cord}=carpentry(b);
 revet(b,[[-20.88,45.05],[-19.38,42.876],[-16.965,41.529],[-16.31,43.573],[-15.467,45.28],
   [-15.456,50.371],[-16.927,52.904],[-19.719,53.269],[-20.817,51.156]],-.924);
 const at=frame(-18.637,-.716,48.938,-.211);
 for(const d of [-1,1]){
  beam(at(-1.78,.14,d*1.913),at(1.788,.14,d*1.913),.334,.287,'533c29');
  beam(at(-1.945,2.247,d*1.984),at(2.02,2.247,d*1.984),.243,.366,'705135');
  for(const u of [-1.61,1.64])beam(at(u,-1.21,d*1.88),at(u,2.34,d*1.88),.266,.27,'493b2d');
 }
 beam(at(-1.652,.846,-1.039),at(1.62,.846,-1.039),1.917,1.828,'483d34');
 beam(at(-1.521,1.441,.013),at(1.486,1.441,.013),.107,.682,'b87f42',.238);
 for(const u of [-1.486,-.275,-.019,.237,.49,.972,1.39])
  beam(at(u,.938,.108),at(u,2.133,.108),.097,.163,'493223');
 for(const d of [-1,1]){
  const r=(u,j)=>at(u,[3.612,2.684,2.368,2.277][j]+.122*(u*.5)**6,d*[0,1.117,1.987,2.424][j]);
  for(let k=0;k<3;k++){
   face([r(-2,k),r(2,k),r(2,k+1),r(-2,k+1)],['4c5245','3e4a45','343d38'][k]);
   for(const u of [-2,1.991])beam(r(u,k),r(u,k+1),.121,.155,'85623d');
  }
  beam(r(-2.11,3),r(2.11,3),.218,.182,'674630');
 }
 beam(at(-2.13,3.622,0),at(2.151,3.622,0),.305,.176,'5d5241');
 const cordon=cord(at(-1.62,2.187,1.908),at(1.64,2.187,1.908),.341,.086,'ae8350');
 const net=(u,t)=>{
  const p=cordon(u*.882+.06);
  return [p[0]+.217*t+.109*t*sin(u*5.8),p[1]-t*(1.827+.132*sin(u*9.72)+.316*u),
   p[2]+.287*t+.241*t*t+.089*sin(u*26.3)];
 };
 for(let j=0;j<14;j++)for(let k=0;k<4;k++){
  if(j===8&&k>1||j===7&&k===3||j===13&&k>0)continue;
  const u=j/14,v=(j+1)/14,t=k/4,r=(k+1)/4;
  const a=net(u,t),c=net(u,r),d=net(v,t),z=net(v,r);
  if(j<6)face([a,c,z,d],j%2?'78644a':'9c7952',0,.757+.076*k);
  else {
   beam(a,z,.028,.029,'917955');beam(c,d,.031,.032,'7e6c50');
  }
  if(j%3===0||j===13)beam(a,c,.052,.049,'ad8853');
  if(k===3&&j!==13)beam(c,z,.061,.05,'856543');
 }
 for(let i=0;i<2;i++){
  const edge=net(.123+i*.156,1);
  cord(edge,at(-.484+i*.323,-1.64,2.941),.54,.071,'836038',5);
 }
}

// Lay the dry upper run across a low stepped plinth that meets the
// existing tenements. Nothing from the houses closes the actual towpath.
export function makeHouses(b){
 // There are two storeys along this bank. The low roof to the east is
 // below the adjoining shop window; it needs its own submerged setback.
 revet(b,[[-15.02,17.77],[-11.41,15.71],[-8.77,19.26],[-9.84,22.197],[-12.267,23.496],[-14.826,24.226]],-2.793);
 revet(b,[[-19.06,19.47],[-15.25,19.27],[-13.89,20.994],[-14.02,24.894],
  [-16.821,25.592],[-18.497,23.779]],-1.74);
 const post=cordHouse(b);
 netCellar(b);
 return post;
}

export function worker(b){
 const {beam,face,lathe}=carpentry(b);
 // Mounted in workspace coordinates. Local X follows the way the
 // plaiter draws his comb, Z is south, facing the returning boat.
 for(const d of [-1,1]){
  beam([d*.174,.191,.324],[d*.15,.987,.341],.263,.279,'3e3830');
  beam([d*.174,.234,.368],[d*.207,.234,.597],.219,.129,'2c2823');
 }
 lathe(frame(0,.707,.346),[[-.153,.381],[.116,.306,'505242'],[.425,.321,'595940'],[.781,.389,'70613d'],[.891,.203,'665032']],8);
 lathe(frame(0,1.45,.557),[[0,.134],[.191,.178,'ac7240'],[.328,.228,'d69b64',.126],
  [.483,.245,'dc9954',.173],[.542,.273,'523a2b'],[.64,.223,'36291f'],[.701,.098,'443328']],9);
 lathe(frame(-.104,2.121,.468),[[0,.103],[.147,.113,'563921'],[.196,.061,'60422c']],8);
 for(const d of [-1,1])beam([d*.058,1.84,.788],[d*.136,1.851,.762],.041,.028,'482d22');
 beam([-.212,1.798,.489],[.219,1.798,.463],.301,.114,'aa7948');
 for(const d of [-1,1]){
  const hand=[d*.202,1.253,1.043],elbow=[d*.448,1.313,.749];
  beam([d*.161,1.502,.391],elbow,.227,.213,d>0?'806942':'635039');
  beam(elbow,hand,.159,.146,d>0?'92744e':'765b36');
  beam([d*.329,1.281,.894],hand,.118,.137,'ca925f');
  beam(hand,[d*.205,1.245,1.239],.143,.116,'d6a26a');
 }
 beam([-.369,1.125,1.117],[.369,1.125,1.117],.425,.151,'563a21');
 beam([-.236,1.207,1.203],[.236,1.207,1.203],.082,.087,'b77934');
 face([[-.272,1.56,.657],[.131,1.253,.729],[.162,1.231,.718],[-.206,1.572,.666]],'cda962');
}
// Left-to-right working stroke in the same frame as the bench. There
// is no work meter, prompt or independent machine in this window.
export function ply(mesh,at){
 const [x,h,z]=at(0,0,0);
 mesh.position.set(x,h,z);mesh.rotation.y=-.092;
 const p=mesh.geometry.attributes.position,rest=p.array.slice();
 let before=0;
 return position=>{
  if(position===before)return;
  before=position;
  for(let i=0;i<rest.length;i+=3){
   const y=rest[i+1],u=rest[i+2];
   const stand=Math.min(1,Math.max(0,(y-.28)/.889));
   const hand=y>1.62?0:Math.min(1,Math.max(0,(u-.594)/.299));
   p.array[i]=rest[i]+position*stand*(.44+.56*hand);
   p.array[i+1]=y-.066*position*stand*(1-hand);
  }
  p.needsUpdate=true;
 };
}
