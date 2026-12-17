import {orreryRoom,orreryDeck} from './orrery-harbor.js';
import {potsRoom,potsFloor} from './pots-layout.js';
import {kettleFloor,kettleYard} from './kettle-yard.js';
import {wingsFloor,wingsProps} from './canvas-yard.js';
import {washFloor,washPosts} from './wash-shelf.js';
// The block plan for lower boss courts. Coordinates are metres relative to
// the local landing. This is shared geometry, not a second collision map.
// Directional styles describe the safe route around an actual obstruction.
import {lockRails} from './lock-layout.js';
import {flueYard} from './flue-yard.js';
import {landscapeSheet} from './landscape-sheet.js';
import {juryFloor,wickFloor} from './backstage.js';
import {rookRoom,rookYard} from './rook-yard.js';
import {winderBay} from './machine-cut.js';
import {snowTerrace,crystalCourt} from './winter-banks.js';
import {foldRoom,foldFloor} from './folded-measure.js';
import {huntRoom,huntFloor} from './reed-hunt.js';
import {exchangeRoom,exchangeFloor} from './star-exchange.js';
export const bellPlan=Object.freeze({x:548,y:0,rx:22.4,ry:19.38,inner:11.42,stations:8});
const design=(style,shape,props)=>({style,shape,props});
export const courts={
 Washbank:design('wash-shelf','scroll',washPosts),
 Wings:design('canvas-yard','stage',wingsProps),
 [foldRoom]:design('countermarked-gallery','nave',[]),
 [huntRoom]:design('silt-weir','nave',[[-12.7,3.9,1.32],[11.3,-5.7,1.18]]),
 [exchangeRoom]:design('star-instrument','nave',[[-12.72,5.1,1.24],[11.96,3.61,1.03]]),
 NameEaves:design('bent-paper-eaves','arch',[]),
 Registry: design('seal-stacks','square',[[0,-7.8,1.28],[-6.3,1.8,1.39],[6.6,2.5,.93],[-4.2,-6.3,.74]]),
 Landscape:design('white-channel','scroll',[[-9.9,-2.6,1.51],[-9.9,3.26,.87],[8.8,4.4,1.38],[10.2,-4.2,.78]]),
 Judges:  design('jury-aisle','arch',[[-6.54,-4.6,.97],[6.54,-4.6,.97],[-8.8,2.1,.83],[8.8,2.1,.83]]),
 Apron:   design('wings','stage',[[-8.8,2.1,1.36],[8.8,2.1,1.36],[-8.3,-5.76,.97],[8.3,-5.76,.97]]),
 LampCinema:design('missing-frame','stage',[[-8.9,-3.9,1.14],[8.8,-4.9,.94],[-7.95,5.55,.91],[7.44,4.19,1.37]]),
 DriftDeck:design('drifting-street','nave',[[-9.38,-3.34,.87],[8.88,-2.92,.918],[-7.48,7.05,.82],[8.86,7.686,.769]]),
 DebtStall:design('receipt-row','square',[[-7.72,-5.92,.936],[7.97,-4.18,1.003],[-8.16,5.14,.784],[8.49,6.73,.862]]),
 FloodOffice:design('counterweighted-sluice','nave',lockRails),
 FoldStage:design('two-page-crossing','stage',[[-9.67,-3.76,.79],[9.41,-4.17,.88],[-8.86,6.17,.875],[8.34,6.58,.83]]),
 Flue:    design('kiln-mouth','arch',[[-5.2,5.4,1.58],[4.63,5.4,1.58],[-8.1,-4.6,1.09]]),
 Vitrify: design('crack-islands','scroll',[[-7.8,-5.4,1.31],[7.14,4.8,1.49],[.4,8.27,.92],[10.5,-4.65,.74]]),
 Muzzle:  design('paw-pass','round',[[-9.7,2.2,1.54],[7.2,-5.8,1.64],[6.8,-1.01,.89]]),
 Crystal: design('nave','arch',[[-5.6,-6.26,.91],[5.6,-6.26,.91],[-5.6,6.26,.91],[5.6,6.26,.91]]),
 Turret:  design('orthogonal','square',[[-7,0,1.54],[0,7,1.15],[7,0,1.54],[0,-7,1.15]]),
 Bells:   design('three-niches','round',[[-8.86,-1.36,1.14],[4.23,-7.2,1.38],[4.23,7.2,1.38]]),
 Umbra:   design('divide','eye',[[-8.9,-2.44,1.52],[-4.48,-6.92,1.06],[9.4,3.99,1.02]]),
 Epicycle:design('orbits','round',[[-5.23,-7.14,.87],[8.18,4.73,1.27],[-4.9,7.8,1.34]]),
 Posthouse:design('return-corner','arrow',[[-7.7,3.7,1.48],[-5.61,-5.3,1.1],[7.8,6.1,1.14]]),
 Manyfaces:design('reflection','eye',[[-7.3,0,1.22],[7.3,0,1.22],[-4.3,-6.59,.88],[4.3,6.59,.88]]),
 Simmer:  design('floating-leaves','round',[[-.7,-7.61,.91],[8.23,1.24,1.41],[-7.33,3.88,1.23]]),
 Bronchus:design('bulkhead','nave',[[3.42,-6.4,1.36],[3.42,5.3,1.36],[-7.88,-3.66,1.08]]),
 LongWatch:design('firecracker-arc','square',[[-9.9,.5,1.41],[-7.3,-5.2,1.07],[-3.12,-7.71,.91],[6.84,6.1,1.13]]),
 Aurora:  design('petal-steps','eye',[[8.61,0,1.31],[-4.3,-6.2,1.04],[-4.3,6.2,1.04],[0,8.48,.71]]),
 DryHeart:design('bell-ambulatory','round',[[-19.25,0,1.42],[0,17.48,1.28],[19.26,0,1.44],[0,-17.53,1.31]]),
};
const exponents={round:2,square:3.63,scroll:2.91,arch:2.69,stage:3.16,eye:1.62,arrow:2.16,nave:2.71};
const tau=Math.PI*2;
export const stations=Array.from({length:bellPlan.stations},(_,k)=>{
 const a=Math.PI/8+k*tau/bellPlan.stations;
 return Object.freeze({a,x:bellPlan.x+15.72*Math.cos(a),y:bellPlan.y+15.72*Math.sin(a)});
});
export function floorFor(id,rx,ry,count,start,round){
 if(id===foldRoom)return foldFloor;
 if(id===huntRoom)return huntFloor;
 if(id===exchangeRoom)return exchangeFloor;
 if(id==='Flue')return flueYard;
 if(id==='Washbank')return washFloor;
 if(id==='Landscape')return landscapeSheet;
 if(id==='Judges')return juryFloor;
 if(id==='Wick')return wickFloor;
 if(id==='Wings')return wingsFloor;
 if(id===kettleYard)return kettleFloor;
 if(id===potsRoom)return potsFloor;
 if(id==='Crust')return snowTerrace;
 if(id==='Winder')return winderBay;
 if(id===rookRoom)return rookYard;
 if(id===orreryRoom)return orreryDeck;
 if(id==='Crystal')return crystalCourt;
 const d=courts[id];
 if(!d)return null;
 const n=id==='DryHeart'?24:Math.max(count,12),t=2/exponents[d.shape];
 return Array.from({length:n},(_,i)=>{
  const a=id==='DryHeart'?i*tau/n:start+i*tau/n,cs=Math.cos(a),sn=Math.sin(a);
  // Every old collision floor still belongs to its court. Embankments and
  // cutaways are formed by the authored interior props, not stolen floor.
  return [round(rx*Math.sign(cs)*Math.abs(cs)**t),round(ry*Math.sign(sn)*Math.abs(sn)**t)];
 });
}
export function innerEdge(q,r,from=q){
 const d=p=>Math.hypot(p.x-bellPlan.x,p.y-bellPlan.y);
 const bound=bellPlan.inner-r+.001;
 // A save made by an earlier build can live on the far side of this edge.
 // Such a player can walk along it or get back in, never outside it farther.
 return d(q)<=Math.max(bound,d(from))+.00001;
}
export const finalKey='undertowDryHeart';
export const darkKey='encoreDryHeart';
export const projectionFloor=Array.from({length:8},(_,i)=>{
 const a=i*Math.PI/4,t=2/1.9, c=Math.cos(a),s=Math.sin(a);
 return [Math.round(15200*Math.sign(c)*Math.abs(c)**t)/1e3,Math.round(13000*Math.sign(s)*Math.abs(s)**t)/1e3];
});
export function screenEdge(q,r,p=q){
 return projectionFloor.every(([x,y],i)=>{
   const [u,v]=projectionFloor[(i+1)%projectionFloor.length], dx=u-x,dy=v-y;
   const d=z=>(z.y-y)*dx-(z.x-bellPlan.x-x)*dy;
   return d(q)>=Math.min(r*Math.hypot(dx,dy),d(p))-.00001;
 });
}
export const openingGate=s=>s.fight?.key===finalKey&&s.enemies.some(e=>e.model==='Anchorite'&&e.phase>=2);

