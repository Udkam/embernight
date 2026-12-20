import {simmerFloor} from './simmer-floor.js';

// Clay visible between the bushes, hard yellow earth where feet carry
// baskets, worn rough flagstone over the flues. The wet bands continue
// through old room boundaries. No painted leaves on a lethal steam floor.
export const teaGround=`
 if(abs(rough-.837)<.004){
   vec2 bank=p-vec2(393.,118.);
   float silt=grit(bank*.307+off*.32);
   float peat=grit(bank*1.576+split*.26);
   float chaff=grit(vec2(bank.x+bank.y,bank.y-bank.x*.69)*vec2(.62,8.134)+peat*.3);
   float fold=.14*sin(.404*bank.x)+.074*sin(.769*bank.x)+.73*(silt-.5);
   float footpath=abs(p.y-104.68-.0046*bank.x*bank.x+fold);
   float pathDirt=1.-smoothstep(.53,2.62,footpath);
   float cutTrail=abs(p.y-96.28-.053*(bank.x-6.)*(bank.x-6.)+fold);
   float rowLight=(1.-smoothstep(1.02,2.34,cutTrail))*smoothstep(387.,391.,p.x)*(1.-smoothstep(407.,413.,p.x));
   float hedgeArc=abs(p.y-99.67-.037*(bank.x-6.42)*(bank.x-6.42)+.571*fold);
   float coolLip=(1.-smoothstep(.91,3.036,hedgeArc))*smoothstep(389.,394.,p.x)*(1.-smoothstep(404.,410.4,p.x));
   float greenBank=smoothstep(97.,102.,p.y)*(1.-smoothstep(106.,111.85,p.y));
   float plant=1.-smoothstep(116.33,128.5,p.y+fold*.9);
   float shore=smoothstep(412.,423.,p.x+3.*silt);
   float wither=1.-smoothstep(382.8,390.,p.x+1.42*fold);
   float garden=plant*(1.-max(shore,wither)*.836);
   vec3 teaSoil=mix(vec3(.064,.044,.029),vec3(.187,.131,.077),.28+.4*pathDirt+.32*silt);
   teaSoil+=vec3(.059,.059,.048)*(peat-.5)+vec3(.048,.045,.021)*(chaff-.4);
   teaSoil+=vec3(.015,.019,.001)*(1.-greenBank)*smoothstep(.04,1.13,world.y);
   // The irregular heat-stained slabs run across the hill, broken only
   // by the arc of the ash-bearing channel under the well.
   vec2 sh=vec2(.832*bank.x+.555*bank.y,.832*bank.y-.555*bank.x);
   float rowNo=floor(sh.y/1.26);
   vec2 block=sh/vec2(2.24+.386*hash(vec2(rowNo,.645)),1.26)+vec2(.764*hash(vec2(rowNo,2.71)),0.);
   vec2 cut=block+vec2(.032*peat,.021*silt);
   vec2 a0=abs(fract(cut)-.5);
   float cutEdge=min((.5-a0.x)*1.93,(.5-a0.y)*1.22);
   float joint=1.-smoothstep(.002,.032+.023*peat,cutEdge);
   float hue=hash(floor(cut));
   float burn=1.-smoothstep(5.6,15.32,length((p-vec2(380.,143.))*vec2(.887,1.07))+.48*silt);
   vec3 rock=mix(vec3(.122,.12,.095),vec3(.194,.137,.082),.43*burn+.52*silt);
   rock*=.69+.18*hue+.14*peat+.076*chaff;
   rock*=1.-.31*joint;
   vec2 cutStone=bank+vec2(.41*silt,.27*peat);
   vec3 textureRock=bedPigment(cutStone,false,vec3(.46,.325,.209)+.093*(silt-.5));
   vec3 slip=bedPigment(vec2(.737*bank.x+.676*bank.y,.737*bank.y-.676*bank.x)+.14*peat,false,vec3(.46,.31,.203));
   float mass=grit(bank*vec2(.181,.237)+.27*silt);
   vec3 mixRock=mix(textureRock,slip,smoothstep(.208,.79,mass));
   float umber=dot(mixRock,vec3(.364,.529,.107));
   vec3 stoneBed=mix(sqrt(rock),vec3(.97,.927,.836)*umber,.52);
   stoneBed*=1.-.16*joint;
   vec3 soil=mix(sqrt(teaSoil),mixRock*vec3(.862,.918,.952),.628);
   float worn=clamp(pathDirt+.92*rowLight,0.,1.);
   vec3 moss=mix(vec3(.397,.559,.456),vec3(.789,.868,.648),.54*mass+.4*silt);
   soil*=mix(moss,vec3(1.052,1.02,.914),worn);
   soil=mix(soil,soil*vec3(.338,.443,.537),coolLip*.823);
   soil+=vec3(.043,.052,.037)*smoothstep(.28,2.14,world.y);
   soil*=.834+.147*mass+.122*chaff+.056*peat;
   vec3 clay=mix(stoneBed,soil,garden);
   float wash=smoothstep(.22,.76,.71*broad+.36*silt-.24*world.y);
   float edgeDamp=1.-smoothstep(.04,2.14,abs(bank.x*.665-bank.y*.747+3.18+fold));
   clay=mix(clay,clay*vec3(.47,.65,.69),wash*.27+edgeDamp*.37);
   vec3 yellow=vec3(1.36,1.10,.72);
   vec3 grey=vec3(.59,.65,.669);
   vec3 skies=mix(grey,yellow,.16+.29*burn+.16*worn+.16*silt);
   c=clay*mix(skies,vec3(1.),.36)*(.63+.36*sun+.132*torch);
   // Keep the route unbroken. The hard paving disappears into the
   // swept apron in front of the north shed, not along the room polygon.
   float wallLine=94.09+.035*(p.x-376.)*(p.x-376.);
   float roofWidth=smoothstep(365.9,369.42,p.x)*(1.-smoothstep(383.54,387.19,p.x));
   float apron=roofWidth*(1.-smoothstep(.42,5.91,p.y-wallLine+1.04*(peat-.43)));
   float deep=roofWidth*(1.-smoothstep(-.2,1.643,p.y-wallLine+.27*fold));
   float hovel=(1.-smoothstep(1.,2.891,length((p-vec2(371.387,119.848))*vec2(1.,.491))));
   float dust=1.-smoothstep(.116,3.75,abs(p.x-373.248-.319*(p.y-117.)+.376*fold));
   float sweep=dust*smoothstep(111.61,116.35,p.y)*(1.-smoothstep(123.06,128.24,p.y));
   c=mix(c,vec3(.89,.738,.521)*mixRock,.43*apron+.31*sweep);
   c*=1.-.46*deep-.357*hovel;
   float lip=1.-smoothstep(.17,1.36,abs(p.x-386.24-.116*(p.y-100.)+fold));
   c*=1.-.34*lip*(1.-smoothstep(99.17,104.76,p.y));
   ${simmerFloor}

   c+=vec3(.02,.03,.029)*wash*smoothstep(.55,.8,chaff)+vec3(.065,.037,.016)*warm+vec3(.015,.044,.056)*cold;
 }
`;
