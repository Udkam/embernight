import {pigments} from '../shore-pigment.js';
import {ebbEstuarySurface} from './depth.js';
import {lockAt,lockBounds} from './lock-layout.js';

// Cast iron, oil-dark timber and rough stone share the same tide mark.
// Keep the low shore readable when the blue reflection reaches the court.
// Existing light, contact shadows and both camera cutaways are preserved.
const dock=`
 vec2 dike=world.xz-vec2(${lockAt[0]}.,${lockAt[1]});
 float depth=world.y-(${ebbEstuarySurface});
 float moss=grit(world.xz*.694+coarse*.367);
 float salt=smoothstep(.11,.736,depth+.312*(moss-.5));
 float grain=grit(dry*vec2(1.14,5.74)+.26*coarse);
 float dryRock=.87+.183*coarse+.087*(fine-.5)+.09*(grain-.5);
 float dawn=.55+.17*max(k,u)+.257*h;
 vec3 hearth=vec3(.894,.929,.98)+vec3(.486,.237,.098)*warm+vec3(.061,.172,.184)*cold;
 vec3 pigment=base*dryRock;
`;
const cast=`
 bool fibre=base.r>base.b*1.19;
 vec2 g=abs(n.y)>.65?dike:vec2(.771*(dike.x+dike.y),world.y*.897);
 pigment=rubbed(pigment,g,fibre,fibre?.742:.581);
 pigment*=mix(vec3(.38,.594,.61),vec3(1.),salt);
 float tide=1.-smoothstep(.031,.12,abs(depth-.413+.193*(moss-.54)));
 pigment+=vec3(.066,.071,.053)*tide;
 c=pigment*hearth*dawn+vec3(.052,.073,.076)*rim+.115*glint;
 c+=vec3(.483,.321,.161)*glow;
`;
const slab=`
 float middle=1.-smoothstep(.55,1.24,abs(dike.y));
 float lengthwise=1.-smoothstep(8.68,11.71,abs(dike.x));
 float bank=1.-smoothstep(7.42,${lockBounds[1]},abs(dike.y));
 float run=lengthwise*bank;
 vec2 v0=vec2(dike.x+.092*dike.y,dike.y)+.093*(moss-.53);
 v0.y+=.13*sin(v0.x*.591)+.084*cos(v0.x*.773+v0.y);
 float row=floor(v0.y/1.361);
 vec2 joint=vec2(v0.x/(1.343+.934*hash(vec2(row,.816)))+.64*row,v0.y/1.361);
 vec2 cut=(.5-abs(fract(joint)-.5))*vec2(1.92,1.361);
 float wear=min(cut.x,cut.y);
 float saltEdge=1.-smoothstep(.013,.044,wear);
 float jointHue=hash(floor(joint));
 float flecks=smoothstep(.53,.818,moss+.172*grain);
 // The end of a pair of long scours broadens towards the iron grates.
 float stream=abs(abs(dike.x-.13*dike.y-.17*(coarse-.49))-2.1);
 float cup=smoothstep(-1.3,1.86,-dike.y-6.62);
 float sheen=1.-smoothstep(.023,.625+.399*cup,stream+.21*grain);
 float wet=clamp(.332*run*(1.-middle)+cup*.41+.24*sheen+.308*(moss-.37),0.,1.);
 vec3 gritStone=mix(vec3(.254,.231,.172),vec3(.451,.393,.301),.168+.349*jointHue+.274*flecks);
 vec3 wetBed=mix(vec3(.116,.179,.178),vec3(.242,.291,.264),.23*jointHue+.5*coarse);
 vec3 face=mix(gritStone,wetBed,wet);
 face*=dryRock*(1.-.288*saltEdge-.082*(1.-smoothstep(.024,.119,wear)));
 float beamDust=grit(vec2(.414*dike.y,.469*dike.x)+.34*grain);
 float silk=grit(vec2(dike.x*.93,dike.y*3.34)+.41*coarse);
 float glitter=smoothstep(.55,.87,silk+.091*grain);
 float sideGlow=smoothstep(-11.,12.,dike.x);
 float spot=abs(dike.y+.488*(dike.x-7.8)+2.31);
 float window=1.-smoothstep(.963,3.427,spot+.59*(beamDust-.43));
 float torn=1.-smoothstep(.022,.244,abs(spot-.83));
 float sliver=(window-.49*torn)*sideGlow;
 float darkness=1.-.413*smoothstep(6.76,11.39,-dike.y-.46*grain);
 darkness*=1.-.345*smoothstep(8.68,14.,abs(dike.x)+.28*moss);
 float underPress=length((dike-vec2(5.01,-7.38))*vec2(.72,1.15));
 float nearGear=length((dike-vec2(8.897,2.362))*vec2(.711,1.14));
 float westBed=length((dike-vec2(-10.07,-1.68))*vec2(.67,1.));
 float haulBed=length((dike-vec2(-6.09,8.026))*vec2(.771,1.));
 float contact=min(min(nearGear,underPress),min(westBed,haulBed));
 float ledger=length((dike-vec2(.36,6.22))*vec2(.568,1.152));
 darkness*=.28+.72*smoothstep(.318,1.51,min(ledger,contact));
 c=rubbed(face,dike,false,.894)*hearth*(dawn+.072);
 c+=(vec3(.121,.193,.218)*glitter+.068)*wet*wet;
 c+=vec3(.286,.173,.073)*sliver*(.61+.294*beamDust+.77*wet*glitter);
 c*=darkness;
 c+=vec3(.078,.051,.021)*(1.-smoothstep(1.,4.45,ledger));
`;

const approach=`
 // Only the cap gets broad treads. The underwater facing is the same
 // stained masonry, seen differently as the low walk emerges.
 vec2 bank=world.xz-vec2(372.23,161.88);
 vec2 turn=normalize(mix(vec2(.962,-.271),vec2(.289,-.958),smoothstep(-13.,-1.,bank.x-.116*bank.y)));
 vec2 grainAxis=vec2(dot(turn,bank),dot(turn,vec2(-bank.y,bank.x)));
 float land=smoothstep(-.32,.394,world.y+.211*coarse);
 float heel=1.-smoothstep(346.,357.,world.x);
 float track=mod(grainAxis.x-.132*grainAxis.y,1.238);
 float bed=min(track,1.238-track)+.033*(grain-.5);
 float wear=(1.-smoothstep(.009,.072,bed))*(1.-.71*heel);
 vec3 ground=mix(vec3(.258,.243,.184),vec3(.414,.339,.238),land);
 ground=mix(ground,vec3(.342,.261,.181),heel);
 ground=rubbed(ground,grainAxis,heel>.69,.917);
 float lipLight=1.-smoothstep(1.4,6.93,length((bank-vec2(-.156,-.71))*vec2(1.12,.61)));
 c=ground*hearth*(.752+.303*h+.049*k)*dryRock*(1.-.33*wear);
 c+=vec3(.059,.042,.017)*lipLight*moss;
`;
const pad=`
 // Salt clings to the arris. A broad shadow runs back into the chipped,
 // warmer middle of the stone. It clears only on the actual wet side.
 float vein=grit(dike*vec2(3.86,.819)+.64*coarse);
 float crust=smoothstep(.53,.804,moss+.193*grain+.096*vein);
 float pinch=1.-smoothstep(.016,.033,abs(vein-.627));
 vec3 crystal=mix(base*vec3(.721,.737,.789),base*vec3(.878,.932,.981),crust);
 float saltTop=smoothstep(.079,.134,world.y);
 float lip=1.-smoothstep(.009,.042,abs(world.y-.084));
 crystal*=.628+.337*saltTop+.148*coarse+.131*grain-.097*pinch;
 c=rubbed(crystal,dike,false,.579)*hearth*dawn;
 c+=vec3(.226,.176,.119)*lip;
 c+=vec3(.196,.214,.173)*lockSalt.z*step(.02,dike.y*lockSalt.y)*(.54+.42*crust);
`;
const gear=`
 float upper=smoothstep(-.53,.32,world.y);
 float copper=smoothstep(.026,.137,base.r-base.b);
 vec3 foot=mix(vec3(.149,.152,.117),vec3(.241,.204,.15),coarse);
 pigment=mix(foot,mix(vec3(.196,.196,.142),vec3(.496,.352,.182),copper),upper);
 c=rubbed(pigment,world.xz,false,.461)*hearth*dawn*(.851+.243*grain);
 c+=upper*(.057*glint+vec3(.164,.122,.069)*rim);
`;
export function lockFinish(material,type='iron'){
 material.uniforms.printGain={value:0};
 pigments(material);
 const mark='if(wick.w>.001)';
 if(!material.fragmentShader?.includes(mark))return material;
 if(type==='pad'){
  material.uniforms.lockSalt={value:[0,0,0]};
  material.fragmentShader='uniform vec3 lockSalt;\n'+material.fragmentShader;
 }
 const skin=type==='pad'?pad:type==='gear'?gear:type==='floor'?slab:type==='approach'?approach:cast;
 material.fragmentShader=material.fragmentShader.replace(mark,'{'+dock+skin+'}'+mark);
 return material;
}
