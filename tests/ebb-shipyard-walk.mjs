import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {islands} from '../src/game/ebb/delta.js';
import {trestleCrank} from '../src/game/ebb/drift.js';
import {deepSignal} from '../src/game/ebb/passage.js';

const circuits={
 WharfTrestle:[[280.28,147.22],[284.57,149.94],[287.36,152.04],[289.94,153.63],[293.18,159.04],[296.75,164.56],[301.57,168.17],[305.3,167.4]],
 Crystal:[[281,139.94],[286.13,139.56],[291.05,139.3],[296.11,138.94],[300.47,138.38],[304.41,137.32],[309.7,136.35]],
 Keelbone:[[274,134.1],[273.59,128.57],[273.09,122.13],[273.24,117.31],[273.63,111.71],[273.83,106.7]],
 Gills:[[268.13,136.27],[263.71,131.89],[258.5,126.54],[254,122.08],[248.13,118.57],[242.95,115.36],[237.3,112.08]]
};
export const shipRoutes=Object.keys(circuits);
export function shipyardWalk(id,fromCheckpoint){
 const source=fromCheckpoint||JSON.parse(readFileSync(new URL('./ebb-airlock-float81-fixture.json',import.meta.url),'utf8')).start;
 const path=circuits[id];
 const mids=path.map((_,i)=>'go'+i);
 const {images,tape,marks,j}=passage({fromCheckpoint:source,finish:false,collect:false,snap:mids,
  sideTrip({s,walk,wait,mark}){
   wait(192);mark('pool');
   const visit=(points,key)=>points.forEach(([x,y],i)=>{
    walk({x,y},.177);wait(18);mark(key+i);
   });
   visit(path,'go');assert.equal(s.id,id);
   wait(42);mark('shore');
   visit(path.toReversed(),'back');
   walk(islands.Airlock,.39);wait(25);mark('return');
   assert.equal(s.id,'Airlock');assert.equal(s.p.floor,0);
  }
 });
 return {tape,marks,images,j};
}

export function launchWalk(source){
 const snap=['door','outside','brass','over','start','tug','hush','turn','up','taut','again','mouth','knee','wake','ramp','landing'];
 return passage({fromCheckpoint:source,finish:false,collect:false,snap,
  sideTrip({s,walk,command,wait,mark}){
   const visit=(tag,n)=>{wait(n);mark(tag);};
   const crank=trestleCrank(s);
   visit('door',193);
   walk({x:crank.x-2.37,y:crank.y-.12},.142);visit('outside',37);
   assert.notEqual(deepSignal(s)?.id,'trestleCrank');
   walk({x:crank.x-1.647,y:crank.y+.458},.145);visit('brass',21);
   assert.equal(deepSignal(s)?.id,'trestleCrank');
   walk(crank,.112);visit('over',49);
   walk({x:crank.x-.413,y:crank.y+1.657},.141);visit('start',45);
   command('interact');assert.ok(s.tide.arc.driftRig);
   visit('tug',17);visit('hush',28);visit('turn',38);visit('up',56);visit('taut',138);
   command('interact');visit('again',21);
   for(const [key,x,y] of [['mouth',307.952,171.87],['knee',311.23,175.46],['wake',317.92,181.08],['ramp',323.1,181.6],['landing',332.133,183.54]]){
    walk({x,y},.181);visit(key,21);
   }
   assert.equal(s.id,'DriftDeck');
  }
 });
}
