import {carpentry,frame,interp} from './festival-joinery.js';

const {sin,cos,PI}=Math;

// Four points punched out of a continuous sheet of tarnished brass.
// The lower ray is longer, matching the little pool of light on the sand.
function punched(face,at,metal,inside,glow){
 const hole=[[0,-.718],[.176,-.169],[.791,0],[.162,.144],[0,.913],[-.14,.164],[-.831,0],[-.153,-.16]];
 const hem=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  const here=(k,d)=>at(...hole[k],d);
  face([at(...hem[i],0),at(...hem[j],0),here(j,0),here(i,0)],metal,0,.93+.068*cos(i*1.78));
  face([here(i,0),here(j,0),here(j,-.049),here(i,-.049)],i%2?'a37841':'715435');
  face([at(0,0,-.049),here(i,-.049),here(j,-.049)],inside,glow);
 }
}

// The lantern washed up on its side, tapering into the bay rather than
// standing on a second platform. The torn left lip sits below high tide.
export function fallenShell(b){
 const {face,beam,cord}=carpentry(b);
 const axis=frame(-16.146,-.611,-7.43,-.497);
 const at=(x,h,r)=>axis(x,h+.149*x,r);
 const panel=(u,k,bias=0)=>{
  const a=k*PI/5-.444;
  const r=2.492+.151*cos(1.164*u)-.049*u*u+bias;
  const dent=1-(u<-.6?.112*(-u-.6):0);
  return at(u,r*cos(a)*dent,r*sin(a));
 };
 const band=(u,v,k,c,lit=0)=>face([panel(u,k,.043),panel(v,k,.043),panel(v,k+1,.043),panel(u,k+1,.043)],c,lit);
 const palette=['66533b','575a48','4c4e42','404043','504236','6c5541','685640','886944','5b695c','648577'];
 for(let k=-2;k<=4;k++){
  const edge=k===1?-3.57:k===2?-2.753:-3.118+.21*sin(3.47*k);
  const spans=[edge,-.863,1.542,3.154];
  for(let i=0;i<3;i++){
   const u=spans[i],v=spans[i+1],c=palette[(12+k+i*2)%10];
   if((i===0&&k===1)||(i===2&&k===3))continue;
   const p=(x,y,d)=>interp(interp(panel(u,k,d),panel(v,k,d),.5+.5*x),
    interp(panel(u,k+1,d),panel(v,k+1,d),.5+.5*x),.5+.5*y);
   if(i===1&&k===1||i===0&&k===0||i===2&&k===2)
    punched(face,p,'57766b',i===1?'b78c4d':'453426',i===1?.103:0);
   else{
    face([p(-1,-1,0),p(1,-1,0),p(1,1,0),p(-1,1,0)],c);
    if(i===1||k===2){
     face([p(-1,-.917,.02),p(1,-.917,.02),p(1,-.84,.02),p(-1,-.84,.02)],'ae8750');
    }
   }
   beam(panel(u,k,.034),panel(v,k,.034),.13,.104,'453a2f');
   beam(panel(u,k,.083),panel(v,k,.083),.046,.073,'a27541');
  }
  const end=k===0?-.77:edge;
  band(2.841,3.211,k,'946b42');band(2.913,3.037,k,'bc945c',.021);
  band(-.96,-.799,k,'70543a');band(1.433,1.589,k,'765431');
  if(k!==1)band(end-.028,end+.221,k,'826643');
  // The far cap remains attached to the spout. Its edge has a real
  // thickness so it reads against the water from the other shore.
  const shoulder=(j,d)=>at(3.841,cos(j*PI/5-.444)*d,sin(j*PI/5-.444)*d);
  face([panel(3.214,k),panel(3.214,k+1),shoulder(k+1,.913),shoulder(k,.913)],k%2?'54402d':'645138');
  face([shoulder(k,.913),shoulder(k+1,.913),at(3.914,0,0)],'3d3024');
 }
 // Broken side: the shade is peeled away from the hoop and caught in
 // the sand. The tether drains into the shallows instead of crossing a path.
 const left=panel(-3.051,1),right=panel(-.893,1);
 const a=at(-3.592,1.661,1.939),bent=at(-1.731,1.821,1.557),tip=at(-3.591,.657,2.404);
 face([left,right,bent,a],'675333');
 face([a,bent,at(-2.754,.813,2.277),tip],'977246');
 beam(a,bent,.137,.131,'bb944f');beam(tip,a,.086,.096,'ac8553');
 beam(panel(-3.005,1),at(-3.574,-.45,1.681),.144,.179,'51372b');
 face([panel(-3.052,0),left,panel(-3.249,2),at(-3.151,-.89,-1.264)],'393731');
 cord(a,at(-4.153,-.65,2.829),.314,.069,'4f4031');
 const strand=cord(panel(2.917,2,.097),at(-.728,.096,3.031),.438,.103,'584636');
 cord(strand(.972),at(-2.118,-.952,3.862),.283,.082,'55422c');
 // A crumpled iron crown and the broken carrying bail are still hooked
 // through the end of the casing. Their lowest points have gone under.
 const neck=(w,h,p)=>at(-w,h+.736,p);
 const {lathe}=carpentry(b);
 lathe((u,h,v)=>neck(h,v,u),[[3.026,1.432],[3.163,1.536,'685334'],[3.247,1.461,'bb9157'],
  [3.681,.762,'494231'],[3.819,.796,'966936'],[3.894,.595,'c7a15e'],[4.021,.543,'413224']],10);
 const handle=t=>neck(3.958+1.148*sin(t),.476*sin(t)+.193*cos(t),1.092*cos(t));
 for(let i=0;i<14;i++){
  const r=handle(i*PI/14),q=handle((i+1)*PI/14);
  beam(r,q,.129,.118,'907347');
 }
 for(const sign of [-1,1])beam(neck(3.427,.12,sign*.829),handle(sign===1?0:PI),.19,.157,'6d5232');
 for(const [u,r] of [[-.843,.134],[1.526,.09]]){
  for(let k=0;k<3;k++){
   const edge=j=>panel(u,j,.092);
   beam(edge(k),edge(k+1),r,.09,'946c3c');
  }
 }
}

function stone(b,x,z,r,i){
 const {face,beam}=carpentry(b),at=frame(x,0,z,i===2?.517:-.332);
 const p=(n,k)=>{
  const a=n*PI/5,chip=.5+.5*cos(2.174*n+i*6.07);
  const size=r*[.997,.933,.745,.368][k]*(.911+.076*chip);
  return at(size*cos(a),[-.076,.263,.496+.216*chip,.752+.12*chip][k],size*sin(a));
 };
 for(let n=0;n<10;n++){
  for(let k=1;k<=3;k++)face([p(n,k-1),p((n+1)%10,k-1),p((n+1)%10,k),p(n,k)],
   ['413935','514539',n%3?'796448':'665744'][k-1]);
  face([p(n,3),p((n+1)%10,3),at(0,.859,0)],'73624e');
 }
 if(i===1){
  // One ballast still grips its loose winding. The other took the
  // torn clamp with it, without raising either above the hero's waist.
  for(const x of [-.203,.034]){
   const line=[at(x,.074,-.724),at(x,.661,-.528),at(x,.886,-.252),at(x,.903,.193),at(x,.717,.487),at(x,.077,.721)];
   for(let j=1;j<line.length;j++)beam(line[j-1],line[j],.089,.079,'ae905e');
  }
 }else{
  beam(at(-.26,.83,.02),at(.274,.83,.02),.48,.152,'413832');
  beam(at(-.293,.948,-.15),at(.327,.948,-.15),.089,.119,'997445');
  beam(at(-.293,.948,.164),at(.196,.948,.164),.116,.153,'927145');
  beam(at(-.31,.814,.257),at(-.549,.353,.478),.117,.11,'b08e59');
 }
}
export function lampRocks(b,o){
 const {lathe,beam}=carpentry(b);
 const [x,z,r]=o.props[0],at=frame(x,0,z,.147);
 lathe(at,[[-.06,r],[.103,r,'534434'],[.369,.637,'756250'],[.443,.588,'947046'],
  [.488,.556,'be975a'],[.534,.436,'54402c'],[.731,.243,'775239'],[.826,.142,'5c4334']],9);
 for(const k of [-1,1])beam(at(.477*k,.41,0),at(k*.566,.083,.469),.113,.112,'61442f');
 for(let i=1;i<o.props.length;i++)stone(b,...o.props[i].slice(0,3),i);
}

export function lampShade(b){
 const {face,beam,lathe}=carpentry(b);
 const at=(x,h,z)=>[x,-z,h];
 lathe(at,[[-.536,.137],[-.396,.248,'80573b'],[-.332,.413,'ac8355'],
  [-.235,.427,'776146'],[.168,.483,['4a6258','516b61','354940']],[.273,.521,'765834'],
  [.334,.467,'bd9553'],[.344,.394,'493425']],8,PI/8);
 punched(face,(u,v,k)=>[.269*u,-.269*v,.382+k*.6],'4a4337','ffe0a1',.63);
 beam([-.218,.367,-.289],[-.217,.526,-.073],.066,.074,'82613d');
 beam([-.217,.526,-.073],[.182,.526,-.073],.074,.074,'987950');
 beam([.182,.526,-.073],[.182,.347,.105],.069,.067,'84552f');
}

export function lampNote(b,o,note){
 const {face,beam}=carpentry(b),at=frame(note.x-o.x,.052,note.y-o.y,.264);
 beam(at(-.398,.014,0),at(.371,.014,0),.519,.072,'625139');
 face([at(-.421,.121,-.304),at(.249,.092,-.304),at(.278,.093,.326),at(-.439,.117,.307)],'ebdaaa',.213);
 face([at(.249,.092,-.304),at(.383,.189,-.31),at(.389,.167,.309),at(.278,.093,.326)],'d6bb85',.127);
 const mark=(x,y)=>at(-.098+x,.139,y);
 const corners=[[.207,0],[.042,.046],[0,.214],[-.032,.057],[-.212,0],[-.033,-.069],[0,-.216],[.044,-.042]];
 for(let i=0;i<8;i++)face([mark(0,0),mark(...corners[i]),mark(...corners[(i+1)%8])],'5a5638');
 beam(at(.146,.149,.159),at(.218,.149,.159),.082,.038,'ac4a32');
}
