import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {peaks} from './spring-scroll-sky-pool.js';
import {atmosphere} from './spring-scroll-sky-mist.js';
import {graniteKernel} from './spring-scroll-paper-cliff.js';
import {ledgePine} from './spring-scroll-sky-pine.js';
import {scrollAt,scrollRidge,scrollRoots} from './spring-scroll-terrain.js';

const {sin,cos,min,max,abs,PI,hypot}=Math;
function smooth(a,b,v){
 const x=min(1,max(0,(v-a)/(b-a)));
 return x*x*(3-2*x);
}

// Cross-sections use the unrolled metres of the pass, with the southern
// shoulder on the left. Looking uphill, the gap bends to the west. Each
// spur runs back into an older, higher wall before its front edge ends.
// River reflections refer to the same four notches at all three LODs.
// The top of the flight frame looks into the lowest twelve metres of
// the valley. Put a second, lower watershed there: a long western spur,
// a sliver of eastern bank behind it, then a gap turning back west.
const ridges=[
 [2,13,[[-94,-57,36],[-64,-47,53],[-47,-57,47],[-36,-56,72],
   [-31,-51,76],[-24,-49,60],[-18,-53,36],[-13,-52,24.3],
   [-8.2,-50,7.9],[-5.2,-48,8.2],[-2.7,-52,5.7],[2.8,-55,4.1],
   [7.1,-56,12.2],[13,-53,27.4],[19,-47,32.5],[32,-48,46],
   [46,-56,39],[61,-55,60],[92,-47,37]]],
 [1,9,[[-68,-33,28],[-47,-32,33],[-35,-35,47],[-28,-36,49],
   [-22,-33,38],peaks[0],[-13.8,-27,16.2],[-10.2,-29,14.5],
   [-7.3,-30.1,10.1],[-4.8,-29,6.6],[-2.4,-28.8,5.6],[.8,-31,2.1],[3.8,-33,.17]]],
 [1,8,[[-9.2,-37,.18],[-6.8,-36,1.9],[-2.7,-34,3.1],[1.4,-32,7.9],
   [5.5,-32,10.3],[9.7,-31,22.1],peaks[3],[19.6,-26,39.5],
   [26,-28,32],[36,-30,39.5],[51,-32,43],[69,-34,36]]],
 [0,6,[[-50,-17,24],[-28,-15,34],[-22,-17,29],[-18.8,-16.6,26.2],
   peaks[1],[-10.2,-18.1,10.6],[-8.9,-18.5,7.6],[-7.2,-18.2,6.5],
   [-5.8,-17.9,6.2],[-4.6,-16.9,4.5],[-2.2,-16.7,1.7],[-.36,-16.4,.17]]],
 [0,6.2,[[-2.8,-24,.14],[.36,-22.6,2.6],[3.4,-21.5,3.65],[6.4,-20,6.1],
   [8.9,-18.9,11.4],[12.1,-17,13.2],peaks[2],[19.8,-16,28.5],
   [24,-19,26.2],[31,-14,30],[47,-17,27]]],
 // The two nearest arms keep the actual contact lines of the survey.
 // Their lower crests fall away in different directions: rock on the
 // west, a low, wooded tongue on the east. No arch over the passage.
 [-1,4.2,[[-40,5,17],[-29,3,25],[-23.9,.4,24],[-21.5,1.7,30],
   [-18,1.2,24],[-15.8,3.4,18],[-13.6,.5,11.2],[-12.7,-4.8,8.1],
   [-11.3,-7.4,6.9],[-8.4,-10.7,3.65],[-6.9,-13,.2]]],
 [-1,3.6,[[5.2,-13,.2],[7.6,-12.3,2.9],[9.8,-10.3,5.4],
   [11.7,-8.4,9.75],[13.5,-6.6,12.14],[16.8,-6.1,10.94],
   [19,-5.4,8.41],[22.5,-4.2,11.97],[25.5,-5.3,12.64],[31,-4,20.5],[44,-2,14]]],
 // Behind the east path the spur descends diagonally into a stand of
 // pines. Its toe must fade into the wet bank, leaving the pass legible.
 [0,2.75,[[14.6,-15,.16],[16.9,-13.9,3.05],[18.1,-11.32,5.21],
   [19.8,-10.62,5.82],[21.1,-10.35,6.93],[24.7,-10.4,9.45],[28,-15,12.8]],2]
];

// Limited tangents round the shoulder at a change of grade, without
// overshooting a low col or moving one of the survey's four peaks.
function crest(knots,k,t){
 const y=knots[k][2],next=knots[k+1][2],d=next-y;
 const tangent=x=>x*d>0?2*d*x/(d+x):0;
 const a=tangent(y-(knots[k-1]?.[2]??y)),b=tangent((knots[k+2]?.[2]??next)-next);
 return y+t*(a+t*(3*d-2*a-b+t*(a+b-2*d)));
}

// Projecting only tall needles into the frame hides most of the scale:
// even the first ten metres need a talus slope, undercut and return.
// The upper beds bend back to the reverse side of the watershed.
const section=[[-.1,1],[.065,.81],[.154,.46],[.25,.38],[.31,.44],
 [.52,.22],[.67,.19],[.81,.21],[1,0],[.72,-.44],[-.16,-1]];

// Each little wood sits on one ledge of the valley. A root is an
// existing vertex, with the same column and level at every LOD that
// uses it. Place the trees between the rock and the next nearer arm in
// the index list, so the foreground escarpment masks a whole stand.
// [section row, column, height in metres, lee side]
const woods=[
 [],[],[],
 [[3,24,.47,-1],[3,25,.6,-1],[3,26,.32,-1],
  [8,30,.55,-1],[8,31,.31,-1],[7,31,.71,-1],
  [8,35,.39,1],[8,36,.76,1],[8,37,.47,1],[8,38,.34,-1]],
 [[8,3,.29,-1],[8,4,.59,-1],[8,5,.36,-1],
  [5,18,.39,1],[5,19,.54,1],[5,20,.41,1]],
 [],[],
 [[8,3,.41,1],[8,4,.81,1],[8,5,.63,1],[8,6,.44,-1],[7,5,.54,-1],
  [8,7,.67,-1],[8,8,.79,1],[7,9,.72,-1],[7,10,.39,1]],
];
function forest(points,strata,levels,start,band,sites){
 for(const [row,column,h,lee] of sites){
  const base=3*(start+column*section.length+row);
  const x=points[base],y=points[base+1],z=points[base+2];
  const phase=2.73*column+row,wind=lee*(.12+.12*cos(phase));
  const faces=[];
  function knot(u,v,w,c){
   const id=points.length/3;
   points.push(x+h*(u+wind*v),y+h*v,z+h*w);
   strata.push(2+c,band,h);
   return id;
  }
  const a=knot(-.062,-.12,.018,0),b=knot(.062,-.12,.016,0),tip=knot(.012,.94,.027,.17);
  faces.push(a,b,tip);
  // Keep an unbroken, ragged outline: the shaded tuft at the root
  // crosses the ledge and the two swept boughs interlock above it.
  for(let k=0;k<3;k++){
   const v=[.056,.38,.705][k]+.044*sin(phase+4*k);
   const u=lee*[.105,-.119,.067][k],r=[.63,.49,.274][k];
   const lo=knot(u,v-(k?.24:.19),.031,.04),hi=knot(u+.058,v+.281,.044,.56);
   for(let n=0;n<5;n++){
    const angle=phase+.73*k+2*PI/5*n;
    const radius=r*(.95+.29*sin(phase+3.14*n)+.16*cos(k+4*n));
    const j=knot(u+radius*cos(angle),v+.091*sin(1.4*phase+n*4.36)+.06*cos(angle),
      .041+.73*radius*sin(angle),.21+.16*cos(angle));
    const next=n===4?lo+2:j+1;
    faces.push(j,hi,next,j,next,lo);
   }
  }
  for(let lod=0;lod<3;lod++)if(column%(4>>lod)===0)levels[lod].push(...faces);
 }
}

function terrain(){
 const coords=[],strata=[],levels=[[],[],[]],toes=[];
 for(const [index,[band,depth,knots,divisions=4]] of ridges.entries()){
  const start=coords.length/3,steps=divisions*(knots.length-1);
  for(let i=0;i<=steps;i++){
   const k=min(knots.length-2,Math.floor(i/divisions)),t=i/divisions-k;
   const a=knots[k],b=knots[k+1];
   const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   const gouge=sin(.73*x+.59*z)+.46*sin(1.27*x-.44*z);
   const cleft=sin(.37*x-.27*z)+.52*sin(.71*x+.51*z);
   // Leave a single broad plane at the back of the cleft. Folding
   // several lit faces across the same ray makes thin yellow needles.
   const scale=band<0?.75:(.74+.24*band)*(.29+.71*smooth(4,17,abs(x)));
   const y=crest(knots,k,t)+sin(PI*t)*scale*(.28*gouge+.46*cleft);
   for(const [h,d] of section){
    const lip=sin(PI*h);
    const turn=(.38*gouge+.41*sin(.41*x-.29*z+h*7))*scale;
    const flint=(.68*cleft+.29*gouge+.16*sin(1.72*x+9*h))*scale;
    // The open right prow has a narrow fan. A curling ledge there folds
    // through itself in projection, leaving a black thread in the mist.
    const prow=band<0&&x>0;
    const rake=prow?.18:.77;
    const fan=rake*(1-h)*(.81*cleft+.53*sin(z*.42))*scale;
    // Give the upper and lower watersheds different plan views. The
    // diagonal folds cross in projection but do not repeat column for
    // column as the camera rises. Never move the surveyed summit.
    const reach=band<0?0:smooth(1.8,9.1,abs(x))*(1.-smooth(14,32,abs(x)));
    const spur=reach*(band===1?1.81:-1.27);
    // The two closest arms climb back towards the head of the valley.
    // Bend above the surveyed toes only. From below, this separates the
    // upper saddle from the near wall instead of running up its edge.
    const shoulder=band<0?smooth(.11,.96,h)*smooth(6.4,12,abs(x))*(1-smooth(16,23,abs(x))):0;
    const along=x+fan+rake*.47*lip*turn+(1-h)*spur+shoulder*(prow?-1.85:1.27);
    // A flared apron at the base carries each broken shelf into the
    // hillside. Its first row above the water meets the solid ridge.
    const apron=band<0&&d>0?smooth(7.6,13.2,abs(x))*(1-smooth(.015,.24,h)):0;
    const back=band===2&&d<0?.09+.91*smooth(11,22,abs(x)):1;
    // On the wider flight lens the next page's rock has already
    // entered the picture. Run the lower fan north behind its toe.
    const curl=band<0?smooth(15.5,21.55,abs(along))*(1-smooth(32,43,abs(along))):0;
    // Carry the middle shelf round with the near fan. Otherwise the
    // oblique view exposes it as a second cut through the same rock.
    const bend=band<0?5.79*smooth(15.65,19,abs(along)):band===0?5.18*smooth(15,18.5,abs(along)):0;
    const rib=band<0?(.54*cleft+.28*gouge)*lip*(.78+.22*sin(11*h+1.74*x)):0;
    const slope=band<0?0:reach*(1-h)*(.95+1.73*sin(.23*x-.41*band));
    // Flatten the low bank in front of the western fold. The real
    // paper rises there; a recessed foot lets a triangle of dry paper
    // show through between two successive levels of the bank.
    const shoal=band===0&&d>0?1.82*(1-smooth(1,4.9,abs(along+6.53)))*(1-smooth(.16,.47,h)):0;
    const across=z+d*depth*back+lip*(turn+.26*flint)+rib+slope+shoal-shoulder*(prow?2.55:1.8)
      +apron*(1.92+.43*gouge+.44*cleft)
      -8.8*curl*(1-.52*smooth(.4,1,h))-bend*(1-smooth(26,34,abs(along)));
    if(band<0&&h===section[1][0]&&abs(along)<20)toes.push({x:along,z:across});
    const ledge=band<0?flint:.69*flint+.48*scale*sin(.63*x+4.1*h);
    coords.push(along,h<0?-1.4:max(.02,y*h+lip*ledge),across);
    strata.push(h,band,gouge);
   }
  }
  // The rear of the distant range is hidden by its own crest. Spend
  // those triangles on the little wooded comb visible in the pass.
  const far=band>0;
  // Retain the surveyed row above water even on the coarsest two
  // returns. Skipping it cuts diagonally through the low bank.
  for(const [lod,rows] of [[0,band<0?[0,1,3,5,8,10]:[0,3,5,8,10]],[1,far?[0,2,5,7,8,10]:[0,1,3,5,7,8,9,10]],
      [2,far?[0,1,2,4,5,7,8,10]:section.map((_,i)=>i)]]){
   const stride=4>>lod,faces=levels[lod];
   for(let j=rows.length-1;j>0;j--)for(let i=0;i<steps;i+=stride){
    const a=start+i*section.length,b=a+stride*section.length;
    const lo=rows[j-1],hi=rows[j];
    faces.push(a+lo,b+lo,a+hi,a+hi,b+lo,b+hi);
   }
  }
  if(woods[index])forest(coords,strata,levels,start,band,woods[index]);
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(coords,3));
 g.setAttribute('strata',new Float32BufferAttribute(strata,3));
 g.setIndex(levels.flat());
 const ranges=levels.map((row,i)=>[i===0?0:levels[0].length+(i>1?levels[1].length:0),row.length]);
 return {g,ranges,toes};
}

const vertex=`
 attribute vec3 strata;
 uniform vec4 cove,spur,axisEye,leftBank,rightBank;
 varying vec3 rock,shelf;
 varying vec2 sight;
 void main(){
  vec3 p=position;
  // Fold the two return walls towards the actual ends of the escarpment.
  // The four reflected summits and the older ridges never move.
  if(strata.y<-.5){
   float shoulder=smoothstep(7.,13.,abs(p.x))*(1.-smoothstep(15.,28.,abs(p.x)));
   p.xz+=shoulder*(p.x<0.?spur.xy:spur.zw);
   // Turn the whole section, including its summit. Pulling back only
   // the toe would leave a cantilever over the solid wall.
   vec4 bank=p.x<0.?leftBank:rightBank;
   float bend=1.-smoothstep(bank.y,bank.y+5.,abs(p.x-bank.x));
   // On a nearly north-south pass the real flank can end well inside
   // the return. Carry that entire ridge back to the next shelf. A lone
   // column left beside the path reads as a pillar without a footing.
   float reach=smoothstep(8.8,13.,abs(bank.x));
   float fold=smoothstep(6.,13.,abs(p.x))*(1.-smoothstep(16.5,22.5,abs(p.x)));
   p.z-=mix((p.x<0.?15.8:9.5)*fold,bank.z*bend,reach);
  }
  vec2 away=cove.xy-p.xz;
  sight=vec2(dot(away,axisEye.zw),dot(away,vec2(-axisEye.w,axisEye.z)));
  rock=p;
  shelf=strata;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`;

const fragment=atmosphere+graniteKernel+`
 varying vec3 rock,shelf;
 varying vec2 sight;
 uniform vec4 cove,axisEye,ground,leftBank,rightBank;
 void main(){
  // Resolve visibility per fragment so an interpolated triangle cannot
  // cut across a walkable path at the edge of a long, tapering shoulder.
  float behind=max(smoothstep(2.4,8.,sight.x),smoothstep(6.7,9.6,abs(sight.y)));
  float veil=cove.z*behind*smoothstep(26.,81.,dot(sight,sight));
  vec3 face=normalize(cross(dFdx(rock),dFdy(rock))+vec3(.00001));
  vec3 span=fwidth(rock);
  float sharp=1.-smoothstep(.026,.085,max(span.x,max(span.y,span.z)));
  if(veil<.004)discard;
  float band=shelf.y,h=shelf.x;
  float older=smoothstep(-.87,2.44,band);
  float tooth=mix(.49,.096,older)*(.32+.68*sharp);
  float x=rock.x-.19*rock.z;
  float east=dot(rock.xz,axisEye.xy);
  float across=dot(rock.xz,vec2(-axisEye.y,axisEye.x));
  // The bedding carries the measured dip of the primary ridge across
  // the water. Erosion follows it in large folds, not upright stripes.
  float y=rock.y-.43*east-.14*across;
  vec3 bed=vec3(x+.27*rock.y,rock.z-.25*rock.y,y);
  float turn=feldspar(bed*vec3(.165,.19,.197));
  float dry=feldspar(bed.yzx*vec3(.312,.51,.24)+.78*turn);
  float seam=feldspar(bed*vec3(.67,.54,1.39)+vec3(-.16,.71,.29)*dry);
  float grain=detail>.5?feldspar(bed.zxy*vec3(2.12,1.93,1.64)+.49*seam):seam;
  float cut=abs(.61*seam+.21*grain+.18*dry-.51);
  float joint=(1.-smoothstep(.01,.073,cut))*smoothstep(.37,.74,turn);
  float shadow=smoothstep(.24,.88,.76*dry+.24*seam);
  float scar=abs(fract(.233*y+.17*turn+.075*dry)-.5);
  float shelfLine=(1.-smoothstep(.015,.10,scar))*smoothstep(.17,.57,dry);
  float rill=smoothstep(.53,.87,turn-.046*shelf.z);
  float sun=clamp(.49+mix(.18,.43,smoothstep(.8,4.1,rock.y))*
    dot(face,vec3(-.58*cove.w,.72,.35)),0.,1.);
  float light=clamp(.53*sun+.12*h+.23*turn-.13*shadow+.13*tooth*(grain-.5)-.041,0.,1.);
  vec3 ink=mix(vec3(.022,.063,.094),vec3(.281,.468,.427),light);
  ink*=1.-tooth*(.21*joint+.39*shelfLine)-.12*rill;
  ink+=vec3(.062,.071,.064)*tooth*(grain-.54);
  float edge=(.48*smoothstep(.42,.96,face.y)+smoothstep(.81,1.,h))*sun*(.41+.29*dry+.15*grain);
  ink+=vec3(.109,.081,.039)*edge;
  ink=mix(ink,morning,sceneBeat.z*(.09+.38*edge));
  // Measure the two landing banks in world metres. Keep a broken dark
  // root at the water and let cloud cling to two higher shelves above it.
  float side=smoothstep(-9.,9.,rock.x);
  float bank=mix(mix(ground.x,ground.y,side),mix(ground.z,ground.w,side),smoothstep(7.,19.,-rock.z));
  float foot=rock.y-bank;
  float fog=granule(vec2(x*.105+moment*.016,.31*rock.y+.35*turn));
  // Long strokes of cloud go around the valley. Carry a dark spur in
  // front of each bank rather than bleaching the contact all the way
  // around. The first ribbon crosses the saddle below the flying bird.
  float line=foot+.104*x+.028*rock.z+.82*(dry-.5)+.63*(turn-.5);
  float breath=1.-smoothstep(.05,.86+1.13*turn,abs(line-2.23-.97*fog));
  float ribbon=1.-smoothstep(.12,1.11+1.35*fog,abs(line-7.07-.22*x-1.86*fog));
  float high=1.-smoothstep(.36,3.7+2.7*turn,abs(line-20.2+.22*x-4.38*fog));
  float mistEdge=1.-smoothstep(-.4,2.8,foot+1.62*(fog-.5)+.86*(turn-.5));
  float notch=(1.-smoothstep(.8,9.3,abs(rock.x-.18*rock.z)))*smoothstep(11.,29.,-rock.z);
  // Only the splice with real stone takes wet pigment. Beyond its back
  // edge the path can continue between two pages. Light that recess all
  // the way up the return, or it looks like a lintel across the path.
  vec4 jointSite=rock.x<0.?leftBank:rightBank;
  float seated=smoothstep(8.8,13.,abs(jointSite.x));
  float join=seated*(1.-smoothstep(-1.,0.,band))*
    (1.-smoothstep(1.5,5.6,abs(rock.x-jointSite.x)))*
    smoothstep(-6.5,-.85,rock.z-jointSite.w);
  float toe=join*(1.-smoothstep(3.2,8.7,foot+.66*turn-.54*dry));
  float flake=smoothstep(.35,.73,.62*dry+.38*seam);
  ink=mix(ink,mix(vec3(.025,.069,.099),vec3(.126,.235,.226),.56*sun+.44*flake),.76*toe);
  float air=clamp(.097+.55*older+.108*smoothstep(9.,48.,-rock.z)+.13*mistEdge+.19*notch+
    (.20*breath+.32*ribbon+.26*high)*(.53+.47*turn)-.057*toe,.05,.91);
  air*=1.-.74*toe;
  // From the side a distant branch of the valley continues above
  // walkable paper. Colour the rock there as a whole pale shoulder.
  // A dark ceiling and an empty, bright bottom would read as a bridge.
  float recess=(1.-join)*mix(1.,smoothstep(8.,14.5,abs(rock.x)),seated)*(1.-smoothstep(0.,2.,band));
  float wash=1.-smoothstep(.65,7.2,foot+1.4*(turn-.5)+.8*(fog-.5));
  float headland=smoothstep(15.1,17.8,rock.x)*(1.-smoothstep(22.,26.,rock.x))*
     smoothstep(8.8,11.8,-rock.z)*(1.-smoothstep(19.,29.,-rock.z));
  air=mix(air,max(air,.31+.069*dry+(.26-.16*headland)*wash),recess);
  // Grade the returning slope by its rise above the real bank. A
  // continuous dark strip up the east joint visually joins two walls.
  float shoulder=(1.-smoothstep(0.,1.,band))*smoothstep(8.,14.,abs(rock.x))*
    (1.-smoothstep(19.,27.,abs(rock.x)))*smoothstep(1.3,6.8,foot-.21*east+.52*dry);
  air=mix(air,max(air,.399+.063*turn+.105*ribbon),shoulder);
  // A long dry ridge behind the east spur, with a low cloud pouring
  // through the cleft below it. The rock-dark stroke dies well above
  // the banks to keep the two paths on separate planes.
  float ledge=(1.-smoothstep(-1.,0.,band))*smoothstep(8.4,13.,rock.x);
  float rise=foot+.46*(rock.x-15.)+.63*(dry-.5)+.46*(fog-.5);
  float ridge=ledge*smoothstep(5.15,8.3,rise)*smoothstep(3.4,7.7,foot);
  ink=mix(ink,ink*.68+vec3(.001,.017,.015),ridge);
  air*=1.-.32*ridge;
  float wisp=ledge*(1.-smoothstep(.09,1.25+1.61*turn,abs(rise-5.74)));
  air=mix(air,.82,wisp*(.33+.44*fog));
  float gold=.053*max(0.,band)+.17*breath+.28*ribbon+.17*high+.24*notch+.08*wisp;
  vec3 mist=mix(waterAir(),vec3(.83,.805,.71),gold);
  mist=mix(mist,vec3(.335,.521,.549),(.28+.16*older)*(1.-notch));
  float root=foot+.36*(fog-.51)+.26*(turn-.5);
  // The lower promontory faces the viewer. Separate its wooded lip
  // from the paler upper cut, keeping the foot in the same cloud.
  float comb=headland*(1.-smoothstep(12.7,16.7,-rock.z))*smoothstep(.45,3.2,root)*
     (1.-smoothstep(5.7,9.8,root-.52*(rock.x-18.)));
  ink=mix(ink,vec3(.045,.154,.163),comb*(.48-.16*sun));
  air*=1.-.32*comb;
  float bankFade=mix(smoothstep(-.61,1.15,root),smoothstep(-1.48,-.08,root+.31*(grain-.5)),toe);
  float alpha=bankFade*(1.-recess*(1.-smoothstep(.2,2.5,root-1.1*(1.-seated)))*(1.-.89*headland));
  // Keep opaque pigment inside the silhouette. Let only the most
  // distant tip fade through the air over the throat of the river.
  float steam=notch*smoothstep(18.,36.,-rock.z)*smoothstep(.23,.96,h+.16*(dry-.5));
  alpha*=1.-steam*(.43+.27*older);
  if(h>1.5){
   // The tree and the slope share a pass, a fog column and a page
   // origin. The bright side of the spray dissolves first at distance.
   float crown=h-2.;
   ink=mix(vec3(.014,.047,.055),vec3(.129,.251,.213),crown);
   air=clamp(.228+.53*older+.16*breath+.17*ribbon+.13*notch,.0,.78);
   alpha=.78*smoothstep(.06,1.45,root)*smoothstep(.3,.85,bankFade);
  }
  gl_FragColor=vec4(mix(ink,mist,air),alpha*veil);
 }
`;

// V can see the coves across a page edge before the encounter has
// acquired a bird. Resolve only the rock and the pine rooted in it.
// Hand the same meshes to the real encounter when the walk reaches it.
function outlook(){
 let seed,i,j;
 const slopes=[];
 return function survey(q){
  if(!Number.isSafeInteger(q.i)||!Number.isSafeInteger(q.j)||!Number.isSafeInteger(q.seed))return;
  if(seed!==q.seed||i!==q.i||j!==q.j){
   seed=q.seed;i=q.i;j=q.j;slopes.length=0;
   for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    const ridge=scrollRidge(seed,a,b);
    if(ridge)slopes.push(ridge);
   }
  }
  let nearest=30,p;
  for(const slope of slopes){
   const dx=q.x-slope.x,dz=q.z-slope.z;
   if(dz<10||abs(dx)>dz*.74)continue;
   const d=hypot(dx,dz);
   if(d<nearest){nearest=d;p=slope;}
  }
  return p;
 };
}

// Survey the new bank once, in unfolded metres. At every toe cross
// the actual footprint from north to south. The deepest intersection
// determines how far the whole shelf must turn, leaving a small overlap
// with the solid rock. No second support or opening belongs to the sky.
function abutments(seed,p,mirror,spur,toes,left,right){
 left.set(0,0,0,0);right.set(0,0,0,0);
 const rocks=scrollRoots(seed,p.i,p.j);
 for(const point of toes){
  const west=point.x<0,b=west?left:right;
  const w=smooth(7,13,abs(point.x))*(1-smooth(15,28,abs(point.x)));
  const x=point.x+w*(west?spur.x:spur.z),z=point.z+w*(west?spur.y:spur.w);
  const sx=p.x+x*mirror;
  for(const site of rocks){
   if(sx<site.x0||sx>site.x1)continue;
   let back=Infinity,front=-Infinity;
   for(const edge of site.edges){
    if(abs(edge.dx)<1e-8)continue;
    const t=(sx-edge.x)/edge.dx;
    if(t<0||t>1)continue;
    const cut=edge.z+t*edge.dz-p.z;
    back=min(back,cut);front=max(front,cut);
   }
   if(front-back<.45)continue;
   // Retain the inner half of the rock for the broad coarse mesh too.
   // The touching point never crosses the centre of the solid.
   const turn=z-back-min(2.36,(front-back)*.45);
   if(turn>b.z)b.set(x,3.65,turn,back);
  }
 }
}

// Mountains appear only in the gorge or while looking up the valley.
// The moving page origin is applied by the caller, not in the shader.
export function scrollGorge(root,sky,pages){
 let mesh,ranges,toes,seed,i,j;
 const pine=ledgePine(root,sky,pages),survey=outlook();
 const cove=new Vector4(),spur=new Vector4(),axisEye=new Vector4(),ground=new Vector4();
 const leftBank=new Vector4(),rightBank=new Vector4();
 function hide(){if(mesh)mesh.visible=false;pine.hide();sky.valleyVeil.value=0;}
 function draw(q,f,quality){
  hide();
  if(q.combat||f.atlas||q.signing)return;
  const opening=f.opening||0;
  const p=q.pass||(opening>.001&&!q.state?.pass&&survey(q));
  if(!p||!Number.isFinite(p.r))return;
  const x=q.x-p.x,z=q.z-p.z,d=hypot(x,z);
  const near=1-smooth(5.9,p.sides?18:8.89,d);
  // During the walk out of V the boom may have to climb over the
  // shoulder for two frames. Let the view that is still open carry the
  // same ridge across that climb. A second fade here flashes the sky
  // and the pine as the camera hands back to the normal walking lens.
  const tilt=(f.phi??.571)-.123*smooth(.06,.53,opening);
  const glimpse=(1-smooth(.436,.559,tilt))*(1-smooth(10.2,18.9,d));
  const vista=opening*(1-smooth(18.7,30,d));
  const site=max(near,glimpse,vista);
  if(site<.003)return;
  pine(q,f,quality,site,p);
  // A cliff can push the camera almost straight above the traveller.
  // Leave this view to the solid slopes and their rooted pine.
  const weight=site*(1-smooth(.58,.94,f.phi??.571));
  if(weight<.003)return;
  sky.valleyVeil.value=weight*(1-.64*opening);
  if(!mesh){
   const shape=terrain();ranges=shape.ranges;toes=shape.toes;
   const material=new ShaderMaterial({uniforms:{...sky,cove:{value:cove},spur:{value:spur},
    axisEye:{value:axisEye},ground:{value:ground},leftBank:{value:leftBank},rightBank:{value:rightBank}},
    vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false});
   mesh=new Mesh(shape.g,material);mesh.name='ScrollGorge';
   mesh.layers.set(paintOnlyLayer);mesh.renderOrder=0;root.add(mesh);
  }
  const mirror=p.ux*p.uz<=0?1:-1,theta=f.theta||0;
  const a=abs(p.ux),b=abs(p.uz);
  // The near cliff uses U,V metres along and across its spine. In this
  // mirrored space the left arm is (-11.5,-8.6), the right (12.5,5.5).
  if(i!==p.i||j!==p.j||seed!==q.seed){
   i=p.i;j=p.j;seed=q.seed;
   const l=-11.5*a-8.6*b,k=11.5*b-8.6*a,r=12.5*a+5.5*b,n=-12.5*b+5.5*a;
   const trim=v=>max(-2.6,min(2.6,v));
   spur.set(trim(l+13.96),trim(k-3.3),trim(r-12.21),trim(n+6.1));
   abutments(seed,p,mirror,spur,toes,leftBank,rightBank);
   const state=q.state||{seed};
   const bed=(u,v)=>scrollAt(state,p.x+mirror*u,p.z+v).floor;
   ground.set(leftBank.z?bed(leftBank.x,leftBank.w):bed(l,k),
     rightBank.z?bed(rightBank.x,rightBank.w):bed(r,n),bed(-17,-15),bed(17,-15));
  }
  cove.set(x*mirror,z,weight,mirror);
  axisEye.set(a,-b,mirror*sin(theta),cos(theta));
  mesh.position.set(p.x,0,p.z);
  mesh.scale.x=mirror;
  mesh.geometry.setDrawRange(...ranges[quality]);
  mesh.visible=true;
 }
 draw.hide=hide;
 draw.dispose=()=>{hide();mesh?.material.dispose();pine.dispose();};
 return draw;
}
