import {ahead,direction,PI} from '../land.js';

export const mayflyRoom='Mayfly';
export const lampFoot=[-5,5];
export const lampRack={x:-12.24,y:.32,r:.844,yaw:-PI/2};
const imageKinds={Petals:'MayflyPetalSill91',Dewfall:'MayflyPaperSill91'};

// These are flush tiles beside two existing mouths. Both lanes are physically
// available, even when the player hasn't seen the other shore on the night map.
export function mayflyTurns(links){
  return links.flatMap(({to,path})=>{
    const art=imageKinds[to];if(!art)return [];
    const [start,end]=path.points.map(([x,y])=>({x,y})),a=direction(start,end);
    const p=ahead(ahead(start,a,-.726),a+PI/2,path.width*(to==='Petals'?.257:-.265));
    return [{to,art,p,a,start,end}];
  });
}
