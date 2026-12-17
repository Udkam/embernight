// Descent: a physical interrupted rim, six real opening bearings.
// Keyframes are data used for every viewport, not screenshot crops.
import {clamp,mix} from '../land.js';
import {heart} from './delta.js';
import {basinWitness} from './under-ledger.js';
const x=321,y=0;
export const bowlScene=[
 [heart,1.503,'阿釜把碗反扣过来。碗里照出六条桥。','无眠集'],
 [heart,2.487,'潮籍上说，水下已经没有人。那是写给不来这里的人看的。','碗底回声'],
];
export const bowlAudio=[
 [.184,'crock',.51,.917],[.718,'keel',.493,.734],[1.814,'pipe',.42,.87],[2.944,'pipe',.354,1.064],[3.41,'bell',.465,.82]
];
export const bowlShots=[
 [{x:x+.53,y:2.56,z:1.86,w:8.34,turn:.255,pitch:.37},{x:x+.23,y:1.67,z:1.01,w:12.46,turn:.119,pitch:.523}],
 [{x:x+1.043,y:1.32,z:1.213,w:13.02,turn:.128,pitch:.561},{x:x+.3,y:1.234,z:.41,w:30.4,turn:.021,pitch:.867}]
];
export function bowlFrame(s,frame,subject,reduced){
 const cut=s.cut,row=bowlShots[cut.index];
 if(!row)return null;
 const n=clamp(cut.t/cut.rows[cut.index][1]),p=reduced?.63:n*n*(3-2*n);
 const out=Object.fromEntries(Object.keys(row[0]).map(k=>[k,mix(row[0][k],row[1][k],p)]));
 subject.x=s.p.x;subject.y=s.p.y;subject.a=-1.571;
 const token=basinWitness(s),shift=token&&cut.index===0?(reduced?.65:.93- .44*p):0;
 const f=frame(out.x-shift,out.y+.14*shift,out.z,out.w,reduced?0:out.turn,out.pitch,cut.index===0);
 f.bowlTilt=.62*(1-clamp((cut.elapsed-1.09)/.69));
 return f;
}
