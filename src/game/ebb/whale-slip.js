import {stain} from './festival-joinery.js';
import {finished} from './delta.js';
import {wheelAt} from './gillwheel-set.js';
import {whaleCourt} from './whale-pressure.js';
import {dockSurfaces,iron} from './whale-slip-metal.js';
import {slipWalls} from './whale-slip-shell.js';
import {slipGear} from './whale-slip-gear.js';
export {mountLung} from './whale-slip-ways.js';

// No lingering timer. A retry, cancelled jet or saved intake gets the
// same attitude as the authored pressure stroke on that frame.
export function slipPressure(s,reduced=false){
 const strokes=!reduced&&s.id===whaleCourt&&s.fight?.strokes;
 const force=predicate=>{
  const z=strokes&&strokes.find(z=>!z.cut&&z.t>=z.wind&&z.t<z.life&&predicate(z));
  return z?Math.sin(Math.PI*(z.t-z.wind)/(z.life-z.wind)):0;
 };
 return {draw:force(z=>z.kind==='flux'&&z.pull===-1),spit:force(z=>z.shape==='lee')};
}

export function mountWhaleSlip(o,group,batch,light){
 group.name='WhaleDrydock';
 const plates=batch(),sides=batch(),surface=dockSurfaces(o,light);
 const mat=light.material();
 mat.uniforms.printGain={value:0};mat.uniforms.atelier={value:0};
 plates.cap(o.edge,.002,stain('685b4d'));
 const cover=slipWalls(sides,o,group,batch,surface.timber);
 const deck=iron(plates.bake(surface.plates)),keel=iron(sides.bake(surface.timber));
 deck.name='DryDockBed';keel.name='WhaleMould';group.add(deck,keel);
 const gear=slipGear(o,group,batch,mat);
 return {valve:gear.valve,mat,draw(s,t,f){
  const a=slipPressure(s,f.reduced);
  const cleared=finished(s,o.id)&&!(s.id===o.id&&s.fight);
  surface.draw(a,cleared,s.now,f.reduced);
  cover(a.draw-.79*a.spit);
  gear.draw(wheelAt(s,t,f.reduced),a);
 }};
}
