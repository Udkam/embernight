import {surveyWay} from './graded-path.js';
import {spillSlug,spillCut} from './warm-tail.js';
import {teaPass,teaCrossing} from './tea-saddle.js';

export const winterGate=32768;
export const winterControl=Object.freeze({x:346.76,y:75.82,floor:0});
export const winterLedger={name:'系浮冰的红缆',text:'盐雪台没有渡船，只把旧缆绑在长冰上。把这一头放过卵石，漂灯湖的人便能从背浪那侧走来。'};
export const winterOpen=s=>s.tide.arc?.winterWeir===true;
export const snowTerrace=[[-15.46,-8.56],[-13.27,-12.18],[-8.79,-14.89],[-2.98,-16.16],
 [7.89,-15.07],[11.75,-11.83],[12.92,-6.06],[13.83,4.17],[11.24,8.8],
 [7.38,11.6],[.35,13.91],[-8.75,13.33],[-12.28,10.31],[-15.81,3.39],[-16.33,-2.63]];
export const crystalCourt=[[-19.46,-5.9],[-17.28,-9.35],[-13.81,-12.27],[-8.6,-13.55],
 [6.27,-14.16],[12.67,-13.21],[17.42,-10.72],[19.45,-7.74],[20.26,-2.3],
 [19.2,5.88],[17.07,9.73],[12.38,12.95],[5.92,14.1],[-6.67,14.01],
 [-12.15,12.31],[-17.49,8.51],[-19.5,4.94]];
export const cloisterSlug='SnowdriftToCrystal';
// Keep the old centreline (including saves on the original bridge). Its
// midsection becomes a recessed gallery, not a new gap in either landing.
const bands={
 [teaPass]:teaCrossing,
 [spillSlug]:spillCut,
 [cloisterSlug]:{kind:'cloister',rise:[[0,0,0],[4.9,0,.16],[6.95,-.18,.45],[9.73,-.91,.65],
  [12.35,-1.04,.92],[13.80,-1.04,1.08],[16.88,-.02,.82],[17.03,0,.71],[22.03,0,.51],[26.72,0,.22],[31,0,0]]},
 CrustToMoraine:{kind:'ridge',rise:[[0,0,0],[6.11,0,.05],[8.95,.903,2.53],[11.28,1.47,3.61],[12.87,1.47,2.94],[16.09,0,0],[37,0,0]]},
 BehindIceWeir:{kind:'lee',rise:[[0,0,0],[7.34,0,0],[10.05,-.614,.9],[13.29,-.744,2.19],[22.71,-.744,2.13],[27.14,-.389,.79],[30.3,0,0],[65,0,0]]},
};
export function winterWay(slug,points,width){
 const p=bands[slug];return p?surveyWay(p,points,width):null;
}

const {min,max,abs}=Math;
const clamp=(q,a,b)=>min(max(a,q),b);
export function winterFrame(o,p,boss,aspect,refuge,preview=null){
 const points=[p,boss];
 if(refuge&&Math.hypot(refuge.x-p.x,refuge.y-p.y)<13.82)points.push(refuge);
 // Keep the already signalled destination in the shot when both real
 // outer grates are in the same aisle. Do not yank the camera cross-court.
 if(preview&&refuge&&Math.abs(refuge.x-o.x)>14&&Math.abs(preview.x-refuge.x)<2&&
    Math.hypot(preview.x-p.x,preview.y-p.y)<11.7)points.push(preview);
 const x0=min(...points.map(q=>q.x)),x1=max(...points.map(q=>q.x));
 const y0=min(...points.map(q=>q.y)),y1=max(...points.map(q=>q.y));
 const x=(x0+x1)*.5,z=(y0+y1)*.5;
 if(aspect<.928)return {phi:1.025,x:p.x+clamp(x-p.x,-7.38,7.38),z:p.y+clamp(z-p.y,-6.43,6.43)-.714,
  w:clamp(max(18.71,x1-x0+6.68,(y1-y0+7.22)*aspect),18.71,28.68)};
 return {phi:.831,x:o.x+clamp((x-o.x)*.422,-2.93,2.93),z:o.y+clamp((z-o.y)*.39,-2.92,2.29)-.705,
  w:max(40.16,aspect*20.64,abs(p.x-boss.x)+8.72)};
}
