import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {creeks,crossings,finished,keyhole,roadAllowed} from '../src/game/ebb/delta.js';
import {iceRoom,iceClaspPose} from '../src/game/ebb/ice-relay.js';
import {areas,dist,direction,pathAround} from '../src/game/land.js';
import {driftActions,trestleCrank} from '../src/game/ebb/drift.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';

const origin='236-old-real-flat-Muzzle-Keelbone.json';
const saved='229-native-crystal-won-saltdrift-return.json';

function letOut({s,command}){
 const p=s.p,d=s.fight.drift;
 if(!d||d.axle||d.cords===7)return;
 if(p.flasks&&p.hp<55&&!p.healCD&&!p.swing&&!p.buffer.some(k=>k.key==='heal'))command('heal');
 const post=driftActions(s).filter(q=>q.id==='driftCord').sort((a,b)=>dist(p,a.pos)-dist(p,b.pos))[0];
 if(!post)return;
 const r=dist(p,post.pos);
 if(post.on&&r<1.62){command('interact');return {};}
 if(r<1.1)return {};
 if(r>4.73&&p.steps&&!p.dashCD&&!p.dodge)command('dash');
 const a=direction(p,pathAround(s.id,p,post.pos)[0]||post.pos);
 return {x:Math.cos(a),y:Math.sin(a)};
}
function arriveFromRoof({s,walk,roam,battle,command,wait,mark}){
 battle('Keelbone');roam('Airlock');roam('WharfTrestle');
 walk(trestleCrank(s),.51);command('interact');wait(25);
 battle('DriftDeck');
 assert.equal(s.tide.arc.driftResult,'lights');
 assert.ok(roadAllowed(s,crossings.RoofLanding)&&!roadAllowed(s,crossings.AxleLanding));
 for(const tag of ['open','return']){
  const road=creeks[s.id].find(q=>q.path.slug==='RoofLanding');
  for(const [i,[x,y]] of road.path.points.entries()){
   walk({x,y},.36);wait(38);mark(tag+i);
   const look=(label,x,y)=>{walk({x,y},.216);wait(36);mark(label);};
   if(i===0&&tag==='open')look('openTimber',335.22,170.96);
   if(i===1&&tag==='open'){
    // The level route really meets the night watch's hand-off, in
    // both directions. Test that neither side becomes a dead end.
    look('crossing',335.46,161.483);
    look('sideWest',329.19,164.53);
    look('sideEast',337.584,160.97);
    look('back',335.46,161.483);
    look('openTiles',332.709,154.79);
   }
   if(i===(tag==='open'?1:0)){walk({x:329.3,y:149.1},.24);wait(38);mark(tag+'Rim');}
  }
  walk(areas[road.to],1.81);
  assert.equal(s.id,road.to);mark(tag+'Inside');
 }
}

// The first route comes down from the wolf. The second first clears
// Salt Snow on foot. A third starts with the actual post-battle journal.
export function crystalReplay(mode='wolf'){
 assert.ok(['wolf','salt','return','retry','roof'].includes(mode));
 const snow=mode==='salt'||mode==='return',won=mode==='return';
 const source=won?saved:origin;
 const fromCheckpoint=JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs',source),'utf8'));
 if(mode==='roof'){
  const {j,tape,marks}=passage({fromCheckpoint,skirmish:letOut,counterplay:true,collect:false,sideTrip:arriveFromRoof});
  return {source,seed:j.s.seed,tape,marks};
 }
 let stamp;
 const {j,tape,marks,bouts}=passage({fromCheckpoint,collect:false,lose:mode==='retry'?iceRoom:null,
  skirmish({s}){
   if(s.id!==iceRoom)return;
   const first=s.fight.strokes?.find(z=>z.kind==='refuge'&&!z.hit&&!z.cut);
   if(!first||first.t<.39)return;
   if(!first.iceStep)stamp('warm');
   if(first.iceStep===1&&first.t>.77)stamp('paired');
   const pin=iceClaspPose(s);
   if(pin?.legal&&pin.left<1.72)stamp('pin');
  },
  sideTrip({s,walk,mark,wait,battle,roam,command,menu}){
   stamp=k=>mark(k,false);
   const visit=(name,x,y,r=.198)=>{
    if(x!=null)walk({x,y},r);
    wait(39);
    mark(name);
   };
   if(!won){
    visit('wolf',309,103,.48);
    if(snow){roam('Snowdrift');battle('Snowdrift');}
   }
   if(snow)visit('salt',346,99,.51);
   const from=s.id,{path}=creeks[from].find(q=>q.to===iceRoom);
   assert.equal(from,snow?'Snowdrift':'Muzzle');
   assert.equal(keyhole(s,iceRoom),'');
   assert.ok(roadAllowed(s,path)&&!roadAllowed(s,crossings.RoofLanding));
   for(const [i,[x,y]] of path.points.entries()){
    visit(['leave','cut','arrival'][i],x,y,.23);
    if(i===1)assert.ok(snow?s.p.floor<-.98:Math.abs(s.p.floor)<.03);
   }
   assert.equal(s.id,iceRoom);
   visit('aisle',323,134,.61);
   visit('veil',323,121.6);
   visit('west',307.89,130.61);
   visit('keel',307.76,137.26);
   visit('roof',325.72,146.1);
   visit('east',338.73,137.23);
   visit('gallery',338.52,130.61);
   visit('bride',323,134,.51);
   if(!won)battle(iceRoom);
   assert.ok(finished(s,iceRoom));
   visit('after');
   visit('fallen',323,123.04);
   if(won){
    const note=letter(iceRoom);
    visit('note',note.x,note.y);
    assert.equal(deepSignal(s).id,'letter');
    command('interact');stamp('read');menu('resume');wait(21);mark('taken');
    assert.ok(s.tide.arc.readings.includes(iceRoom));
   }
   for(const [i,[x,y]] of path.points.slice().reverse().entries())visit(['threshold','reverse','head'][i],x,y,.23);
   visit('home',snow?346:309,snow?99:103,.78);
   assert.equal(s.id,from);
  }});
 if(mode==='retry')assert.ok(bouts.some(q=>q.id===iceRoom&&!q.won));
 return {source,seed:j.s.seed,tape,marks};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.stdout.write(JSON.stringify(crystalReplay(process.argv[2])),'utf8');
}
