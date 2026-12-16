// Only buttons and stick frames. Tapes also play in the exported single HTML.
import assert from 'node:assert/strict';
import { RiverJourney } from '../src/game/tide/river.js';
import { dist, direction, pathAround, inside, areas } from '../src/game/land.js';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';
import { trace } from '../src/game/tide/survey.js';
import { signals } from '../src/game/tide/story.js';
import { mainCalls, wardCalls } from '../src/game/tide/bills.js';
import { habit } from './pilot.mjs';

export function voyage(opts = {}) {
  const tape = [], marks = {}, records = [], log = [], saveds = [];
  const Run=opts.journey||RiverJourney;
  let j = new Run(opts.seed ?? 214,null,{ assist:!!opts.assist },{
    save: (data) => { if (opts.captures) saveds.push(data); return true; },
    report: (value) => records.push(value),
  });
  function mark(name) {
    if (marks[name] != null) return;
    const s = j.s;
    assert.ok(validCheckpoint(checkpoint(s)),name+' checkpoint');
    marks[name] = tape.length;
    opts.onMark?.(name,s);
    if (opts.verbose) log.push([name,s.id,s.p.x.toFixed(1),s.p.y.toFixed(1),s.p.hp,s.panel?.type].join(' '));
    if (opts.stop === name) throw new Error('halt');
  }
  const press = (cmd) => { tape.push(cmd); j.press(cmd); };
  const wait = (ticks=1, i={}) => {
    const { x=0,y=0,light=false,heavy=false,guard=false } = i, mask = +light+2*heavy+4*guard;
    const prev=tape.at(-1);
    if (prev && Array.isArray(prev) && prev[0]+ticks<=3600 && prev[1]===x && prev[2]===y && prev[3]===mask &&
        !Object.values(marks).includes(tape.length)) prev[0] += ticks;
    else tape.push([ticks,x,y,mask]);
    for(let k=0;k<ticks;k++) j.step({x,y,light,heavy,guard});
    if (j.s.panel?.type === 'write') throw Error('write failure '+JSON.stringify(Object.keys(marks)));
    j.s.notes.length = 0;
  };
  function menu(key) {
    const m = j.s.panel, index = m?.items.findIndex((a) => !a.disabled && a.key===key);
    if (!(index>=0)) throw Error('missing '+key+' '+m?.title+' '+m?.items.map((a) => a.key));
    press('#'+index);
  }
  function play() {
    const s=j.s, b=s.fight;
    if (!b) return;
    mark(b.key);
    const style = opts.loss?.includes(b.key) ? 'idle' : opts.style || 'arc';
    for (let n=0;n<3000 && b===s.fight;n++) {
      const e=s.enemies.find((v)=>v.hp);
      if (e?.attack?.stage==='wind') mark(b.key+'-'+e.attack.id);
      if (e?.attack?.stage==='live') mark(b.key+'-'+e.attack.id+'-live');
      if (s.p.parryGlow>.16) mark(b.key+'-parry');
      if (s.p.swing?.key==='undertow') mark(b.key+'-answer');
      if (b.lamps?.every((v)=>!v)) mark('night');
      if (b.brokenLamp>=0) mark('crash');
      if (e?.phaseTime>0 && e.phase>1) mark(e.model==='Hound'?'eclipse':b.key+'-change');
      if(e?.image)mark(b.key+'-reflection');
      if(e?.pools?.length)mark(b.key+'-echoes');
      if(e?.attack?.lines?.some(l=>l.cut))mark(b.key+'-snipped');
      if (s.death) mark(b.key+'-lost');
      let input={};
      if (style!=='idle' && !s.death) {
        if (s.p.counter>0 && !s.p.swing && !s.p.buffer.length && e && dist(e,s.p)<6) press('art');
        input=habit({s,press},style,n);
      }
      wait(6,input);
    }
    if (s.fight===b) throw Error('battle not finishing '+b.key);
    mark(b.key+'-result');
    if (s.panel?.type==='spoils') {
      const key=opts.pick?.[b.key];
      if (key && s.tide.pool.includes(key)) menu('take/'+key);
      else press('accept');
    }
  }
  function walk(...points) {
    const p=j.s.p;
    for (const [x,y,stop=0.136] of points) {
      let last, prior, progress=0;
      const q={x,y};
      for (let n=0;n<1800;n++) {
        if (j.s.fight) { play(); prior=undefined; last=null; progress=0; }
        if (j.s.panel || j.s.cut) throw Error('unexpected stop '+j.s.panel?.type);
        const delta=dist(p,q), id=j.s.id;
        if (delta<stop) break;
        if (prior===undefined || n%13===0 || (last && dist(p,last)<.217)) {
          prior=delta;
          last=id!=='Steps' && inside(areas[id],p) && inside(areas[id],q) ?
            pathAround(id,p,q,true)[0]||q : q;
        }
        if (n%90===0) {
          if (progress && Math.abs(progress-delta)<.025) throw Error('blocked '+[p.x,p.y,p.floor,id]+' to '+[x,y]);
          progress=delta;
        }
        const a=direction(p,last);
        const count=delta<.53 ? 1 : Math.min(18,Math.max(2,Math.floor((dist(p,last)-.05)*12)));
        wait(count,{x:Math.cos(a),y:Math.sin(a)});
        if (n===1799) throw Error('unreached '+[x,y]);
      }
    }
  }
  function interact() { press('interact'); }
  function roam(id) {
    const s=j.s,p=s.p, goal=id==='Haven'?'stall':id;
    press('map');press('loc/'+id);press('accept');press('map');
    let last={...p};
    for(let i=0;i<640;i++){
      if (s.panel||s.cut) throw Error('closed path to '+id);
      if (s.fight) {play();last={...p};}
      if (s.id===id && signals(s)?.id===(id==='Haven'?'stall':'ward'))break;
      const line=trace(p,goal), target=line[0];
      if(!target||i===639)throw Error('no way to '+id+' from '+[p.x,p.y]);
      if(i%18===17) {
        if(dist(p,last)<.17) throw Error('held before '+id+' at '+[p.x,p.y,p.floor]+' toward '+[target.x,target.y]);
        last={...p};
      }
      const n=dist(p,target),a=direction(p,target);
      wait(Math.max(1,Math.min(20,Math.round(n*13.5))),{x:Math.cos(a),y:Math.sin(a)});
      if(s.id===id) mark(id+'-enter');
    }
    wait(32);mark(id);
  }
  function detour(list) {
    for (const id of list) {
      const s=j.s;
      if(id.startsWith('warp/')){
        press('map');press('loc/'+id.slice(5));press('warp');wait(112);
        assert.equal(s.id,id.slice(5)); continue;
      }
      roam(id);
      if (id==='Haven') return;
      if(mainCalls[id]){
        if(opts.rivals) for (const key of mainCalls[id]){
          if(s.tide.ledger[key])continue;
          roam(id);
          interact();
          assert.equal(s.fight?.key,key);
          play();
          assert.ok(s.tide.ledger[key]);
        }
        continue;
      }
      interact();
      mark(id+'-act');
      if (s.tide.city.trial) {
        if (id==='Drums') {
          for (const n of [121,96,153]) { wait(n);mark('beat'+n);interact(); }
        } else {
          wait(195); mark('lightning');press('guard'); wait(62);
        }
      }
      if (s.cut) {
        mark(s.cut.name);
        for(let i=0;i<166 && s.cut;i++)wait(9);
        if(s.cut)throw Error('scene stalled');
      }
      wait(101);
      assert.ok(s.tide.city.visited.includes(id),'visit '+id);
      mark(id+'-open');
      const call=wardCalls[id];
      if(opts.rivals && call && !s.tide.ledger[call]){
        interact();
        assert.equal(s.fight?.key,call);
        play();
        assert.ok(s.tide.ledger[call] && s.done[id]);
      }
    }
  }
  function tour() {
    press('accept'); mark('kindle');
    if (opts.full) wait(1442); else press('skip');
    mark('dock');
    if (opts.letter) {
      walk([5.549,57.38]); interact(); mark('letter'); press('accept');
      if(opts.dockTrace){walk([9.52,58.27]);mark('east-approach');interact();mark('east-visited');press('accept');}
    }
    if (!opts.bypass) {
      walk([0,51]); play(); mark('quay');
      if (opts.bell) {
        walk([-6.62,52.884]);interact();press('accept');wait(219);mark('brake');press('guard');wait(210);mark('echo');
      }
      walk([0,46.65],[0,38.8]);
    } else {
      walk([-6,59.48],[-13.61,58.18],[-19.85,58.18],[-22.86,54.57],[-22.86,44.38],[-17.04,38.42],[-11.32,38.42]);
      mark('reed'); walk([-8,39.41],[-3.8,39.41]);
    }
    mark('steps');
    if(opts.patrol&&opts.route==='rush'){
      walk([0,29],[0,19.6]);mark('crossNorth');walk([0,29],[0,38.8]);mark('crossSouth');
    }
    if (opts.route==='rush') {
      walk([0,38.8],[0,29],[0,19.6],[0,7.8],[1.74,.267]);
      mark('early');interact();menu('forms');menu('equip/tide');menu('meal');menu('resume');
      walk([-6.85,5.5],[-11.79,6.2225],[-23.736,12.53],[-28.4,15.468],[-36.9,18]);
    } else {
      if (opts.route==='turn') {
        walk([-3.73,39.41]);interact();mark('choice');press('accept');wait(211);mark('crank');wait(242);mark('ashore');
      }
      walk([-2.38,39.41],[-8,39.41]);
      if(opts.patrol&&opts.route==='turn'){
        walk([-11.32,38.42],[-11.32,29],[-6.3,29],[0,29],[7.24,29],[11.41,29]);mark('crossEast');
        walk([6.3,29],[0,29],[-7.24,29],[-11.32,29],[-11.32,38.42],[-8,39.41]);mark('crossWest');
      }
      if (opts.route==='reply' || opts.pipe) {
        walk([-8,29],[0,29]); mark('below'); interact();wait(67);mark('reply');
        if(opts.patrol&&opts.route==='reply'){
          walk([8,29],[8,18.51]);mark('crossBelow');
          walk([8,29],[0,29]);mark('underAgain');walk([-8,29],[-8,39.41]);mark('ventSouth');
          walk([-8,29],[0,29]);mark('secondReply');interact();wait(97);
        }
        if (opts.loft) {
          walk([8,29],[8,18.51],[11.52,19],[11.52,29],[18.78,29],[21.91,25.84],[21.91,17.46]);mark('loft');
          walk([15.72,10.04],[10.84,7.06],[10.47,4.74],[10.133,1.48],[1.87,2.41],[-6.85,5.5],
            [-11.79,6.2225],[-23.736,12.53],[-28.4,15.468],[-36.9,18]);
        } else walk([-8,29],[-8,39.41]);
      }
      if (!opts.loft) {
        walk([-11.32,38.42],[-11.32,29],[-17.15,29]);mark('bend');
        walk([-22.58,22.32],[-29,21],[-36.85,18]);
      }
    }
    play(); mark('forest');
    if (opts.chime) { walk([-44.77,23.04]); interact(); wait(24);mark('chime'); }
    walk([-37,14.1]); play(); mark('orchard');
    walk([-38.4,7],[-40,-1],[-42,-7]);play(); mark('doors');
    walk([-43,-12.7]); wait(195);play();walk([-43,-12.7]);mark('gate');
    interact();mark('teeth'); if (opts.full) wait(749); else press('skip');
    play(); mark('pack');
    if (j.s.tide.relaying) {
      menu(opts.relay==='withdrawn'?'towboat':'relay');
      if (j.s.tide.relaying) {
        mark('keeper'); wait(12,{x:1});
        if (opts.relay==='missed') wait(1937);
        else {
          wait(187,{x:1});mark('race');wait(42,{x:1});press('dash');wait(25,{x:1});
          walk([-.183,29]);interact();mark('primed');walk([3.42,29]);interact();
        }
      }
    }
    if (!j.s.p.sluice) { mark('fallback'); interact(); }
    assert.ok(j.s.p.sluice,'no gate');
    mark('open');
    walk([-31,-14.16],[-24.27,-15.34],[-18.82,-12.64],[-18.82,-7.62]); mark('dyke');
    walk([-14.73,-3.11],[-10.84,-1.14],[-7,.6],[0,.69]);mark('market');
    if(opts.patrol){
      // Reverse the dyke only after a real Hunt result or a working manual gate.
      const levee=[[-31,-14.16],[-24.27,-15.34],[-18.82,-12.64],[-18.82,-7.62],[-14.73,-3.11],[-10.84,-1.14],[-7,.6],[0,.69]];
      walk(...levee.slice().reverse());mark('dykeReverse');walk(...levee);mark('dykeReturned');
    }
    if (opts.outings) detour(opts.outings);
    interact();mark('stall');menu('receipt');mark('receipt');menu('counter');menu('finish'); mark('end');
    menu('report');
  }
  let error;
  try { tour(); } catch (e) { if(e.message!=='halt') error=e; }
  if (error && opts.debug !== true) throw error;
  return { j, tape, marks, records, saveds, log, error };
}
