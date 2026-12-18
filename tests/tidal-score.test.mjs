import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { listeningLayout } from '../src/game/tide/records.js';
import { Concert } from '../src/game/concert.js';
import { cycles, paces, estuary, ironwork } from '../src/game/tide/soundbank.js';
import { sceneCues } from '../src/game/tide/script.js';
import { cuts } from '../src/game/cues.js';
import { movement, parts, program, takes, loopOffset, tempo, envelope, incoming, cycleLength } from '../src/game/tide/music.js';
import { RiverJourney } from '../src/game/tide/river.js';

const read=(key,enc)=>readFileSync(new URL('../src/assets/audio/tide/'+key,import.meta.url),enc);
test('all cycle-locked stems, the location recording and field cues match the rendered audio',()=>{
  const ledger=JSON.parse(read('ledger.json','utf8'));
  assert.deepEqual(ledger.themes,['水下第三声','熄灯以前','百舟过顶','穿针雨','影在水先',
    '小灯市','山色入纸','倒影开台','青火煮瓷','雪地里的红绳','漏掉的一拍','一灯引万舟','代响',
    '燕过四更','两扇窗','七盏茶','鲸骨回廊','醒狮要灯','天光入瓣','一张圆桌','第七声前一拍','两盘之间','侧台两针','纸翼逆行','六盏低灯','一行迟到','锣止一息','两封散场信']);
  assert.deepEqual(Object.keys(ledger.parts),Object.keys(cycles));
  assert.equal(ledger.ambience.seconds,estuary);
  assert.deepEqual(ledger.fx.cuts,ironwork);
  for(const [name,r] of Object.entries({...ledger.parts,ironwork:ledger.fx,estuary:ledger.ambience})){
    const bytes=read(name+'.mp3');
    assert.equal(r.bytes,bytes.byteLength,name);
    assert.equal(r.sha256,createHash('sha256').update(bytes).digest('hex'),name);
    assert.ok(r.rmsDB>-45 && r.peakDB<-.88,name);
    if(r.bars) {
      assert.equal(r.seconds,cycles[name]);
      assert.equal(r.bpm,paces[name]);
      assert.equal(r.frames,ledger.sampleRate*60*4*r.bars/r.bpm);
      if(name==='bookBank'||name==='bookInk'){
        assert.equal(r.tracks,3,name);
        assert.equal(r.notes,name==='bookBank'?45:33,name);
        assert.equal(r.frames,1280000,name);
      }else if(name==='lionTread'){
        assert.equal(r.notes,70,name);assert.equal(r.tracks,2,name);
      }else assert.ok(r.notes>45 && r.tracks>=3);
    }
  }
  for(const [k,[off,len]] of Object.entries(ironwork))assert.ok(off>0 && len>0 && off+len<ledger.fx.seconds,k);
  for(const list of Object.values(sceneCues))
    for(const [,clip] of list) assert.ok(ironwork[clip]||cuts[clip],clip);
  assert.deepEqual(new Set(Object.values(parts).flatMap(levels=>Object.keys(levels))),new Set(Object.keys(cycles)));
  for(const [key,levels] of Object.entries(parts))
    for(const [name,value] of Object.entries(levels)){
      assert.equal(ledger.parts[name].bpm,tempo(key));
      assert.equal(cycleLength(key)%cycles[name],0);
      assert.ok(value>0 && value<1.25);
    }
});
test('floodgate, ringing and the boss score respond to the simulation with audio off',()=>{
  const j=new RiverJourney(214);
  j.press('accept');
  assert.equal(movement(j.s),'kindle');
  for(let i=0;i<360;i++) j.step();
  assert.deepEqual(j.s.notes.filter(q=>q.clip==='pipe').map(q=>q.pitch),[.92,1.03,.86]);
  const s=j.s;
  j.press('skip');
  s.tide.pressure={tick:214};
  assert.equal(movement(s),'held');
  s.tide.pressure=null;
  s.tide.relaying={tick:1};
  assert.equal(movement(s),'flood');
  s.tide.relaying=null;
  s.tide.stageSeen=2;
  s.fight={key:'hunt'};
  s.enemies=[{phaseTime:1}];
  assert.equal(movement(s),'swallow');
  s.enemies[0].phaseTime=0;
  assert.equal(movement(s),'midnight');
  assert.ok(parts.swallow.claws<parts.fire.claws*.2);
  assert.ok(envelope('swallow','midnight')<.13);
});
function fixture(){
  const c=Object.create(Concert.prototype);
  const sources=[];
  const gain=()=>({gain:{setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},cancelScheduledValues(){}}});
  c.ctx={currentTime:1.3,createGain:gain,createBufferSource:()=>{
    const src={connect:g=>({connect:()=>g}),start(t,x){this.at=t;this.offset=x;},stop(t){this.end=t;}};
    sources.push(src);
    return src;
  }};
  Object.assign(c,{counters:{rolls:0,songs:0},live:new Map(),fail:[],generation:0,warm:[],banks:new Map()});
  c.bank=key=>Promise.resolve({duration:cycles[key]});
  return {c,sources};
}
const complete=()=>new Promise((resolve)=>setImmediate(resolve));
test('the conductor keeps common layers and phase, ignoring stale decodes and old clocks',async()=>{
  const {c}=fixture();
  c.change('shore');
  await complete();
  const water=c.live.get('canal');
  assert.equal(water.offset,0);
  c.ctx.currentTime+=70.5;
  c.change('combat');
  await complete();
  assert.equal(c.live.get('canal'),water);
  assert.equal(c.live.get('chain').offset,6.5);
  assert.equal(loopOffset(133,1,32),4);
  let after;
  const bank=c.bank;
  c.bank=name=>name==='saffron'?new Promise(res=>{after=res;}):bank(name);
  c.change('market');
  c.change('teeth');
  await complete();
  after({duration:32});
  await complete();
  assert.equal(c.playing,'teeth');
  assert.equal(c.live.has('saffron'),false);
  assert.ok(water.src.end>c.ctx.currentTime);
  const clocks=c.live.get('claws');
  c.ctx.currentTime+=5;
  c.change('swallow');
  await complete();
  c.ctx.currentTime+=2.125;
  c.change('midnight');
  await complete();
  assert.equal(c.live.get('claws'),clocks);
  assert.equal(c.live.get('hollow').offset,7.125);
  assert.deepEqual(c.fail,[]);
});

test('a same-BPM change between two real compositions starts its own clock but light cues preserve the reed',async()=>{
 const {c}=fixture();c.change('fordWay');await complete();const old=c.origin;
 c.ctx.currentTime+=12.51;c.change('hemWay');await complete();const clock=c.origin,lead=c.live.get('hemBank');
 assert.notEqual(clock,old);assert.equal(lead.offset,0);
 for (const [tag,dt] of [['hemRun',5.125],['hemListen',.667],['hemCut',.315],['hemTow',.728]]){
   c.ctx.currentTime+=dt;c.change(tag);await complete();assert.equal(c.live.get('hemBank'),lead);assert.equal(c.origin,clock);
 }
 const final=c.live.get('hemWeight');assert.ok(final&&Math.abs(final.offset-loopOffset(final.when,clock,30))<1e-8);
 assert.deepEqual(c.fail,[]);
});

test('the three streets keep separate melodies through a call, a breath and the second act',async()=>{
  const j=new RiverJourney(214);
  j.press('accept');j.press('skip');
  const s=j.s;
  const {c}=fixture();
  const suites=[
    ['Ferry','Keel','quay','skiff','ark','suspended','holdfast',128,30],
    ['Radio','Loom','rain','cord','weaver','unthread','brocade',160,24],
    ['Scribe','Ink','wash','paper','hart','reflection','negative',96,40],
  ];
  for(const [street,id,approach,first,boss,breath,theme,bpm,span] of suites){
    s.id=street;s.fight=null;
    assert.equal(movement(s),approach);
    s.id=id;
    assert.equal(movement(s),approach);
    c.change(approach);
    await complete();
    const base=Object.keys(parts[approach])[0], origin=c.origin;
    const melody=c.live.get(base);
    assert.equal(melody.offset,0);
    assert.equal(tempo(approach),bpm);
    assert.equal(cycleLength(approach),span);
    c.ctx.currentTime+=span+1;
    s.fight={key:first,duel:false};
    assert.equal(movement(s),first);
    assert.ok(incoming(s,approach).some(k=>parts[first][k]));
    c.change(first);
    await complete();
    assert.equal(c.live.size,2);
    s.fight={key:boss,duel:true};
    s.enemies=[{phase:1,phaseTime:0}];
    assert.equal(movement(s),boss);
    c.change(boss);
    await complete();
    s.enemies[0]={phase:2,phaseTime:1.11};
    assert.equal(movement(s),breath);
    c.change(breath);
    await complete();
    assert.ok(envelope(boss,breath)<.15);
    assert.ok(parts[breath][base]<parts[boss][base]/2);
    c.ctx.currentTime+=1.125;
    s.enemies[0].phaseTime=0;
    assert.equal(movement(s),theme);
    c.change(theme);
    await complete();
    const last=incoming(s,breath)[0];
    assert.ok(last && !parts[breath][last]);
    assert.ok(Math.abs(c.live.get(last).offset-2.125)<1e-7);
    assert.equal(c.live.get(base),melody);
    assert.equal(c.origin,origin);
    assert.equal(c.live.size,3);
    assert.deepEqual(c.fail,[]);
  }
});

test('a rapid crossing never evicts the three active music layers or the incoming cues',()=>{
  const {c}=fixture();
  c.request='negative';
  c.warm=['capstan'];
  const keys=['voices','ironwork','estuary',...Object.keys(cycles)];
  for (const name of keys){
    c.banks.set(name,{length:(cycles[name]||24)*44100,numberOfChannels:2});
  }
  c.live.set('shuttle',{});
  c.shrink();
  assert.ok(c.banks.size<keys.length);
  for(const name of ['voices','ironwork','estuary','shuttle','capstan','mirror','hooves','shadow']){
    assert.ok(c.banks.has(name),name);
  }
});

test('the player previews all library mixes, returns from credits and never starts or saves a run',()=>{
  let saves=0;
  const j=new RiverJourney(214,undefined,undefined,{save:()=>++saves});
  const row=j.s.panel.items.findIndex(i=>i.key==='credit');
  j.press('#'+row);
  const m=j.s.panel;
  assert.equal(m.type,'score');
  assert.equal(m.items.length,program.length+1);
  assert.deepEqual(program.map(x=>x.title),JSON.parse(read('ledger.json','utf8')).themes);
  assert.equal(new Set(program.map(p=>tempo(p.mixes[0]))).size,19);
  for(let i=0;i<program.length;i++){
    assert.equal(m.index,i);
    assert.equal(m.song,i);
    for(let k=0;k<takes.length;k++){
      const cue=program[i].mixes[k];
      assert.equal(movement(j.s),cue);
      assert.equal(tempo(cue),tempo(program[i].mixes[0]));
      j.navigate(1,0);
    }
    j.navigate(0,1);
  }
  j.press('accept');
  assert.equal(j.s.panel.title,'制作与署名');
  assert.equal(movement(j.s),program.at(-1).mixes[0]);
  j.press('pause');
  assert.equal(j.s.panel,m);
  j.press('disc/next');assert.equal(m.song,0);
  j.press('disc/prev');assert.equal(m.song,25); // first sixth-sleeve title
  j.press('disc/prev');assert.equal(m.song,20);
  j.press('disc/prev');assert.equal(m.song,15);
  j.press('disc/prev');assert.equal(m.song,10);
  j.press('disc/prev');assert.equal(m.song,5);
  j.press('disc/prev');assert.equal(m.song,0);
  j.press('#3');
  j.press('mix/2');
  assert.equal(movement(j.s),'brocade');
  j.press('listen');
  assert.ok(m.silent);
  j.press('accept');
  assert.ok(!m.silent);
  j.press('mix/6');
  assert.equal(m.mix,2);
  j.press('back');
  assert.equal(j.s.panel.type,'title');
  assert.equal(movement(j.s),'shore');
  assert.ok(!j.s.run);
  assert.equal(saves,0);
});

test('the turntable, mixer, album rows and footer fit above the fold',()=>{
  for(const [W,H] of [[320,356],[360,460],[390,844],[412,703],[844,390],[568,320],
                        [640,478],[440,425],[1024,768],[1280,720],[1920,1080],[2560,1080]]){
    const portrait=W/H<.928;
    const u=portrait?Math.max(.728,Math.min(W/482,1.395)):Math.max(.611,Math.min(W/1400,H/805,1.724));
    const w=W/u,h=H/u;
    const a=listeningLayout({w,h,mx:w/2,portrait,small:h<686});
    const {x,y,cx,listW,first,step,radius,bottom,stack,rackTop}=a;
    assert.ok(x>=radius && y>=radius && x+radius<=w && y+radius<=h);
    if(stack) assert.ok(y+radius<rackTop-52);
    else assert.ok(x+radius<cx-listW*.5);
    assert.ok(cx-listW*.5>0 && cx+listW*.5<w);
    assert.ok(step*u>=30);
    assert.ok(first+5.5*step<=bottom+.01);
  }
});

test('lower quay playback keeps the clarinet on the same clock as the answer and the quiet slip',async()=>{
 const {c}=fixture();
 c.change('fordWay');await complete();const opening=c.origin;
 c.ctx.currentTime+=12.715;
 c.change('bankOpen');await complete();const origin=c.origin,reed=c.live.get('shoreBank');
 assert.notEqual(origin,opening,'do not copy the upper street clock at the same BPM');
 c.ctx.currentTime+=6.317;
 c.change('bankChoose');await complete();const answer=c.live.get('shoreReply');
 assert.ok(answer.offset>6 && answer.offset<7);
 for(const name of ['bankListen','bankChoose','bankOpen','bankListen']){
  c.ctx.currentTime+=1.165;
  c.change(name);await complete();
  assert.equal(c.origin,origin);
  assert.equal(c.live.get('shoreBank'),reed);
  assert.ok(parts.bankListen.shoreBank<parts.bankChoose.shoreBank*.4);
  assert.ok(parts.bankListen.shoreReply<parts.bankChoose.shoreReply*.12);
 }
 c.ctx.currentTime+=3.8;
 c.change('cogWay');await complete();
 assert.notEqual(c.origin,origin);
 assert.equal(c.live.get('shoreBank'),undefined);
 c.change('bowlAtDoor');await complete();
 assert.equal(c.live.has('bowlBank'),true);
 assert.deepEqual(program.find(item=>item.title==='六盏低灯').takes,['见岸','择路','停船']);
 assert.deepEqual(c.fail,[]);
});
