// Two survivors of the same flood. One crown still leans over the upper
// bank. The broken trunk at the southern bend has put out a single shoot.
import {carpentry,frame} from '../ebb/festival-joinery.js';
import {limb,fan,rubbedWood,grooves,young} from './grove-arbor.js';
import {trees,washedTablet} from './grove-land.js';
import {escarpment,sedge,joinShore} from './ink-marsh.js';
import {section} from './town-layout.js';
import {beastCrossing} from './beast-apron.js';

function tablet(kit,q,drop,r,angle){
 const [x,h,z]=q,at=frame(x,h-drop,z,angle);
 const eye=at(-.016*r,.078*r,0),wrap=[x-.066,h-.219,z+.169];
 kit.cord(q,wrap,.019,.049,'7e582f',2);
 kit.cord(wrap,eye,.038,.039,'a37943',3);
 kit.cord(eye,at(-.118*r,-.069*r,0),.02,.047,'b18958',2);
 kit.cord(eye,at(.103*r,-.069*r,0),.02,.042,'84643f',2);
 washedTablet(kit,at,r);
}

// A shallow continuation of the runoff below the chime. It starts
// below the western cove and recedes beneath the water before the
// next river bend, rather than exposing the straight foundation wall.
function outerBank(face){
 const trace=[[-52.382,27.258,-4.713],[-51.172,28.271,-.43],[-50.38,28.684,-.21],[-49.816,29.061,.023],
  [-48.993,29.511,.061],[-48.356,29.626,.019],[-47.05,29.947,.071],
  [-46.332,30.358,.057],[-45.703,30.395,.022],[-44.547,30.781,.006],
  [-43.732,31.204,.037],[-42.69,31.373,.052],[-41.941,31.767,.011],
  [-41.132,31.822,.064],[-40.41,32.167,.043],[-39.293,31.773,.018],
  [-38.619,31.629,-.087],[-37.47,31.43,-.347],[-36.29,31.178,-1.265],[-35.68,31.07,-4.72]];
 let before;
 for(const [x,z,h] of trace){
  const wave=.24*Math.sin(2.431*x)+.13*Math.cos(3.17*x),dy=Math.min(0,h);
  const row=[[x,h-.202,z-.667],[x,h-.037,z-.177],[x,h,z+.039],[x,h-.078,z+.247],
   [x,dy-.241,z+.618+wave*.44],[x,dy-.326,z+1.458+wave],[x,dy-.511,z+2.21-wave],
   [x,dy-.934,z+2.974+wave],[x,-4.87,z+3.77+wave]];
  if(before)for(let k=1;k<row.length;k++)
   face([before[k-1],before[k],row[k],row[k-1]],k<4?'53442d':'273a3a');
  before=row;
 }
}

// The outer bank below the old willow was washed out. Its lower limbs
// are now entangled in the slump facing the well, with open sky above
// the locked charge and a clean view along the original east approach.
export function buildGroveShore(b){
 const {face}=carpentry(b);
 outerBank(face);
 joinShore(face,(x,y)=>section(beastCrossing,x,y),-36.121,-31.743,.363,6.941,true);
 // The bright old shoulder is still in place outside this chapter.
 // Here the same seam surfaces in the rock above the willow, clear
 // of the highest walkable edge along the east of the north pass.
 escarpment(face,[[-33.851,1.461,2.173],[-33.784,1.516,.746],[-32.112,1.643,.913],
  [-30.976,1.095,1.826],[-30.513,.847,3.846],[-31.103,.912,4.639],
  [-31.841,.648,5.886],[-33.647,.866,5.721],[-33.867,1.159,4.816]],'454b3d');
 escarpment(face,[[-33.843,1.153,3.804],[-32.942,1.433,3.851],[-32.091,1.373,4.358],
  [-31.328,1.057,5.375],[-31.949,.973,5.937],[-33.166,.455,6.327],
  [-33.852,.322,6.284]],'434c37');
 escarpment(face,[[-34.234,-.181,6.037],[-33.658,.283,4.931],[-31.993,.415,4.083],
  [-30.687,.532,4.224],[-29.621,.324,5.307],[-27.914,.516,5.432],
  [-25.523,.166,7.314],[-25.117,.042,9.877],[-26.468,.008,10.33],
  [-28.734,.023,9.127],[-31.948,.027,7.436],[-33.506,.032,6.942]],'394636');
 escarpment(face,[[-33.421,.34,4.832],[-31.708,.684,4.219],[-30.465,.791,4.931],
  [-29.916,.412,6.48],[-30.355,.144,7.883],[-31.773,.137,7.322],[-32.952,.348,6.43]],'48513e');
 escarpment(face,[[-30.49,.283,5.713],[-28.966,.739,4.782],[-27.438,1.168,4.938],
  [-26.628,.62,5.911],[-25.521,.426,7.343],[-25.213,.177,8.926],
  [-26.697,.431,9.236],[-28.129,.19,8.718],[-29.787,.189,7.538]],'475640');
 // The slope meets the actual diagonal ledge of the well. The outer
 // joist of the east walk must remain above the last, drowned end.
 let previous;
 for(let i=0;i<=32;i++){
  const x=-33.054+i*.264,z=7+(x+33)*5/9;
  const swell=.137*Math.sin(2.312*x)+.114*Math.sin(3.624*x);
  const crest=Math.min(.089,.021*i,.031*(32-i)),shelf=Math.min(1,(32-i)*.371);
  const row=[[x,-.087,z+.186],[x,crest*.49,z-.029+swell*.267],
   [x,crest+.052*swell,z-.282],[x,(.164+swell*.261)*shelf-.061,z-.716],
   [x,(.304+swell*.39)*shelf-.088,z-1.312],[x,-.392,z-1.57]];
  if(previous)for(let k=1;k<row.length;k++)
   face([previous[k-1],previous[k],row[k],row[k-1]],k<3?'484437':'424f3e');
  previous=row;
 }
 limb(face,[[-27.183,-.668,6.118,1.032],[-27.661,.843,6.368,.916],[-27.513,1.583,6.177,.66],
  [-26.843,2.108,6.139,.541],[-25.892,2.402,5.848,.383],[-25.058,3.328,5.971,.28],
  [-24.964,4.143,6.071,.171],[-24.211,4.716,6.097,.039]]);
 limb(face,[[-27.641,1.542,6.227,.561],[-28.601,1.118,6.622,.444],[-29.314,.697,6.479,.339],
  [-30.267,.356,6.963,.248],[-30.691,.367,7.421,.196],[-31.634,.051,7.599,.043]]);
 limb(face,[[-27.773,.96,6.504,.497],[-28.176,.66,7.349,.356],[-28.078,.411,8.064,.283],
  [-27.443,.223,8.443,.149],[-27.516,.043,9.384,.054]]);
 limb(face,[[-27.569,1.479,6.227,.246],[-26.87,1.103,6.941,.237],
  [-26.658,.594,7.796,.167],[-25.776,.336,8.129,.031]],young);
 limb(face,[[-26.286,2.264,5.951,.266],[-26.751,3.164,5.781,.184],
  [-27.648,3.537,5.55,.119],[-28.164,3.471,5.168,.052]],young,true);
 limb(face,[[-25.683,2.654,5.914,.21],[-24.729,2.852,6.199,.138],
  [-23.389,3.551,6.373,.064],[-22.72,3.432,6.572,.029]],young);
 fan(face,[-24.707,4.556,6.088],1.63,1.082,-.169,2.341);
 fan(face,[-23.213,3.544,6.436],1.511,.87,.094,1.731);
 sedge(face,[-30.116,.337,6.884],1.033,.61,.717,.193);
 sedge(face,[-29.651,.298,7.387],.641,.773,.519,.783);
}

export function buildGroveWood(b){
 const kit=carpentry(b),{face}=kit;
 // Northwest. The crown and its hanging boards move away from the
 // central run, so only the scuffed, solid part stands at shoulder level.
 const west=trees[0],east=trees[1];
 const trunk=({x,y},points,palette,split)=>limb(face,points.map(([u,h,v,r])=>[x+u,h,y+v,r]),palette,split);
 const limbW=(...args)=>trunk(west,...args),limbE=(...args)=>trunk(east,...args);
 const twig=(o,x,y,h)=>[o.x+x,h,o.y+y];
 const old=limbW([[0,-.35,0,1.12],[0,.44,0,.98],[-.126,1.63,-.048,.77],[.021,2.76,-.14,.698],
  [-.61,3.85,-.41,.618],[-1.69,4.83,-.643,.525],[-2.72,5.035,-.53,.424],
  [-3.96,4.94,-.48,.239],[-5.176,5.54,-.812,.043]]);
 rubbedWood(face,old);
 limbW([[-.536,3.73,-.334,.454],[-.87,5.183,-.23,.298],[-.56,6.251,-.57,.179],
  [-1.26,7.65,-1.196,.101],[-2.12,8.01,-.92,.022]],young);
 limbW([[-2.668,4.954,-.528,.341],[-3.29,5.994,-1.148,.262],[-3.117,6.399,-1.44,.156],
  [-3.74,7.041,-1.61,.061]],grooves);
 limbW([[-.12,2.73,-.114,.317],[.46,3.33,-.46,.232],[1.01,3.411,-.98,.153],
  [1.75,3.929,-1.44,.073],[2.316,4.503,-1.286,.032]],young);
 limbW([[-3.26,5.975,-1.16,.16],[-4.34,6.019,-1.44,.113],[-5.136,6.406,-1.871,.034]]);
 fan(face,twig(west,-4.65,-1.03,5.83),1.92,1.347,.14,.21);
 fan(face,twig(west,-5.3,-1.74,6.57),1.41,.93,-.17,.9);
 fan(face,twig(west,-3.04,-1.36,7.11),2.12,1.33,.03,2.31);
 fan(face,twig(west,-1.21,-.87,7.976),1.53,1.05,.37,4.45);
 fan(face,twig(west,.19,-1.12,6.53),1.24,1.153,-.73,1.38);
 fan(face,twig(west,2.21,-1.25,4.68),1.15,.827,.51,1.016);
 tablet(kit,twig(west,-3.93,-.477,4.976),.827,1.104,.176);
 tablet(kit,twig(west,-3.39,-.5,4.969),1.39,.938,-.35);
 tablet(kit,twig(west,1.72,-1.432,3.923),.723,.806,.32);
 // Southeast. A split crotch, a hollow, and the first green growth
 // on the lee side. Its longest arm runs parallel to the bank.
 const split=limbE([[0,-.33,0,1.27],[0,.377,0,1.194],[.107,1.619,.078,1.017],
  [-.126,2.517,.184,.753],[-.32,3.052,.23,.654]],grooves,true);
 rubbedWood(face,split);
 // The living fork grows out over the downstream water. Even from the
 // low view the foliage now projects below the stump and its tow line.
 limbE([[.216,1.527,.135,.49],[.596,2.43,.511,.461],[.993,3.274,1.316,.421],
  [1.813,3.735,2.564,.277],[2.932,3.914,3.853,.159],[3.89,4.339,4.582,.062]],young);
 limbE([[1.814,3.692,2.542,.236],[1.679,4.162,3.42,.164],[1.671,4.482,4.522,.066]]);
 limbE([[-.315,2.77,.12,.29],[-.73,3.317,-.124,.161],[-1.383,3.614,-.439,.133]],young,true);
 fan(face,twig(east,3.71,4.584,4.422),1.68,1.08,-.158,2.732);
 fan(face,twig(east,1.697,4.606,4.538),1.181,.954,.316,1.543);
 tablet(kit,twig(east,2.734,3.623,3.883),.849,.992,-.174);
}
