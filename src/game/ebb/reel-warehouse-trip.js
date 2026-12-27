import {surveyFoot} from '../terrain.js';
import {gradeSupport} from '../tide/ground.js';
import {areas,inside} from '../land.js';
import {stagePath} from './stage-path.js';
import {washEntry,bathFront,bathRear,washExit} from './reel-warehouse-yard.js';

function branch(points){
 const east=[...washEntry,...points,...washExit].map(([x,y])=>({x,y}));
 return {east,west:east.slice().reverse()};
}
const front=branch(bathFront),rear=branch(bathRear);

// While rounding the bath an old room id can linger for 20 metres. In
// particular, an Apron pin from the west ramp must not turn back east
// to the high bridge. Retain the final destination on longer journeys.
export function filmTrip(s,g){
 const {p,id}=s;
 if(id!=='Apron'&&id!=='ReelFoyer'||p.x>=468.59||p.y> -71.4||
    p.floor>.037||inside(areas[id],p,.052)||gradeSupport(p,.049,p.floor)||
    surveyFoot(p,.02,p.floor)?.finish!=='film')return null;
 const east=g.goal==='ReelFoyer'||g.goal!=='Apron'&&
  (g.to==='LampCinema'||g.to==='ReelFoyer');
 const target=east?'ReelFoyer':'Apron';
 // Use the axis of the cut, not elapsed time or camera orientation.
 const back=p.y+.602*(p.x-460.16)< -80.881;
 const side=back?rear:front,track=east?side.east:side.west;
 return stagePath(s,g,target,'bath/'+target+'/'+back,track.at(-1),track);
}
