import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Concert} from '../src/game/concert.js';
import {parts,envelope,scoreClock} from '../src/game/tide/music.js';
import {STEP} from '../src/game/journey.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {trestleCrank,driftRefuge} from '../src/game/ebb/drift.js';
import {liveHearth} from '../src/game/ebb/ice-hearth-set.js';
import {passage} from './ebb-pilot.mjs';
import {crystalReplay} from './ebb-crystal-arrival.mjs';

const archive=name=>JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs',name),'utf8'));
const near=n=>+n.toFixed(5);
export function waterlineReplay(mode='water'){
 if(mode==='ice'||mode==='roof')return crystalReplay(mode==='ice'?'salt':'roof');
 assert.equal(mode,'water');
 const source='236-old-real-flat-Muzzle-Keelbone.json';
 const {j,tape,marks}=passage({fromCheckpoint:archive(source),collect:false,counterplay:true,
  sideTrip({s,battle,roam,walk,wait,command,mark}){
   battle('Keelbone');mark('shore');
   const visit=(tag,x,y)=>{walk({x,y},.31);wait(13);mark(tag);};
   visit('frost',278.16,89.42);visit('gap',269.53,90.21);visit('rib',264.22,94.28);
   visit('west',266.63,100.39);visit('wash',264.96,105.38);visit('carry',273.36,109.32);visit('end',274,99);
   roam('Airlock');mark('trial');
   visit('caulk',267.99,141.06);visit('wet',274.06,141);visit('east',280.08,141);
   roam('WharfTrestle');mark('dock');
   walk(trestleCrank(s),.51);command('interact');wait(25);mark('sling');
   battle('DriftDeck');mark('home');
   assert.equal(s.tide.arc.driftResult,'still');
  }});
 return {source,seed:j.s.seed,tape,marks};
}

// The actual conductor chooses which contacts survive its density limits,
// the source bank, recut, attack, tail and stereo placement. This silent
// set of Web Audio nodes only records those commands, never a player save.
export function meter(){
 const notes=[],beds=[],score=[],duck=[],grate=[];
 let owner,note;
 const param=()=>({value:0,setTargetAtTime(v){this.value=v;},setValueAtTime(v,t){this.held=t;},
  linearRampToValueAtTime(v,t){if(v===this.value)this.up=t;else this.down=t;},cancelScheduledValues(){}});
 const link={connect(q){this.next=q;return q;},disconnect(){}};
 const gain=()=>({...link,gain:param()});
 const ctx={currentTime:0,createGain:gain,
  createBiquadFilter:()=>({...gain(),frequency:param(),Q:param()}),
  createStereoPanner:()=>({...link,pan:param()}),
  createBufferSource:()=>({...link,playbackRate:param(),
   start(at,off,take){
    const {clip,ground}=note;
    const filter=this.next.frequency&&this.next,g=filter?filter.next:this.next;
    const speed=this.playbackRate.value;
    const q={at:near(at),id:owner.id,clip,ground,bank:this.buffer,off,take:near(take),
     speed:near(speed),gain:near(g.gain.value),pan:near(g.next.pan.value),x:near(owner.p.x),y:near(owner.p.y)};
    if(filter)Object.assign(q,{filter:filter.type,hz:filter.frequency.value,db:filter.gain.value});
    if(g.next.next===c.metal)Object.assign(q,{filter:'lowpass',hz:c.metal.frequency.value,Q:.53});
    if(g.gain.up)q.rise=near(g.gain.up-at);
    if(g.gain.down)q.release=near(g.gain.down-g.gain.held);
    if(clip==='hatch'&&owner.fight?.drift){
     const wake=owner.fight.strokes.find(z=>z.driftWake&&z.t<.143);
     if(wake)q.target=near(wake.x);
    }
    if(clip==='hearth'){
     const z=liveHearth(owner);
     Object.assign(q,{id:z.id,step:z.iceStep||0,thawed:!!z.iceThawed,age:near(z.t),after:near(z.t-(z.iceAt||0)),target:near(z.x)});
    }
    if(clip==='keel'&&owner.fight?.drift?.floodMark>1.28){
     q.target=near(driftRefuge(owner)?.goal?.z.x??owner.p.x);
    }
    this.end=at+take/speed;notes.push(q);
   }})};
 const c=Object.assign(Object.create(Concert.prototype),{
  ctx,enabled:true,muted:false,banks:new Map(['voices','earmarks','ironwork'].map(n=>[n,n])),
  warm:[],fail:[],strikes:[],last:{},heard:{},tick:0,fx:new Set(),
  master:gain(),score:gain(),voices:gain(),atmos:gain(),wind:param(),flowPan:param(),
  metal:ctx.createBiquadFilter(),contextual:gain(),duck:gain(),hearthRoom:gain(),
  counters:{strikeSuppressed:0,strikeKept:0,voices:0},
  bank(){},shrink(){},change(n){
   score.push({at:near(ctx.currentTime+.019),duration:envelope(this.playing,n),clock:scoreClock(n),parts:parts[n]});
   this.request=this.playing=n;
  },
  play(event){note=event;Concert.prototype.play.call(this,event);}
 });
 for(const [node,events] of [[c.duck,duck],[c.hearthRoom,grate]]){
  node.gain.setTargetAtTime=(value,at,lag)=>events.push({value,at:near(at),lag});
  node.gain.cancelScheduledValues=t=>{for(let i=events.length-1;i>=0;i--)if(events[i].at>=t)events.splice(i,1);};
 }
 return {c,notes,beds,score,duck,grate,
  sync(s,time,options={music:86,sound:100}){
   owner=s;ctx.currentTime=time;
   for(const node of c.fx)if(node.end<=time)node.onended();
   const before=c.mixKey;
   c.sync(s,options);
   if(before!==c.mixKey)beds.push({at:near(time),track:c.request,place:c.acoustics.place,
    wet:near(c.atmos.gain.value),cutoff:c.wind.value,pan:c.flowPan.value});
  }};
}
export function audition(mode='water'){
 const {source,seed,tape,marks}=waterlineReplay(mode);
 const j=new Crossing(seed,archive(source),{},{});
 const {sync,notes,beds,score,duck,grate}=meter();
 let frame=0,k=0;
 const times={};
 j.resume();
 sync(j.s,0);
 for(const row of tape){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,m]=row;
   for(let i=0;i<n;i++){
    j.step({x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)});
    if(++frame%2===0)sync(j.s,frame*STEP);
   }
  }
  ++k;
  for(const [name,index] of Object.entries(marks))if(index===k)times[name]=near(frame*STEP);
 }
 sync(j.s,frame*STEP);
 return {source,times,seconds:frame*STEP,notes,beds,score,duck,grate};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const mode=process.argv[2];
 process.stdout.write(JSON.stringify(process.argv[3]==='tape'?waterlineReplay(mode):audition(mode)),'utf8');
}
