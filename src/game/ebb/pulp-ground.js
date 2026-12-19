// The two basins have independent rakes. The edge functions are also used
// by the actual brass lips in paper-yard. They meet the low pedestals at
// installed coordinates, so a pressure line always has a physical outlet.
export const westCut=[[ -18.96,-3.66],[-8.498,3.104],[-4.97,14.1]];
export const eastCut=[[13.072,-12.82],[6.54,-4.6],[8.80,2.1],[18.418,5.397]];
function run(p,q){
 const m=(q[0]-p[0])/(q[1]-p[1]);
 return '('+p[0].toFixed(4)+' + (court.y - ('+p[1].toFixed(4)+')) * '+m.toFixed(6)+')';
}
const at=(v,i=0)=>i===v.length-2?run(v[i],v[i+1]):
 '(court.y < '+v[i+1][1].toFixed(3)+' ? '+run(v[i],v[i+1])+' : '+at(v,i+1)+')';

export const washCourt=`
 // The undersides of two different banks frame the dry rolling floor.
 // Values here are scene linear, before the painterly colour pass.
 float westWall=court.x-${at(westCut)};
 float eastWall=${at(eastCut)}-court.x;
 float channel=min(westWall,eastWall);
 float wetBank=1.-smoothstep(-.085,.04,channel+.056*(off-.5));
 vec2 slabP=vec2(.838,-.546)*court.x+vec2(.546,.838)*court.y;
 if(eastWall<westWall)slabP=vec2(.948,-.318)*court.y+vec2(.318,.948)*court.x;
 slabP/=vec2(2.311,1.089);
 slabP.x+=floor(slabP.y)*.5;
 slabP+=vec2(1.,.7)*(split-.5)*.038;
 vec2 joint=(.5-abs(fract(slabP)-.5))*vec2(2.311,1.089);
 float seam=min(joint.x,joint.y);
 float inset=1.-smoothstep(.004,.038,seam);
 float bevel=1.-smoothstep(.032,.109,seam);
 float edgeSun=bevel*(1.-inset)*step(.5,fract(slabP.x+slabP.y));
 float gleam=grit(slabP*vec2(1.78,3.91)+off*.23);
 vec3 stoneTile=mix(vec3(.109,.122,.137),vec3(.239,.27,.268),.29*hash(floor(slabP))+.47*gleam+.24*flow);
 stoneTile*=.849+.17*smoothstep(.25,.91,broad);
 stoneTile*=1.-.446*inset;
 stoneTile+=edgeSun*vec3(.083,.077,.054);
 float spill=1.-smoothstep(.23,2.43,abs(channel+.54*(gleam-.5)));
 float streak=grit(vec2(slabP.y*25.08,slabP.x*.932));
 float mineral=smoothstep(.52,.73,.51*gleam+.22*flow+.27*off);
 stoneTile+=vec3(.034,.058,.063)*spill*(.3+.7*streak)+vec3(.098,.122,.11)*mineral*(1.-inset);
 // The west mill throws a long triangular sheet of amber daylight. Large
 // eave shadows cut away part of it. Nothing here tracks the camera.
 vec2 beam=vec2(dot(court,vec2(.648,.761)),dot(court,vec2(-.761,.648)));
 float apex=beam.y-1.33+.117*(grain-.5);
 float span=max(2.3,5.23-.104*beam.x);
 float sunSlit=1.-smoothstep(span-.94,span+.98,abs(apex)+.416*(off-.5));
 float crown=smoothstep(-19.4,-11.42,beam.x)*(1.-smoothstep(5.6,16.91,beam.x));
 float rake=apex+.216*beam.x;
 float lath=abs(fract((rake+1.553)/2.912)-.5);
 float lattice=1.-.57*(1.-smoothstep(.039,.119,lath))*smoothstep(1.,10.,abs(beam.x));
 float lipShade=1.-.49*(1.-smoothstep(.19,.574,abs(beam.x+9.328+beam.y*.237)));
 float windowlight=sunSlit*crown*lattice*lipShade;
 float northSky=1.-smoothstep(.16,1.41,length((court-vec2(6.62,-4.54))/vec2(16.42,10.27)));
 float occlusion=clamp(.286+.721*sun-.213*rollers,.273,1.0);
 vec3 baseTimber=board*vec3(.677,.768,.833)+vec3(.023,.021,.026)*(1.-.62*join);
 vec3 plane=mix(baseTimber,stoneTile,wetBank);
 vec3 ambient=vec3(.328,.474,.573)+northSky*vec3(.151,.247,.316);
 vec3 openRoof=vec3(.688,.624,.517)*windowlight;
 c=plane*(ambient+openRoof);
 c+=vec3(.036,.036,.022)*windowlight*(1.-.72*join)*(1.-.67*wetBank);
 c+=vec3(.12,.136,.134)*(spent+.76*thin*(.54+.46*rub))*(1.-join)*(1.-.86*wetBank);
 c+=stoneTile*wetBank*spill*mineral*.49;
 c*=mix(occlusion,max(.724,occlusion),wetBank);
 c+=vec3(.021,.035,.043)*wetBank*(.65+.35*grain)*(1.-inset);
 c+=vec3(.017,.028,.026)*torch+vec3(.099,.044,.016)*warm*(1.-.54*lift);
`;
