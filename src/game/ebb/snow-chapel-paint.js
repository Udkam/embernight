import {pigments} from '../shore-pigment.js';

// The hall and the cut share one ice sheet. Only active collision
// refuges warm the slate, including the moving ones in the first verse.
const ice=`
 vec2 hall=world.xz-vec2(323.,134.);
 vec2 icegrain=vec2(hall.x*.74-hall.y*.33,hall.y*.87+hall.x*.13);
 float windrow=grit(icegrain*vec2(.234,.61)+coarse*.31);
 float slush=grit(icegrain*vec2(.497,1.39)+grit(icegrain*.26)*.61);
 float gust=grit(icegrain*vec2(1.79,5.47)+.59*slush);
 float drift=windrow*1.48+.81*slush+.29*gust-1.291;
 float silt=smoothstep(.39,.91,slush+.15*gust);
 float inlet=smoothstep(11.41,13.98,-hall.y);

 // The long boat timbers end against laid slate. The endgrain and the
 // mortar joints disappear under the same broken sheet of frozen water.
 vec2 plank=vec2(hall.x/.657+.5,0.);
 plank.y=hall.y/5.77+hash(vec2(floor(plank.x),7.8));
 float grain=hash(floor(plank));
 vec2 pline=(.5-abs(fract(plank)-.5))*vec2(.657,5.77);
 float lap=1.-smoothstep(.004,.037,min(pline.x,pline.y)+.013*(gust-.5));
 vec3 fir=rubbed(mix(vec3(.094,.09,.084),vec3(.204,.178,.14),grain),
  hall.yx+vec2(grain*.63,0.),true,.843);
 fir*=1.-.51*lap;
 vec2 row=vec2(0.,(hall.y+.041*gust)/1.04);
 row.x=(hall.x+.044*gust)/(1.77+.62*hash(vec2(4.,floor(row.y))))+hash(vec2(8.,floor(row.y)));
 vec2 grout=(.5-abs(fract(row)-.5))*vec2(2.,1.);
 float chink=1.-smoothstep(.006,.051,min(grout.x,grout.y));
 vec3 slate=rubbed(vec3(.122,.176,.183)*(.699+.409*hash(floor(row))),icegrain,false,.91);
 slate*=1.-.39*chink;
 float woodedge=abs(hall.x)-(6.899-.657*step(8.63+grain*.46,hall.y));
 vec3 underfoot=mix(fir,slate,smoothstep(-.019,.012,woodedge));
 // The old red binding has bled through the laths beneath the seats.
 float ribbon=abs(hall.x+.112*grit(hall*.94));
 float fray=(1.-smoothstep(1.94,2.07,ribbon+.17*gust))*(1.-smoothstep(3.1,10.2,hall.y+drift*3.93));
 underfoot=mix(underfoot,underfoot*vec3(1.63,.647,.631),fray*(.75+.146*slush));
 underfoot+=vec3(.146,.079,.018)*fray*(1.-smoothstep(.043,.089,abs(ribbon-1.738)))*silt;
 float glacial=smoothstep(.32,.74,slush*.68+gust*.19+windrow*.31);
 float rimIce=smoothstep(8.62,13.8,length(hall*vec2(.694,.97))+drift);
 float snow=smoothstep(.17,.86,drift+.62*rimIce+.329*inlet
   +.21*smoothstep(2.38,7.,abs(hall.x))-.198);
 float edgeCrack=abs(hall.x-5.62+hall.y*.72+.87*windrow+.68*slush);
 float crack=(1.-smoothstep(.012,.091,edgeCrack))*smoothstep(2.7,5.88,abs(hall.x));
 vec3 sheet=mix(vec3(.118,.239,.256),vec3(.247,.362,.364),silt);
 vec3 stain=mix(underfoot,sheet,.119+.293*glacial+.164*rimIce+.397*inlet);
 stain*=1.-.418*crack;
 vec3 frost=mix(vec3(.296,.409,.413),vec3(.619,.716,.702),.12+.493*slush+.339*gust);
 vec3 stoneFilm=mix(stain,frost,snow*(.741+.221*silt));
 float wornTread=grit(icegrain*vec2(.414,2.33)+.363*slush);
 float wash=inlet*(1.-smoothstep(-1.08,-.27,world.y));
 stoneFilm=mix(stoneFilm,vec3(.122,.223,.219)*(.782+.571*wornTread),wash*.77);
 vec2 rail=vec2(hall.x*.941+hall.y*.71,hall.y*.941-hall.x*.71);
 float trough=1.-smoothstep(.88,1.76,abs(rail.x-.39)+drift*.47);
 stoneFilm*=1.-inlet*trough*(.162+.31*wornTread);
 float sidelight=1.-smoothstep(1.7,6.4,abs(hall.x+.57*hall.y-3.)+.82*drift);
 float falloff=1.-.33*smoothstep(13.2,19.36,abs(hall.x))-.22*smoothstep(9.1,15.1,hall.y);
 vec2 intoLight=hall-vec2(.253,.21);
 vec2 tie=sign(intoLight)*vec2(5.6,6.26);
 if(tie.x>0.&&tie.y<0.)tie=vec2(6.287,-5.57);
 float anchor=1.-smoothstep(.47,1.419,length((intoLight-tie)*vec2(.764,1.07)));
 float eaves=max(1.-smoothstep(.61,2.96,abs(hall.y+14.13)+.753*max(0.,abs(hall.x)-4.7)),
  smoothstep(16.26,19.94,hall.x-hall.y*.13+.31*drift));
 float darkNet=1.-smoothstep(.046,.141,abs(fract(hall.x*.512+hall.y*.291+.19*windrow)-.5));
 darkNet+=1.-smoothstep(.016,.087,abs(fract(hall.x*.337-hall.y*.53+.27*windrow)-.5));
 float veil=1.-smoothstep(.62,1.21,length((hall-vec2(.8,-9.59+snowRig.y))*vec2(.239,.196))+.237*drift);
 float lash=1.-.157*darkNet*veil*snowRig.x;
 vec3 result=stoneFilm*falloff*(.883+.167*coarse)*(.49+.21*k+.354*h)*lash;
 result+=sidelight*vec3(.068,.062,.047)*(.6+.4*silt);
 result+=vec3(.061,.082,.083)*glint*(1.-snow)*(.37+.67*gust);
 result+=.032*vec3(.812,.944,1.)*smoothstep(.721,.921,wornTread+.119*gust);
 result*=1.-anchor*.533-eaves*.512;
 float gather=length(world.xz-snowHearth.xy);
 float thaw=(1.-smoothstep(.29,snowHearth.z+.01,gather+.117*drift))*snowHearth.w;
 result=mix(result,result*vec3(1.,.81,.59)+vec3(.391,.177,.043),thaw);
 result+=vec3(.09,.048,.025)*warm;
 c=mix(base*vec3(.493,.674,.704),result,smoothstep(.452,.823,n.y));
`;

const timber=`
 vec2 g=abs(n.y)>.518?world.xz:vec2(world.x*.84+world.z*.56,world.y);
 float fibre=grit(g*vec2(.672,6.11)+.464*coarse);
 float wood=1.-smoothstep(.011,.074,base.b-base.r);
 vec3 painted=rubbed(base,g,wood>.5,.587);
 float wet=smoothstep(-1.03,-.19,world.y+.21*fibre);
 float dust=smoothstep(.63,.918,fibre*.21+.71*coarse+.15*n.y);
 painted=mix(painted,vec3(.603,.694,.686),.37*dust*step(.59,n.y));
 painted*=mix(vec3(.243,.518,.613),vec3(.956,.98,1.),wet);
 vec3 lamp=vec3(.921,.941,1.023)+warm*vec3(.575,.234,.057);
 c=painted*(.486+.337*h+.153*k+.128*u)*lamp;
 c+=.071*glint+.056*rim+vec3(.651,.316,.093)*glow;
`;
export function chapelPaint(light,ground=false){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 pigments(mat);
 const mark='if(wick.w>.001)';
 if(ground){
  mat.uniforms.snowHearth={value:[0,0,1,0]};
  mat.uniforms.snowRig={value:[1,0]};
  mat.fragmentShader='uniform vec4 snowHearth;\nuniform vec2 snowRig;\n'+mat.fragmentShader;
 }
 mat.fragmentShader=mat.fragmentShader.replace(mark,'{'+(ground?ice:timber)+'}'+mark);
 return mat;
}
