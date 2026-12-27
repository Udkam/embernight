import {swallowLetterRoom,swallowLetterTime} from '../src/game/ebb/swallow-letter.js';
import {paperHomeRoom} from '../src/game/ebb/paper-home-layout.js';
import {paperAt} from '../src/game/ebb/paper-home.js';
import {docketBench} from '../src/game/ebb/docket.js';
// Button/stick-only survey. No room warp by assignment, spawning, load hacks or
// rewards granted by the harness. Menus and travel are the same as the player.
import assert from 'node:assert/strict';
import {bells} from '../src/game/ebb/postmark.js';
import { worker } from './ebb-side.mjs';
import {ribbons} from '../src/game/ebb/tributaries.js';
import { voyage } from './tidal-pilot.mjs';
import { habit } from './pilot.mjs';
import { Crossing } from '../src/game/ebb/crossing.js';
import { books,heart,last,routeTo,islands,finished,emblems,keyhole,crossings,creeks,roadAllowed } from '../src/game/ebb/delta.js';
import { puzzle,letter,deepSignal } from '../src/game/ebb/passage.js';
import { curtainPoint,cinemaLetter } from '../src/game/ebb/cinema.js';
import { trestleCrank,driftStory } from '../src/game/ebb/drift.js';
import { marketWindow,marketPost } from '../src/game/ebb/foil.js';
import { duetBill } from '../src/game/ebb/pair.js';
import { lockCourt,lockHarbor } from '../src/game/ebb/lock-layout.js';
import { shiftCard } from '../src/game/ebb/lock-watch.js';
import {lockShiftName} from '../src/game/ebb/lock-director.js';
import {juryArrival} from '../src/game/ebb/jury-director.js';
import {flueArrival} from '../src/game/ebb/flue-director.js';
import { touched } from '../src/game/ebb/paint.js';
import { dist,direction,pathAround,nearestSafe,clear,areas,inside,cos,sin,PI,ahead,lineFree,local } from '../src/game/land.js';
import { checkpoint,validCheckpoint } from '../src/game/tide/record.js';
import {foldRoom,foldView,measuring,foldWidth} from '../src/game/ebb/folded-measure.js';
import {huntRoom} from '../src/game/ebb/reed-hunt.js';
import {exchangeRoom} from '../src/game/ebb/star-exchange.js';

export const above=['Pharmacy','Sluices','Opera','Falls','Scribe','Bamboo','ReedHall','Ink',
  'Keel','Beacon','Kiln','School','Ferry','Signs','Loom','Glass','Radio','Tram','Drums','Drums','warp/Pharmacy','Haven'];

export function passage(opts={}){
  const old=opts.fromCheckpoint;
  const v=old?{j:new Crossing(old.state.seed,old,opts.gameOptions||{},{}),tape:[],marks:{},saveds:[]}:
    voyage({journey:Crossing,route:'turn',letter:true,chime:true,bell:true,...opts,
      ...(opts.above?{rivals:true,outings:above}:{}),style:opts.surfaceStyle||'arc',stop:'stall'});
  const {j,tape,marks}=v;
  if(old){
    assert.ok(validCheckpoint(old));
    j.resume();
    if(j.s.panel?.type==='wake'){tape.push('accept');j.press('accept');}
  }
  const s=j.s;
  if(v.error){if(opts.debug)return v;throw v.error;}
  const traversed=[],bouts=[],seen=new Set(),tech=new Set(),patterns=new Set(),images=[];
  const command=key=>{tape.push(key);j.press(key);};
  let boundary=-1;
  function mark(key,proof=true){
    if(key in marks)return;
    marks[key]=boundary=tape.length;
    if(opts.verbose&&proof)console.log(key,s.id,s.p.hp,s.panel?.type||'',s.fight?.key||'',tape.length);
    if(proof||opts.snap?.includes(key)){
      const sv=checkpoint(s);
      if(!validCheckpoint(sv)){
        if(opts.failed)opts.failed(key,sv);
        throw Error('invalid checkpoint '+key+' ('+s.id+')');
      }
      if(opts.snap?.includes(key))images.push([key,sv]);
    }
    if(opts.stop===key)throw Error('halt');
  }
  function wait(n,i={}){
    const {x=0,y=0,light=false,heavy=false,guard=false}=i,bits=+light+2*heavy+4*guard;
    const prev=tape.at(-1);
    if(tape.length!==boundary&&Array.isArray(prev)&&prev[0]+n<=3600&&prev[1]===x&&prev[2]===y&&prev[3]===bits)prev[0]+=n;
    else tape.push([n,x,y,bits]);
    for(let it=0;it<n;it++){
      j.step({x,y,light,heavy,guard});
      if(opts.inspect&&s.fight)opts.inspect(s);
    }
    s.notes.length=0;
    if(s.panel?.type==='write')throw Error('journal rejected '+s.id);
  }
  function menu(key){
    const m=s.panel,index=m?.items.findIndex(i=>i.key===key&&!i.disabled);
    if(!(index>=0))throw Error('missing '+key+' '+m?.title+' '+m?.items?.map(q=>q.key)+' at '+s.id);
    command('#'+index);
  }
  function evade(b,e,p,n){
    const hazards=(b.strokes||[]).filter(q=>!q.hit&&!q.cut&&q.kind!=='flux'&&q.wind-q.t<.31);
    const risk=hazards.find(q=>touched(q,p,.113));
    const sanctuary=(b.strokes||[]).find(q=>q.shape==='refuge'&&q.t<q.wind);
    if(sanctuary && dist(p,sanctuary)>sanctuary.r-.462&&sanctuary.wind-sanctuary.t<1.312){
      const next=pathAround(s.id,p,sanctuary)[0]||sanctuary,a=direction(p,next);
      if(!p.dashCD&&p.steps&&!p.dodge&&!p.swing&&dist(p,next)>3.72)command('dash');
      return {x:cos(a),y:sin(a)};
    }
    if(!risk||p.blink||p.stun||p.guard||p.dodge)return;
    if(risk.wind-risk.t>.206)return;
    let best,score=-1e10;
    for(let i=0;i<16;i++){
      const a=PI*i/8,d=ahead(p,a,3.441);
      if(!clear(d,.438,s.id))continue;
      const util=-dist(e,d)*.456-hazards.reduce((v,q)=>v+(touched(q,d,.187)?12:0),0)-.021*i;
      if(util>score){score=util;best=a;}
    }
    if(best==null)return;
    if(!p.dashCD&&p.steps&&!p.buffer.some(t=>t.key==='dash'))command('dash');
    return {x:cos(best),y:sin(best)};
  }
  // A rehearsal for visible stage actions. Only steer and press dash; this
  // observer never edits the boss, the hit test or the player's resources.
  function stageInput(b,e,p){
    const a=e.attack;
    const run=toward=>{
      const angle=direction(p,toward);
      return {x:cos(angle),y:sin(angle)};
    };
    const dash=()=>{
      if(p.steps&&!p.dashCD&&!p.dodge&&!p.buffer.some(q=>q.key==='dash'))command('dash');
    };
    if(b.key==='encoreDryHeart'&&!p.dodge){
      const z=b.strokes?.find(q=>q.t>=(q.veiled||0)&&!q.hit&&!q.rested&&q.t<q.wind+.759);
      if(z){
        const shade=z.shape==='shade';
        const to=ahead(z,z.a+(shade?0:Math.PI/2),shade?2.64:z.door);
        const dst=dist(p,to),left=z.wind-z.t+(shade?0:.57);
        if(dst<.417)return {};
        if(dst>3.7&&left<.674)dash();
        return run(to);
      }
    }
    if(b.furnace&&a?.id==='oxrun'&&a.stage==='wind'){
      if(!a.locked){
        const angle=direction(e,b.furnace),d=dist(e,b.furnace);
        const align=ahead(e,angle,Math.min(d+.849,Math.max(1.97,dist(e,p))));
        if(dist(align,p)<.147)return {};
        return run(align);
      }
      const plus=ahead(p,a.a+PI/2,3.42),minus=ahead(p,a.a-PI/2,3.42);
      const point=clear(plus,.521,'Flue')?plus:minus;
      if(a.left<.371)dash();
      return run(point);
    }
    if(e.model==='Strings'&&!p.dodge){
      const panel=b.strokes?.find(q=>q.curtain&&!q.cut&&q.t<q.wind&&!q.hit);
      if(!panel)return;
      const reach=(p.x-panel.x)*cos(panel.a)+(p.y-panel.y)*sin(panel.a);
      const at=ahead(panel,panel.a,Math.min(panel.reach,Math.max(0,reach)));
      if(dist(at,p)<3.217)dash();
      return run(at);
    }
  }
  const oRibbon=id=>islands[id]?.outer;
  function fight(){
    for(let attempt=0;s.fight;attempt++){
      const b=s.fight,id=s.id,trial=b.key.startsWith('encore')?b.key:id;
      mark(trial+'-start');
      let lastN=0;
      for(let n=0;n<5200&&s.fight===b;n++){
        const p=s.p,e=s.enemies.find(q=>q.hp>0),strokes=b.strokes||[];
        for(const q of s.enemies){
          if(q.kind==='bell')continue;
          seen.add(q.model);
          if(q.attack)tech.add(q.model+'#'+q.attack.id);
        }
        for(const q of strokes)patterns.add(q.kind);
        if(n===16)mark(trial+'-view',false);
        if(e?.attack?.stage==='wind')mark(trial+'-'+e.attack.id,false);
        if(e?.phaseTime&&e.phase>1)mark(trial+'-change');
        if(trial===foldRoom&&b.fold?.step)mark(trial+'-fold-'+b.fold.step,false);
        if(trial===huntRoom&&b.reedHunt?.hidden)mark(trial+'-hidden',false);
        if(trial===huntRoom&&b.reedHunt?.open)mark(trial+'-'+b.reedHunt.open,false);
        if(trial===exchangeRoom&&b.exchange?.state)mark(trial+'-'+b.exchange.state,false);
        if(trial===exchangeRoom&&b.exchange?.shade>=0)mark(trial+'-false-mark',false);
        if(e?.phase>1&&!e.phaseTime&&strokes.length)mark(trial+'-world');
        if(e?.phase>1&&!e.phaseTime&&b.domain>0)mark(trial+'-field',false);
        if(e?.pivot?.t>e?.pivot?.hold+.147)mark(trial+'-cross',false);
        if(b.verse?.lift)mark(trial+'-open',false);
        if(b.verse?.crane)mark(trial+'-lantern',false);
        if(b.furnace&&e?.attack?.locked&&e.attack.stage==='wind')mark(trial+(e.attack.caught?'-lined':'-off'),false);
        if(b.raised)mark(trial+'-raised',false);
        if(b.bankShots)mark(trial+'-caught',false);
        if(opts.fitting){
          if(b.squad?.until>b.timer+.4&&b.squad.until<b.timer+1)mark(trial+'-thread'+b.index,false);
          if(b.fitUses)mark(trial+'-fit'+b.fitUses,false);
        }
        if(b.verse?.age>.516&&strokes.some(q=>q.hanger))mark(trial+'-pleat'+e?.phase,false);
        if(b.key==='encoreDryHeart'){
          const z=strokes.find(q=>q.t>(q.veiled||0)+.586&&!q.hit&&!q.rested);
          if(z&&e)mark(e.model+'-'+z.shape+(z.take||'')+(e.phase||0),false);
          if(z?.shape==='reel'&&z.t>z.wind+.211&&e)mark(e.model+'-roll'+(e.phase||0),false);
          if(b.prints)mark('printed'+b.prints,false);
        }
        if(strokes.some(q=>q.kind==='firing'&&q.t>.318))mark(trial+'-trail',false);
        if(oRibbon(s.id)&&b.verse&&b.verse.age>.641&&strokes.some(q=>q.measure))mark(trial+'-style',false);
        if(b.coda&&b.timer-b.coda.start>.52)mark(trial+'-coda',false);
        if(b.coda&&b.strokes?.some(q=>q.kind==='refuge'&&q.rested))mark(trial+'-shelter',false);
        if(b.courtRaised!=null&&Math.hypot(p.x-islands.DryHeart.x,p.y-islands.DryHeart.y)>11.91)mark(trial+'-gallery',false);
        if(strokes.some(q=>q.t>.176&&q.t<q.wind))mark(trial+'-hazard');
        if(strokes.some(q=>q.t>.482&&q.t<q.wind))mark(trial+'-read',false);
        if(b.index>lastN){lastN=b.index;mark(trial+'-wave'+lastN,false);}
        if(s.death)mark(trial+'-lost',false);
        let input={};
        const mode=(opts.lose===id||opts.lose===trial)&&!attempt?'idle':opts.battleStyle?.[trial]||opts.battleStyle?.[id]||opts.style||'arc';
        if(mode!=='idle'&&!s.death&&e){
          if(!b.reedHunt?.hidden&&mode!=='hold'&&opts.fitting!=='brine'&&p.counter>0&&!p.swing&&!p.buffer.length&&dist(e,p)<6)command('art');
          const jaw=b.drift?.jaw;
          const jawReply=jaw&&jaw.age<.76?(()=>{
            const a=jaw.a+Math.PI*.5;
            if(p.swing&&jaw.age>.29&&!p.dashCD&&p.steps&&!p.dodge)command('dash',a);
            return {x:Math.cos(a),y:Math.sin(a)};
          })():null;
          const hunt=b.reedHunt;
          const directed=jawReply||opts.skirmish?.({s,command,mode,n})||(hunt?.hidden?(()=>{
            if(opts.hunt==='blind')return {};
            const show=hunt.trail.at(-1);
            if(!show)return {};
            if(opts.hunt==='lure'){
              if(hunt.cast){const a=direction(show,p)+PI*.45;return {x:cos(a),y:sin(a)};}
              if(dist(p,show)<4.1&&p.focus>=54&&!p.artCD&&!p.clone&&!p.swing&&!p.buffer.length)command('art');
            }
            const a=direction(p,show);
            return {x:cos(a),y:sin(a)};
          })():measuring(b)?(()=>{
            const d=foldView(b.fold).splitSide,to=local(foldRoom,[d*(foldWidth+.75),0]);
            if(Math.abs(p.y-to.y)>.36)return {x:0,y:Math.sign(to.y-p.y)};
            return {x:d,y:0};
          })():null);
          input=directed||(opts.counterplay&&stageInput(b,e,p))||(mode==='arc'&&opts.evade!==false&&evade(b,e,p,n))||habit({s,press:command},mode,n);
        }
        wait(6,input);
      }
      if(s.fight===b)throw Error('stalled '+trial+' '+s.enemies.map(q=>[q.model,q.hp,q.x,q.y])+' vs '+[s.p.hp,s.p.x,s.p.y]);
      const lost=s.panel?.type==='retry';
      const stats={id:trial,attempt,won:!lost,duration:+b.timer.toFixed(2),hurt:b.hurt,hp:s.p.hp,
        guards:b.guards,combo:b.best,flasks:s.p.flasks,domain:b.domain??0,
        ...(b.prints?{prints:b.prints}:{}),...(b.raised?{raised:b.raised}:{}),...(b.bankShots?{bankShots:b.bankShots}:{}),
         ...(b.fitUses?{fit:b.fitUses}:{}),...(b.inkCounts?{ink:b.inkCounts}:{})};
      bouts.push(stats);
      if(lost){
        mark(trial+'-retry');
        if(attempt>=(opts.retries??3))throw Error('lost '+trial+' '+JSON.stringify(stats));
        menu('again');continue;
      }
      if(s.panel?.type==='spoils')command('accept');
      if(s.panel?.leaf?.ack){mark(trial+'-recognition');menu('mail/close');}
      mark(trial+'-won');
      assert.ok(finished(s,id),id+' not counted');
      wait(46);
      break;
    }
  }
  function walk(goal,cutoff=.263){
    let older,progress=0;
    for(let n=0;n<900;n++){
      if(s.fight){fight();older=undefined;progress=0;continue;}
      if(s.panel||s.cut)throw Error('walk blocked by '+s.panel?.title+' '+s.id);
      const p=s.p,d=dist(p,goal);
      if(d<cutoff)return;
      if(n%32===0){
        if(older&&dist(older,p)<.063)throw Error('stationary '+[p.x,p.y,s.id]+' towards '+[goal.x,goal.y]);
        older={x:p.x,y:p.y};
      }
      const room=areas[s.id];
      const path=inside(room,p,.05)&&inside(room,goal,.05)?pathAround(s.id,p,goal):[];
      // A single running tick can overshoot a waypoint after a different
      // finishing step. Walk on only if the whole body clears the next leg.
      const q=path.length>1&&dist(p,path[0])<.076&&lineFree(s.id,p,path[1],p.r)
        ?path[1]:path[0]||goal;
      const a=direction(p,q);
      wait(Math.max(1,Math.min(17,Math.floor(dist(p,q)*12.75))),{x:cos(a),y:sin(a)});
    }
    throw Error('unreachable '+s.id+' -> '+[goal.x,goal.y]);
  }
  function warp(id){
    if(s.id===id)return;
    command('map');command('loc/'+id);command('warp');wait(105);
    assert.equal(s.id,id,'warp to '+id);
  }
  function roam(id,explicit=null){
    if(s.id===id)return;
    command('map');command('loc/'+id);command('accept');command('map');
    const path=explicit||routeTo(s.id,id,s);
    assert.ok(path.length,'route '+s.id+' to '+id);
    for(const {to,path:{points}} of path){
      const dest=islands[to],from=s.id;
      for(const [i,[x,y]] of points.entries()){
        const post=i===0||i===points.length-1?nearestSafe(i?to:from,{x,y},.59):{x,y};
        walk(post,.461);
      }
      walk(dest,1.676);
      assert.equal(s.id,to,'arrival');
      if(s.fight)fight();
      mark(to+'-arrive',false);
    }
  }
  function surveyAll(){
    const local=Object.values(crossings).filter(way=>roadAllowed(s,way));
    for(const way of local){
      warp(way.street);
      for(const id of [way.end,way.street]){
        const from=s.id;
        const path=creeks[from].find(q=>q.to===id&&q.path.slug===way.slug);
        assert.ok(path,'direct '+way.slug+' '+from+' to '+id);
        const before=tape.length;
        roam(id,[path]);
        assert.equal(s.id,id);
        assert.ok((id===heart||['lobby','mooring','till'].includes(islands[id].annex)||finished(s,id))&&!s.fight&&!s.panel&&!s.death&&s.p.hp>0,from+' -> '+id);
        traversed.push({from,id,slug:way.slug,start:before,end:tape.length,x:s.p.x,y:s.p.y,hp:s.p.hp});
        assert.ok(creeks[id].find(q=>q.to===from));
      }
    }
    assert.equal(traversed.length,2*local.length);
    assert.equal(new Set(traversed.map(q=>q.slug+':'+q.from)).size,2*local.length);
  }
  function battle(id){
    const o=islands[id];
    if(s.id!==id)roam(id);
    if(s.fight)fight();
    if(!finished(s,id)&&o.quiet){
      wait(62);
      worker(id,{j,walk,menu,mark,wait,command});return;
    }
    if(!finished(s,id)){
      walk(o,1.21);wait(75);
      if(!s.fight&&!finished(s,id)){
        assert.equal(keyhole(s,id),'',id+' is locked');
        command('interact');if(o.boss){mark(id+'-knock');menu('contest');}
        if(s.cut?.name==='inkPrologue'||s.cut?.name===lockShiftName||s.cut?.name===flueArrival||s.cut?.name===juryArrival){mark(id+'-intro',false);command('skip');}
      }
      assert.ok(s.fight||finished(s,id),'no battle '+id);
      fight();
    }
    if(opts.collect!==false){
      const q=letter(id);
      if(q&&!s.tide.arc.readings.includes(id)){
        walk(q,.519);assert.equal(deepSignal(s)?.id,'letter');
        command('interact');mark(id+'-letter',false);
        if(id==='Bronchus'&&!s.panel)wait(103);
        if(id==='Dewfall'&&!s.panel)wait(118);
        if(id===swallowLetterRoom&&!s.panel)wait(Math.ceil(swallowLetterTime*120)+2);
        if(o.slot===8&&opts.send!=null){
          const run=ribbons[o.book],side=Array.isArray(opts.send)?opts.send[o.book]:opts.send;
          menu('mail/address/'+run.id);mark(id+'-address');
          menu('mail/send/'+run.id+'/'+side);mark(id+'-sent');assert.equal(s.tide.arc.posts[run.id],side);
        }
        menu('resume');
      }
      if(puzzle(s)){
        mark(id+'-riddle');
        for(let k=0;k<3;k++){
          const m=puzzle(s);walk(m.posts[m.order[k]],.582);
          assert.equal(deepSignal(s)?.id,'rune');
          command('interact');wait(14);
        }
        mark(id+'-gift');menu('resume');
      }
    }
    if(opts.replay?.includes(id))reprise(id);
    mark(id+'-done');
  }
  function reprise(id){
    const bank=[s.cash,s.stats.coins,s.stats.kills,s.tide.arc.epilogue];
    walk(islands[id],1.29);command('interact');mark('encore'+id+'-menu');
    menu('encore');fight();
    assert.deepEqual([s.cash,s.stats.coins,s.stats.kills,s.tide.arc.epilogue],bank,'repeat reward at '+id);
  }
  function charter(k){
    const o=islands[heart],v=islands[books[k].rows[0][0]],a=direction(o,v);
    const step=(u,z)=>walk({x:o.x+cos(a)*z-sin(a)*u,y:o.y+sin(a)*z+cos(a)*u},.122);
    const cruise=(z)=>wait(z,{x:cos(a),y:sin(a)});
    step(0,9);
    mark('bridge'+k+'-approach');
    const place=books[k].rows[4][0];
    if(k===0){
      step(1.38,13.584);step(1.385,14.771);mark('margin-one');
      step(-1.323,17.614);step(-1.323,18.509);mark('margin-two');step(1.291,20.714);step(1.291,21.536);
    }else if(k===1){
      step(0,12.416);cruise(3);command('dash');cruise(25);
      mark('silk-one');step(0,18.491);wait(95);cruise(3);command('dash');cruise(15);
    }else if(k===2){
      step(-1.36,14.63);wait(80);mark('hot-first');step(1.34,20.62);wait(46);
    }else if(k===3){
      step(1.31,21.22);mark('glove-first');step(-1.38,14.11);
    }else if(k===4){
      step(0,18.11);mark('clock-zero');
      for(let n=0;n<5&&!s.tide.arc.ferries.includes('cog');n++){command('interact');wait(108);}
    }else{
      step(-1.395,14.263);step(1.44,17.868);mark('stars-two');step(-1.372,21.083);
    }
    mark('bridge'+k+'-end');
    assert.ok(s.tide.arc.ferries.includes(books[k].id),'berth '+books[k].id+' at '+[s.p.x,s.p.y]);
    if(k%2){command('map');command('loc/'+place);command('warp');}
    else command('interact');
    wait(30);mark('ferry'+k+'-land');
    assert.equal(s.id,place);
  }
  function takeVerdict(){
    if(!s.cut?.name?.startsWith('final'))return;
    mark('wakeStart');
    if(opts.playWake)wait(587);else command('skip');
  }
  function tour(){
    if(opts.hunt==='lure'){menu('forms');menu('equip/veil');}
    menu('descend');mark('bowl');menu('hub');
    if(s.cut?.name==='bowlDown'){
      mark('bowl-down');
      if(opts.playBowl)wait(525);else command('skip');
    }
    wait(102);mark('hub');
    if(opts.fitting){
      walk(islands[heart],1.13);command('interact');menu('fittings');mark('forged-menu');
      menu('fitting/'+opts.fitting);mark('forged-detail');menu('fitting'+(opts.pay?'Pay':'Gift')+'/'+opts.fitting);
      mark('forged');menu('fittingsBack');menu('resume');wait(39);
    }
    if(Number.isInteger(opts.charter)){charter(opts.charter);return;}
    if(opts.routeChoice){
      walk(islands[heart],1.13);command('interact');menu('chart');mark('route-board');
      menu('course/'+opts.routeChoice);wait(99);mark('route-picked');
    }
    if(Number.isInteger(opts.firstFerry)){
      const place=books[opts.firstFerry].rows[4][0];charter(opts.firstFerry);
      battle(place);mark('charter-gift');warp(heart);
    }
    for(const index of opts.order||[0,1,2,3,4,5]){
      warp(heart);
      const order=opts.slots||[0,1,2,3,4,5];
      for(const slot of order){
        const id=books[index].rows[slot][0];
        battle(id);
      }
      if(opts.rim){
        const run=ribbons[index],go=i=>run.rows[i][0];
        if(opts.checkLocks?.includes(index)){
          warp(run.extra);
          const court=go(2),desk=go(1),shortcut=creeks[run.extra].some(q=>q.to===desk);
          assert.ok(keyhole(s,court),'premature unlock '+court);
          mark(court+'-sealed');
          const denyWarp=()=>{
            const here=s.id;
            command('map');command('loc/'+court);command('warp');
            assert.equal(s.panel?.type,'folio');command('map');assert.equal(s.id,here);
          };
          denyWarp();
          // Only half of the courts have a direct workshop approach. Walking
          // through the gatehouse on the others clears it and MUST open court.
          if(shortcut){
            roam(desk);roam(court);walk(islands[court],1.18);wait(68);
            assert.ok(keyhole(s,court),'silent unlock at '+court);
            command('interact');mark(court+'-locked');
            assert.ok(!s.panel&&!s.fight&&!s.done[court]&&[go(0),go(3)].includes(s.pin));
            denyWarp();battle(go(3));
          }else{
            assert.ok(creeks[run.extra].some(q=>q.to===go(0)),run.extra);
            battle(go(0));assert.ok(finished(s,go(0)));
            roam(desk);
          }
          assert.equal(keyhole(s,court),'');mark(court+'-unsealed');
          battle(court);
        }else if(s.done[run.from])warp(run.from);
        for(const i of opts.rimSlots||[0,1,2,3])battle(go(i));
        if(opts.crossSeam){
          // Approach the original bank from the new road, come back on foot.
          roam(run.to);mark('border'+index+'-old');roam(go(3));mark('border'+index+'-new');
        }
      }
    }
    if(opts.cinema){
      roam('ReelFoyer');walk(curtainPoint(s),.51);command('interact');wait(25);
      roam('LampCinema');battle('LampCinema');walk(cinemaLetter(s),.52);command('interact');
      menu('reel/'+(opts.cinema==='stay'?'stay':'restore'));wait(28);
    }
    if(opts.wharf){
      roam('WharfTrestle');walk(trestleCrank(s),.51);mark('wharf-crank');command('interact');wait(25);
      roam('DriftDeck');battle('DriftDeck');walk(driftStory(s),.521);mark('wharf-post');
      command('interact');if(s.panel)command('accept');wait(28);
    }
    if(opts.market){
      battle('Firetrail');roam('UnlitToll');
      const desk=marketWindow(s);walk({x:desk.x+1.16,y:desk.y+.70},.23);
      mark('market-window');command('interact');wait(25);
      roam('DebtStall');battle('DebtStall');walk(marketPost(s),.52);mark('market-post');
      command('interact');if(s.panel)command('accept');wait(28);
    }
    if(opts.nightLock){
      roam(lockHarbor);roam(lockCourt);battle(lockCourt);walk(shiftCard(s),.52);mark('nightLock-card');
      command('interact');if(s.panel)command('accept');wait(26);
    }
    if(opts.duet){
      roam('FoldStage');battle('FoldStage');walk(duetBill(s),.522);mark('duet-bill');
      command('interact');if(s.panel)command('accept');wait(27);
    }
    if(opts.measure)battle(foldRoom);
    if(opts.hunt)battle(huntRoom);
    if(opts.exchange)battle(exchangeRoom);
    if(opts.eavesMode){
      warp('Registry');walk(docketBench,.54);command('interact');menu('docket/'+opts.eavesMode);wait(23);
      command('interact');wait(21);roam(paperHomeRoom);walk(paperAt(),.703);
      command('interact');menu('resume');wait(27);
    }
    if(opts.sideTrip)opts.sideTrip({s,j,walk,roam,battle,menu,command,mark,wait,warp});
    if(opts.survey)surveyAll();
    if(opts.finish===false){
      if(opts.prepareReturn){warp(heart);walk(islands[heart],1.125);command('interact');mark('returnedBench');}
      return;
    }
    warp(heart);walk(islands[heart],1.11);command('interact');mark('approach');
    menu('approach');wait(108);mark('chamber');
    battle(last);
    if(!s.panel){walk(islands[last],1.9);command('interact');}mark('answer');
    if(opts.ending==='home'){
      menu('mail/home');wait(115);mark('firstBowl');
      for(let i=0;i<6;i++){
        const bowl=bells(s).find(q=>q.now);
        assert.ok(bowl);walk(bowl,.817);wait(11);
        assert.equal(deepSignal(s)?.id,'bowl');command('interact');mark('bowl'+i);
      }
      assert.equal(s.tide.arc.epilogue,'home');takeVerdict();mark('endDeep');menu('resume');wait(114);mark('returnDeep');
    }else{
      menu('vow/'+(opts.ending||'answer'));takeVerdict();mark('endDeep');menu('hub');wait(111);mark('returnDeep');
    }
    for(const id of opts.postReplay||[]){
      if(s.id!==id)warp(id);
      reprise(id);warp(heart);
    }
    if(opts.darkroom){
      if(dist(s.p,islands[heart])>3)walk(islands[heart],1.075);
      command('interact');menu('approach');wait(111);walk(islands[last],1.29);
      command('interact');mark('postgame');menu('mail/photo');mark('negative');
      const prior=[s.stats.coins,s.stats.kills,s.cash,s.tide.arc.epilogue];
      menu('encore');fight();wait(107);
      assert.deepEqual([s.stats.coins,s.stats.kills,s.cash,s.tide.arc.epilogue],prior);
      walk(islands[last],1.29);command('interact');menu('mail/photo');mark('portrait');
      assert.equal(s.panel.leaf?.scene,'photo');menu('hub');wait(117);mark('returnedPhoto');
    }
    if(opts.back){if(dist(s.p,islands[heart])>3)walk(islands[heart],1.075);command('interact');menu('surface');wait(114);mark('marketReturn');}
  }
  let error;
  try{
    if(old)opts.sideTrip?.({s,j,walk,roam,battle,menu,command,mark,wait,warp});
    else tour();
  }catch(e){if(e.message!=='halt')error=e;}
  if(error&&!opts.debug)throw error;
  return {...v,seen:[...seen],tech:[...tech],patterns:[...patterns],images,bouts,traversed,error};
}
