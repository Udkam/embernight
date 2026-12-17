
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {creeks,roadAllowed} from '../src/game/ebb/delta.js';
import {paperAt,paperHanded,paperReceiver,paperLand,paperInvite} from '../src/game/ebb/paper-home.js';
import {paperHomeRoom,paperRoutes} from '../src/game/ebb/paper-home-layout.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const link=(a,b)=>creeks[a].find(x=>x.to===b);
export function eavesReplay(cp,mode){
 const q=paperRoutes[mode],other=paperRoutes[mode==='return'?'archive':'return'];
 const proofs={},fixtures={};
 function note(s,label,mark){
   mark(label);
   proofs[label]={room:s.id,x:s.p.x,y:s.p.y,hp:s.p.hp,cash:s.cash,coins:s.stats.coins,
     story:indexRows(s,'story').map(q=>q[0]),paper:paperLand(s),hand:paperHanded(s),
     open:roadAllowed(s,link(paperHomeRoom,q.to).path),closed:!roadAllowed(s,link(paperHomeRoom,other.to).path)};
   const fixture=checkpoint(s);
   assert.ok(validCheckpoint(fixture));
   fixtures[label]=fixture;
 }
 const r=passage({fromCheckpoint:cp,seed:cp.state.seed,style:'arc',counterplay:true,sideTrip({s,walk,command,wait,menu,roam,mark}){
   assert.equal(s.id,'Registry');
   if(!paperInvite(s)){
     note(s,'old-uninvited',mark);
     command('interact');wait(34);
   }
   assert.equal(paperInvite(s),mode);
   note(s,'entry-open',mark);
   roam(paperHomeRoom,[link('Registry',paperHomeRoom)]);
   note(s,'inside-eaves',mark);
   walk(paperAt(),.655);
   note(s,'sender',mark);
   command('interact');note(s,'placed-panel',mark);
   menu('resume');wait(37);note(s,'flight',mark);
   wait(65);note(s,'placed',mark);
   assert.ok(proofs.placed.open&&proofs.placed.closed);
   roam(q.to,[link(paperHomeRoom,q.to)]);
   note(s,'arrival',mark);
   const dest=paperReceiver(s);assert.equal(dest.key,mode);
   walk(dest.pos,.64);
   note(s,'recipient',mark);
   command('interact');
   assert.equal(s.panel?.title,q.receiver);
   menu('resume');wait(47);note(s,'read',mark);
   command('interact');menu('resume');wait(29);note(s,'reread',mark);
   assert.ok(proofs.read.story.includes('eavesReceipt')&&!proofs.recipient.story.includes('eavesReceipt'));
   assert.equal(proofs.reread.coins,proofs.recipient.coins);
   assert.equal(proofs.reread.cash,proofs.recipient.cash);
   roam(paperHomeRoom,[link(q.to,paperHomeRoom)]);note(s,'return-eaves',mark);
   roam('Registry',[link(paperHomeRoom,'Registry')]);note(s,'return-registry',mark);
 }});
 const total=r.tape.length;
 return {seed:r.j.s.seed,proofs,fixtures,marks:r.marks,tape:r.tape,total};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const out=resolve(process.argv[2]),all={};
 for(const mode of ['archive','return']){
   const r=eavesReplay(JSON.parse(readFileSync(resolve(out,'31-old-style-choice-'+mode+'.json'),'utf8')),mode);
   for(const name of ['sender','placed','recipient','read','return-registry']){
     writeFileSync(resolve(out,'46-'+name+'-'+mode+'.json'),JSON.stringify(r.fixtures[name]));
   }
   const {fixtures,...meta}=r;all[mode]=meta;
 }
 writeFileSync(resolve(out,'46-eaves-inputs.json'),JSON.stringify(all));
 console.log(JSON.stringify(Object.entries(all).map(([k,q])=>[k,q.total,Object.entries(q.proofs).map(([n,p])=>[n,p.room,p.hp,p.paper,p.hand])])));
}
