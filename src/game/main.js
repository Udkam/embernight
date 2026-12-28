import {serviceNarration} from './ebb/machine-cut.js';
import {latestRehearsal} from './ebb/brush.js';
import {springPage} from './ebb/spring-beat.js';
import {describeWick} from './ebb/spring-wick-text.js';
import {describeFieldMoment} from './ebb/spring-field-moment.js';
import {slipChance} from './ebb/spring-slip.js';
import {inSpring} from './ebb/spring-season.js';
import {scrollState} from './ebb/spring-scroll-foot.js';
import {martenPage} from './ebb/spring-marten-interact-cue.js';
import {liveLetter} from './ebb/spring-letter-frame.js';
import {springSurvey} from './ebb/spring-atlas.js';
import {rootReady} from './ebb/nursery-way.js';
import {apronPleats} from './ebb/working-curtain.js';
import {pendulaRoom,reverseFrame} from './ebb/pendula-rite.js';
import {reversedTrace} from './ebb/reversed-rails.js';
import { leafMoves } from './tide/leaves.js';
import { turntable, fit } from './tide/wardrobe.js';
import { aimLens, fingers, overSheet } from './tide/atlas.js';
import {groundAxes,groundAim} from './street-frame.js';
import { bindingEditor } from './remap.js';
import { applyLayout, trialLayout } from './layout.js';
import { keymap, directions, mouseActions, guideTabs, bindings, openingTips } from './bindings.js';
import { describe, SAVE, STEP, defaults } from './journey.js';
import { Campaign, visitGarden, gardenFront } from './ebb/garden-visit.js';
import { FrameProbe } from './frame-probe.js';
import { edition, preceding } from './ebb/oath.js';
import { foilPointer } from './ebb/foil-sight.js';
import { driftCueFrame } from './ebb/drift-guide.js';
import { driftBeaconLayer } from './ebb/drift-sight.js';
import { warmBerth } from './ebb/night-hull-ink.js';
import { filmAperture } from './ebb/film-aperture.js';
import {iceClaspPose} from './ebb/ice-relay.js';
import {recordHand} from './ebb/record-hand.js';
import {offerPending} from './ebb/hand-offer.js';
import {bankPreview} from './ebb/bank-cues.js';
import {mothVolley} from './moth-volley.js';
import {task as tideTask,guide as tideGuide,signals as tideSignals} from './tide/story.js';
import {tubePose,tubeGesture} from './tide/pipe-echo.js';
import {cableRead,groveSnagPost} from './tide/haul-cue.js';
import { validCheckpoint, progress, trialKey } from './tide/record.js';
import { fullscreenControl } from './fullscreen.js';
import {ferrySunrise,startSpring} from './ebb/spring-start.js';
import { theatre } from './theatre.js';
import { inputMode, underCursor } from './intent.js';
import { Controller } from './controller.js';
import { Concert } from './concert.js';
import { pen } from './ink.js';
import { hud,displayedNotice } from './hud.js';
import { combatArt } from './warnings.js';
import { title, cinema, sceneCaption, modal } from './menus.js';
import { clamp, direction, max, min } from './land.js';

const world = document.querySelector('#world'),
  ui = document.querySelector('#script'),
  loading = document.querySelector('#loading');
const access = document.querySelector('#access'),
  announce = document.querySelector('#announce');
const fullscreen = fullscreenControl(
  document,
  document.querySelector('#fullscreen'),
  document.querySelector('#display-message'),
  resize,
);
const params = new URLSearchParams(location.search),
  manual = params.get('test') === '1';
const qa = manual || params.get('verify') === '1';
// Native offline QA can run the real presentation clock without touching a
// player's slots. Production never enables the temporary transport.
const sample = params.get('garden') === '1';
// Spring remains a temporary visit. Older offline builds only have the keeper.
const spring = sample && params.get('spring') === '1' &&
  (!window.embernightAsset || window.embernightAsset.spring === true);
const ephemeral = sample || manual || (qa && params.get('transient') === '1');
// Per visit. Combat and walking bindings always take precedence.
let shoulder=spring&&params.get('rear')==='1'?{}:null;
const music = new Concert(qa),
  ink = pen(ui), frameProbe=qa?new FrameProbe():null;
const key = qa ? edition + '.qa' : edition;
const settingsKey = key + '.opts';
const bindingsKey = key + '.controls';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
const errors = [];
const temporary = new Map();
function read(k) {
  try {
    // A public visit inherits only the two validated preference records.
    // Test sessions and campaign slots never pass through to player storage.
    const inherit=sample&&!qa&&(k===settingsKey||k===bindingsKey)&&!temporary.has(k);
    if (ephemeral&&!inherit) return structuredClone(temporary.get(k) ?? null);
    let data = localStorage.getItem(k);
    // Read the previous prologue slots only when this browser has no new slot.
    // Normal save and option validation runs before the first write under the new key.
    if (!qa && data === null && (k === bindingsKey || k === settingsKey)) {
      const suffix = k.slice(key.length);
      data=localStorage.getItem(preceding+suffix)||localStorage.getItem('embernight.chime.4'+suffix)||
        localStorage.getItem('embernight.chime.3'+suffix)||
        localStorage.getItem('embernight.chime.2' + suffix) ||
        localStorage.getItem('embernight.chime.1' + suffix) ||
        localStorage.getItem(SAVE + suffix) ||
        localStorage.getItem('embernight.vigil.r3' + suffix);
    }
    return JSON.parse(data || 'null');
  } catch {
    return null;
  }
}
function write(k, data) {
  if (ephemeral) {
    temporary.set(k, structuredClone(data));
    return true;
  }
  try {
    localStorage.setItem(k, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
function preferences() {
  const o = manual ? null : read(settingsKey);
  const r = { ...defaults };
  // On desktop, prefer the finished scene. A saved option always wins.
  if(spring)r.quality=2;
  if (reduced.matches) r.shake = 0;
  for (const k of Object.keys(r)) {
    if (typeof o?.[k] === typeof r[k])
      r[k] =
        typeof r[k] === 'boolean'
          ? o[k]
          : clamp(Math.round(o[k]), 0, k === 'quality' || k === 'aimHelp' ? 2 : 100);
  }
  return r;
}
const seed = qa ? Number(params.get('seed') || 214) : crypto.getRandomValues(new Uint32Array(1))[0];
const held = new Map(),
  touches = new Map();
const pad = new Controller();
const sheet = fingers();
let freeAim = null,
  readPads = true,
  folioSwipe = null;
let menuTouch=null;
const portraitDrag=turntable();
let stick = null,
  aim = null,
  nudge = null,
  hover = null,
  a11y = '',
  buttons = [],
  touch = coarse.matches,
  ready = false;
let stage,
  lastQuality = 1,
  frameId = 0,
  muted = false,
  clock = 0;
if (!manual) applyLayout(trialLayout(read(bindingsKey)));
const editor = bindingEditor(document.querySelector('#key-editor'), (value) => write(bindingsKey, value), clear);
const opt = preferences();
const saves = progress(read, write, key);
const saved = saves.current();
warmBerth(saved.value?.state);
function visitRoute(enter) {
  const url=new URL(location.href);
  if(enter)url.searchParams.set('garden','1');
  else {
    url.searchParams.delete('garden');
    url.searchParams.delete('spring');
  }
  location.replace(url.href);
}
const controlsOnly = {
  flush: clear,
  releaseCountdown: () => clear('countdown-end'),
  device,
  remap: () => editor.open(pad.active,menuTouch)
};
const journey = sample ? visitGarden(seed,opt,{...controlsOnly,spring,
  springQuiet:()=>music.muted||reduced.matches||!music.enabled,
  leave:()=>visitRoute(false)}) : new Campaign(seed, saved.value, opt, {
  ...controlsOnly,
  garden: () => visitRoute(true),
  previous: () => qa ? null : read(SAVE) || read('embernight.vigil.r3'),
  recovered: saved.recovered,
  import(loaded) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      let value;
      if (file.size <= 1024 * 1024) {
        try { value = JSON.parse(await file.text()); } catch { value = null; }
      }
      if (value?.state && validCheckpoint(value)) await warmBerth(value.state);
      loaded(value);
      manualFrame();
    };
    input.click();
  },
  export(data) {
    if (validCheckpoint(data)) download('embernight-' + data.stamp, data);
  },
  report(data) { download('embernight-playtest-' + data.seed, data); },
  save: (data) => saves.put(data),
  options: (o) => write(settingsKey, o),
});
function download(name, data) {
  const a = document.createElement('a');
  a.download = name + '.json';
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], { type: 'application/json' }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),30000);
}
const holding = new Set(['light', 'heavy', 'guard']);
function clear(reason) {
  const moving=reason==='countdown-end';
  if(moving){
    for(const code of held.keys())if(!directions[code])held.delete(code);
  }else{
    held.clear();
    stick=null;
  }
  touches.clear();
  hover = null;
  aim = null;
  nudge = null;
  freeAim = null;
  portraitDrag.clear();
  folioSwipe = null;
  sheet.clear();
  pad.flush(moving);
}
const lockScreen=e=>stage?.targetInView(e)??true;
function controls() {
  let x = stick?.u || pad.frame.x,
    y = stick?.v || pad.frame.y;
  let digital=false;
  const pressed = new Set([...held.values(), ...pad.frame.held]);
  // The most recently pressed key on an axis wins during a reversal.
  for (const code of held.keys())
    if (directions[code]) {
      digital=true;
      if (directions[code][0]) x = directions[code][0];
      if (directions[code][1]) y = directions[code][1];
    }
  const d = Math.max(1, Math.hypot(x, y));
  // Reproject a still cursor against the moving camera until the player
  // switches to a movement key or the touch stick.
  const camera=stage.viewport.yaw;
  [x,y]=groundAxes(x,y,camera);
  const look = groundAim(freeAim?.angle ?? pad.frame.aim,camera);
  const mouse = look == null && aim ? pointAt(aim.pt) : null;
  const last = !x && !y && !aim && look == null ? nudge : null;
  const yaw=look??mouse?.angle??last?.angle??null;
  const over=mouse&&!mouse.paper?underCursor(journey.s,stage,mouse.pt):0;
  const pointed=look!=null&&(pad.active||freeAim?.strength>.24)?{angle:look}:
    mouse&&over&&performance.now()-aim.movedAt<280?{id:over,angle:mouse.angle}:null;
  return {
    x: x / d,
    y: y / d,
    digital,
    aim: yaw,
    intent: last?.mode,
    over,
    pointed,
    screen:lockScreen,
    light: pressed.has('light'),
    guard: pressed.has('guard'),
    heavy: pressed.has('heavy'),
  };
}
function device() {
  return pad.active ? 1 : touch || journey.settings.touch ? 2 : 0;
}
function canChangeShot(s){
  if(!s.spring||!s.run||s.panel||s.cut||s.death||s.wick||s.ending||s.tide?.relaying||scrollState(s))return false;
  return s.fight?!!shoulder||(!s.fight.waiting&&s.enemies.some(e=>e.hp>0&&e.boss)):inSpring(s);
}
function frameOptions() {
  const o = journey.settings;
  return {
    pad: pad.active,
    sightKey:spring&&!keymap.KeyV&&!directions.KeyV,
    rearKey:spring&&!keymap.KeyC&&!directions.KeyC&&canChangeShot(journey.s),
    rear:shoulder,
    freeAim,
    held: new Set([...held.values(), ...pad.frame.held]),
    reduced: reduced.matches,
    shake: o.shake,
    hover,
    muted,
    noMusic:muted || !o.music || !music.enabled,
    bands:music.bands(journey.s.panel?.type==='score' && !journey.s.panel.silent && !reduced.matches),
    stick,
    touch: device() === 2,
    tips: openingTips(journey.s, device()),
    numbers: o.numbers,
    filmCaptions: o.filmCaptions,
    zoom: 1,
  };
}
function locationOf(e) {
  const box = ui.getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
}
function pointAt(pt) {
  const s = journey.s;
  if (!s.run || s.cut || s.panel || !stage) return null;
  const paper=foilPointer(s,stage,pt,reduced.matches);
  const q = paper||stage.ground(pt.x, pt.y, 0.93 + s.p.floor);
  if (Math.hypot(q.x - s.p.x, q.y - s.p.y) < 0.34) return null;
  return { angle: direction(s.p, q), pt, movedAt: performance.now(), paper:!!paper };
}
coarse.addEventListener('change', (event) => {
  if (ready && event.matches && !pad.active) {
    touch = true;
    hover = null;
    manualFrame();
  }
});
function manualFrame() {
  if (manual && ready) paint();
  else if (ready && journey.s.panel) lastPanel=null;
}
function dispatch(name, aim = null) {
  const s = journey.s,
    m = s.panel;
  if (!name) return;
  if (m?.type === 'folio' && /^(loc\/|page\/|spin)/.test(name)) journey.press(name);
  else if (name.startsWith('loc/')) {
    if (m?.type === 'map') {
      m.cursor = name.slice(4);
      journey.sound('click', 0.34);
    }
  } else if (name === 'spin+' || name === 'spin-') journey.navigate(name === 'spin+' ? 1 : -1, 0);
  else if (name === 'mark' || name === 'warp') journey.mark(m?.cursor, name === 'warp');
  else if (name.startsWith('minus/')) {
    if (m?.type==='folio' && m.page===2) journey.press(name);
    else if (m?.type === 'options') {
      m.index = Number(name.split('/')[1]);
      journey.changeOption(m.items[m.index].key, -1);
    }
  } else if (name.startsWith('scroll')) journey.navigate(0, name === 'scroll+' ? 1 : -1);
  else if (name === 'back') journey.close();
  else if (name === 'mute') {
    muted = !muted;
    music.muted = muted;
  } else if(name==='lock'){
    const input=controls();
    journey.press(name,aim,inputMode(input),input.pointed?.id||0,lockScreen,input.pointed);
  } else if (s.spring && name === 'dash') {
    // A quick backstep is often tapped and released within a single
    // video frame. Remember the movement key separately from lock-on.
    const input=controls();
    if(Math.hypot(input.x,input.y)>.071)
      journey.press(name,Math.atan2(input.y,input.x),'move');
    else journey.press(name,aim,inputMode(input),input.over);
  } else if (aim != null) {
    const input = controls();
    journey.press(name, aim, inputMode(input), input.over);
  } else journey.press(name);
}
function keyboard(e) {
  if (e.type === 'keyup') held.delete(e.code);
  if (!ready || editor.active || fullscreen.key(e) || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  if ((e.target?.id === 'fullscreen' || e.target?.closest?.('#access button')) &&
      ['Enter','NumpadEnter','Space'].includes(e.code)) return;
  if(e.code==='Tab'&&journey.s.panel?.type==='pause')return;
  const code = e.code,
    k = journey.s.cut && code === 'Space' ? 'accept' : keymap[code]||
      (spring&&code==='KeyV'&&!directions[code]&&!journey.s.panel?'springSight':null),
    dir = directions[code];
  if(!k&&!dir&&spring&&e.type==='keydown'&&canChangeShot(journey.s)&&
      (code==='KeyC'||shoulder&&!journey.s.fight&&['BracketLeft','BracketRight'].includes(code))){
    e.preventDefault();
    if(code==='KeyC'){
      if(e.repeat)return;
      shoulder=shoulder?null:{yaw:-journey.s.p.a-Math.PI/2};
      const rotate=['BracketLeft','BracketRight'].every(c=>!keymap[c]&&!directions[c]);
      fullscreen.notice(shoulder?(!journey.s.fight&&rotate?'近肩  ·  [ ] 转向':'近肩'):'远观',true);
    }else shoulder.yaw=(shoulder.yaw??stage.viewport.yaw)+(code==='BracketLeft'?1:-1)*Math.PI/9;
    manualFrame();return;
  }
  if (!k && !dir) return;
  e.preventDefault();
  if (e.type === 'keyup') {
    manualFrame();
    return;
  }
  if (e.repeat && !(['folio', 'manual'].includes(journey.s.panel?.type) && dir)) return;
  pad.yield();
  music.unlock();
  touch = false;
  const m = journey.s.panel;
  if(m && hover?.startsWith('#') && ['forms','choice','spoils','confirm','talk','pause','title','finish'].includes(m.type)) {
    const i=Number(hover.slice(1));
    if(m.items[i] && !m.items[i].disabled) m.index=i;
  }
  hover = null;
  if (dir && m) journey.navigate(...dir);
  else {
    const mouseHeld = held.has('mouse0') || held.has('mouse1') || held.has('mouse2');
    // A pointer parked over empty ground shouldn't override a keyboard
    // combo. Keep recent movement and an actual body under the cursor.
    if (!mouseHeld && (dir || (aim && journey.s.aimHelp && (k === 'light' || k === 'heavy') &&
        performance.now() - aim.movedAt > 420 && !pointAt(aim.pt)?.paper && !underCursor(journey.s, stage, aim.pt)))) aim = null;
    if (!m && !journey.s.cut && (dir || holding.has(k))) held.set(code, k || code);
    const input = controls();
    if (dir && !m && !journey.s.cut && (input.x || input.y))
      nudge = { angle: Math.atan2(input.y, input.x), mode: 'move' };
    if (k) dispatch(k, input.aim ?? (input.x || input.y ? Math.atan2(input.y, input.x) : undefined));
  }
  if(journey.s.panel?.type==='pause'&&access.contains(document.activeElement)&&dir)
    access.querySelector('[data-menu-index="'+journey.s.panel.index+'"]')?.focus({preventScroll:true});
  manualFrame();
}
function drag(e, pt) {
  const x = pt.x - stick.x,
    y = pt.y - stick.y;
  const r = clamp(ui.clientWidth * 0.074, 38, 63),
    n = Math.hypot(x, y);
  let push = clamp((n - 6) / (r - 6));
  stick.u = n ? (x / n) * push : 0;
  stick.v = n ? (y / n) * push : 0;
}
function pointer(e) {
  if (!ready) return;
  if (e.cancelable) e.preventDefault();
  const pt = locationOf(e),
    hit = ink.hit(pt.x, pt.y);
  const touchEvent = e.pointerType !== 'mouse',
    id = e.pointerId,
    handle = touchEvent ? 'tip' + id : 'mouse' + e.button;
  if (e.type === 'pointermove') {
    if (sheet.move(journey.s.panel,id,pt)) {
      manualFrame();
      return;
    }
    if (portraitDrag.move(journey.s.panel,id,pt,ui.clientWidth,ui.clientHeight)) {
      manualFrame();
    } else if (touchEvent && freeAim?.id === id) {
      const dx = pt.x - freeAim.x,
        dy = pt.y - freeAim.y;
      // This direction stick is relative to the thumb, independent from
      // where the avatar is on the screen or where the camera is looking.
      const rad = Math.hypot(dx, dy);
      freeAim.angle = rad > 9 ? Math.atan2(dy, dx) : null;
      freeAim.strength = clamp(rad / 48);
    } else if (touchEvent && stick?.id === id) drag(e, pt);
    else if (!touchEvent) {
      if (e.movementX || e.movementY) pad.yield();
      hover = hit?.key || null;
      ui.style.cursor = hit ? 'pointer' : journey.s.fight ? 'crosshair' : 'default';
      if (!hit || e.buttons) aim = pointAt(pt);
      if (manual && journey.s.panel && hover!==lastHover) { lastHover=hover;manualFrame(); }
      // A second mouse button pressed while the first is held generates
      // pointermove. Treat it as a real press or release, including parry.
      if (!journey.s.panel && !journey.s.cut && e.button >= 0 && e.button <= 2) {
        const mask = [1, 4, 2][e.button];
        if (e.buttons & mask) {
          if (!held.has(handle)) {
            const k = mouseActions[e.button];
            if (!k) return;
            held.set(handle, k);
            dispatch(k, aim?.angle);
          }
        } else held.delete(handle);
      }
    }
    return;
  }
  if (e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'lostpointercapture') {
    sheet.end(journey.s.panel,id,pt,e.type==='pointerup',journey);
    if (folioSwipe?.id === id) {
      const dx = pt.x - folioSwipe.x, dy = pt.y - folioSwipe.y;
      if (e.type === 'pointerup' && journey.s.panel?.type === 'folio') {
        if (Math.abs(dx) > Math.max(Math.abs(dy) * 1.55, 42)) journey.navigate(-Math.sign(dx), 0);
        else if (Math.abs(dy) > Math.max(Math.abs(dx) * 1.55, 35)) journey.navigate(0, -Math.sign(dy));
      }
      folioSwipe = null;
    }
    portraitDrag.end(id);
    if (stick?.id === id) stick = null;
    if (freeAim?.id === id) {
      if (freeAim.angle != null) nudge = { angle: groundAim(freeAim.angle,stage.viewport.yaw), mode: 'look' };
      freeAim = null;
    }
    held.delete(handle);
    if (!touchEvent && e.buttons === 0) {
      held.delete('mouse0');
      held.delete('mouse1');
      held.delete('mouse2');
    }
    touches.delete(id);
    manualFrame();
    return;
  }
  if (e.type !== 'pointerdown') return;
  if (!touchEvent && e.button > 2) return;
  pad.yield();
  music.unlock();
  ui.focus({ preventScroll: true });
  try {
    ui.setPointerCapture(id);
  } catch {}
  const s = journey.s;
  touch = touchEvent;
  if (touchEvent) {
    hover = null;
    aim = null;
  }
  if (s.cut) {
    dispatch(hit?.key === 'skip' || e.button === 2 ? 'skip' : 'accept');
    manualFrame();
    return;
  }
  if (s.panel) {
    if (s.panel.type==='folio' && !s.panel.page && (touchEvent || e.button===0) &&
        (!hit || hit.key.startsWith('loc/')) && overSheet(s.panel.view,pt)) {
      sheet.begin(s.panel,id,pt,hit?.key,touchEvent);
      return;
    }
    if (touchEvent && s.panel.type === 'folio' && (!hit || hit.key.startsWith('loc/')))
      folioSwipe = { id, ...pt };
    // Do not let a tap aimed at an enemy claim a relic on the very next frame.
    if (['spoils', 'seal', 'choice', 'retry'].includes(s.panel.type) && (s.panel.elapsed || 0) < 0.248) return;
    if (!touchEvent && e.button === 2) journey.close();
    else if (hit?.key === 'model') portraitDrag.begin(s.panel,id,pt);
    else if(hit){
      menuTouch=touchEvent?{x:e.clientX,y:e.clientY,at:performance.now()}:null;
      try{dispatch(hit.key);}finally{menuTouch=null;}
    }
    manualFrame();
    return;
  }
  if (hit) {
    if (holding.has(hit.key)) held.set(handle, hit.key);
    aim = null;
    nudge = null;
    touches.set(id, hit.key);
    const stickDirection =
      stick && Math.abs(stick.u) + Math.abs(stick.v) > 0.076 ? Math.atan2(stick.v, stick.u) : undefined;
    if (touchEvent && holding.has(hit.key) && !freeAim)
      freeAim = { id, x: pt.x, y: pt.y, angle: null, strength: 0 };
    dispatch(hit.key, groundAim(freeAim?.angle ?? stickDirection,stage.viewport.yaw));
  } else if (touchEvent) {
    if (!stick && pt.x < ui.clientWidth * 0.54) stick = { id, x: pt.x, y: pt.y, u: 0, v: 0 };
    else if (!freeAim && pt.x >= ui.clientWidth * 0.54)
      freeAim = { id, x: pt.x, y: pt.y, angle: null, strength: 0 };
  } else {
    const k = mouseActions[e.button];
    if (!k) return;
    aim = pointAt(pt);
    held.set(handle, k);
    dispatch(k, aim?.angle);
  }
  manualFrame();
}
function wheel(e) {
  const panel = journey.s.panel;
  if (!panel || !['folio', 'manual', 'credit','score'].includes(panel.type)) return;
  e.preventDefault();
  const at=locationOf(e);
  if(panel.lookAt) fit(panel,-Math.sign(e.deltaY)*.119);
  else if (panel.type==='folio' && !panel.page && overSheet(panel.view,at)) {
    const amount=e.deltaY*(e.deltaMode===1?.047:e.deltaMode===2?.61:.00293);
    aimLens(panel,at,Math.exp(-clamp(amount,-.723,.723)));
  } else journey.navigate(0, Math.sign(e.deltaY));
  manualFrame();
}
function bind() {
  window.addEventListener('keydown', keyboard);
  window.addEventListener('keyup', keyboard);
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) {
    ui.addEventListener(type, pointer, { passive: false });
  }
  ui.addEventListener('contextmenu', (e) => e.preventDefault());
  ui.addEventListener('wheel', wheel, { passive: false });
  ui.addEventListener('pointerleave', (e) => {
    if (!e.buttons && e.pointerType === 'mouse') aim = null;
  });
  function quiet() {
    const s = journey.s;
    pad.yield();
    clear();
    if (manual || !s.run || s.panel) return;
    if (s.cut || s.death) { journey.save(); return; }
    journey.press('pause');
  }
  window.addEventListener('blur', quiet);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) quiet();
    if (!manual) music.blur(document.hidden);
    previous = performance.now();
  });
  window.addEventListener('pagehide', () => {
    const s = journey.s;
    if (s.run) journey.save();
  });
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  world.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    quiet();
    loading.hidden = false;
    loading.querySelector('span').textContent = '画面中断，正在重连';
  });
  world.addEventListener('webglcontextrestored', () => {
    worldHeld=null;
    resize();
    loading.hidden = true;
  });
}
function syncAccess(s, tips) {
  const m = s.panel, serviceSpeech=serviceNarration(s);
  const label =
    m?.type === 'manual'
      ? m.title +
        '。' +
        guideTabs[m.sheet] +
        '。' +
        (m.sheet === 3
          ? m.items.map((i) => i.title + '。' + i.text).join('。')
          : bindings(m.sheet)
              .map((q) => q.label + '，' + q.keys.join(' 或 ') + '。' + q.note)
              .join('。'))
      : serviceSpeech || s.panel?.title || sceneCaption(s)?.filter(Boolean).reverse().join('。') || tips?.map((q) => q.text).join('。') || s.banner?.id || '';
  const paused=m?.type==='pause';
  const hadFocus=access.contains(document.activeElement);
  access.dataset.pause=paused?'1':'0';
  const signature = (paused?'pause~':'') + label + '~' + ink.hot.map((q) => q.key + q.label).join('~');
  if (signature !== a11y) {
    if(!serviceSpeech||announce.textContent!==label)announce.textContent = label;
    a11y = signature;
    buttons = ink.hot.map((q) => {
      const button = document.createElement('button');
      button.type = 'button';
      const item=paused&&/^#\d+$/.test(q.key)?Number(q.key.slice(1)):-1;
      button.tabIndex=item<0?-1:0;
      button.textContent = q.label;
      if(item>=0){
        button.dataset.menuIndex=String(item);
        button.addEventListener('focus',()=>{
          if(journey.s.panel!==m)return;
          m.index=item;hover=null;manualFrame();
        });
      }
      button.addEventListener('click', () => {
        music.unlock();
        dispatch(q.key);
        manualFrame();
      });
      return button;
    });
    access.replaceChildren(...buttons);
    if(!paused&&hadFocus)ui.focus({preventScroll:true});
  }
  ink.hot.forEach((q, i) => {
    const placement =
      'left:' +
      Math.round(q.x) +
      'px;top:' +
      Math.round(q.y) +
      'px;width:' +
      Math.round(q.w) +
      'px;height:' +
      Math.round(q.h) +
      'px';
    const button = buttons[i];
    if (button.dataset.pos !== placement) {
      button.dataset.pos = placement;
      button.style.cssText = placement;
    }
  });
}
let worldHeld=null,front=null;
function paint(paperOnly=false) {
  const s = journey.s,
    v = frameOptions();
  if (lastQuality !== journey.settings.quality) {
    lastQuality = journey.settings.quality;
    stage.resize(lastQuality);worldHeld=null;
  }
  const L=ink.begin(),m=s.panel,measuring=frameProbe?.session;
  const sheet=spring&&m?.type==='folio'&&!m.page&&!m.world?springSurvey(s,L):null;
  const atlas=sheet?.key||null;
  if(sheet)v.atlas=sheet;
  const t=measuring?performance.now():0;
  const showcase=m?.type==='bag'||m?.type==='folio'&&m.page===1;
  const settled=!!(m&&s.run&&!s.ending&&!showcase&&!s.cut);
  const same=settled&&!worldHeld?.showcase&&!worldHeld?.cut&&worldHeld?.s===s&&worldHeld.id===s.id&&worldHeld.time===s.now&&worldHeld.touch===v.touch&&worldHeld.reduced===v.reduced;
  const phrase=spring&&(springPage(s,rootReady(s))||martenPage(s))?m:null;
  const beat=phrase?(v.reduced?1:Math.min(1,phrase.elapsed||0)):0;
  const acting=phrase!==worldHeld?.phrase||phrase&&beat!==worldHeld?.beat;
  const worldDraw=acting||worldHeld?.atlas!==atlas||offerPending(s)||!(same||paperOnly&&worldHeld&&!showcase);
  if(worldDraw){
    if(!s.run && m && !s.cut && !s.ending && !showcase){
      front ??= gardenFront();
      front.now=s.now;
      stage.draw(front,{...v,frontGarden:true});
    }else stage.draw(s,v);
    worldHeld={s,id:s.id,time:s.now,touch:v.touch,reduced:v.reduced,showcase,cut:!!s.cut,phrase,beat,atlas};
  }
  const tInk=measuring?performance.now():0;
  if (!s.run && m?.type === 'title') title(ink, s, L, v);
  else if (s.cut && !m) cinema(ink, s, L, v);
  else {
    if (s.run && !s.ending) {
      if (m?.type !== 'folio'&&!(m&&liveLetter(s,L.w/L.h))) combatArt(ink, s, stage, L, v);
      if(!m){
        hud(ink,s,stage,L,v);
        // Navigation sits in a safe margin, not beneath the warning brush.
        driftBeaconLayer(ink,s,stage,L);
      }
    }
    if (m) modal(ink, s, L, v);
    else if (s.countdown) {
      ink.rect(0, 0, L.w, L.h, '#06132773');
      ink.text(Math.ceil(s.countdown / 64), L.mx, L.my, 68, '#ffe090', 'center', 'serif', 700);
    }
  }
  if (!m && !s.cut && s.transition > 0) {
    ink.group(() => ink.rect(0, 0, L.w, L.h, '#030816'), 0, 0, 0, clamp(s.transition * 1.586));
  }
  fullscreen.show(m?.type==='folio' && m.page===2 ? 'options' : m?.type, L);
  syncAccess(s, v.tips);
  music.sync(s, journey.settings);
  if(measuring)frameProbe.paint(t,worldDraw?tInk-t:-1,performance.now()-tInk);
  frameId++;
}
function resize() {
  if (!stage || !ready) return;
  lastQuality=journey.settings.quality;
  stage.resize(lastQuality);worldHeld=null;
  ink.resize();
  paint();
}
let accumulator = 0,
  previous = 0;
const perf = { frames: 0, elapsed: 0, maxDelta: 0, queue: 0, fps: 0 };
function simulate(seconds) {
  accumulator += seconds;
  while (accumulator >= STEP - 0.000000001) {
    journey.step(controls());
    nudge = null;
    accumulator -= STEP;
    clock += STEP;
  }
}
function pollPad(dt) {
  if (!readPads || !navigator.getGamepads || document.hidden || (!manual && !document.hasFocus())) return;
  let pads;
  try {
    pads = navigator.getGamepads();
  } catch {
    readPads = false;
    return;
  }
  const s = journey.s,
    f = pad.sample(pads, dt, s);
  if (f.disconnected) {
    clear();
    if (s.run && !s.cut && !s.panel && !s.death) journey.press('pause');
    return;
  }
  if (editor.active) {
    editor.gamepad(f, pad.pressed);
    return;
  }
  if (f.changed) {
    held.clear();
    touches.clear();
    freeAim = null;
    touch = false;
    stick = null;
    aim = null;
    hover = null;
    nudge = null;
  }
  if (f.changed || f.commands.length) music.unlock();
  if (f.nav) journey.navigate(...f.nav);
  if (f.changed || f.commands.length || f.nav) lastPanel = null;
  for (const key of f.commands) {
    const m = s.panel,
      c = s.cut;
    if (
      key === 'accept' &&
      m &&
      ['spoils', 'seal', 'choice', 'retry'].includes(m.type) &&
      (m.elapsed || 0) < 0.248
    )
      continue;
    dispatch(key, groundAim(f.aim ?? (f.x || f.y ? Math.atan2(f.y, f.x) : undefined),stage.viewport.yaw));
    if (journey.s !== s || s.panel !== m || s.cut !== c) break;
  }
}
function loop(t) {
  if(frameProbe?.session)frameProbe.frame(t,document.hasFocus(),document.hidden);
  if (document.hidden||frameProbe?.frozen) {
    previous = t;
    requestAnimationFrame(loop);
    return;
  }
  try {
    const dt = clamp((t - previous) / 1000, 0, 0.126);
    previous = t;
    pollPad(dt);
    if (
      journey.s.panel &&
      journey.s.panel.type !== 'bag' &&
      !(leafMoves(journey.s.panel) && !reduced.matches) &&
      !(journey.s.panel.type === 'folio' && journey.s.panel.page === 1 && !reduced.matches) &&
      journey.s.panel.elapsed >= 0.275 &&
      journey.s.run &&
      !journey.s.ending &&
      hover === lastHover &&
      journey.s.panel === lastPanel &&
      !journey.s.notes.length &&
      muted === lastMuted
    ) {
      requestAnimationFrame(loop);
      return;
    }
    simulate(dt);
    // Once the staged gesture has settled, only the ink layer keeps moving.
    paint(leafMoves(journey.s.panel) && journey.s.panel===lastPanel);
    lastPanel = journey.s.panel;
    lastHover = hover;
    lastMuted = muted;
    perf.frames++;
    perf.elapsed += dt;
    perf.queue++;
    perf.maxDelta = max(perf.maxDelta, dt);
    if (perf.elapsed >= 1.033) {
      perf.fps = +(perf.queue / perf.elapsed).toFixed(1);
      perf.queue = 0;
      perf.elapsed = 0;
    }
    requestAnimationFrame(loop);
  } catch (error) {
    report(error);
  }
}
let lastPanel = null,
  lastHover = null,
  lastMuted = false;
function report(error) {
  const message = String(error.message || error);
  errors.push(message);
  console.error(error);
  if (loading) {
    loading.hidden = false;
    loading.querySelector('span').textContent =
      message==='MESH_CODEC'?'当前浏览器不支持解压。请升级浏览器，或使用未压缩版。':
      message.startsWith('MESH_')?'离线包不完整。请重新复制完整文件。':'画面未能加载。请开启 WebGL 2 与硬件加速后重新打开。';
  }
}
function state() {
  const current = JSON.parse(describe(journey.s));
  if(journey.s.wick)describeWick(current,journey.s,{pad:pad.active,touch:device()===2});
  else if(journey.s.spring){
    describeFieldMoment(current,journey.s,{pad:pad.active,touch:device()===2});
    const reply=slipChance(journey.s);
    if(reply)current.turningLift={left:reply.left,source:reply.id};
  }
  const notice=displayedNotice(journey.s);
  if(notice)current.banner=notice.msg;
  else delete current.banner;
  if(current.cut&&journey.s.cut)current.cut.line=sceneCaption(journey.s)?.[0]??'';
  return JSON.stringify({
    ...current,
    ...(sample?{visit:'garden',persistent:false}:{}),
    ...(spring?{costume:'marten'}:{}),
    ...(editor.active ? { mode: 'remap' } : {}),
    frame: frameId,
    audio: music.info(),
    renderer: stage?.stats,
    angles: stage?.bearings(),
    modelFacing: stage?.facing(),
    touch: frameOptions().touch,
    ...(qa&&journey.s.cut?{filmCaptions:frameOptions().filmCaptions}:{}),
    controller: pad.active,
    openingTips: openingTips(journey.s, device())?.map((item) => item.text) ?? [],
    arc:journey.s.tide?.arc,
    fittings: journey.s.fight?.fitting,
    squad: journey.s.fight?.squad,
    ...(journey.s.fight?.cutReel?{cinema:journey.s.fight.cutReel}:{}),
    ...(journey.s.fight?.drift?{wharf:journey.s.fight.drift}:{}),
    ...(journey.s.fight?.counterfoil?{counterfoil:journey.s.fight.counterfoil}:{}),
    ...(journey.s.fight?.pair?{duet:journey.s.fight.pair}:{}),
    ...(journey.s.fight?.bellScore?{bell:journey.s.fight.bellScore,lastPulse:journey.s.fight.coda}:{}),
    ...(journey.s.fight?.lockWatch?{watch:journey.s.fight.lockWatch}:{}),
    ...(qa&&journey.s.fight?.fold?{fold:journey.s.fight.fold}:{}),
    ...(qa&&journey.s.fight?.reedHunt?{reed:journey.s.fight.reedHunt}:{}),
    ...(qa&&journey.s.fight?.exchange?{exchange:journey.s.fight.exchange}:{}),
    ...(qa&&journey.s.fight?.shadeRig?{clothLight:{...journey.s.fight.shadeRig,stitch:journey.s.fight.craftWork||null}}:{}),
    ...(qa&&['Docks','Steps'].includes(journey.s.id)?{firstFork:{
      note:tideTask(journey.s),guide:tideGuide(journey.s),press:tideSignals(journey.s)?.id??null,
    }}:{}),
    ...(qa&&journey.s.id==='Steps'&&stage?.pipeScene?{pipeEcho:{pose:tubePose(journey.s,frameOptions().reduced),
      gesture:tubeGesture(journey.s,frameOptions().reduced),stage:stage.pipeScene(),captions:frameOptions().filmCaptions,
      caption:journey.s.toast?.msg?.includes('我听见了')===true}}:{}),
    ...(qa&&journey.s.fight?.key==='tow'?{haul:{track:cableRead(journey.s,journey.s.enemies.find(e=>e.hp&&e.model==='Hauler')),
      snags:journey.s.tide.snags||0,stump:groveSnagPost,task:tideTask(journey.s),toast:journey.s.toast?.msg||null}}:{}),
    ...(qa&&journey.s.tide?.arc&&stage?.kilnScene?{kilnGround:stage.kilnScene()}:{}),
    ...(qa&&journey.s.id==='Docks'&&stage?.openingJoints?{openingJoints:stage.openingJoints()}:{}),
    ...(qa&&journey.s.fight?.key==='pier'?{pierDarts:{
      read:journey.s.enemies.map(e=>({id:e.id,cue:mothVolley(e),timer:e.darts})),
      sparks:journey.s.shots.map(({id,owner,a,speed,x,y,t,ally})=>({id,owner,a,speed,x,y,t,ally})),
      note:tideTask(journey.s),
      wings:stage.mothJoints(),
    }}:{}),
    contactMarks:journey.s.fx.filter(f=>f.response).map(({response,material,kind,t,time,target})=>({response,material,kind,t,time,target})),
    inkWorkshop: journey.s.fight?.inkSet||journey.s.fight?.brushFerry?{
      formation:journey.s.fight.inkSet,borrow:journey.s.fight.inkArt,
      ...(qa&&journey.s.id==='Dewfall'?{flowerPlan:bankPreview(journey.s)?.petals||null}:{}),
      grounded:journey.s.enemies.filter(e=>e.paperGrounded>journey.s.fight.timer).map(e=>e.id),
    }:undefined,
    field:journey.s.fight?.strokes?{
      exposures:journey.s.fight.prints||0,
      passes:journey.s.fight.whiteSteps||0, edition:journey.s.fight.domain??null,
      marks:journey.s.fight.strokes.map(({kind,book,t,wind,life,brush,aperture,bridgeAt,bridged,hit,take,rested,veiled,shape,bankPetal,docketGap,docketTurn,iceStep,iceAt,iceThawed,iceKnot,glazeTrack,glazeHalf,reach,r,x,y,beat,lionWick,a,spin,lobes,hole,leaves})=>({
        kind,book,phase:t<wind?'draw':'set',remaining:+(wind-t).toFixed(2),life:+(life-t).toFixed(2),
        brush,aperture,bridgeAt,bridged,hit,take,rested,shape,docketGap,docketTurn,visible:!(t<veiled),
        ...(iceStep?{iceStep,x,y,iceKnot,iceThawed:!!iceThawed,icePreview:iceStep===2&&t<iceAt}:{}),
        ...(qa&&glazeTrack!=null?{glazeTrack,glazeHalf,r,reach,x,y}:{}),
        ...(qa&&kind==='fuse'?{beat,wickCue:!!lionWick,r,x,y}:{}),
        ...(qa&&shape==='petal'?{a,spin,lobes,hole,r,x,y}:{}),
        ...(qa&&shape==='saucer'&&!(t<veiled)?{a,x,y,leaves}:{}),
        ...(qa&&kind==='dew'?{r,x,y}:{}),
        ...(qa&&bankPetal?{bankPetal,r,x,y}:{})
      }))
    }:undefined,
    storage: journey.s.saved,
    fullscreen: fullscreen.active(),
    fullscreenAvailable: fullscreen.supported,
    errors,
  });
}
async function open() {
  // Offer a real browser gesture during shader warm-up. Never trigger
  // fullscreen on navigation or on an unrelated gameplay key.
  if(spring){
    loading.querySelector('span').textContent='偷春 · 载入流萤渡';
    if(fullscreen.supported)fullscreen.show('loading',{u:1});
    window.addEventListener('keydown',fullscreen.key);
  }
  try{
    stage = await theatre(world,spring);
    ink.resize();
    if(spring){
      loading.querySelector('span').textContent='流萤渡 · 准备山谷光影';
      stage.resize(journey.settings.quality);
      await stage.prepare(journey.s,frameOptions());
      performance.mark('spring-materials');
      if(params.get('screen')==='1'){
        fullscreen.show(null,{u:1});
        const ferry=ferrySunrise(journey.s);
        await startSpring(document,fullscreen,()=>{
          stage.resize(journey.settings.quality);
          stage.draw(ferry,{...frameOptions(),reduced:false});
        },()=>music.unlock());
      }
    }
  }finally{
    if(spring){
      window.removeEventListener('keydown',fullscreen.key);
      fullscreen.show(null,{u:1});
    }
  }
  ready = true;
  bind();
  resize();
  performance.mark('first-control');
  document.documentElement.dataset.state = 'ready';
  loading.hidden = true;
  window.render_game_to_text = state;
  window.advanceTime = (ms = 1000 / 60) => {
    if (Number.isFinite(ms) && ms >= 0) {
      pollPad(ms * 0.001);
      simulate(ms * 0.001);
      paint();
    }
    previous = performance.now();
  };
  if (qa) {
    window.embernightQA = {
      info: () => ({
        ready,
        perf,
        events: music.counters,
        buttons: ink.hot.map((q) => ({ ...q })),
        clock,
        saveReady: validCheckpoint(saves.current().value),
      }),
      stream: () => music.stream?.stream,
      lionJoints:()=>stage.lionJoints(),
      petalScene:()=>journey.s.id==='Petals'?stage.petalScene():null,
      juryLamps:()=>journey.s.id==='Judges'?stage.juryLamps():null,
      dewCopyScene:()=>journey.s.id==='Dewfall'?stage.dewCopyScene():null,
      mayflyScene:()=>journey.s.id==='Mayfly'?stage.mayflyScene():null,
      project: (x, y, h = 0) => stage.project(x, y, h),
      reverseRite:()=>journey.s.id===pendulaRoom?reverseFrame(journey.s):null,
      bookHand:()=>{
        const s=journey.s,c=s.cut;
        return s.tide.arc?.epilogue==='remember'?recordHand(c?.name==='finalBook'?
          {t:c.elapsed,beat:c.index,reduced:reduced.matches}:null):null;
      },
      reversedTrace:()=>reversedTrace(journey.s),
      iceClasp:()=>{
        const s=journey.s,k=iceClaspPose(s),g=s.p.swing;
        return k?{...k,trace:g?{key:g.key,beats:g.beats,t:g.t,hit:g.beat,
          heading:g.heading,release:g.faceFrom,angle:g.a,start:g.started,foot:{x:s.p.x,y:s.p.y}}:null}:null;
      },
      filmGate:()=>{
        const f=filmAperture(journey.s);
        if(!f)return null;
        const point=q=>stage.project(q.x,q.y,.132);
        return {gap:point(f.p),first:point(f.left),last:point(f.right),wind:f.wind,t:f.t,wire:!!f.wire,shadow:!!f.shadow};
      },
      driftGuide:()=>{
        const L=ink.view();
        return {unit:L.u,cue:driftCueFrame(journey.s,(p,h)=>{const z=stage.project(p.x,p.y,h);return [z.x/L.u,z.y/L.u];},L)};
      },
      rehearsalScene:latestRehearsal,
      gillScene:()=>stage.gillScene?.()||null,
      watchGong:()=>stage.watchGong?.()||null,
      swallowLetter:()=>stage.swallowLetter?.()||null,
      swallowJoints:()=>stage.swallowJoints?.()||[],
      swallowPair:()=>journey.s.enemies.filter(e=>e.model==='Forktail'&&e.hp).map(e=>({id:e.id,side:e.swallowFeint||0,x:e.x,y:e.y,attack:e.attack?.id||null,stage:e.attack?.stage||null})),
      frame: () => paint(),
      locality: () => stage.locality(),
      realPostFlight: () => {
        const e=journey.s.enemies.find(q=>q.attack?.postFlight);
        if(!e)return null;
        const a=e.attack,f=a.postFlight;
        return {phase:a.stage,x:e.x,y:e.y,h:e.z,late:a.left,contact:!!a.contact,end:f.z,abort:!!a.postAbort};
      },
      answerScene: () => stage.answerScene?.()||null,
      brushJoints: () => stage.brushJoints?.() || null,
      strideJoints: () => stage.strideJoints?.() || null,
      seatJoints: () => stage.seatJoints?.() || null,
      stagedVerbs: () => (journey.s.fight?.strokes||[]).filter(z=>z.verbBeat!=null).map(z=>({
        id:z.id,kind:z.kind,thrown:!!z.verbThrown,t:z.t,wind:z.wind,life:z.life,hit:z.hit,
      })),
      apronPleats: () => apronPleats(journey.s,reduced.matches).map(({z,drop,fallen})=>({id:z.id,beat:z.beat,drop,fallen})),
      startFrames: (freeze=false) => frameProbe.start(performance.now(),freeze),
      endFrames: () => frameProbe.stop(performance.now()),
      // Offline test tapes contain digital presses or runs of the same stick and
      // held buttons. All inputs pass through the normal 120 Hz simulation.
      ...(manual
        ? {
            play(commands, render = true) {
              for (const cmd of commands) {
                if (typeof cmd === 'string') {
                  journey.press(cmd);
                  continue;
                }
                const [ticks, x = 0, y = 0, mask = 0] = cmd;
                if (
                  !Number.isSafeInteger(ticks) ||
                  ticks < 1 ||
                  ticks > 3600 ||
                  !Number.isFinite(x) ||
                  !Number.isFinite(y) ||
                  Math.hypot(x, y) > 1.0001
                )
                  throw Error('Invalid stick sample');
                const input = { x, y, light: !!(mask & 1), heavy: !!(mask & 2), guard: !!(mask & 4) };
                for (let i = 0; i < ticks; i++) {
                  journey.step(input);
                  clock += STEP;
                }
              }
              if (render) paint();
              else journey.s.notes.length = 0;
            },
          }
        : {}),
    };
  }
  previous = performance.now();
  if (!manual) requestAnimationFrame(loop);
}
open().catch(report);
