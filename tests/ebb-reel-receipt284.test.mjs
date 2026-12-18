import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {reelExitCases} from '../src/game/ebb/reel-exit-layout.js';
import {applyReceiptFoot,receiptBlocked,receiptStops} from '../src/game/ebb/reel-receipt-foot.js';
import {reelReceipt,reelExit} from '../src/game/ebb/reel-exit.js';
import {creeks,roadAllowed,crossings} from '../src/game/ebb/delta.js';
import {direction,dist,nearestSafe,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

for(const [side,v] of Object.entries(reelExitCases)){
 test(side+' receipt does not block the room before its real cinema choice',()=>{
   const p={x:v.post.x-1.35,y:v.post.y,floor:0,r:.377},s={run:true,id:v.room,p,tide:{arc:{}}};
   const blocked=()=>receiptStops(p,v.post,p.r,{id:v.room});
   assert.ok(!blocked());
   s.tide.arc.reelStory=side;
   applyReceiptFoot(s,tideLand.support);assert.ok(blocked());
   assert.ok(!receiptStops(p,v.post,p.r,{id:'LampCinema'}));
   s.fight={};applyReceiptFoot(s,tideLand.support);assert.ok(!blocked());
 });

 test(side+' real choice reaches, rereads and leaves a solid receipt, including an older save inside it',
  {skip:!process.env.EAVES_FIXTURE},()=>{
   const read=n=>JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+n,'utf8'));
   for(const legacy of [false,true]){
     const cp=read(legacy?'284-'+side+'-actual-old-center.json':'53-'+side+'-chose.json');
     assert.ok(validCheckpoint(cp));const original=cp.state;
     const flow=passage({fromCheckpoint:cp,collect:false,sideTrip({s,walk,command,menu,wait}){
       function follow(room){
         const edge=creeks[s.id].find(z=>z.path.slug===v.edge);
         assert.ok(edge?.to===room&&roadAllowed(s,edge.path));
         for(const [i,[x,y]] of edge.path.points.entries())
           walk(i===0||i===edge.path.points.length-1?nearestSafe(i?room:s.id,{x,y},.56):{x,y},.431);
         assert.equal(s.id,room);
       }
       if(!legacy){follow(v.room);walk(v.post,1.01);}
       else {assert.ok(dist(original.p,v.post)<.04);assert.ok(dist(s.p,original.p)<1.15);}
       assert.equal(s.p.floor,0);
       const a=direction(s.p,v.post);
       wait(35,{x:Math.cos(a),y:Math.sin(a)});
       assert.ok(!receiptBlocked(side,s.p,s.p.r));
       walk(v.post,1.01);
       assert.ok(dist(s.p,v.post)<1.271,JSON.stringify([side,legacy,s.id,s.p.x,s.p.y,dist(s.p,v.post)]));
       assert.ok(!reelExit(s).read&&reelReceipt(s).name===v.name);
       command('interact');assert.equal(s.panel?.title,v.name);menu('resume');wait(26);
       assert.ok(reelExit(s).read);
       command('interact');menu('resume');wait(26);
       // Walk around the actual prop when the old centre save restores on its far side.
       const target=creeks[s.id].find(z=>z.path.slug===v.edge).path.points[0];
       const aroundX=v.post.x+1.68;
       walk({x:aroundX,y:s.p.y},.23);
       walk({x:aroundX,y:target[1]},.34);
       follow('LampCinema');
       assert.equal(s.cash,original.cash);
       assert.equal(s.stats.coins,original.stats.coins);
       assert.equal(s.p.hp,original.p.hp);
       assert.equal(s.tide.arc.reelStory,side);
       assert.ok(s.tide.chronicle.reelExit.read&&validCheckpoint(checkpoint(s)));
       assert.equal(roadAllowed(s,crossings.LetterReturn),side==='restore');
     }});
     assert.ok(flow.tape.some(x=>x!==null)&&flow.tape.length>10);
   }
 });
}
