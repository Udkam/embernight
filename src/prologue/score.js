import { bank } from './soundbank.js';

export function cue(s) {
  if (s.reenact) return cue(s.reenact);
  if (s.mode === 'end' || (s.won && ['Kitchen', 'Tower'].includes(s.zone)) || s.film?.key === 'ring')
    return s.voices.length === 3 ? 'Dawn' : 'Kitchen';
  if (s.film?.key === 'first') return 'Kitchen';
  if (s.film?.key === 'leaving') return 'Atrium';
  if (s.film?.key === 'boat' || s.film?.key === 'ticket') return 'Quay';
  if (s.locked)
    return s.tier2 || s.split || s.film?.key === 'split' || s.enemies.some((e) => e.phase === 2)
      ? 'Final'
      : 'Regent';
  if (s.trial) return 'Works';
  return s.zone;
}

const path = (name) => window.cinderAsset?.(name) || new URL('../assets/' + name, import.meta.url).href;
const ambiance = { Rain: 'rain', Works: 'fire', Kitchen: 'fire' };
const events = [
  'cast',
  'snap',
  'hit',
  'pin',
  'parry',
  'warn',
  'glide',
  'ui',
  'leaf',
  'swap',
  'gold',
  'chime',
  'guard',
  'technique',
];
export function score(failure, manual = false) {
  let ctx = null,
    music = null,
    fx = null,
    master = null,
    muted = false,
    enabled = true;
  let latest = '',
    region = '',
    serial = 0,
    failed = false,
    bed = null,
    song = null,
    bus = null;
  const buffers = new Map(),
    last = {},
    running = new Set(),
    offsets = new Map();
  const report = (err) => {
    if (!failed) {
      failed = true;
      failure(err);
    }
  };
  function ramp(g, to, seconds = 0.072) {
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + seconds);
  }
  async function decode(k) {
    if (!buffers.has(k)) {
      const p = (async () => {
        const src = path(bank[k].file);
        const response = await fetch(src);
        if (!response.ok) throw Error('Audio ' + k);
        return ctx.decodeAudioData(await response.arrayBuffer());
      })();
      buffers.set(k, p);
      p.catch(() => buffers.delete(k));
    }
    return buffers.get(k);
  }
  function wake() {
    if (!ctx) {
      try {
        ctx = new AudioContext({ latencyHint: 'interactive' });
        music = ctx.createGain();
        fx = ctx.createGain();
        master = ctx.createGain();
        const safety = ctx.createDynamicsCompressor();
        safety.threshold.value = -7;
        safety.knee.value = 5;
        safety.ratio.value = 8;
        safety.attack.value = 0.003;
        safety.release.value = 0.19;
        music.connect(master);
        fx.connect(master);
        master.connect(safety);
        safety.connect(ctx.destination);
        master.gain.value = 0.863;
        music.gain.value = 0;
        fx.gain.value = 0;
        if (manual) {
          bus = ctx.createMediaStreamDestination();
          safety.connect(bus);
          window.gameMix = bus.stream;
        }
        for (const k of events) if (bank[k]) decode(k).catch(report);
      } catch (err) {
        report(err);
        return;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(report);
  }
  function play(k, volume = 1, delay = 0) {
    if (!ctx || muted || !enabled || !bank[k] || ctx.state === 'closed') return;
    const stamp = ctx.currentTime;
    if (stamp - (last[k] ?? -1) < (k === 'thread' ? 0.129 : 0.064)) return;
    last[k] = stamp;
    decode(k)
      .then((buffer) => {
        if (muted || !enabled || ctx.state === 'closed' || (ctx.currentTime - stamp > 0.452 && k !== 'chime'))
          return;
        const src = ctx.createBufferSource(),
          gain = ctx.createGain();
        src.buffer = buffer;
        src.playbackRate.value = bank[k].rate;
        gain.gain.value = volume * bank[k].gain;
        src.connect(gain);
        gain.connect(fx);
        src.onended = () => {
          src.disconnect();
          gain.disconnect();
        };
        src.start(ctx.currentTime + delay);
        if (k === 'chime' || k === 'parry' || k === 'hurt') {
          const t = ctx.currentTime,
            d = k === 'chime' ? 1.87 : 0.316;
          master.gain.setValueAtTime(0.858, t);
          master.gain.linearRampToValueAtTime(0.958, t + 0.057);
          master.gain.linearRampToValueAtTime(0.858, t + d);
        }
      })
      .catch(report);
  }
  function stop(voice, fade) {
    if (!voice || voice.stopped) return;
    voice.stopped = true;
    const { g, src, key, start, at } = voice;
    offsets.set(key, (at + ctx.currentTime - start) % src.buffer.duration);
    ramp(g.gain, 0, fade);
    src.stop(ctx.currentTime + fade + 0.027);
  }
  function start(key, buf, channel, fade, at = 0) {
    const src = ctx.createBufferSource(),
      g = ctx.createGain();
    const item = { key, src, g, start: ctx.currentTime, at };
    src.buffer = buf;
    src.loop = true;
    src.playbackRate.value = bank[key].rate || 1;
    g.gain.value = 0;
    src.connect(g);
    g.connect(channel);
    running.add(item);
    src.onended = () => {
      running.delete(item);
      src.disconnect();
      g.disconnect();
    };
    src.start(ctx.currentTime, at);
    ramp(g.gain, bank[key].gain, fade);
    return item;
  }
  async function change(k, zone) {
    const token = ++serial;
    try {
      if (k !== song?.key) {
        const b = await decode(k);
        if (token !== serial || ctx.state === 'closed') return;
        const old = song,
          shared = old && ['Kitchen', 'Dawn'].includes(old.key) && ['Kitchen', 'Dawn'].includes(k);
        const at = shared ? (ctx.currentTime - old.start + old.at) % b.duration : offsets.get(k) || 0;
        const dt = shared ? 1.79 : k === 'Final' ? 0.85 : 1.168;
        song = start(k, b, music, dt, at);
        stop(old, dt);
        // Keep a small LRU of decoded long-form audio. The actual source retains
        // its buffer until the outgoing fade is over.
        const entries = [...buffers.keys()].filter((name) => bank[name].title && name !== k);
        while (entries.length > 2) buffers.delete(entries.shift());
      }
      const bg = ambiance[zone];
      if (bg !== bed?.key) {
        const b = bg && (await decode(bg));
        if (token !== serial || ctx.state === 'closed') return;
        stop(bed, 0.923);
        bed = bg ? start(bg, b, fx, 0.944) : null;
      }
    } catch (err) {
      if (token === serial) {
        latest = '';
        report(err);
      }
    }
  }
  let lastMusic = -1,
    lastSfx = -1,
    lastSeek = 0;
  function tick(s, ui, paused) {
    if (!ctx) {
      s.sounds.length = 0;
      return;
    }
    muted = paused;
    enabled = ui.sfx;
    const k = cue(s),
      zone = ui.title ? '' : s.reenact?.zone || s.zone;
    if ((k !== latest || zone !== region) && !paused) {
      latest = k;
      region = zone;
      change(k, zone);
    }
    const musicTarget = paused
      ? 0
      : ui.music
        ? ui.volume * (s.mode === 'down' ? 0.391 : s.mode === 'film' ? 0.814 : 1)
        : 0;
    const fxTarget = paused ? 0 : enabled ? ui.effects : 0;
    if (musicTarget !== lastMusic) {
      ramp(music.gain, musicTarget, 0.181);
      lastMusic = musicTarget;
    }
    if (fxTarget !== lastSfx) {
      ramp(fx.gain, fxTarget, 0.091);
      lastSfx = fxTarget;
    }
    if (!paused) {
      for (const key of s.sounds) play(key);
      const step = Math.floor(s.p.step / Math.PI);
      if (s.mode === 'play' && s.p.move > 1 && step !== lastSeek) play('steps', s.span === null ? 0.47 : 1.45);
      lastSeek = step;
    }
    s.sounds.length = 0;
  }
  function statistics() {
    return {
      cue: latest,
      playing: song?.key || '',
      title: bank[song?.key]?.title || '',
      active: running.size,
      muted,
      audio: ctx?.state || 'idle',
      volume: music?.gain.value || 0,
      sfx: fx?.gain.value || 0,
      failed,
      decoded: buffers.size,
    };
  }
  return {
    wake,
    tick,
    play,
    statistics,
    dispose() {
      serial++;
      ctx?.close();
      buffers.clear();
    },
  };
}
