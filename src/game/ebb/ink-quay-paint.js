import {Vector4} from '../../vendor/three.min.js';
import {mica,veined,warmRock} from './shale-glaze.js';

// The upper chisel face and the shallow stone bed carry one oblique seam.
// Local x/z origins remain fixed when the room sleeps and is restored.
const slate=`
 {
   vec3 seat=world-vec3(303.,0.,-68.);
   vec2 fault=vec2(.818*seat.x-.576*seat.z,.576*seat.x+.818*seat.z+2.76*seat.y);
   vec2 vp=1.-abs(mod(.173+fault/vec2(27.33,19.83),2.)-1.);
   vec3 mineral=mix(vec3(.38,.34,.36),texture2D(inkQuarry,vp).rgb,inkQuarryReady);
   float glintCut=grit(vec2(fault.x*.196,fault.y*1.88));
   float scales=grit(fault*vec2(.197,.348));
   float vein=abs(sin((fault.y+.067*glintCut+.44*scales)*3.63));
   float flatFace=smoothstep(.75,.97,n.y);
   float faceInk=smoothstep(-.26,.21,seat.y)*.58+.42;
   vec3 micaLayer=c*(.697+.216*glintCut+.216*scales)+mineral*vec3(.084,.069,.064)*faceInk;
   micaLayer+=vec3(.041,.039,.036)*smoothstep(.641,.752,glintCut)*smoothstep(.89,.98,vein);
   float worn=.093+.77*flatFace;
   float runnel=length((seat.xz+vec2(7.56,-1.88))/vec2(7.99,11.34))+.061*scales-.036*glintCut;
   float recess=1.-smoothstep(.628,.79,runnel);
   float rimStone=1.-smoothstep(.018,.111,abs(runnel-.819));
   vec3 floorTone=mix(micaLayer,micaLayer*vec3(.513,.536,.611)+vec3(.009,.017,.024),recess);
   floorTone+=vec3(.041,.038,.031)*rimStone*(.36+.64*coarse);
   float ridge=abs(seat.x-.627*seat.z+.46*sin(seat.z*.47)+.71);
   float hand=1.-smoothstep(.52,3.65,ridge+.216*scales);
   float faceBand=1.-smoothstep(.041,.21,abs(seat.y));
   c=mix(micaLayer,floorTone,worn*faceBand);
   c+=vec3(.056,.041,.028)*faceBand*hand*(.611+.59*scuff);
   // Thin slurry from the open lip bends around the chisel, then
   // separates into fine veins on the way to the western inlet.
   float run=seat.x+7.99-.139*seat.z+.996*cos(.476*seat.z)-scales*.913;
   float gritBand=length(vec2(run*.388,seat.z*.066+.177));
   float edge=1.-smoothstep(.813,1.114,gritBand);
   float stream=1.-smoothstep(.223,.441+.921*coarse,abs(run));
   float sheen=1.-smoothstep(.01,.134,abs(abs(run)-.818+.571*scuff));
   float milled=1.-smoothstep(.082,.422,abs(abs(run+1.256)-2.*scales));
   float dust=1.-smoothstep(.256,1.,length((seat.xz+vec2(7.,5.))/vec2(2.77,1.964)));
   c=mix(c,c*vec3(.336,.423,.411)+vec3(.011,.008,.02),stream*edge*worn);
   c+=vec3(.159,.144,.112)*(sheen*.57+scales*milled*.366+dust*.736)*scuff*edge*worn;
   float white=step(.721,fine)*step(.514,coarse)*dust;
   c+=vec3(.16,.116,.077)*white*faceBand;
   c*=vec3(1.094,1.,.924);
   float ground=1.-smoothstep(.1,1.,length((seat.xz-vec2(-6.332,4.611))/vec2(2.116,1.738)));
   c+=vec3(.047,.036,.027)*ground*faceBand*scuff;
   float stain=1.-smoothstep(-.79,.188,seat.y-.18*coarse);
   c=mix(c,c*vec3(.379,.531,.681)+vec3(.007,.026,.039),stain);
   c+=vec3(.077,.136,.124)*(1.-smoothstep(.023,.111,abs(seat.y+1.04-.056*coarse)));
 }`;
const bamboo=`
 {
   vec2 spot=world.xz-vec2(339.,-68.);
   vec2 qv=vec2(spot.x-.34*spot.y,spot.y+.34*spot.x+world.y*.54);
   float vein=grit(qv*vec2(9.96,.57));
   float lash=grit(qv*vec2(.67,.38));
   float bright=grit(qv*vec2(2.7,1.19));
   c*=vec3(1.171,.954,.864)*(.66+.22*vein+.276*bright+.178*lash);
   vec2 seat=spot-vec2(-5.,-5.);
   float film=max(0.,.744+.181*lash+.216*coarse);
   float wear=smoothstep(.711,1.19,film-.0074*length(spot)*length(spot));
   c+=vec3(.051,.037,.018)*wear;
   float water=1.-smoothstep(-1.051,.174,world.y-.112*coarse);
   c=mix(c,c*vec3(.315,.411,.583)+vec3(.014,.032,.054),water);
   c+=vec3(.087,.094,.068)*(1.-smoothstep(.011,.135,abs(world.y+1.016-.047*scuff)));
   // Light reflected from the actual shop and its raised ribs. During
   // the fight this remains subordinate to the dangerous red seal.
   float canopy=1.-smoothstep(.47,1.,length((seat+vec2(4.29,5.13))/vec2(7.2,5.6)));
   c*=1.-.293*canopy;
   c+=vec3(.108,.062,.019)*canopy*(.45+.55*bright)*(1.-.69*inkFold.x);
   float opening=1.-smoothstep(.21,1.,length((spot-vec2(10.2,-5.1))/vec2(5.7,2.3)));
   c+=vec3(.086,.069,.027)*opening*inkFold.y;
   vec2 along=spot-vec2(-3.51,-19.8);
   float span=length(along)+.104*lash;
   float lacquer=1.-smoothstep(.029,.153,abs(13.4-span));
   float polish=1.-smoothstep(.13,3.24,abs(span-13.4));
   float damp=(1.-smoothstep(.6,3.2,abs(spot.x-7.-.134*spot.y+coarse)))
     *smoothstep(-.6,1.7,spot.y)*smoothstep(.437,.872,lash+.231*scuff);
   c*=1.-(.153*lacquer+.161*polish)*smoothstep(-10.,-6.,spot.x)*(1.-smoothstep(5.,11.,spot.x));
   c=mix(c,c*vec3(.617,.731,.746)+vec3(.017,.021,.035),damp);
   c+=vec3(.082,.071,.052)*fine*damp*bright;
 }`;
export function quaySkin(light,west,fold=new Vector4()){
 const m=light.material(),mark='if(wick.w>.001)';
 m.uniforms.printGain={value:0};
 if(!m.fragmentShader?.includes(mark))return m;
 let head;
 if(west){
   warmRock();Object.assign(m.uniforms,{inkQuarry:mica,inkQuarryReady:veined});
   head='uniform sampler2D inkQuarry; uniform float inkQuarryReady;';
 }else{
   m.uniforms.inkFold={value:fold};
   head='uniform vec4 inkFold;';
 }
 m.fragmentShader=head+'\n'+m.fragmentShader.replace(mark,(west?slate:bamboo)+mark);
 return m;
}
export function clearSkin(light){
 const m=light.material();m.uniforms.printGain={value:0};return m;
}
// The submerged passage keeps its silk glaze and all its original
// grading. Only the dry overlap into the fan room takes a bamboo stain.
export function toneInkSill(m){
 const mark='if(wick.w>.001)';
 if(!m.fragmentShader?.includes(mark))return;
 const wash=`
 {
    vec2 run=world.xz-vec2(345.749,-64.505);
    float grade=1.-smoothstep(350.94,354.,world.x);
    float lengthwise=run.x*.963+run.y*.268;
    float bias=run.y*.963-run.x*.268;
    float cane=grit(vec2(lengthwise*5.67,bias*.731));
    float tie=1.-smoothstep(.37,.454,abs(fract(lengthwise*2.1)-.5));
    float braid=1.-smoothstep(.034,.072,abs(abs(bias)-1.49));
    vec3 wood=vec3(.244,.132,.068)*(.543+.237*coarse+.213*cane+.127*tie);
    wood*=1.-.287*braid;
    c=mix(c,wood,grade*smoothstep(.67,.92,n.y)*.967);
    c*=1.-.407*grade*(1.-smoothstep(.1,.73,n.y));
 }`;
 m.fragmentShader=m.fragmentShader.replace(mark,wash+mark);
}
export function fit(parent,batch,mat,name){
 const mesh=batch.bake(mat);mesh.name=name;parent.add(mesh);return mesh;
}
