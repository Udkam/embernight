import {designs,tether} from './workshops.js';

export const kiteYard='KiteYard';
const rules=designs[0];
const solved=Array.from({length:rules.limit+1},(_,i)=>i)
 .find(i=>{const [x,y]=tether(i).at(-1);return x===4&&y===8;});
const settle=s=>s.done?.[kiteYard]&&s.tide?.arc?.workshops?.includes(kiteYard);
export const kiteBits=s=>settle(s)?solved:s.tide?.arc?.inlays?.[kiteYard]??rules.start;

// At the north folds the stock portrait lead exposes empty river while
// the destination is below the controls. Return smoothly to stock camera
// before the player steps out to either neighbour.
export function kiteYardLead(s,o,portrait){
 if(o?.id!==kiteYard||s.fight||s.cut||s.death||Math.abs(s.p.floor||0)>.08)return 0;
 const unit=v=>Math.max(0,Math.min(1,v)), smooth=t=>t*t*(3-2*t);
 const u=smooth(unit((o.y-s.p.y-.55)/2.9));
 const edge=smooth(unit((8.2-Math.abs(s.p.x-o.x))/3.0))*smooth(unit((8.65-(o.y-s.p.y))/2.05));
 return (portrait?3.7:1.35)*u*edge;
}
const deck=(x,y,r)=>[[x-r,y-r*.61],[x-r*.63,y-r],[x+r*.63,y-r],[x+r,y-r*.61],
 [x+r,y+r*.61],[x+r*.63,y+r],[x-r*.63,y+r],[x-r,y+r*.61]];
function rope(b,path){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],q=path[i];
  b.line(a,q,.171,.088,'473239',.06);
  b.line(a,q,.091,.094,'e9bb80',.25);
 }
}
export function buildKiteYard(base,boards,wires,done){
 for(const [i,{x,y}] of rules.docks.entries()){
  base.cap(deck(x,y,.77),.049,'78634e',.07,.97);
  base.cap(deck(x,y,.645),.058,'9a7a51',.04,.94);
  base.cap(deck(x,y,.205),.076,'4b4950',.07,.90);
  for(const sign of [-1,1]){
   const b=boards[i][sign>0?1:0],a=[x-.77,y-.77*sign],c=[x+.77,y+.77*sign];
   b.line(a,c,.202,.067,'524044',.065);
   b.line(a,c,.068,.076,'a6bdac',.08);
  }
 }
 const [start]=tether(rules.start);
 base.cap(deck(start[0],start[1],.32),.044,'846a51',.04,.93);
 // Red slot is a real flush receiving frame on the south side, not the
 // unrelated panes on the façade to the north. Leave its centre walkable.
 for(const x of [3.24,4.76]){
  base.line([x,7.04],[x,8.08],.195,.078,'a24a40',.14);
  base.cap(deck(x,7.39,.132),.087,'dca06a',.1,.94);
 }
 base.line([3.24,7.93],[4.76,7.93],.18,.075,'a24a40',.12);
 for(let bits=0;bits<=rules.limit;bits++)rope(wires[bits],tether(bits));
 done.cap(deck(4,7.72,.337),.099,'cfab71',.21,.93);
 done.line([3.84,7.74],[4.12,7.74],.031,.102,'f2e2b3',.1);
}
export function mountKiteYard(o,group,batch,mat){
 if(o.id!==kiteYard)return ()=>{};
 const base=batch(),boards=rules.docks.map(()=>[batch(),batch()]),
  wires=Array.from({length:rules.limit+1},()=>batch()),done=batch();
 buildKiteYard(base,boards,wires,done);
 const standing=base.bake(mat),folds=boards.map(pair=>pair.map(b=>b.bake(mat))),
  paths=wires.map(b=>b.bake(mat)),paper=done.bake(mat);
 group.add(standing,...folds.flat(),...paths,paper);
 for(const p of [...folds.flat(),...paths,paper])p.visible=false;
 return s=>{
  const bits=kiteBits(s);
  for(const [i,ps] of folds.entries())for(const [b,p] of ps.entries())p.visible=b===((bits&(1<<i))?0:1);
  for(const [i,w] of paths.entries())w.visible=i===bits;
  paper.visible=!!settle(s);
 };
}
