import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {filmAperture} from '../src/game/ebb/film-aperture.js';
import {touched} from '../src/game/ebb/paint.js';
import {areas,ahead,clear,lineFree,pathAround,direction,dist,cos,sin,PI} from '../src/game/land.js';

function go(j,tape,input){
 tape.push(input);
 if(typeof input==='string'){j.press(input);return;}
 const [n,x,y,mask=0]=input;
 for(let k=0;k<n;k++)j.step({x,y,light:!!(mask&1),heavy:!!(mask&2),guard:!!(mask&4)});
 j.s.notes.length=0;
}
function enter(saved,tape){
 assert.ok(validCheckpoint(saved));
 const j=new Crossing(saved.state.seed,structuredClone(saved));j.resume();
 if(j.s.panel?.type==='wake')go(j,tape,'accept');
 if(j.s.countdown)go(j,tape,[j.s.countdown,0,0,0]);
 return j;
}
const at=(p,z,a)=>(p.x-z.x)*cos(a)+(p.y-z.y)*sin(a);
function steer(j,tape,z,n=1){
 const s=j.s,p=s.p,bend=lineFree(s.id,p,z,.38)?z:pathAround(s.id,p,z)[0]||z;
 const a=direction(p,bend);
 go(j,tape,dist(p,z)<.19?[n,0,0,0]:[n,cos(a),sin(a),0]);
}
const observed=s=>{
 const b=s.fight,f=filmAperture(s);
 return {place:[s.p.x,s.p.y],hp:s.p.hp,enemy:s.enemies.find(x=>x.model==='Lampcutter')?.hp,
   steps:s.p.steps,shots:b.cutReel?.shots,clipped:b.cutReel?.clipped,clock:b.timer,
   now:s.now,wire:!!f?.wire,shadow:!!f?.shadow,strip:!!f,dy:f?at(s.p,f.p,f.angle+PI*.5):null,
   hits:(b.strokes||[]).filter(q=>q.hit).map(q=>[q.kind,!!q.shadowPrint,q.filmFrame,q.id])};
};
function safe(saved,mode,aimWire=.27,outsideSign=1){
 const tape=[],j=enter(saved,tape),s=j.s,base=filmAperture(s),start=observed(s);
 if(!base?.wire||!base.shadow||!base.near||Math.abs(start.dy)<.98)return null;
 const sign=Math.sign(start.dy),through=sign===1?base.far:base.near,normal=base.angle+PI*.5;
 const wireAt=ahead(base.wire,base.wire.a,base.wire.reach*aimWire);
 const lanes=s.fight.strokes.filter(q=>q.filmFrame===start.shots&&!q.shadowPrint);
 let crossed=false,fired=false,note=null,clipped=null;
 if(mode==='wrong'){
   const raw=ahead(base.p,base.angle,3.381*outsideSign);
   const avoid=ahead(raw,normal,sign*.27);
   if(!clear(avoid,.5,s.id))return null;
   for(let i=0;i<205&&s.p.hp>0;i++)steer(j,tape,avoid);
 }else if(mode==='gap'){
   const lip=sign===1?base.near:base.far;
   for(let i=0;i<115&&dist(lip,s.p)>.42&&s.p.hp>0;i++)steer(j,tape,lip);
   for(let i=0;i<192&&lanes[0].t<lanes[0].wind-.068&&s.p.hp>0;i++)go(j,tape,[1,0,0,0]);
   for(let i=0;i<115&&dist(through,s.p)>.43&&s.p.hp>0;i++){
     const before=at(s.p,base.p,normal);
     steer(j,tape,through);
     const k=at(s.p,base.p,normal);
     if(Math.sign(k)!==Math.sign(before)&&Math.abs(at(s.p,base.p,base.angle))<base.span*.5-s.p.r-.11){
        crossed=true;note={at:tape.length,x:s.p.x,y:s.p.y,live:lanes[0].t>=lanes[0].wind,dash:!!s.p.dodge};
     }
   }
   if(!crossed)return null;
   for(let i=0;i<218&&lanes.some(z=>z.t<z.life)&&s.p.hp>0;i++)go(j,tape,[1,0,0,0]);
 }else{
   if(!clear(wireAt,.48,s.id))return null;
   for(let i=0;i<120&&!fired&&s.p.hp>0;i++){
     const d=dist(s.p,wireAt);
     if(d>1.35){steer(j,tape,wireAt);continue;}
     const a=direction(s.p,wireAt);
     steer(j,tape,wireAt,3);go(j,tape,'dash');fired=true;
     for(let k=0;k<34;k++){
       go(j,tape,[1,cos(a),sin(a),0]);
       if((s.fight?.cutReel?.clipped||0)>start.clipped){
         clipped={at:tape.length,note:observed(s),affects:s.fight.strokes.filter(z=>z.filmFrame===start.shots).map(z=>[z.id,!!z.shadowPrint,!!z.cut])};
         break;
       }
     }
   }
   if(!clipped)return null;
 }
 const end=observed(s);
 return {tape,start,end,note,clipped,frame:base.p};
}

export function naturalFilm(source){
 const lead=[],j=enter(source,lead),s=j.s,old=s.fight.cutReel?.shots||0;
 let visit=0;
 const room=areas.LampCinema;
 for(let i=0;i<1560&&s.p.hp>24&&s.fight;i++){
   const f=filmAperture(s),b=s.fight,p=s.p,id=b.cutReel?.shots||0;
   if(id>old&&f?.wire&&f.shadow&&f.t<.28&&Math.abs(at(s.p,f.p,f.angle+PI*.5))>1.15&&id!==visit){
     visit=id;
     const saved=checkpoint(s),gap=safe(saved,'gap');
     let clipped,wrong;
     for(const a of [.08,.18,.37,.54]){clipped=safe(saved,'cut',a);if(clipped?.clipped)break;}
     for(const a of [1,-1]){
       wrong=safe(saved,'wrong',0,a);
       if(wrong?.end.hp===wrong?.start.hp-22)break;
     }
     if(gap&&gap.end.hp===gap.start.hp&&gap.end.enemy===gap.start.enemy&&gap.note?.dash===false&&gap.note.live&&
         clipped?.clipped.note.hp===clipped?.start.hp&&clipped?.clipped.note.shadow===false&&
         clipped.clipped.note.strip&&clipped.clipped.note.enemy===clipped.start.enemy-49){
       return {saved,gap,clipped,wrong,lead,shadow:!!f.shadow};
     }
   }
   const e=s.enemies.find(x=>x.hp>0);
   if(e?.attack?.left<.19&&e.attack.left>0&&p.steps&&!p.dashCD&&dist(e,p)<3.95)go(j,lead,'dash');
   if(p.hp<49&&p.flasks&&!p.healCD)go(j,lead,'heal');
   const v=(i%420)/420*2*PI;
   steer(j,lead,{x:room.x+5.23*cos(v),y:room.y+3.27*sin(v)},2);
 }
 throw Error('no genuine double-answer clip '+JSON.stringify(observed(s)));
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const where=resolve(process.argv[2]),source=JSON.parse(readFileSync(resolve(where,'19-Cinema-shadow.json'),'utf8'));
 const {saved,...run}=naturalFilm(source);
 writeFileSync(resolve(where,'50-natural-shutter.json'),JSON.stringify(saved));
 writeFileSync(resolve(where,'50-aperture-inputs.json'),JSON.stringify(run));
 console.log(JSON.stringify({start:run.gap.start,gap:run.gap.end,cross:run.gap.note,clip:run.clipped.clipped,wrong:run.wrong?.end||null}));
}
