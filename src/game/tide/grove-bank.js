import {ferries,inlets} from './inlets.js';
import {stain,carpentry} from '../ebb/festival-joinery.js';
import {limb,fan,young} from './grove-arbor.js';
import {buildRootSpill,joinShore} from './ink-marsh.js';

export const groveBank=Object.freeze({id:'GroveRootBank',ends:['Grove','Grove'],shape:'wood-root',
 points:[
 [-47.84,25.51,0,1.65],[-50.84,25.88,0,1.93],[-54.74,25.44,0,2.34],
 [-57.85,23.52,.72,2.56],[-59.10,20.03,1.22,2.94],[-59.08,16.06,1.18,2.53],
 [-57.42,12.75,.63,2.16],[-54.11,11.73,0,1.99],[-50.68,12.42,0,1.66],
]});
export const groveAllowed=s=>s.tide?.ledger?.shoal==='won';
export function applyGroveAccess(s){
 const allowed=groveAllowed(s);
 if(s.p&&s.p.groveRoot!==allowed)
  Object.defineProperty(s.p,'groveRoot',{value:allowed,writable:true,configurable:true,enumerable:false});
}
export const groveBankBounds=Object.freeze([-62.42,-45.94,8.96,28.41]);
const {sin,cos,min,max,hypot}=Math;
const ferry=ferries.Parchment,[[a,b],[u,v]]=ferry.points;
const dx=u-a,dy=v-b,span=dx*dx+dy*dy;
const ink=inlets.Ink;
function shoreX(y){
 const z=y-ink.y;
 for(let i=3;i<6;i++){
  const [x0,y0]=ink.edge[i],[x1,y1]=ink.edge[i+1];
  if(z>=y0&&z<=y1)return ink.x+x0+(x1-x0)*(z-y0)/(y1-y0);
 }
 return -Infinity;
}
// The old Parchment walk and the southern foot of the raised bank
// crossed on different floors with no headroom. After the shoal they
// share one grade. Stop it at the original Ink court's east shoreline.
export function rootGrade(row,x,y){
 const k=max(0,min(1,((x-a)*dx+(y-b)*dy)/span));
 const paper=ferry.width*.5-hypot(x-a-dx*k,y-b-dy*k);
 // Receding water exposes the wet saddle between the old orchard and
 // the root ridge. It uses the same grade, never a separate upper floor.
 const saddle=1.86-hypot(x+55.379,y-max(14.628,min(19.214,y)));
 const toInk=x-shoreX(y);
 const shoulder=-54.96-x+max(0,y-23)*.68;
 const floor=min(row.floor,max(0,shoulder*.48),max(0,(toInk+.245)*.955));
 return {edge:max(row.edge,paper,saddle),floor,branch:row.branch,paper,toInk,saddle,
  oldEdge:row.edge,oldFloor:row.floor};
}
export function groveStone(p){
 const edge=max(0,1-p.edge/1.46),ridge=max(0,.49+.28*sin(p.y*.733-p.x*.674));
 return {colour:stain(edge>.53?'3b4036':ridge>.54?'66563f':'554b39'),shade:.886+.067*sin(p.x*.67+p.y*1.142)+.025*cos(p.y*2.73)};
}
// A tilted cedar clings to one fin of drowned shale. Keep the whole
// trunk in the gap between the Ink court and the high path. The distal
// root runs out of the water and disappears under the first dry tread.
export function buildRootOverlook(b,project){
 const {face,beam}=carpentry(b);
 buildRootSpill(face,beam);
 joinShore(face,project,-58.434,-63.276,12.255,17.918,false);
 const slate=['243734','2b3633','203033','384139','3f493e','4d503b'];
 limb(face,[[-63.61,-5.52,13.49,2.417],[-63.85,-2.47,13.87,2.015],[-63.61,-.813,13.63,1.73],
  [-63.85,.566,13.42,1.423],[-64.27,1.24,13.39,.624]],slate);
 limb(face,[[-63.91,-.636,13.37,1.29],[-63.68,1.041,13.781,1.016],[-63.81,2.41,14.286,.814],
  [-64.427,3.39,14.37,.661],[-65.713,4.23,14.157,.528],[-66.278,5.12,13.725,.398],
  [-66.078,6.31,13.476,.28],[-66.54,7.17,13.221,.141],[-67.14,7.61,12.714,.035]]);
 limb(face,[[-63.941,2.384,14.211,.61],[-63.25,3.357,14.249,.419],[-63.19,4.23,14.327,.282],
  [-62.466,4.892,14.217,.197],[-62.256,5.863,14.39,.088],[-61.707,6.425,14.156,.042]],young);
 limb(face,[[-65.982,4.746,13.917,.312],[-67.341,5.053,13.762,.243],[-68.16,4.882,14.421,.183],
  [-69.52,5.223,14.569,.082],[-70.276,5.119,14.82,.022]]);
 limb(face,[[-63.67,1.142,13.88,.562],[-64.12,.831,14.427,.426],[-64.212,.174,14.86,.376],
  [-64.345,-1.113,15.072,.267],[-64.31,-4.91,15.27,.101]]);
 limb(face,[[-63.792,1.55,13.913,.572],[-63.13,1.037,14.008,.512],[-62.317,.643,14.52,.361],
  [-61.67,.792,14.733,.287],[-61.164,.855,14.901,.176],[-60.302,.77,14.763,.033]]);
 fan(face,[-62.177,5.694,14.37],1.87,1.244,.247,1.27);
 fan(face,[-61.861,6.419,14.329],1.27,.772,.426,.23);
 fan(face,[-69.079,5.277,14.64],2.271,1.323,-.089,.976);
 fan(face,[-67.125,7.839,12.715],2.354,1.443,-.216,.319);
 fan(face,[-66.079,6.785,13.314],2.013,1.374,.44,.78);
 // Fine raised root grain meets the stone on the same surveyed grade.
 // It hugs the floor even where the slope forks at Parchment.
 const trace=(path,w,colour)=>{
  const strips=['392f23','54432c',colour,'937044','4a3626','655232','362c21'];
  const rows=[];
  for(let k=1;k<path.length;k++){
   const p=path[max(0,k-2)],q=path[k-1],s=path[k],r=path[min(path.length-1,k+1)];
   const steps=Math.ceil(hypot(q[0]-s[0],q[1]-s[1])/.148);
   for(let n=+(k!==1);n<=steps;n++){
    const t=n/steps,l=1-t;
    const at=i=>q[i]+(s[i]-q[i])*t*t*(3-2*t)+.5*t*l*((s[i]-p[i])*l-(r[i]-q[i])*t);
    rows.push([at(0),at(1),(k-1+t)/(path.length-1)]);
   }
  }
  let last;
  for(const [i,[x,z,t]] of rows.entries()){
   const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
   const span=w*(.116+.914*(1-t))*(1+.114*sin(3.176*x+1.26*z));
   const lift=(.66+.33*sin(t*11.87+.251*x))*(1-t*t);
   const at=(u,h)=>{
    const q=x+dz*span*u/len,r=z-dx*span*u/len;
    const grade=project(q,r);
    // The overhanging collar returns to the tree at the level of its
    // stone ledge. Tuck each fine tip below both touching surfaces.
    const collar=max(0,min(1,-grade.edge*.971))*max(0,min(1,-q-60.8));
    const y=grade.floor+(.759-grade.floor)*collar;
    return [q,y+lift*h-.064*max(0,5.91*t-4.91),r];
   };
   const row=[at(-1,-.049),at(-.76,.057),at(-.46,.087),at(-.266,.101),
    at(-.183,.087),at(.131,.057),at(.507,.082),at(1,-.043)];
   if(last)for(let j=0;j<strips.length;j++)
    face([last[j],last[j+1],row[j+1],row[j]],strips[j],0,.911+.087*cos(x*3.17+z*.67+j));
   last=row;
  }
 };
 trace([[-63.591,13.847],[-62.63,14.557],[-61.653,14.728],[-60.401,14.892],
  [-59.73,15.394],[-59.227,16.489],[-59.137,17.619],[-58.678,18.434],
  [-58.639,19.306],[-58.06,20.228],[-57.16,20.766]],.721,'755936');
 trace([[-59.706,15.394],[-59.284,14.687],[-58.487,14.227],[-57.614,13.491],
  [-56.227,13.341],[-55.537,12.836],[-54.137,12.516]],.351,'67512d');
 trace([[-59.183,17.216],[-59.742,17.934],[-59.838,18.613],[-60.142,19.279],
  [-60.043,20.134]],.268,'58472d');
 trace([[-59.347,16.218],[-58.337,16.459],[-57.613,16.322],[-56.713,16.595],
  [-56.027,17.094],[-54.847,17.434],[-54.137,18.097],[-52.871,18.348]],.475,'705938');
 trace([[-58.144,16.351],[-57.336,15.654],[-56.598,15.454],[-55.926,14.864],
  [-55.108,14.792]],.171,'856843');
 trace([[-56.876,16.527],[-56.329,17.561],[-56.379,18.139],[-55.992,18.924],
  [-56.188,19.521]],.13,'685738');
 trace([[-58.678,18.394],[-58.127,18.816],[-57.062,18.976],[-56.62,19.366]],.156,'5b452e');
}
