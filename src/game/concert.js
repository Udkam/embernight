import { cuts, music } from './cues.js';
import { song } from './journey.js';
import { clamp } from './land.js';

// Short impulses are all offsets into one mono recording. Only the current
// loop and its neighbours stay decoded, even in the all-in-one file.
function bytes(name) {
  const inline = window.embernightAsset?.(name);
  if (inline) {
    const text = atob(inline);
    const data = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) data[i] = text.charCodeAt(i);
    return Promise.resolve(data.buffer);
  }
  return fetch(new URL('../assets/audio/' + name + '.mp3', import.meta.url)).then((r) => {
    if (!r.ok) throw new Error('Audio ' + name + ' ' + r.status);
    return r.arrayBuffer();
  });
}
const set = (param, v, t, lag = 0.026) => param.setTargetAtTime(v, t, lag);
const under = (p, n, t) => {
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  else p.cancelScheduledValues(t);
  p.setTargetAtTime(n, t, 0.033);
};
const priority = new Set(['split', 'loss', 'perfect', 'break', 'ready', 'boom', 'bell', 'gong', 'alarm']);
const hold = {
  split: 0.109,
  perfect: 0.213,
  loss: 0.186,
  ready: 0.121,
  break: 0.111,
  bell: 0.32,
  gong: 0.208,
  alarm: 0.116,
  boom: 0.117,
};
// Relative to the stereo score, in linear amplitude. Preserve the attack
// of a hit while keeping the drum pulse audible under sustained rapid cuts.
const trim = {
  guard: 0.601,
  air0: 0.57,
  air1: 0.624,
  air2: 0.582,
  ready: 1.133,
  perfect: 1.066,
  alarm: 0.765,
  loss: 0.816,
  break: 0.573,
  split: 1.09,
  glide: 0.947,
  crush: 0.99,
  finish: 0.957,
  return: 0.961,
  plate: 0.883,
  foot0: 0.805,
  foot1: 0.72,
  foot2: 0.783,
  foot3: 0.729,
  launch: 0.652,
  rise: 0.697,
  evade: 0.763,
  roar: 0.558,
  boom: 0.514,
  fall: 0.701,
  bell: 0.781,
  gong: 0.698,
  click: 0.845,
  pick: 0.673,
};
// Resume the next phrase of a returning district, without cutting off the
// leading drum. Scores tied to a boss phase always restart at that entrance.
const phraseLength = { rush: (75 / 44) * 4, siege: (75 / 44) * 3 };
export class Concert {
  constructor(manual = false) {
    this.manual = manual;
    this.banks = new Map();
    this.jobs = new Map();
    this.resumeAt = {};
    this.fx = new Set();
    this.fail = [];
    this.last = {};
    this.tick = 0;
    this.enabled = true;
    this.muted = false;
    this.mixKey = '';
    this.counters = { voices: 0, songs: 0, rolls: 0 };
    this.visuals = [];
    this.pre = [bytes('voices'), bytes('pier')];
    for (const item of this.pre) item.catch(() => {});
  }
  unlock() {
    if (this.ctx) {
      if (this.ctx.state !== 'running' && this.enabled) this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const a = (this.ctx = new (window.AudioContext || window.webkitAudioContext)({
        latencyHint: 'interactive',
        sampleRate: 44100,
      }));
      const send = (node, to) => {
        node.connect(to);
        return node;
      };
      const gain = (to, v = 1) => {
        const g = send(a.createGain(), to);
        g.gain.value = v;
        return g;
      };
      const limiter = send(a.createDynamicsCompressor(), a.destination);
      limiter.threshold.value = -6.4;
      limiter.knee.value = 5.9;
      limiter.ratio.value = 11;
      limiter.attack.value = 0.0024;
      limiter.release.value = 0.101;
      this.out = limiter;
      this.master = gain(limiter, 0.867);
      this.score = gain(this.master, 0);
      this.duck = gain(this.score, 1);
      this.voices = gain(this.master, 0);
      this.atmos = gain(this.master, 0);
      this.contextual = gain(this.voices, 1);
      if (this.manual && a.createMediaStreamDestination) {
        this.stream = a.createMediaStreamDestination();
        limiter.connect(this.stream);
      }
      this.air();
      this.bank('voices');
      this.bank('pier');
      if (a.state !== 'running') a.resume().catch(() => {});
    } catch (e) {
      this.fail.push(String(e));
      this.enabled = false;
    }
  }
  air() {
    // Two slow, uncorrelated filtered gusts. No tonal oscillators under the strings.
    const a = this.ctx;
    const len = Math.round(a.sampleRate * 5.41);
    const b = a.createBuffer(2, len, a.sampleRate);
    let seed = 7231;
    for (let j = 0; j < 2; j++) {
      const x = b.getChannelData(j);
      let v = 0;
      for (let i = 0; i < len; i++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        const r = seed / 2147483648 - 1;
        v = 0.982 * v + 0.146 * r;
        x[i] =
          v * (0.325 + 0.107 * Math.sin((i * 2 * Math.PI) / len + j)) * Math.min(1, i / 1849, (len - i) / 1849);
      }
    }
    const node = a.createBufferSource(),
      high = a.createBiquadFilter(),
      low = a.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 74;
    low.type = 'lowpass';
    low.frequency.value = 744;
    node.buffer = b;
    node.loop = true;
    node.connect(high).connect(low).connect(this.atmos);
    node.start();
    this.wind = low.frequency;
  }
  bank(name) {
    if (this.banks.has(name)) return Promise.resolve(this.banks.get(name));
    if (this.jobs.has(name)) return this.jobs.get(name);
    if (this.fail.some((m) => m.startsWith(name + ' '))) return Promise.resolve(null);
    const idx = name === 'voices' ? 0 : name === 'pier' ? 1 : -1;
    const job = (this.pre[idx] || bytes(name))
      .then((data) => this.ctx.decodeAudioData(data))
      .then((b) => {
        this.banks.set(name, b);
        if (idx >= 0) this.pre[idx] = null;
        this.shrink();
        return b;
      })
      .catch((e) => {
        this.fail.push(name + ' ' + String(e));
        return null;
      })
      .finally(() => this.jobs.delete(name));
    this.jobs.set(name, job);
    return job;
  }
  shrink() {
    for (const key of this.banks.keys()) {
      if (this.banks.size <= 4) break;
      if (!['voices', this.request, this.live?.name, this.warm].includes(key)) this.banks.delete(key);
    }
  }
  time() {
    const o = this.live;
    return o ? (this.ctx.currentTime - o.at + o.offset) % music[o.name] : 0;
  }
  change(name) {
    this.request = name;
    if (this.live?.name === name) return;
    this.bank(name).then((b) => {
      if (!b || this.request !== name || this.live?.name === name) return;
      const a = this.ctx,
        t = a.currentTime + 0.013;
      const gentle = ['pier', 'rest', 'echo'].includes(name);
      const length = gentle ? 1.54 : 0.398;
      if (this.live) {
        const o = this.live;
        if (['pier', 'rest', 'echo'].includes(o.name)) this.resumeAt[o.name] = this.time() + 0.44;
        else if (phraseLength[o.name]) {
          const len = phraseLength[o.name];
          this.resumeAt[o.name] = (Math.floor(this.time() / len) + 1) * len;
        }
        const param = o.gain.gain;
        if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
        else {
          const v = param.value;
          param.cancelScheduledValues(t);
          param.setValueAtTime(v, t);
        }
        param.linearRampToValueAtTime(0.00001, t + length);
        o.src.stop(t + length + 0.036);
      }
      const src = a.createBufferSource(),
        gain = a.createGain();
      src.buffer = b;
      src.loop = true;
      src.loopEnd = Math.min(b.duration, music[name]);
      src.connect(gain).connect(this.duck);
      const offset = ((this.resumeAt[name] || 0) + music[name]) % music[name];
      gain.gain.setValueAtTime(0.00001, t);
      gain.gain.linearRampToValueAtTime(1, t + (gentle ? 1.36 : 0.146));
      src.start(t, offset);
      src.onended = () => {
        src.disconnect();
        gain.disconnect();
      };
      this.live = { name, at: t, offset, src, gain };
      this.counters.songs++;
    });
  }
  play(event) {
    const { clip, vol, pitch, pan, delay } = event;
    if (!this.ctx || !this.enabled || !cuts[clip] || this.muted) return;
    const b = this.banks.get('voices');
    if (!b) {
      this.bank('voices').then((buf) => {
        if (buf && priority.has(clip)) this.play(event);
      });
      return;
    }
    const a = this.ctx,
      t = a.currentTime + delay,
      important = priority.has(clip);
    if (t - (this.last[clip] ?? -1) < (important ? 0.048 : 0.059) || (this.fx.size > 29 && !important)) return;
    this.last[clip] = t;
    const [off, len] = cuts[clip],
      src = a.createBufferSource(),
      g = a.createGain(),
      p = a.createStereoPanner();
    src.buffer = b;
    const rate = pitch * (1 + 0.021 * Math.sin(this.tick++ * 54.327));
    src.playbackRate.value = rate;
    const v = vol * (important ? 0.816 : 0.746) * (trim[clip] ?? 1);
    g.gain.value = v;
    p.pan.value = pan;
    src.connect(g).connect(p).connect(this.contextual);
    src.start(t, off, len);
    src.onended = () => {
      src.disconnect();
      p.disconnect();
      g.disconnect();
      this.fx.delete(src);
    };
    this.fx.add(src);
    this.counters.voices++;
    if (important) {
      const param = this.duck.gain;
      under(param, clip === 'perfect' ? 0.557 : clip === 'ready' ? 0.821 : clip === 'loss' ? 0.713 : 0.888, t);
      param.setTargetAtTime(1, t + hold[clip], 0.084);
    }
  }
  sync(s, opts) {
    const events = s.notes.splice(0);
    if (!this.ctx || !this.enabled) return;
    const a = this.ctx,
      t = a.currentTime;
    const name = song(s),
      menu = ['pause', 'map', 'manual', 'bag', 'options', 'confirm'].includes(s.panel?.type);
    const quiet = menu ? 0.47 : s.death ? 0.58 : s.panel?.type === 'spoils' ? 0.774 : 1;
    const active = s.fight && !s.fight.practice;
    const key = [opts.music, opts.sound, name, quiet, this.muted, +!!active, s.id].join('-');
    if (key !== this.mixKey) {
      this.mixKey = key;
      set(this.master.gain, this.muted ? 0 : 0.883, t, 0.032);
      set(this.score.gain, (opts.music / 100) * (active ? 1.282 : 1.019) * quiet, t, 0.117);
      set(this.voices.gain, (opts.sound / 100) * 0.789, t);
      set(this.atmos.gain, (opts.sound / 100) * (active ? 0.008 : 0.051) * quiet, t, 0.433);
      set(this.wind, s.id === 'Furnace' ? 1281 : s.id === 'Crown' ? 353 : 815, t, 0.675);
    }
    if (this.request !== name) this.change(name);
    const next =
      s.cut?.name === 'crown'
        ? 'throne'
        : s.cut?.name === 'heron'
          ? 'gold'
          : s.cut?.name === 'hound'
            ? 'hunt'
            : s.id === 'Crown'
              ? 'dawn'
              : !active && s.p.y >= 38 && Math.abs(s.p.x) < 17
                ? 'rush'
                : null;
    if (next !== this.warm) {
      this.warm = next;
      if (next) this.bank(next);
    }
    for (const event of events) this.play(event);
  }
  blur(away) {
    if (!this.ctx) return;
    if (away) this.ctx.suspend().catch(() => {});
    else if (this.enabled) this.ctx.resume().catch(() => {});
  }
  info() {
    return {
      state: this.ctx?.state || 'locked',
      requested: this.request,
      playing: this.live?.name,
      at: +this.time().toFixed(3),
      loaded: [...this.banks.keys()],
      voices: this.counters.voices,
      peakReduction: this.out?.reduction,
      issues: this.fail,
    };
  }
}
