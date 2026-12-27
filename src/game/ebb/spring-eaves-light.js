import {Vector4} from '../../vendor/three.min.js';

// The bedding is cut in metres through the entire bank. Unlike the
// planar strokes on the paving it must continue down vertical fractures.
const shale=`
  {
    vec3 p=world-vec3(yardOrigin.x,0.,yardOrigin.y);
    vec2 cut=vec2(.93*p.z-.367*p.x,world.y+.087*p.z+.143*p.x);
    float drift=grit(.76*cut+coarse*.59);
    float bed=cut.y+.168*drift+.056*coarse;
    float stripe=grit(vec2(cut.x*.71,bed*10.47)+.358*drift);
    float scratch=grit(vec2(cut.x*3.67,bed*40.8)+.62*stripe);
    float scarp=smoothstep(.32,.79,abs(n.y));
    float frost=smoothstep(.52,.9,.31*coarse+.28*stripe+.41*scratch);
    float wet=1.-smoothstep(-1.06,-.56,p.y+.32*(stripe-.54));
    float face=.57+.194*max(n.y,0.)+.31*k*h;
    float split=1.-smoothstep(.186,.348,.69*stripe+.31*drift);
    vec3 wall=base*vec3(.84,.921,1.053)*face;
    wall*=.86+.28*drift+.29*(stripe-.5)+.127*(scratch-.5);
    wall+=vec3(.088,.082,.059)*frost*(.71+.29*k);
    wall=mix(wall,vec3(.023,.049,.056),.44*split);
    vec2 field=vec2(.7*p.x-.713*p.z,p.y+.1*p.x);
    float gritMoss=grit(field*vec2(3.35,1.42)+.88*stripe);
    float cap=smoothstep(.516,.671,.31*gritMoss+.216*coarse+.206*drift+
       .146*scratch+.23*max(0.,n.y));
    vec3 hair=mix(vec3(.047,.104,.076),vec3(.229,.25,.093),.88*gritMoss+.12*scratch);
    wall=mix(wall,hair*vec3(.88,.962,.87)*(.54+.35*scarp+.48*k*h),.87*cap);
    wall=mix(wall,vec3(.037,.085,.091)+vec3(.089,.127,.142)*stripe,.74*wet);
    float lick=(1.-smoothstep(.012,.076,abs(p.y+1.033+.036*(coarse-.5))))*smoothstep(.41,.76,stripe);
    wall+=vec3(.13,.194,.177)*lick;
    vec3 leaf=base*mix(vec3(.464,.691,.64),vec3(1.07,1.016,.764),.38*k*h+.62*max(0.,n.y));
    wall=mix(wall,leaf,smoothstep(.014,.079,glow));
    c=mix(c,wall,.892*(1.-.76*springSurveyLight));
  }
`;

// Damp patches, broken cool shadow and a warm corridor of reflected light.
// Anchor all of them to the local court, so a turn of the camera never
// drags a highlight or a stain along with the traveller.
const coat=`
  {
    vec2 p=world.xz-yardOrigin.xy;
    vec2 page=vec2(p.x-.275*p.y,p.y+.183*p.x);
    float broad=grit(page*vec2(.458,.827));
    float dryDrag=grit(page*vec2(1.39,8.054)+broad*1.73);
    float tooth=grit(page*vec2(5.769,33.112)+dryDrag*2.063);
    float chip=smoothstep(.59,.74,.39*dryDrag+.61*tooth);
    float blot=.47*broad+.32*dryDrag+.21*tooth;
    float flicker=grit(p*vec2(.67,.35)+grit(p*.24+1.69)*.83);
    float scumble=grit(p*vec2(2.17,2.73)+flicker);
    float way=p.x-p.y*.77-.49+sin(.649*p.y)*.83;
    float bank=abs(p.x+.25*sin(.441*p.y));
    float pool=1.-smoothstep(.81,6.23,abs(way)+(.5-broad)*2.42+(.5-flicker)*1.67);
    float shade=smoothstep(.23,.78,.65*flicker+.35*scumble);
    float window=pool*(.53+.47*shade)+.12*shade;
    float fall=(1.-.49*smoothstep(5.4,9.87,bank))*(1.-.34*smoothstep(3.,8.13,p.y));
    float lamp=exp(-.349*length(vec2((p.x+1.14)*1.1,p.y+1.737)));
    float key=clamp((.46+.54*h)*(.61*window+.24*shade)+.34*lamp,0.,1.);
    float stoneFace=1.-smoothstep(.078,.123,world.y);
    float apron=smoothstep(-3.77,-3.57,p.y-.019*p.x);
    float pitch=grit(p*vec2(.551,8.63)+.78*tooth);
    float run=smoothstep(.19,.7,.62*blot+.22*coarse+.16*pitch);
    float aging=mix(.78,1.18,run);
    vec3 objectTone=c;
    // The wall, sign and brass absorb the same cool fill, but keep the
    // honey of the lanterns and the white of the paper on the clothesline.
    vec3 glaze=base*mix(vec3(.50,.604,.701),vec3(1.17,1.02,.847),(.44+.56*h)*(.46+.54*k));
    float inkLight=smoothstep(.1,.87,base.r);
    glaze+=vec3(.067,.034,.006)*(.14+warm+.31*lamp);
    glaze*=.916+.159*dryDrag+.144*inkLight;
    c=mix(c,glaze,.771*(1.-glow));
    // Long rays fall across the edge of the roof. The packed, dark back
    // of the gallery is visible between posts and under the eaves.
    if(world.y>2.82 && n.y>.11){
      float roofLeaf=smoothstep(.022,.099,base.g-base.r);
      vec3 wash=glaze*vec3(.679,.814,.954);
      wash+=vec3(.016,.022,.035)*(.71+.63*tooth);
      // Fired edges and pale lichen pick up the light on the wet side.
      // Break the mechanical rhythm of the covers without colouring paper.
      vec2 kiln=vec2(p.x+.04*p.y,p.y-.12*world.y);
      float traceLeaf=grit(kiln*vec2(3.71,1.84)+.42*scumble);
      float patina=smoothstep(.56,.73,.48*broad+.18*traceLeaf+.23*shade+.11*tooth);
      float salt=smoothstep(.64,.78,.42*traceLeaf+.58*blot);
      wash*=.712+.368*shade+.193*salt;
      wash=mix(wash,vec3(.12,.211,.185)+vec3(.163,.15,.081)*traceLeaf,patina*.72);
      wash+=vec3(.12,.108,.06)*smoothstep(.81,.93,tooth)*patina;
      float wetCeramic=pow(max(0.,dot(n,normalize(v+vec3(.374,.93,-.33)))),19.);
      wash+=vec3(.095,.127,.137)*wetCeramic*(.32+shade)*(.4+.6*broad);
      c=mix(c,wash,.84*roofLeaf);
    }
    if(stoneFace>.0){
      // Broad rain channels collect in hollows. A pale line at each
      // broken edge catches skylight rather than glowing on the pavement.
      float gutter=abs(abs(p.x)-6.81)-.68+1.17*(broad-.5)+.56*(dryDrag-.5);
      float runoff=abs(p.y-.148*bank-3.17)-.33+.493*(broad-.5);
      float trench=min(gutter,runoff+.69*(1.-smoothstep(3.72,5.96,bank)));
      float coldWater=1.-smoothstep(-.22,.48,trench+.41*(blot-.5));
      float welt=1.-smoothstep(.013,.087,abs(trench+.41*(blot-.5)));
      float lichen=smoothstep(.34,.71,.48*blot+.31*scumble+.21*tooth)*smoothstep(3.94,8.27,bank+.61*p.y);
      vec3 shadowInk=vec3(.466,.609,.733)+vec3(.036,.041,.038)*shade;
      vec3 dryStone=base*mix(shadowInk,vec3(1.226,1.022,.798),key);
      dryStone*=aging*fall;
      dryStone+=vec3(.047,.029,.009)*chip*key;
      dryStone+=vec3(.163,.081,.019)*lamp*window;
      dryStone=mix(dryStone,vec3(.109,.187,.121)*(.79+blot),.47*lichen);
      vec3 rainwash=dryStone*vec3(.706,.877,.943)+vec3(.009,.023,.041);
      rainwash+=vec3(.114,.169,.167)*smoothstep(.663,.783,pitch)*(.46+.54*shade);
      dryStone=mix(dryStone,rainwash,.73*coldWater);
      dryStone+=vec3(.071,.091,.086)*welt*run;
      // The channels run into existing stonework. Darken the joints at
      // their ends so the tray and low trough belong to the bank.
      float sides=smoothstep(3.95,5.73,bank+.56*(blot-.5));
      float dap=1.-smoothstep(.018,.94,runoff+.39*(scumble-.5));
      dryStone=mix(dryStone,dryStone*vec3(.694,.804,.778)+vec3(.021,.034,.015),sides*dap);
      float across=grit(p*vec2(.664,20.068)+1.44*broad);
      vec3 grain=base*vec3(.825,.764,.747)*(.66+.42*across+.187*chip);
      grain+=vec3(.073,.036,.013)*lamp;
      vec3 colorBed=mix(grain,dryStone,apron);
      // Contact shadows follow the four supports and the two paper mounts.
      vec2 desk=p-vec2(-5.13,3.971);
      vec2 bench=p-vec2(4.36,-2.95);
      float support=min(length(p-vec2(-5.22,-3.98)),length(p-vec2(5.74,-3.859)));
      support=min(support,min(length(p-vec2(-5.13,3.971)),length(p-vec2(5.877,4.271))));
      float occlusion=1.-smoothstep(.28,1.83,support);
      occlusion=max(occlusion,1.-smoothstep(.47,1.31,length(desk*vec2(.83,1.01))));
      occlusion=max(occlusion,1.-smoothstep(.34,1.56,length(bench*vec2(.59,1.26))));
      float footShade=length((p-yardOrigin.zw)*vec2(.84,1.51));
      colorBed*=1.-.358*occlusion;
      colorBed*=1.-.236*sides*dap;
      colorBed*=.794+.206*smoothstep(.09,.976,footShade);
      colorBed*=.78+.22*clamp(n.y,0.,1.);
      // Eroded shoulders join the supports to the runoff. The shallow
      // ribbon is tagged in the landing mesh, never on the general floor.
      float mouth=1.-smoothstep(.51,1.57,support+(.5-broad)*.79);
      float weft=smoothstep(.36,.65,.41*scumble+.29*tooth+.30*blot);
      colorBed=mix(colorBed,vec3(.115,.144,.078)*(.59+weft),mouth*weft*.58);
      if(abs(world.y-.0455)<.0019&&glow>.082&&glow<.098){
        float line=grit(vec2(abs(p.x)*2.73-yardFlow,p.y*19.)+.61*broad);
        float ripple=smoothstep(.56,.77,line*.79+scumble*.21);
        colorBed=mix(vec3(.051,.112,.128),vec3(.194,.382,.349),.26+.67*shade);
        colorBed+=vec3(.268,.293,.197)*ripple*(.32+.58*weft);
      }
      colorBed=mix(colorBed,vec3(.057,.109,.139),.65*smoothstep(.14,1.15,-world.y));
      c=mix(c,colorBed,.921*stoneFace);
    }
    c=mix(c,objectTone,.67*springSurveyLight);
  }
`;

export function eavesLight(o,light){
 const origin=new Vector4(o.x,o.y,-120,-120);
 const flow={value:0};
 const material=(paint=coat)=>{
  const mat=light.material();
  mat.uniforms.printGain={value:0};
  mat.uniforms.yardOrigin={value:origin};
  mat.uniforms.yardFlow=flow;
  const token='gl_FragColor=vec4(c,cutaway';
  mat.fragmentShader='uniform vec4 yardOrigin;\nuniform float yardFlow;\n'+mat.fragmentShader.replace(token,paint+token);
  return mat;
 };
 const ground=material(),upper=material(),bank=material(shale);
 upper.uniforms.peel.value=-.16;
 return {ground,upper,bank,step(s,f){
  flow.value=f.atlas||f.reduced?0:(s.now||0)*.718;
  origin.z=f.atlas?-120:s.p.x-o.x;
  origin.w=f.atlas?-120:s.p.y-o.y;
 }};
}
