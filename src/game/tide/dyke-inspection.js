import {gradeProfile,surveyWay} from '../ebb/graded-path.js';
import {quays} from './paths.js';

// The upper east-dyke deck remains the direct return. This surveyed keeper
// loop follows its outer toe, with a 6 m inspection floor on the flood side.
const [,q,r,s]=quays.Dyke.points;
const middle=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
const enter=middle(q,r,.52),leave=middle(s,quays.Dyke.points[4],.42);
export const inspectionLine=[
 enter,[-20.55,-8.62],[-22.26,-7.12],[-24.18,-4.85],[-24.32,-2.84],
 [-22.33,-.61],[-19.82,-.44],[-17.5,-1.27],leave
];
export const dykeInspection=surveyWay({kind:'dyke-inspection',rise:[
 [0,0,0],[2.43,0,0],[4.8,-.42,.08],[7.3,-.79,.39],[11.7,-.79,.52],
 [13.95,-.57,.38],[16.9,-.26,.19],[19.1,0,0],[23,0,0]
]},inspectionLine,2.84);
export function inspectionFoot(p,r,h=p.floor,open=p.sluice){
 if(!open)return null;
 const [a,b,c,d]=dykeInspection.bounds;
 if(p.x<a||p.x>b||p.y<c||p.y>d)return null;
 const q=gradeProfile(dykeInspection,p.x,p.y);
 return q.edge<r||h!=null&&Math.abs(q.floor-h)>.445?null:q;
}
