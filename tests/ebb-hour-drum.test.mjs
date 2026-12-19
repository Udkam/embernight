import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {workSignal,table,practice,beatAt,designs,withinDock} from '../src/game/ebb/workshops.js';
import {islands,creeks,finished} from '../src/game/ebb/delta.js';
import {inlay} from '../src/game/ebb/marquetry.js';
import {drumRoom as id,drumRadius,lampAt,layHourDrum} from '../src/game/ebb/hour-drum.js';
import {clear,dist} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {canPost} from '../src/game/ebb/postmark.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {passage} from './ebb-pilot.mjs';

const room=islands[id], fixture=process.env.EAVES_FIXTURE&&resolve(process.env.EAVES_FIXTURE,'243-lion-original-door.json');
const make=(v=0,assist=false)=>({id,p:{x:room.x,y:room.y},assist,now:0,done:{},
  tide:{arc:{workshops:[],inlays:{[id]:v},tries:{}}}});
const at=(s,n,part=.5)=>{s.now=(n+part)*(s.assist?.919:.679);};
function paint(s,reduced=false){
  const rows=[];
  inlay(new Proxy({},{get:(_,k)=>(...a)=>rows.push([k,...a])}),s,p=>[p.x-room.x,p.y-room.y],reduced);
  return rows;
}
test('a dock only highlights within the same reach as its input, including the smaller reset catch',()=>{
  const s=make();
  for(const radius of [1.39,1.48,1.482,1.55,2.5]){
    s.p.x=room.x+radius;
    const offered=!!workSignal(s);
    assert.equal(offered,radius<=drumRadius);
    assert.equal(paint(s).some(q=>q[0]==='circle'&&q[1]===0&&q[2]===0&&q[5]==='#f7c66f'),offered);
  }
  for(const x of [.812,.813,.814,1.2])assert.equal(withinDock({x,y:0},{x:0,y:0,k:-1}),x<=.813);
});
test('lit, closed, missed and already answered lamps follow the playable clock even with reduced motion',()=>{
  for(const assist of [false,true])for(const reduced of [false,true])for(let k=0;k<4;k++){
    const s=make(0,assist);
    for(const part of [.09,.18,.33,.49,.74,.79,.94]){
      at(s,k,part);
      const rows=paint(s,reduced),lit=rows.filter(q=>q[0]==='circle'&&q[4]==='#f7c66f');
      assert.equal(lit.length,+beatAt(s).open);
      if(lit.length)assert.ok(Math.hypot(lit[0][1]-lampAt(k)[0],lit[0][2]-lampAt(k)[1])<1e-6);
      if(reduced)assert.ok(!rows.some(q=>q[0]==='glow'));
    }
    at(s,k);assert.equal(practice(s,0).changed,true);
    at(s,k+4);
    const rows=paint(s,reduced);
    assert.ok(!rows.some(q=>q[0]==='glow'||q[0]==='circle'&&q[3]>22));
    assert.equal(rows.filter(q=>q[0]==='text'&&q[1]==='成').length,1);
    assert.equal(practice(s,0).changed,false);
  }
});
test('all 24 orders can miss, skip a cycle and repeat without losing a lamp or repeating the payout',()=>{
  const perms=a=>a.length?a.flatMap((n,i)=>perms(a.filter((_,j)=>j!==i)).map(t=>[n,...t])):[[]];
  for(const assist of [false,true])for(const order of perms([0,1,2,3])){
    const s=make(0,assist);
    let bits=0;
    for(const [i,n] of order.entries()){
      at(s,12*i+n,.04);
      assert.equal(practice(s,0).changed,false);
      assert.equal(table(s).v,bits);
      at(s,12*i+n);
      const q=practice(s,0);bits|=1<<n;
      if(i<3){
        assert.equal(q.message,designs[4].objective(bits));
        at(s,12*i+n+4);
        assert.equal(practice(s,0).changed,false);
        assert.equal(table(s).v,bits);
      }else assert.ok(q.done);
    }
    assert.deepEqual(s.tide.arc.workshops,[id]);
    assert.equal(practice(s,0),undefined);assert.equal(workSignal(s),undefined);
    assert.deepEqual(paint(s),[]);
  }
});
test('the flush instrument fits walkable ground and uses no freestanding central obstacle',()=>{
  const rows=[];
  layHourDrum(new Proxy({},{get:(_,name)=>(...args)=>rows.push([name,...args])}));
  for(const [kind,...args] of rows){
    const height=kind==='cap'?args[1]:args[3];
    assert.ok(height>=0&&height<.04);
    assert.ok(['cap','line','ring'].includes(kind));
  }
  assert.equal(rows.filter(([op,p,r,w,y,c])=>op==='ring'&&c==='321e26').length,4);
  for(let x=-2;x<=2;x+=.25)for(let y=-2;y<=2;y+=.25)
    assert.ok(clear({x:room.x+x,y:room.y+y},.377,id));
});
test('the final beat clears only its own stale toast, including an earlier save',()=>{
  for(const msg of [designs[4].objective(7),designs[4].advice,'四盏灯，光轮过金线时敲一下    3 / 4',
      '要等灯芯亮起。','这盏已经应过了。','别处的来信']){
    const s=make(7);s.toast={msg};at(s,3);
    assert.equal(practice(s,0).done,true);
    assert.equal(s.toast?.msg,msg==='别处的来信'?msg:undefined);
  }
});
test('243 can collect the lion letter first, return for a missed beat, reload mid-pattern and explicitly choose whether to post',
  {skip:!fixture||!existsSync(fixture)},()=>{
  let partial,ready;
  const go=(s,roam,to)=>roam(to,[creeks[s.id].find(q=>q.to===to)]);
  const hit=(s,wait,command,n)=>{
    for(let i=0;i<560;i++){
      const q=beatAt(s);if(q.open&&q.n===n){command('interact');wait(8);return;}
      wait(1);
    }
    assert.fail('missed cycle');
  };
  passage({fromCheckpoint:JSON.parse(readFileSync(fixture,'utf8')),sideTrip({s,battle,roam,walk,command,wait}){
    battle('LongWatch');assert.ok(s.tide.arc.readings.includes('LongWatch'));assert.ok(!canPost(s,4));
    go(s,roam,id);walk(room,.48);
    hit(s,wait,command,2);hit(s,wait,command,0);
    assert.equal(table(s).v,5);partial=checkpoint(s);assert.ok(validCheckpoint(partial));
  }});
  passage({fromCheckpoint:partial,sideTrip({s,walk,command,wait,menu}){
    const money=s.cash;
    assert.equal(table(s).v,5);
    walk({x:room.x-2.9,y:room.y},.2);assert.ok(!workSignal(s));
    walk({x:room.x+2.9,y:room.y},.2);walk(room,.5);
    hit(s,wait,command,2);assert.equal(table(s).v,5);
    hit(s,wait,command,3);hit(s,wait,command,1);
    assert.ok(canPost(s,4));assert.ok(s.panel.items.some(q=>q.key==='mail/address/lastfair'));
    menu('resume');wait(14);assert.ok(!s.toast);assert.equal(s.cash,money);
    assert.equal(s.tide.arc.posts.lastfair,undefined);
    ready=checkpoint(s);assert.ok(validCheckpoint(ready));
  }});
  passage({fromCheckpoint:ready,sideTrip({s,command,menu,walk,wait}){
    assert.ok(finished(s,id));assert.equal(deepSignal(s)?.id,'recall');
    const hp=s.p.hp,coins=s.cash;
    command('interact');menu('resume');wait(10);
    walk({x:room.x+3,y:room.y},.14);assert.ok(dist(s.p,room)>2.6);
    walk({x:room.x-3,y:room.y},.14);
    assert.deepEqual([s.p.hp,s.cash,s.tide.arc.posts.lastfair],[hp,coins,undefined]);
  }});
});
