import { theatre } from './theatre.js';
import {
  newJourney,
  parseJourney,
  saveKey as campaign,
  step,
  stepSeconds,
  advanceScene,
  choose,
  focus,
  directions,
  prepare,
  rehearse,
  retry,
  playScene,
  rebind,
  returnHome,
  checkpoint,
} from './journey.js';
import { sites, areas, defaultGoal, spans, clamp, open } from './world.js';
import { translate } from './words.js';
import { interfaceFor } from './interface.js';
import { score } from './score.js';
import { hands } from './hands.js';
import { frame } from './story.js';
import { perfect, threat, targetList, handSweep } from './combat.js';
import { looms, difficulties, pairings } from './craft.js';

const $ = (id) => document.getElementById(id),
  canvas = $('world');
const params = new URLSearchParams(location.search);
const manual = params.get('test') === '1';
const saveKey = manual ? campaign + '-test' : campaign;
const prefs = saveKey + '-settings';
const motion = matchMedia('(prefers-reduced-motion:reduce)');
const finger = matchMedia('(pointer:coarse)');
const round = (n) => Math.round(n * 1000) / 1000;
const compact = (p) => p && { x: round(p.x), y: round(p.y) };
function failure(error) {
  console.error(error);
  $('loading').hidden = false;
  $('loading').style.zIndex = '31';
  $('load-note').textContent = '无法打开钟楼。请启用 WebGL 2，或使用离线试玩包。\n' + error.message;
}

async function main() {
  const stage = await theatre(canvas);
  const ui = {
    en: false,
    title: true,
    orbit: false,
    panel: '',
    kit: 'swift',
    difficulty: 'night',
    touch: finger.matches,
    pad: false,
    selected: null,
    store: 'saved',
    resume: false,
    quality: 'auto',
    zoom: 1,
    reduced: motion.matches,
    volume: 0.9,
    effects: 0.94,
    sfx: true,
    music: true,
  };
  let s = newJourney(),
    saved = null,
    original = null,
    written = 0;
  let prev = performance.now(),
    elapsed = 0,
    accum = 0,
    fps = 0,
    frames = 0,
    seconds = 0,
    samples = 0,
    quality = 1,
    frameId = 0,
    lost = false;
  const panels = [];
  const state = () => (ui.orbit ? 'orbit' : ui.panel || (ui.title ? 'title' : s.mode));
  const display = interfaceFor(command);
  const say = (key) => display.say(translate(key, ui.en));
  const music = score((err) => {
    console.warn(err);
    say('audioError');
  }, manual);
  const input = hands(canvas, state, () => s, ui, stage, command);
  const booleans = ['en', 'music', 'sfx', 'reduced', 'touch'];
  const settingKeys = [...booleans, 'quality', 'volume', 'effects', 'zoom', 'kit', 'difficulty'];
  function load() {
    try {
      original = localStorage.getItem(saveKey);
      saved = parseJourney(original);
      ui.store = original !== null && !saved ? 'invalid' : 'saved';
      ui.resume = !!saved && !saved.state.finished;
      try {
        const p = JSON.parse(localStorage.getItem(prefs));
        for (const k of booleans) if (typeof p?.[k] === 'boolean') ui[k] = p[k];
        if (['auto', 'high', 'lite'].includes(p?.quality)) ui.quality = p.quality;
        if (looms.includes(p?.kit)) ui.kit = p.kit;
        if (difficulties.includes(p?.difficulty)) ui.difficulty = p.difficulty;
        for (const k of ['volume', 'effects', 'zoom'])
          if (Number.isFinite(p?.[k])) ui[k] = k === 'zoom' ? clamp(p[k], 0.84, 1.3) : clamp(p[k], 0, 1);
      } catch {
        /* Preferences are independent of progress. */
      }
    } catch {
      ui.store = 'noStore';
    }
  }
  function options() {
    try {
      localStorage.setItem(prefs, JSON.stringify(Object.fromEntries(settingKeys.map((k) => [k, ui[k]]))));
    } catch {
      ui.store = 'noStore';
    }
  }
  function store() {
    if (ui.title || written === s.revision || ui.store !== 'saved') return;
    written = s.revision;
    try {
      if (localStorage.getItem(saveKey) !== original) {
        ui.store = 'conflict';
        say('conflict');
        return;
      }
      const raw = JSON.stringify(s.save);
      const next = parseJourney(raw);
      if (!next) throw Error('Invalid checkpoint');
      localStorage.setItem(saveKey, raw);
      if (localStorage.getItem(saveKey) !== raw) throw Error('Save race');
      original = raw;
      saved = next;
      ui.resume = !s.finished;
    } catch (err) {
      console.warn(err);
      ui.store = 'noStore';
      say('noStore');
    }
  }
  function resize() {
    $('stage').dataset.room = ui.title && !ui.orbit ? 'title' : 'city';
    quality = ui.quality === 'high' ? 1 : ui.quality === 'lite' ? 0.658 : quality;
    stage.resize(quality);
  }
  function paint() {
    if (lost) return;
    stage.draw(s.reenact || s, elapsed, ui);
    display.render(s, ui, stage, input);
  }
  function sound() {
    music.tick(
      s,
      ui,
      lost || document.hidden || !!(ui.panel === 'pause' || panels.includes('pause') || ui.orbit),
    );
  }
  function panel(id) {
    if (ui.panel) panels.push(ui.panel);
    ui.panel = id;
    input.clear();
    accum = 0;
  }
  function resetUI() {
    ui.panel = '';
    panels.length = 0;
    ui.orbit = false;
    input.clear();
    accum = 0;
  }
  function begin(data) {
    resetUI();
    ui.title = false;
    written = 0;
    s = newJourney(data, ui.kit, ui.difficulty, crypto.getRandomValues(new Uint32Array(1))[0]);
    if (ui.store !== 'saved') say(ui.store);
    store();
    canvas.focus({ preventScroll: true });
    resize();
  }
  function back() {
    if (ui.orbit) {
      ui.orbit = false;
      resize();
    } else if (ui.panel) ui.panel = panels.pop() || '';
    else if (['recipe', 'rebind'].includes(s.mode) && !ui.title) s.mode = 'play';
    else if (!ui.title && s.mode === 'film') advanceScene(s, true);
    else if (!ui.title && s.mode === 'play') panel('pause');
    input.clear();
    if (!ui.panel && !ui.title) canvas.focus({ preventScroll: true });
  }
  function command(action, value) {
    const old = state(),
      prevMode = s.mode;
    music.wake();
    if (action === 'wake') return;
    if (!['next', 'skip', 'level-effects', 'level-volume', 'level-zoom'].includes(action))
      music.play('ui', 0.72);
    if (action === 'start') {
      if (ui.resume && saved) begin(saved);
      else panel('setup');
    } else if (action === 'new' || action === 'again') panel('erase');
    else if (action === 'erase-ok') {
      resetUI();
      panel('setup');
    } else if (action === 'begin' && old === 'setup') {
      options();
      begin(null);
    } else if (action === 'back') back();
    else if (action === 'next' || action === 'skip') advanceScene(s, action === 'skip');
    else if (action === 'inspect') {
      if (ui.orbit) back();
      else {
        ui.orbit = true;
        input.clear();
        Object.assign(stage.orbit, { x: 0, z: 0, spin: -0.36, tilt: 0.638, zoom: 1 });
        resize();
      }
    } else if (action === 'fullscreen') {
      (document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen())?.catch(() =>
        display.say(ui.en ? 'Fullscreen unavailable' : '此窗口无法全屏'),
      );
    } else if (action === 'map' || action.startsWith('way-')) {
      ui.selected = action.startsWith('way-') ? action.slice(4) : s.pinTo || defaultGoal(s) || s.zone;
      panel('map');
    } else if (action.startsWith('point-')) {
      const site = action.slice(6);
      if (sites.includes(site)) ui.selected = site;
    } else if (action === 'mark') {
      s.pinTo = ui.selected === s.pinTo ? null : ui.selected;
      resetUI();
      checkpoint(s);
    } else if (action === 'recall' && s.won) {
      resetUI();
      returnHome(s);
    } else if (['pause', 'guide', 'log', 'settings', 'credits'].includes(action)) panel(action);
    else if (action.startsWith('film-')) {
      resetUI();
      playScene(s, action.slice(5), true);
    } else if (action === 'restart') {
      resetUI();
      retry(s);
    } else if (action === 'returnTitle') {
      resetUI();
      store();
      ui.title = true;
      s = newJourney();
      load();
      resize();
    } else if (action.startsWith('kit-')) {
      ui.kit = action.slice(4);
      if (s.mode === 'rebind' && old === 'rebind') rebind(s, ui.kit);
      options();
    } else if (action.startsWith('risk-')) {
      ui.difficulty = action.slice(5);
      options();
    } else if (action === 'rehearse') rehearse(s);
    else if (action.startsWith('cook-')) prepare(s, action.slice(5));
    else if (action.startsWith('choose-')) choose(s, +action.slice(7));
    else {
      if (action === 'lang') ui.en = !ui.en;
      else if (action === 'mute') ui.music = ui.sfx = !(ui.music || ui.sfx);
      else if (action === 'motion') ui.reduced = !ui.reduced;
      else if (['touch', 'music', 'sfx'].includes(action)) ui[action] = !ui[action];
      else if (action === 'quality') {
        ui.quality = { auto: 'high', high: 'lite', lite: 'auto' }[ui.quality];
        quality = 1;
        resize();
      } else if (action.startsWith('level-')) {
        const key = action.slice(6);
        ui[key] = key === 'zoom' ? 0.84 + value * 0.46 : value;
      }
      options();
    }
    if (old !== state() || prevMode !== s.mode) input.clear();
    store();
    sound();
    display.render(s, ui, stage, input);
    if (manual) paint();
  }

  function simulate(dt) {
    input.poll(dt);
    elapsed += dt;
    if (!ui.title && !ui.panel && !ui.orbit && !lost && ['film', 'play'].includes(s.mode)) {
      accum += dt;
      while (accum >= stepSeconds - 1e-9) {
        const old = s.mode;
        step(s, input.sample(), stepSeconds);
        accum -= stepSeconds;
        if (s.mode !== old) {
          input.clear();
          if (!['film', 'play'].includes(s.mode)) {
            accum = 0;
            break;
          }
        }
      }
    }
    store();
    sound();
  }
  function animate(now) {
    if (lost) return;
    try {
      const dt = (now - prev) * 0.001;
      prev = now;
      if (!manual && !document.hidden) {
        simulate(clamp(dt, 0, 0.117));
        paint();
        if (dt > 0 && dt < 0.231) {
          seconds += dt;
          frames++;
        }
        if (seconds > 1.57) {
          fps = frames / seconds;
          frames = seconds = 0;
          samples++;
          if (ui.quality === 'auto' && samples > 1 && !ui.panel) {
            const old = quality;
            if (fps < 41) quality = Math.max(0.622, quality - 0.113);
            if (fps > 56.6) quality = Math.min(1, quality + 0.043);
            if (old !== quality) resize();
          }
        }
      }
    } catch (err) {
      failure(err);
      return;
    }
    frameId = requestAnimationFrame(animate);
  }
  function inspect() {
    const p = s.p,
      t = s.thread;
    const bearings = stage.bearings();
    const report = {
      mode: state(),
      gameMode: s.mode,
      zone: s.zone,
      bridge: s.span,
      position: 'metres; X east, Y south; angle radians clockwise from east',
      player: {
        ...compact(p),
        face: round(p.face),
        hp: p.hp,
        life: p.life,
        iframes: round(p.iframes),
        strideIn: round(p.dashCD),
        castIn: round(p.castCD),
      },
      thread: t && { end: compact(t.end), pin: compact(t.pin), tension: round(t.wind), time: round(t.t) },
      lesson: s.lesson?.part || 0,
      stanza: s.stanza,
      record: round(s.stats.seconds - (s.tempo.frames[0]?.at ?? s.stats.seconds)),
      duet: s.partner && {
        ...compact(s.partner.actor),
        remaining: round(s.partner.end - s.partner.at),
        cuts: s.partner.k,
      },
      kit: s.kit,
      difficulty: s.difficulty,
      spools: s.silk,
      parry: s.parry,
      guard: s.guard,
      traps: s.traps.length,
      voices: s.voices,
      patterns: s.patterns,
      resonance: pairings(s),
      visited: s.visited,
      seen: s.seen,
      won: s.won,
      finished: s.finished,
      seed: s.seed,
      awake: s.awake,
      letters: s.letters,
      boon: s.boon,
      ferry: s.ferry,
      trial: round(s.trial),
      ropes: s.ropes,
      gate: open(s),
      locked: s.locked,
      tier2: s.tier2,
      targets: targetList(s),
      kites: s.kites,
      ties: s.ties,
      rainStep: s.rainStep,
      choice: s.reward,
      film: s.film && { ...s.film, u: frame(s).u, caption: $('caption').textContent },
      focus: focus(s),
      routes: directions(s),
      pinTo: s.pinTo,
      selected: ui.selected,
      stored: ui.store,
      resume: ui.resume,
      enemies: s.enemies.map((e) => ({
        id: e.id,
        kind: e.kind,
        ...compact(e),
        angle: round(e.angle),
        modelAngle: round(bearings.find((b) => b.id === e.id)?.heading),
        hp: e.hp,
        guard: e.armour,
        knots: e.knots,
        action: e.action,
        riposte: e.riposte,
        open: round(e.open),
        shape: e.lastShape,
        pattern: e.attack,
        seconds: round(e.t),
        gold: perfect(e),
        phase: e.phase,
        tell: e.action === 'wind' || e.action === 'strike' ? threat(e) : null,
      })),
      clock: handSweep(s),
      stops: s.hand?.stops || 0,
      echoes: s.echoes,
      rings: s.rings,
      drafts: s.drafts,
      stats: s.stats,
      time: round(s.time),
      messages: s.toastTime ? s.toast : null,
      camera: {
        ...stage.stats,
        origin: stage.project(0, 0),
        scale: stage.viewport.scaleX,
        scaleY: stage.viewport.scaleY,
      },
      audio: music.statistics(),
      fps: round(fps),
      touch: ui.touch,
      lang: ui.en ? 'en' : 'zh',
      quality: ui.quality,
      reduced: ui.reduced,
    };
    return JSON.stringify(report);
  }
  window.render_game_to_text = inspect;
  window.advanceTime = (ms) => {
    let left = clamp(Number(ms) || 0, 0, 60000) / 1000;
    while (left > 1e-9) {
      const dt = Math.min(left, 1 / 30);
      simulate(dt);
      left -= dt;
    }
    prev = performance.now();
    paint();
    return inspect();
  };
  function hidden() {
    input.clear();
    if (
      !manual &&
      document.hidden &&
      !ui.title &&
      !ui.panel &&
      !ui.orbit &&
      ['film', 'play'].includes(s.mode)
    ) {
      panel('pause');
    }
    sound();
    prev = performance.now();
  }
  window.addEventListener('blur', () => input.clear());
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('resize', () => {
    resize();
    paint();
  });
  window.addEventListener('storage', (e) => {
    if (e.key !== saveKey) return;
    if (ui.title) load();
    else if (e.newValue !== original) {
      ui.store = 'conflict';
      say('conflict');
    }
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(frameId);
    input.clear();
    sound();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    prev = performance.now();
    resize();
    paint();
    frameId = requestAnimationFrame(animate);
  });
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      cancelAnimationFrame(frameId);
      stage.dispose();
      music.dispose();
    }
  });
  load();
  resize();
  paint();
  $('loading').hidden = true;
  frameId = requestAnimationFrame(animate);
}
main().catch(failure);
