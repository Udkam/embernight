// Navigation is measured along the same landings as player motion. Two
// vertices can share X,Y with 3.6 m of clearance between their floors.
import { tideLand, dist, areas, inside } from '../land.js';
import { wards, avenues } from './wards.js';
import { ferries, inlets } from './inlets.js';
import { quays } from './paths.js';
import {dykeInspection,inspectionLine,inspectionFoot} from './dyke-inspection.js';
import {wharfPassages} from './wharf-survey.js';
import {skiffFloor} from './medicine-skiff.js';
import {harborGrade,harborLower} from './harbor-layout.js';

import {freightRoad,marketRoad,section,townBounds} from './town-layout.js';
import {groveBank,groveBankBounds} from './grove-bank.js';
import {westernJoin,westernReturn,goodsGrade} from './port-quarter.js';
import {keelLanes} from './keel-yard-way.js';
import {ropeTrack} from './ropewalk-way.js';
import {landingTrace} from './chronicle.js';

const A = [0, 57.8], S = [0, 38.8], N = [0, 19.6], W = [-11.32, 29], E = [11.52, 29],
  U = [-8, 39.41], V = [8, 18.51], G = [-36.85, 18], H = [1.87, 2.41], B = [-43, -8];
// Stop short of solid props. The two pipe mouths project inside the deck.
const berths = {
  letter: [A,[5.66,57.65]],
  dockTrace: [A,[landingTrace.x,landingTrace.y]],
  drop: [A,[0,52.7],[-5.712,52.16]],
  answer: [[0,29,-3.6]],
  westRiser: [U],
  eastRiser: [V],
  freightIn: [[-8,29,-3.6]],
  freightOut: [freightRoad.points.at(-1).slice(0,3)],
  turn: [[-2.349,39.41]],
  chime: [G,[-42.8,20.6],[-44.64,23.24]],
  stall: [H,[0,0.53]],
  teeth: [B,[-43,-12.48]],
  gate: [B,[-31,-14.16],[-27.8,-13.88]],
};
const annex = Object.fromEntries(Object.entries({...inlets,...wards}).map(([id,o])=>[id,[o.x,o.y+1.43]]));
const seats = { ...annex, Docks: A, Steps: S, Grove: G, Haven: H, Hunt: B,
  ...Object.fromEntries(Object.entries(berths).map(([key,line])=>[key,line.at(-1)])) };
const xyz=({points})=>points.map(q=>q.slice(0,3));
const pos = ([x, y, floor = 0]) => ({ x, y, floor });
const networks = new Map();
export const southLanding=pos(U),eastLanding=pos(V);

// The former ferry meets the high root on one continuous surface after
// the shoal. Keep both ends of the old flat approach in the graph.
const orchard=[-43.2,20.63],northTurn=[-48.36,11.36];
const above=([x,y])=>[x,y,section(groveBank,x,y).floor];
const ridge=groveBank.points.map(above),fork=above([-57.74,22.88]);
const saddle=[ridge[5],above([-55.38,17.25]),[-51.57,17.81],[-46.24,19.42],orchard];
const oldFerry=ferries.Parchment.points;
export const paperLine=p=>[G,orchard,oldFerry[0],...(p.groveRoot?[fork]:[]),oldFerry[1],annex.Ink];
const mouth=[-48,-2.69],turn=[-42.21,11.99];
// Pass the entire northwest corner of the press before turning east,
// leaving space for the skiff to look beyond the next bend from either end.
const bankLines=[
  [G,turn,[-47.15,10.63],northTurn,[-47.92,10.22],[-48.96,8.02],[-50.95,5.79],[-51.33,1.07],[-50.82,-2.29],mouth,B],
  [mouth,[-44.18,.39],[-43.61,4.36],[-41.21,7.51],[-38.4,7]],
  [orchard,...ridge.slice(0,4),fork,...ridge.slice(4),northTurn],saddle,
];
export const exposedLines=p=>p.groveRoot===true?bankLines:[];

const travel = {
  Bend: {"before":[[-112.2,28.5]]},
  Whistle: {"after":[[-106.02,55.3]]},
  Cloud: {"before":[[-82.94,-8.86]]},
  Fox: {"after":[[-55.44,-16.86],[-46.11,-15.758]]},
  Nest: {"after":[[-84.84,76.96]]},
  Gauge: {"before":[[-74.01,78.71]],"after":[[-53.58,57.68],[-48.19,57.271]]},
  FurnaceSteps: {"before":[[-43.37,84.32]]},
  Deck: {"before":[[-8.936,87.136]]},
  Canoe: {"before":[[25.56,81.19]]},
  Silk: {"after":[[48.71,26.92]]},
  Marquee: {"before":[[79.404,45.65]]},
  Moss: {"before":[[74.752,44.9]]},
  Stormway: {"after":[[109.472,23.864]]},
  Shade: {"after":[[85.18,6.41],[80.77,4.784]]},
  Gourd: {"after":[[71.283,-0.981],[74.317,1.92]]},
  Highwalk: {"before":[[105.97,-8.14]],"after":[[48.529,-21.381]]},
};
export function spans(p) {
  const lines = [
    [A, [0, 46], S],
    [A,[6.5,59.71],[10,59.14],...wharfPassages.gallery.points,[6.5,59.71]],
    [A,[-3.64,63.34],[-5.37,66.61],...harborLower.map(([x,y])=>[x,y,harborGrade({x,y}).floor]),[11.37,66.32],[10,59.14]],
    [A,[-5,59.419],...wharfPassages.terrace.points,quays.Reed.points[1]],
    [A, [-5, 59.419], ...quays.Reed.points.slice(0,3), ferries.Basin.points[0], quays.Reed.points[3],
      ...(p.reeved?[ropeTrack.at(-1)]:[]),...quays.Reed.points.slice(4), W],
    [S, [-2.349, 39.41], U, [-11.32, 38.42]],
    [N, [1.178, 18.51], V, [11.52, 19], E],
    // Leave a body-width of turning room beside the copper mouth and
    // the valve. A player against either rim can join the middle aisle
    // locally, without being sent to the far foot of the west stair.
    [U, [-8, 36.976], [-8,29,-3.6],[-6.1,29,-3.6],[-3.78,29,-3.6],[-1.24,29.47,-3.6],
      [0,29,-3.6],[1.24,29.47,-3.6],[2.41,29,-3.6],[4.41,29,-3.6],[6.1,29,-3.6],[8,29,-3.6],[8,21.024],V],
    [W, [-17.15, 29], ...(p.reeved?[ropeTrack[0]]:[]),[-22.58, 22.32], [-29, 21], G],
    [N, [0, 9.78], H],
    [E, ...quays.Loft.points.slice(0,3), ferries.Lintel.points[0], ...quays.Loft.points.slice(3), [10.133, 1.48], H],
    [H, [-6.85, 5.5], [-11.79, 6.2225], [-23.736, 12.53], [-28.4, 15.468], G],
    [...ferries.Basin.points,annex.Keel],
    [...ferries.Lintel.points,annex.Loom],
    [annex.Ink, ...ferries.Track.points,annex.Keel],
    paperLine(p),
    [A,[6.5,59.71],[10,59.14],...ferries.Viaduct.points,annex.Loom],
    [G, [-38.4, 7], [-40, -1], B],
    p.bridge === 'ew' ? [W, [0, 29], E] : [S, [0, 29], N],
  ];
  for (const [name,way] of Object.entries(avenues)) {
    const start=seats[way.street], end=seats[way.end];
    // The roads share two mouths in Bamboo. Carry the ridge straight
    // across the north court and let the bend visit the southern seat.
    const from=name==='Ridge'?[avenues.Bend.points[0]]:
      name==='Bend'?[avenues.Ridge.points[0],start]:[start];
    lines.push([...from,...(travel[name]?.before || []),...way.points,...(travel[name]?.after || []),...(end ? [end] : [])]);
  }
  lines.push([V,...xyz(marketRoad).slice(1),[3.02,4.92],H]);
  if(p.skiff){
    const seam=[-4.55,39.41];
    lines.push([...berths.drop,[-5.14,50.42],[-5.12,44.21],
      [-5.03,42.13,skiffFloor(-5.03,42.13)],seam,U],[seam,berths.turn[0]]);
  }
  if(p.freight)lines.push([[ -8,29,-3.6],...xyz(freightRoad),[-8.67,51.16],[-7.42,54.86],[-5,59.419],A]);
  lines.push(...exposedLines(p));
  if(p.reeved)lines.push(ropeTrack);
  if(p.keelRamp){
    const landing=keelLanes[1].at(-1);
    // Clear the east side of the solid gong before turning north.
    lines.push(...keelLanes,[annex.Keel,[-39.2,52.39],[-37.85,44.28],keelLanes[0][0]],
      [ferries.Basin.points[0],landing,ferries.Basin.points[1]]);
  }
  const heights=points=>points.map(([x,y])=>[x,y,goodsGrade({x,y}).floor]);
  if(p.westWing)lines.push([A,[-5,59.419],...heights([...westernJoin,...westernReturn.slice(2)]),[-39.41,58.63],[-40.58,54.67],annex.Keel]);
  if(p.sluice){
    const [d0,d1,d2,d3,d4]=quays.Dyke.points,left=inspectionLine[0],right=inspectionLine.at(-1);
    lines.push([B,[-31,-14.16],d0,d1,left,d2,d3,right,d4,[-7,.6],H]);
    lines.push([left,...dykeInspection.points.slice(1,-1).map(([x,y])=>{
      const h=inspectionFoot({x,y},0,null,true).floor;return h?[x,y,h]:[x,y];
    }),right]);
  }
  return lines;
}

export function pathTo(p, goal) {
  const branch = berths[goal];
  return branch?.length > 1 ? [...spans(p),branch] : spans(p);
}

function create(p, goal) {
  const vertices = new Map();
  function vertex(q) {
    const id = q.join('/');
    if (!vertices.has(id)) vertices.set(id, { ...pos(q), edges: [], length: Infinity, next: null });
    return vertices.get(id);
  }
  for (const line of pathTo(p, goal)) {
    for (let j = 1; j < line.length; j++) {
      const a = vertex(line[j - 1]), b = vertex(line[j]);
      a.edges.push(b);
      b.edges.push(a);
    }
  }
  const end = vertex(seats[goal]);
  const pending = new Set([end]);
  end.length = 0;
  while (pending.size) {
    let v;
    for (const node of pending) if (!v || node.length < v.length) v = node;
    pending.delete(v);
    for (const w of v.edges) {
      const value = v.length + dist(v, w);
      if (value >= w.length) continue;
      w.next = v;
      w.length = value;
      pending.add(w);
    }
  }
  return [...vertices.values()];
}

function height(p, v, steps) {
  // Sample at the same pitch as move(). With different pitches a glancing
  // line can pass one test and graze a lamppost in the other.
  const length=dist(v,p),n=Math.ceil(length/.172);
  let floor = p.floor;
  for (let k = 1; k <= n; k++) {
    const q = { x: p.x + (v.x - p.x) * k / n, y: p.y + (v.y - p.y) * k / n };
    if (!tideLand.support(q, p.r || 0.393, { bridge: p.bridge, floor, sluice: p.sluice, freight:p.freight,westWing:p.westWing,groveRoot:p.groveRoot,skiff:p.skiff,keelRamp:p.keelRamp,reeved:p.reeved })) return null;
    // The northern face of the inkstone is much steeper than the actual
    // walking sill. Do not leave the bank by climbing that face diagonally.
    if(!steps&&p.groveRoot&&p.floor===0&&crossesRoot(q,q)&&
        q.floor-floor>1.14*length/n)return null;
    floor = q.floor;
    if(steps)steps.push(q);
  }
  return floor;
}

function sight(p,v) {
  const z=height(p,v);
  return z!=null && Math.abs(v.floor-z)<0.016;
}

// The pilot looks several metres ahead. Around a drying shoe or a stair
// cheek, the next turn on the *same route* may be nearer than that point.
// Test at most the nearby bends, once for all projected sizes this frame.
const previews=new WeakMap();
const freightBend=p=>p.freight&&p.floor<0&&p.x< -9.64&&p.x> -19.25&&p.y>27&&p.y<47.29;
// A raised timber slip already spans the western corner. Only the older
// unladen quay has a notch between the two perpendicular landings.
const basinNotch=p=>p.reeved&&!p.keelRamp&&p.x> -26.5&&p.x< -19&&p.y>42&&p.y<52.35;
export function nearCorner(p,line,range){
  if(!p.r||!p.bridge||line.length<2||
    !basinNotch(p)&&!freightBend(p)&&(p.x< -25||p.x>13||p.y<18||p.y>43))return range;
  const cached=previews.get(line);
  if(cached&&cached.p===p&&cached.x===p.x&&cached.y===p.y&&cached.h===p.floor)
    return Math.min(range,cached.limit);
  let a=p,d=0,limit=Infinity;
  for(const b of line){
    const length=dist(a,b);
    if(length<.001)continue;
    if(d>.04){
      const t=Math.min(1,(5.56-d)/length);
      const end=t===1?b:{x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),floor:a.floor+t*(b.floor-a.floor)};
      const cross=(a.x-p.x)*(b.y-a.y)-(a.y-p.y)*(b.x-a.x);
      const lip=Math.abs(Math.abs(a.x)-8)<.175&&Math.abs(Math.abs(a.y-29)-7.8)<.231;
      if(Math.abs(cross)>.004*length&&
        (lip&&(Math.abs(p.x-a.x)>.55||p.floor<-.05)||!sight(p,end))){limit=d;break;}
    }
    d+=length;
    if(d>=5.56)break;
    a=b;
  }
  previews.set(line,{p,x:p.x,y:p.y,h:p.floor,limit});
  return Math.min(range,limit);
}

function walkable(p,v) {
  const z=height(p,v);
  if (z==null) return false;
  v.floor=z;
  return true;
}

// A diagonal can graze the screw, a notch in the saddle or the visitor
// well before it reaches a waypoint. Keep turning room on the approach
// and on reused segments, falling back to body width on a narrow exit.
function turningRoom(q){
  const side=q.x<0?1:-1,d=side*(q.y-29),x=-q.x*side;
  const elbow=q.floor===0&&q.x<-18&&q.x>-24.4&&q.y>22.34&&q.y<26.95;
  const saddle=q.reeved&&q.x<-17.6&&q.x>-22.3&&q.y>26.58&&q.y<41;
  const well=q.floor===0&&x>8.29&&x<14.6&&d>7.72&&d<10.91;
  // On the uppermost east tread the inside corner of the market porch
  // is still ahead. Leave room for a diagonal step around the jamb.
  const landing=q.floor===0&&Math.abs(q.x-eastLanding.x)<1.54&&q.y>16.6&&q.y<21.2;
  if(elbow||saddle||well||landing||basinNotch(q)||freightBend(q)){
    const body=q.r||.393;
    for(const r of [.814,.624,body+.099]){
      if(r>body&&tideLand.support({x:q.x,y:q.y},r,q))
        return {...q,r,groveRoot:q.groveRoot,skiff:q.skiff,keelRamp:q.keelRamp,reeved:q.reeved};
    }
  }
  if(!q.groveRoot)return null;
  const press=q.floor===0&&q.x>-54&&q.x<-43&&q.y>-5&&q.y<15;
  const bank=q.floor>0&&q.x>-61&&q.x<-54&&q.y>11&&q.y<21;
  if(!press&&!bank&&dist(q,areas.Ink)>4.7)return null;
  const body=q.r||.393;
  for(const r of press?[1.14,.89,body+.172]:bank?[.78,body+.172]:[body+.11])
    if(r>body&&tideLand.support({x:q.x,y:q.y},r,q))return {...q,r,groveRoot:true};
  return null;
}

// Rooms have wide aprons behind pillars, trees and the stall. When the
// centre-line is hidden, find a short approach on the actor's own floor.
// Try the larger fan first. Only very tight corners need the second pass.
function approach(p,nodes) {
  const order = (q) => nodes.map((v) => ({ v, d: dist(q,v) + Math.abs(q.floor - v.floor) }))
    .sort((a,b) => a.d - b.d);
  function attach(q, ranked) {
    // The solid invitation in Ink masks the central node from the north.
    // Compare all reachable exits inside this basin even if the shortest
    // one lies outside the normal search radius, then test body clearance.
    const inInk=inside(areas.Ink,q,0);
    const nearby = ranked.filter(({d,v})=>d<=Math.max(11.3,ranked[0].d+2.3)||inInk&&inside(areas.Ink,v,0));
    nearby.sort((a,b) => a.d + a.v.length - b.d - b.v.length || b.d - a.d);
    const wide=turningRoom(q);
    const shortest=nearby.find(({v})=>sight(q,v));
    // Leave space to round the corner, without sending the traveller
    // around the whole saddle when only a narrower exit lies ahead.
    const clear=wide&&shortest&&nearby.find(({v,d})=>
      (q.floor===0||d+v.length<=shortest.d+shortest.v.length+2*wide.r)&&sight(wide,v));
    let head=(clear||shortest)?.v;
    // A long apron can exceed the nearest-node radius. Once its far end
    // is visible keep that forward cue instead of turning back to the pier.
    if (head?.next && (dist(q,head)<1.247 || dist(q,head.next)>11.3) && sight(clear?wide:q,head.next))
      head=head.next;
    return head;
  }
  const ranked = order(p), direct = attach(p,ranked);
  if (direct) return direct;
  for (const pitch of [1.63,0.61]) {
    const seen = new Set(), candidates = [{ ...p, skiff:p.skiff,groveRoot:p.groveRoot,keelRamp:p.keelRamp,reeved:p.reeved, ticks:0, cost:0 }];
    for (let n=0; candidates.length && n<96; n++) {
      candidates.sort((a,b)=>b.cost-a.cost);
      const q = candidates.pop();
      if (q.ticks) {
        q.next = attach(q,order(q));
        if (q.next) {
          let first=q;
          while(first.parent) {
            const a=first.parent;
            a.next=first;
            first=a;
          }
          return first.next;
        }
      }
      for (let x=-1;x<=1;x++) for(let y=-1;y<=1;y++) {
        if (!x&&!y) continue;
        const v = { x:q.x+pitch*x, y:q.y+pitch*y, floor:q.floor, r:p.r, bridge:p.bridge, sluice:p.sluice, freight:p.freight,westWing:p.westWing, skiff:p.skiff,groveRoot:p.groveRoot,keelRamp:p.keelRamp,reeved:p.reeved };
        const key = Math.round(v.x/pitch)+'/'+Math.round(v.y/pitch)+'/'+Math.round(q.floor);
        if (seen.has(key)) continue;
        // Ramps change height more than a single step. Connect in short
        // strides to avoid either skipping the lower level or tunnelling.
        if (!walkable(q,v)) continue;
        seen.add(key);
        v.parent=q;
        v.ticks=q.ticks+1;
        v.cost=v.ticks*pitch+dist(v,ranked[0].v);
        candidates.push(v);
      }
    }
  }
  return null;
}

const cache = new WeakMap();
const [left,right,top,bottom]=groveBankBounds;
const crossesRoot=(a,b)=>Math.max(a.x,b.x)>=left&&Math.min(a.x,b.x)<=right&&
  Math.max(a.y,b.y)>=top&&Math.min(a.y,b.y)<=bottom;
const [west,east,north,south]=townBounds(marketRoad);
const crossesMarket=(a,b)=>Math.max(a.x,b.x)>=west&&Math.min(a.x,b.x)<=east&&
  Math.max(a.y,b.y)>=north&&Math.min(a.y,b.y)<=south;

// A direct sightline between two flat stones can climb a metre over the
// exposed root. Keep its true changes of grade without adding hundreds of
// near-duplicate steering targets on either side.
function rises(line,steps,start,end){
  const a=steps[start].floor,b=steps[end].floor;
  let error=.011,cut=start;
  for(let i=start+1;i<end;i++){
    const d=Math.abs(steps[i].floor-a-(b-a)*(i-start)/(end-start));
    if(d>error){error=d;cut=i;}
  }
  if(cut===start)return;
  rises(line,steps,start,cut);
  line.push(steps[cut]);
  rises(line,steps,cut,end);
}
// Free walking aims for a turning point. A marker several metres along
// that same heading also needs the height of the tread under it.
export function followGrade(p,goal){
  const route=trace(p,goal);
  // The sightline from the copper pipe landing can skip both ends of
  // the market ridge. The pilot only previews the next 5.45 metres.
  const porch=p.x>west-5.5&&p.x<east+5.5&&p.y>north-5.5&&p.y<south+5.5;
  if(!porch&&!p.groveRoot&&!p.keelRamp&&!p.reeved)return route;
  const line = [];
  for (const q of route) {
    const a=line.at(-1)||p;
    if(porch&&crossesMarket(a,q)||p.groveRoot&&crossesRoot(a,q)||p.keelRamp&&Math.min(a.x,q.x)<-22&&Math.max(a.x,q.x)>-36&&
        Math.min(a.y,q.y)<51&&Math.max(a.y,q.y)>34||
        p.reeved&&Math.min(a.x,q.x)<-18&&Math.max(a.x,q.x)>-22&&
        Math.min(a.y,q.y)<37.1&&Math.max(a.y,q.y)>30.3){
      const steps=[a];
      const end=height(a===p?p:{...p,...a,groveRoot:p.groveRoot,skiff:p.skiff,keelRamp:p.keelRamp,reeved:p.reeved},q,steps);
      if(end!=null&&Math.abs(end-q.floor)<.016)rises(line,steps,0,steps.length-1);
    }
    line.push(q);
  }
  return line;
}
export function trace(p, goal) {
  if (!Object.hasOwn(seats,goal)) return [];
  const freight=goal==='freightIn'||goal==='freightOut';
  if(freight&&!p.freight)return [];
  const key = p.bridge + (p.sluice ? '+' : '-') + (p.freight ? 'f' : '-') + (p.westWing ? 'w' : '-') + (p.skiff?'s':'-') + (p.groveRoot?'g':'-') + (p.keelRamp?'k':'-') + (p.reeved?'r':'-') + goal;
  const last = cache.get(p);
  if (last?.key === key && dist(last, p) < 0.52 && Math.abs(last.floor - p.floor) < 0.35 &&
      last.line.length && (dist(last,p) < 0.00001 || (dist(p,last.line[0])>0.832 && sight(turningRoom(p)||p,last.line[0])))) return last.line;
  if (!networks.has(key)) networks.set(key, create(p, goal));
  const head = approach(p,networks.get(key));
  const line = [];
  for (let q = head; q; q = q.next){
    // Both stair flights end in a level underwater turn. Retain the
    // surveyed landings even when the open sightline skips a waypoint.
    const a=line.at(-1)||p;
    if(q.floor!==a.floor&&(q.floor<0||a.floor<0)&&
        (freight||Math.min(a.x,q.x)<9.65&&Math.max(a.x,q.x)>-9.65&&
        Math.min(a.y,q.y)<36.81&&Math.max(a.y,q.y)>21.19)){
      const steps=[a];
      const foot=a===p?p:{...p,...a,groveRoot:p.groveRoot,skiff:p.skiff,keelRamp:p.keelRamp,reeved:p.reeved};
      const end=height(foot,q,steps);
      if(end!=null&&Math.abs(end-q.floor)<.016)rises(line,steps,0,steps.length-1);
    }
    line.push({ x:q.x,y:q.y,floor:q.floor });
  }
  cache.set(p, { key, x: p.x, y: p.y, floor: p.floor, line });
  return line;
}
