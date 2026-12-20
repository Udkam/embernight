import {carpentry,interp} from './festival-joinery.js';

// Ground colour is in world space, so sled scores and drifts continue over
// the graded lip into the floor of the hollow without a second layer.
const crust=`
 {
  vec2 cove=world.xz-vec2(342.,66.);
  vec2 run=vec2(dot(cove,vec2(.57346,.81922)),dot(cove,vec2(-.81922,.57346)));
  float spill=grit(run*.186+vec2(1.23,1.39));
  float wind=grit(run*vec2(.271,.537)+spill*.237);
  float talus=grit(run*vec2(.671,1.36)-wind*.29);
  float salt=grit(run*2.11+talus*.36);
  float stream=run.y+.129*spill-.661*wind;
  float edgeDrift=.276*smoothstep(6.64,13.7,length(cove))+.338*smoothstep(.12,1.47,world.y);
  float ridge=smoothstep(.44,.839,.41*spill+.318*wind+.139*talus+.045*salt+edgeDrift*.63);
  float smoothRun=1.-smoothstep(1.413,4.714,abs(stream));
  float packed=smoothRun*(1.-smoothstep(-1.5,5.32,run.x));
  vec3 slush=mix(vec3(.101,.139,.166),vec3(.218,.289,.315),.127+.654*wind+.132*talus);
  vec3 snow=mix(vec3(.342,.447,.466),vec3(.536,.633,.607),spill*.549+wind*.28+.171*salt);
  vec3 hollow=mix(slush,snow,ridge*(1.-.64*packed));
  float scab=smoothstep(.632,.869,.58*talus+.26*salt+.13*scuff);
  hollow+=vec3(.118,.128,.139)*scab*(.37+.61*ridge);
  // The empty sled's two rails part as they leave the shelter. Aged snow
  // intervenes. Neither groove forms the hard twin line of a live charge.
  vec2 mark=world.xz-vec2(335.8,49.17);
  float dist=dot(mark,vec2(-.681,.732));
  float strip=dot(mark,vec2(.732,.681))+.14-.062*dist*(dist-3.71);
  float groove=abs(abs(strip+talus*.062)-.462);
  float worn=smoothstep(-1.37,1.31,dist)*(1.-smoothstep(4.41,8.37,dist))*smoothstep(.19,.71,talus+.12*salt);
  hollow*=1.-.299*worn*(1.-smoothstep(.014,.118,groove));
  hollow+=.041*worn*(1.-smoothstep(.019,.138,abs(groove-.108)));
  // Mud carried on the runners survives further west than the thaw.
  vec2 haul=cove-vec2(12.827,-5.474);
  float deep=abs(dot(haul,vec2(.263,.965))+.23*(talus-.5));
  float slot=(1.-smoothstep(.053,.176,abs(deep-.529)));
  float melt=smoothstep(6.873,18.21,cove.x+.633*wind+.43*slot)*(1.-smoothstep(2.62,5.04,deep));
  vec3 earth=mix(vec3(.177,.084,.063),vec3(.295,.172,.103),.47*wind+.39*spill+.139*scuff);
  hollow=mix(hollow,earth*(1.-.27*slot),melt);
  c=mix(c,hollow*(.722+.181*scuff+.202*h),.878*smoothstep(.19,.687,n.y));
 }
`;

export function snowCover(light){
 const m=light.material();
 m.uniforms.printGain={value:0};
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace('if(wick.w>.001)',crust+'if(wick.w>.001)');
 return m;
}

// Unequal cross sections keep the cleaved shale and its wind-sheared cap
// physically joined. Split non-planar faces so shadow and light follow each rib.
export function shale(b,rows,colours){
 const {face}=carpentry(b);
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],z=rows[i];
  for(let k=1;k<a.length;k++){
   const col=colours[k-1],shade=.88+.101*Math.sin(i*2.31+k*.81);
   face([a[k-1],z[k-1],z[k]],col,0,shade);
   face([a[k-1],z[k],a[k]],col,0,.947*shade);
  }
 }
}

export function brokenRidge(b,start,crown,end,flank,raised=1){
 const {face}=carpentry(b);
 const brown=raised>1.5?'50565a':'484f56',stone='68747b';
 const rim=interp(crown,flank,.18),heel=interp(flank,start,.76);
 rim[1]+=.112*raised;heel[1]-=.084*raised;
 const cheek=interp(flank,end,.591);cheek[1]+=.16*raised;
 face([start,heel,rim],brown);face([heel,cheek,rim],stone,0,.83);
 face([end,rim,cheek],brown,0,.79);face([flank,cheek,rim,heel],'858f8c');
 face([start,rim,crown],'98a6aa');face([crown,rim,end],'afbab5');
}
