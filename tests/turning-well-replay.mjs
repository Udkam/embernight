import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {Crossing} from '../src/game/ebb/crossing.js';
import {freightRoad,marketRoad} from '../src/game/tide/town-layout.js';
import {voyage} from './tidal-pilot.mjs';

// Replay only normal button/stick input. Split long stretches at the actual
// turn sounds, moving bridge and crossings. No chapter state is injected.
export function turningWellReplay(route='turn'){
 if(['reverse','eaves','freight'].includes(route))return detour(route);
 const seed=214,stop={turn:'crossWest',reply:'ventSouth',rush:'early'}[route];
 assert.ok(stop,'turn, reply, rush, reverse, eaves or freight');
 const baseline=voyage({seed,journey:Crossing,letter:true,style:'arc',patrol:true,route,stop});
 const tape=[],marks={},j=new Crossing(seed,null,{assist:false},{save:()=>true});
 const atIndex=new Map();
 for(const [key,k] of Object.entries(baseline.marks)){
  if(!atIndex.has(k))atIndex.set(k,[]);
  atIndex.get(k).push(key);
 }
 const beats=new Map([[1,'release'],[105,'rise'],[188,'swell'],[258,'crock'],[323,'board'],[383,'pad']]);
 const stamp=()=>{
  const {s}=j,p=s.p,t=s.tide;
  const cue=beats.get(t.turn);
  if(cue)return cue;
  if(!marks.quay||s.id!=='Steps'&&s.id!=='Docks')return;
  if(p.y<45&&p.y>44&&Math.abs(p.x)<1)return 'stair';
  if(p.y<40.64&&p.y>40.2&&Math.abs(p.x)<1)return 'threshold';
  if(route==='turn'){
   if(p.x< -3.53&&p.x> -4.1&&p.y>39&&!t.route)return 'wheel';
   if(t.route&&p.bridge==='ew'&&Math.abs(p.y-29)<.15&&Math.abs(p.x)<.104)return 'eastSpan';
  }
  if(route==='reply'){
   if(p.x< -7.35&&p.x> -8.45&&p.y>39.2)return 'pipeMouth';
   if(p.floor< -1.77&&p.floor> -1.89)return p.x<0?'descent':'ascent';
   if(p.floor< -3.5&&p.x< -7.76)return 'cool';
  }
  if(route==='rush'){
   if(p.bridge==='ns'&&Math.abs(p.x)<.15&&Math.abs(p.y-29)<.15)return 'northSpan';
   if(p.y<23.06&&p.y>22.88&&Math.abs(p.x)<.2)return 'northGate';
  }
 };
 for(const [k,row] of baseline.tape.entries()){
  if(typeof row==='string'){
   tape.push(row);j.press(row);
   const name=stamp();
   if(name&&!marks[name])marks[name]=tape.length;
  }else{
   const [n,x,y,mask]=row;
   let ticks=0;
   for(let i=0;i<n;i++){
    j.step({x,y,light:!!(mask&1),heavy:!!(mask&2),guard:!!(mask&4)});
    ticks++;
    const name=stamp();
    if(!name||marks[name])continue;
    tape.push([ticks,x,y,mask]);marks[name]=tape.length;ticks=0;
   }
   if(ticks)tape.push([ticks,x,y,mask]);
  }
  for(const key of atIndex.get(k+1)||[])marks[key]=tape.length;
 }
 assert.equal(marks[stop],tape.length);
 for(const k of ['x','y','floor','bridge'])assert.equal(j.s.p[k],baseline.j.s.p[k]);
 assert.equal(j.s.tide.route,route);
 return {seed,tape,marks};
}

export function atWellMark({seed,tape,marks},key){
 assert.ok(marks[key],key);
 const j=new Crossing(seed,null,{assist:false},{save:()=>true});
 for(const row of tape.slice(0,marks[key])){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,m]=row;
   for(let i=0;i<n;i++)j.step({x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)});
  }
 }
 return j;
}

function detour(route){
 const [base,from]=({reverse:['turn','crossWest'],eaves:['reply','crossBelow'],freight:['reply','cool']})[route];
 const replay=turningWellReplay(base),{marks,tape}=replay,j=atWellMark(replay,from);
 tape.length=marks[from];
 for(const key of Object.keys(marks))if(marks[key]>tape.length)delete marks[key];
 const press=k=>{tape.push(k);j.press(k);};
 const mark=k=>{marks[k]=tape.length;};
 const stick=(n,x=0,y=0)=>{
  tape.push([n,x,y,0]);
  for(let i=0;i<n;i++)j.step({x,y});
 };
 const walk=(...points)=>{
  for(const [x,y] of points){
   const p=j.s.p;
   for(let n=0;n<90;n++){
    const d=Math.hypot(x-p.x,y-p.y);
    if(d<.16)break;
    stick(Math.max(1,Math.min(12,Math.floor(d*11))),(x-p.x)/d,(y-p.y)/d);
   }
   assert.ok(Math.hypot(x-p.x,y-p.y)<.16,JSON.stringify({x,y,last:[p.x,p.y,p.floor],route}));
  }
 };
 if(route==='reverse'){
  walk([-3.73,39.41]);press('interact');stick(211);mark('returnTurn');
  stick(241);mark('reopened');assert.equal(j.s.p.bridge,'ns');
  walk([0,38.6],[0,29],[0,19.6]);mark('crossAgain');
 }else if(route==='eaves'){
  walk(...marketRoad.points.slice(1,3));mark('porch');
  walk(...marketRoad.points.slice(3,5));mark('underEaves');
  walk(...marketRoad.points.slice(5),[2.79,4.69],[1.6,.42]);mark('soup');
  assert.equal(j.s.id,'Haven');
  walk([0,2.82],[0,8.93],[0,16.71],[0,19.65]);mark('returnNorth');
 }else{
  walk([-8,29],[-10.865,29]);stick(81,-1);mark('gateClosed');
  assert.ok(j.s.p.x> -11.34);
  walk([-8,29],[0,29]);press('interact');stick(114);mark('knock');
  walk(...freightRoad.points.slice(0,2));mark('gateOpen');
  walk(...freightRoad.points.slice(2,5));mark('freight');
  walk(...freightRoad.points.slice(5));mark('surfaced');
  assert.equal(j.s.id,'Docks');
  walk(...freightRoad.points.slice(0,-1).reverse(),[-8,29],[0,29]);mark('underAgain');
 }
 assert.equal(j.s.id,'Steps');
 return replay;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.stdout.write(JSON.stringify(turningWellReplay(process.argv[2])),'utf8');
}
