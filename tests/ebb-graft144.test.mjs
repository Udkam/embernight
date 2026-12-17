import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {graftKind,graftTip} from '../src/game/ebb/grafted-bud.js';
import {passage} from './ebb-pilot.mjs';
import {areas,ahead,dist,PI,direction} from '../src/game/land.js';

const opts={seed:214,order:[5],rim:true,slots:[0,1,2,3,4,5],collect:false,finish:false,
 stop:'Aurora-won',snap:['Aurora-world','Aurora-start']};
const get=j=>j.s.fight?.strokes?.find(q=>q.kind===graftKind&&!q.cut);
function start(doc){
 const j=new Crossing(214,doc,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<500&&j.s.countdown;i++)j.step({});
 return j;
}
function stepTo(j,d,m=.31){
 const p=j.s.p,x=d.x-p.x,y=d.y-p.y,l=Math.hypot(x,y);
 j.step(l>m?{x:x/l,y:y/l}:{});
}
test('the new botanical sweep has a real single stem that ordinary blades can sever',()=>{
 const v=passage(opts);
 assert.ok(v.bouts.some(q=>q.id==='Aurora'&&q.won),'normal existing battle can be defeated');
 const world=v.images.find(k=>k[0]==='Aurora-world')[1],o=areas.Aurora;
 let proof=null;
 for(const [x,y] of [[0,-6],[7,0],[-7,0],[-6,-4],[6,4],[5,-6],[-4,-7],[-5,4],[1,7],[0,-4]]){
  const j=start(world);const s=j.s;
  for(let i=0;i<2850&&s.fight&&!s.death;i++){
   if(s.p.hp<72&&s.p.flasks&&!s.p.healCD)j.press('heal');
   stepTo(j,{x:o.x+x,y:o.y+y});
   const z=get(j);
   if(!z||z.t>.07||s.p.hp<11||s.shots.some(q=>!q.ally))continue;
   const cp=checkpoint(s);
   assert.ok(validCheckpoint(cp));
   const sit=start(cp),cut=start(cp),walk=start(cp),hp=s.p.hp,safe=ahead(s.p,z.a-z.graftSide*PI*.5,2.79);
   if(graftTip(z)!==0)continue;
   cut.press('light',direction(cut.s.p,z));
   let roots=0,grew=0,blocked=0,graftHit=false;
   for(let n=0;n<250;n++){
    if(n===32&&!cut.s.p.swing&&get(cut))cut.press('light',direction(cut.s.p,z));
    sit.step({});cut.step({});stepTo(walk,safe);
    const live=get(sit);if(live){roots++;graftHit ||= live.hit;if(graftTip(live)>3.11)grew++;}
    if(get(cut))blocked++;
   }
   if(graftHit&&cut.s.enemies[0]?.hp===cp.state.enemies[0].hp&&sit.s.p.hp===Math.max(0,hp-13)&&cut.s.p.hp===hp&&!get(cut)&&blocked<118&&walk.s.p.hp===hp&&roots>121&&(hp<=13||grew>20)){
    proof={cp,hp,z,safe,blocked};break;
   }
  }
  if(proof)break;
 }
 assert.ok(proof,'an ordinary cut cancels the true vine without any new skill; ordinary step is a separate safe option');
 if(process.env.EMBER_GRAFT_QA){
  writeFileSync(process.env.EMBER_GRAFT_QA+'/144-orchard-natural.json',JSON.stringify(proof.cp));
  const {cp,...data}=proof;writeFileSync(process.env.EMBER_GRAFT_QA+'/144-orchard-geometry.json',JSON.stringify(data));
 }
});