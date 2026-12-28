import {reelTail} from './ebb/reel-tail.js';
import {passageAcoustics} from './tide/acoustic-space.js';
import {stoveNote,waterlineNote} from './ebb/waterline-sound.js';
import {springBossFoley} from './ebb/spring-boss-foley.js';
import {actorFoley} from './ebb/spring-foley-actors.js';
import {bladeFoley} from './ebb/spring-foley-blade.js';
import {routeAir,routeFoley} from './ebb/spring-foley-route.js';
import { rawBytes } from './embedded.js';
import {routeCue,admitStrike,maskFor,scoreBreath} from './readable-sound.js';
import { marks } from './ebb/earmarks.js';
import { cuts } from './cues.js';
import { cycles, estuary, ironwork } from './tide/soundbank.js';
import { parts, tempo, scoreClock, cycleLength, envelope, loopOffset, movement, incoming, studio } from './tide/music.js';

function bytes(name) {
  if (window.embernightAsset) {
    const inline = window.embernightAsset(name);
    if(!inline)return Promise.reject(Error('Missing embedded instrument: '+name));
    return Promise.resolve(rawBytes(inline).buffer);
  }
  const folder = name === 'voices' ? '' : 'tide/';
  return fetch(new URL('../assets/audio/' + folder + name + '.mp3', import.meta.url)).then((r) => {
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
const priority = new Set(['split', 'loss', 'perfect', 'break', 'finish', 'fracture', 'ready', 'boom', 'bell', 'gong', 'alarm', 'pad', 'pipe', 'keel', 'glint', 'uncross', 'peg', 'homecall', 'pact', 'lionWick']);
const hold = {
  glint:.132, uncross:.243, peg:.267, homecall:.517, pact:.213, lionWick:.189,
  split: 0.109,
  finish:.144, fracture:.169,
  perfect: 0.213,
  loss: 0.186,
  ready: 0.121,
  break: 0.111,
  bell: 0.32,
  gong: 0.208,
  alarm: 0.116,
  boom: 0.117,
  pad: .167, pipe: .189, keel: .293,
};
// Relative to the stereo score, in linear amplitude. Preserve the attack
// of a hit while keeping the drum pulse audible under sustained rapid cuts.
const trim = {
  glint:1.077,uncross:.926,peg:.944,homecall:1.065,smite:.811,stave:.942,fired:.783,pact:1.015,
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
  crock: .737, hatch: .774, pipe: 1.134, pad: 1.144, swell: .942, breach: .961, keel: .817,
};
export class Concert {
  constructor(manual = false) {
    this.manual = manual;
    this.banks = new Map();
    this.jobs = new Map();
    this.live = new Map();
    this.warm = [];
    this.generation = 0;
    this.fx = new Set();
    this.fail = [];
    this.last = {};
    this.tick = 0;
    this.enabled = true;
    this.muted = false;
    this.mixKey = '';
    this.heard = {};
    this.strikes=[];
    this.counters = { voices: 0, songs: 0, rolls: 0, strikeSuppressed:0, strikeKept:0 };
    this.pre = new Map(['voices','ironwork','earmarks','canal'].map((name) => [name,bytes(name)]));
    for (const item of this.pre.values()) item.catch(() => {});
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
      this.hearthRoom = gain(this.score, 1);
      this.duck = gain(this.hearthRoom, 1);
      this.voices = gain(this.master, 0);
      this.atmos = gain(this.master, 0);
      this.contextual = gain(this.voices, 1);
      this.metal=send(a.createBiquadFilter(),this.contextual);
      this.metal.type='lowpass';this.metal.frequency.value=5400;this.metal.Q.value=.53;
      if (this.manual && a.createMediaStreamDestination) {
        this.stream = a.createMediaStreamDestination();
        limiter.connect(this.stream);
      }
      this.air();
      this.bank('voices');
      this.bank('ironwork');
      this.bank('earmarks');
      this.bank('canal');
      if (a.state !== 'running') a.resume().catch(() => {});
    } catch (e) {
      this.fail.push(String(e));
      this.enabled = false;
    }
  }
  air() {
    // The location recording follows the sound slider, including underwater.
    const a=this.ctx,filter=a.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=5536;
    filter.Q.value=.33;
    const flow=a.createStereoPanner();
    filter.connect(flow).connect(this.atmos);
    this.flowPan=flow.pan;
    this.wind=filter.frequency;
    this.bank('estuary').then((b)=>{
      if (!b) return;
      const src=a.createBufferSource();
      src.buffer=b;
      src.loop=true;
      src.loopEnd=Math.min(b.duration,estuary);
      src.connect(filter);
      src.start();
    });
  }
  bank(name) {
    if (this.banks.has(name)) return Promise.resolve(this.banks.get(name));
    if (this.jobs.has(name)) return this.jobs.get(name);
    if (this.fail.some((m) => m.startsWith(name + ' '))) return Promise.resolve(null);
    const job = (this.pre.get(name) || bytes(name))
      .then((data) => this.ctx.decodeAudioData(data))
      .then((b) => {
        this.banks.set(name, b);
        this.pre.delete(name);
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
    // Never evict the three cue sheets or a playing stem. Asynchronous
    // wind/score decodes from the preceding room can finish out of order.
    const held = new Set(['voices','ironwork','earmarks','estuary',...this.live.keys(),...this.warm,
      ...Object.keys(parts[this.request] || {})]);
    let total=0;
    const weight=(b)=>b.length*b.numberOfChannels*4;
    for(const b of this.banks.values()) total+=weight(b);
    for(const [key,buffer] of this.banks) {
      if (total <= 101*1024*1024) break;
      if (held.has(key)) continue;
      total-=weight(buffer);
      this.banks.delete(key);
    }
  }
  time() {
    if (this.origin==null) return 0;
    return Math.max(0,this.ctx.currentTime-this.origin) % cycleLength(this.playing);
  }
  // Connect to the music bus only while its meter is visible. Effects and
  // the river bed never contribute to the needle or the illuminated rim.
  bands(on) {
    if(!on || !this.ctx || this.muted || !this.enabled || !this.score) {
      if(this.meter)this.score.disconnect(this.meter);
      this.meter=null;
      return;
    }
    if(!this.meter){
      this.meter=this.ctx.createAnalyser();
      this.meter.fftSize=1024;
      this.meter.smoothingTimeConstant=.751;
      this.meter.minDecibels=-83;
      this.meter.maxDecibels=-19;
      this.levels=new Uint8Array(this.meter.frequencyBinCount);
      this.score.connect(this.meter);
    }
    this.meter.getByteFrequencyData(this.levels);
    return this.levels;
  }
  change(name) {
    this.request = name;
    const wanted = parts[name];
    const call = ++this.generation;
    const list = Object.keys(wanted);
    Promise.all(list.map((key)=>this.bank(key))).then((buffers)=>{
      if (!this.ctx || call !== this.generation || !buffers.some(Boolean)) return;
      const a=this.ctx, when=a.currentTime+.019;
      const previous=this.playing;
      const duration=envelope(previous,name);
      const reset = this.origin==null || scoreClock(previous)!==scoreClock(name) || name==='kindle';
      if (reset) this.origin=when;
      const level = (g,value) => {
        const param=g.gain;
        if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(when);
        else {
          const current=param.value;
          param.cancelScheduledValues(when);
          param.setValueAtTime(current,when);
        }
        param.linearRampToValueAtTime(value,when+duration);
      };
      for(const [key,stem] of this.live) {
        if (!reset && Object.hasOwn(wanted,key)) {
          level(stem.gain,wanted[key]);
          continue;
        }
        level(stem.gain,.00001);
        stem.src.stop(when+duration+.038);
        this.live.delete(key);
      }
      for (const [i,key] of list.entries()) {
        if (!buffers[i] || this.live.has(key)) continue;
        const src=a.createBufferSource(),gain=a.createGain();
        src.buffer=buffers[i];
        src.loop=true;
        src.loopEnd=Math.min(src.buffer.duration,cycles[key]);
        src.connect(gain).connect(this.duck);
        const offset=loopOffset(when,this.origin,cycles[key]);
        gain.gain.setValueAtTime(.00001,when);
        gain.gain.linearRampToValueAtTime(wanted[key],when+duration);
        src.start(when,offset);
        src.onended=()=>{ src.disconnect();gain.disconnect(); };
        this.live.set(key,{src,gain,offset,when});
        this.counters.rolls++;
      }
      this.playing=name;
      this.counters.songs++;
      this.shrink();
    }).catch((err)=>this.fail.push('score '+String(err)));
  }
  play(event) {
    const { clip, vol, pitch, pan, delay } = event;
    const route=routeCue(clip),sample=event.sample||route.clip;
    const mark=Object.hasOwn(marks,sample), field=Object.hasOwn(ironwork,sample);
    const entry=mark ? marks[sample] : field ? ironwork[sample] : cuts[sample];
    if (!this.ctx || !this.enabled || !entry || this.muted) return;
    const bank=mark ? 'earmarks' : field ? 'ironwork' : 'voices';
    const b = this.banks.get(bank);
    if (!b) {
      const start=this.ctx.currentTime;
      this.bank(bank).then((buf) => {
        const wait=this.ctx.currentTime-start;
        if (buf && priority.has(clip) && wait<delay+.22)
          this.play({...event,delay:Math.max(0,delay-wait)});
      });
      return;
    }
    const a = this.ctx,
      t = a.currentTime + delay,
      important = priority.has(clip), blend=maskFor(this.request);
    if(route.metal&&!admitStrike(this.strikes,t,blend.gap)){this.counters.strikeSuppressed++;return;}
    if (t - (this.last[clip] ?? -1) < (important ? 0.048 : 0.059) || (this.fx.size > 29 && !important)) return;
    this.last[clip] = t;
    const [off, len] = entry,
      src = a.createBufferSource(),
      g = a.createGain(),
      p = a.createStereoPanner();
    src.buffer = b;
    const rate = mark ? pitch : pitch * (1 + 0.021 * Math.sin(this.tick++ * 54.327));
    src.playbackRate.value = rate;
    const v=vol*(important?.816:.746)*(trim[clip]??trim[sample]??1)*route.grade*(route.metal?blend.strike:1);
    g.gain.value = v;
    p.pan.value = pan;
    const filter=event.filter?a.createBiquadFilter():null;
    if(filter){
      filter.type=event.filter;
      filter.frequency.value=event.hz;
      filter.Q.value=.737;
      if(event.db!=null)filter.gain.value=event.db;
      src.connect(filter).connect(g);
    }else src.connect(g);
    g.connect(p).connect(route.metal?this.metal:this.contextual);
    const skip=event.sampleOffset??0;
    const take=Math.min(len-skip,(event.tail??route.tail)*rate);
    if(route.metal||event.tail){
      const finish=t+take/rate;
      g.gain.setValueAtTime(event.rise?0:v,t);
      if(event.rise)g.gain.linearRampToValueAtTime(v,t+event.rise);
      g.gain.setValueAtTime(v,Math.max(t,finish-(event.release??.068)));
      g.gain.linearRampToValueAtTime(.00001,finish);
      if(route.metal)this.counters.strikeKept++;
    }
    src.start(t,off+skip,take);
    src.onended = () => {
      src.disconnect();
      filter?.disconnect();
      p.disconnect();
      g.disconnect();
      this.fx.delete(src);
    };
    this.fx.add(src);
    this.counters.voices++;
    this.heard[clip]=(this.heard[clip]||0)+1;
    // The two halves of a grate closing sit on either side of a dash.
    // Give them one short opening, independent of the strike envelope.
    if(clip==='grate'){
      const level=this.hearthRoom.gain;
      under(level,.764,a.currentTime);
      level.setTargetAtTime(1,t+.048,.067);
    }
    if (important) {
      const param = this.duck.gain;
      const pocket=scoreBreath(clip)??(clip==='ready'?.86:mark?(clip==='homecall'?.547:clip==='peg'?.782:.711):field?.691:clip==='loss'?.746:.91);
      under(param,pocket,t);
      param.setTargetAtTime(1,t+(hold[clip]??.129),.086);
    }
  }
  sync(s,opts) {
    const tell=springBossFoley(this,s,opts.sound);
    const events=s.notes.splice(0);
    if(s.spring){
      this.motionPreference??=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
      actorFoley(this,s,events,opts,tell);
    }
    if (!this.ctx || !this.enabled) return;
    if(tell)events.push(tell);
    const t=this.ctx.currentTime,name=movement(s);
    const menu=['pause','folio','manual','options','confirm','wake','write'].includes(s.panel?.type);
    const desk=studio(s.panel);
    const quiet = desk ? (desk.silent?0:1) : menu ? .438 : s.death ? .604 : s.panel?.type==='spoils' ? .698 : 1;
    const acoustics=routeAir(s,passageAcoustics(s,name,desk));
    const {water,score,wind}=acoustics;
    const pan=acoustics.pan||0;
    const key=[opts.music,opts.sound,name,quiet,this.muted,water,score,wind,pan,acoustics.place].join('-');
    if (key!==this.mixKey) {
      this.mixKey=key;
      this.acoustics=acoustics;
      set(this.master.gain,this.muted?0:.887,t,.021);
      set(this.score.gain,(opts.music/100)*1.067*quiet*score,t,.108);
      set(this.voices.gain,(opts.sound/100)*.78,t);
      set(this.atmos.gain,(opts.sound/100)*water*quiet,t,.416);
      set(this.wind,wind,t,.374);
      set(this.flowPan,pan,t,.227);
      set(this.metal.frequency,maskFor(name).lowpass,t,.11);
    }
    const tail=reelTail(this.reelTail,s,name,this.request===this.playing?this.playing:null,t,this.origin);
    this.reelTail=tail.pending;
    if (this.request!==tail.name) this.change(tail.name);
    const next=incoming(s,name);
    if (this.warm.join()!==next.join()) {
      this.warm=next;
      for (const key of next) this.bank(key);
      this.shrink();
    }
    const stove=stoveNote(s,this.stove);
    this.stove=stove.pending;
    if(stove.notes&&!desk&&opts.sound>0)events.push(...stove.notes);
    // The mixer still consumes each edge while silent. Don't queue a
    // delayed cut or a closing chime to start when sound returns.
    if(s.spring&&(opts.sound===0||this.ctx.state==='suspended'))return;
    for (const event of events) {
      const note=waterlineNote(s,event);
      this.play(s.spring?bladeFoley(s,routeFoley(s,note),this.heard):note);
    }
  }
  blur(away) {
    if (!this.ctx) return;
    if (away) this.ctx.suspend().catch(() => {});
    else if (this.enabled) this.ctx.resume().catch(() => {});
  }
  info() {
    return {
      muted: this.muted,
      state: this.ctx?.state || 'locked',
      requested: this.request,
      playing: this.playing,
      layers: [...this.live.keys()],
      bpm: tempo(this.playing),
      offsets: [...this.live.entries()].map(([name,o]) => [name,o.when,o.offset]),
      at: +this.time().toFixed(3),
      reelTail:this.reelTail||null,
      loaded: [...this.banks.keys()],
      voices: this.counters.voices,
      cues: {...this.heard},
      peakReduction: this.out?.reduction,
      blend:maskFor(this.request),acoustics:this.acoustics||null,strikeSuppressed:this.counters.strikeSuppressed,strikeKept:this.counters.strikeKept,
      issues: this.fail,
    };
  }
}
