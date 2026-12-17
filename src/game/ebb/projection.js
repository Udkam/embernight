// The atlas displays the same corners and bends that support the player.
// Global view keeps the kitchen central; detail view fits the entire ward,
// not the old three-room cutout.
import {books,ribbons,heart,last,islands,names} from './delta.js';
import {mooringId,driftId} from './drift-layout.js';
import {counterEntry,counterRoom} from './foil-layout.js';
import {doubleId} from './pair-layout.js';
import {lockCourt} from './lock-layout.js';
import {paperHomeRoom} from './paper-home-layout.js';
import {foldRoom} from './folded-measure.js';
import {huntRoom,huntEntry} from './reed-hunt.js';
import {exchangeRoom,exchangeEntry} from './star-exchange.js';

const movie=['Apron','ReelFoyer','LampCinema','Cutcloud'];
const dock=['Airlock','Keelbone',mooringId,driftId,lockCourt,'Crystal','Simmer'];
const market=['Firetrail',counterEntry,counterRoom,'LongWatch','Clappers'];
const theatre={ids:movie,title:'幕背   ·   戏院'},float={ids:dock,title:'鲸骨   ·   夜航'},till={ids:market,title:'守岁   ·   未开市'};
const pair={ids:['ReelFoyer','LampCinema',doubleId,'Cutcloud'],title:'画舫   ·   合演'};
const paper={ids:['Registry',paperHomeRoom,'Dewfall','Aurora'],title:'墨坊   ·   藏名檐'};
const measure={ids:['Bells',foldRoom],title:'机渠   ·   量夜回廊'};
const hunt={ids:[huntEntry,huntRoom],title:'鲸骨   ·   伏芦堰'};
const exchange={ids:[exchangeEntry,exchangeRoom],title:'星台   ·   错星台'};
const pocket={lobby:theatre,cinema:theatre,mooring:float,drift:float,nightlock:float,till,debt:till,pair,paperhome:paper,measure,reedHunt:hunt,exchange};
const hub=islands[heart];
const chartPlaces=names.filter(id=>id!==last).map(id=>islands[id]);
const fullX=Math.max(...chartPlaces.map(o=>Math.abs(o.x-hub.x)));
const fullY=Math.max(...chartPlaces.map(o=>Math.abs(o.y-hub.y)));

export function atlasFrame(selected,width,height,zoom,here){
  const trail=selected.outer?ribbons[selected.book]:null;
  const detail=!!zoom&&selected.book>=0;
  const ward=books[selected.book];
  const home=pocket[islands[here]?.annex];
  const appendix=pocket[selected.annex]||(home?.ids.includes(selected.id)?home:null),annex=appendix?.ids??null;
  const padX=Math.min(width*.18,89),padY=Math.min(height*.22,63);
  const outerX=Math.min(48,width*.122),outerY=Math.min(34,height*.117);
  let origin=hub,k=Math.min(width/373,height/366,(width-2*outerX)/(2*fullX),(height-2*outerY)/(2*fullY));
  const group=detail?(annex?annex.map(id=>islands[id]):(trail||ward).rows.map(row=>islands[row[0]])):[];
  if(detail){
    const xs=group.map(p=>p.x),ys=group.map(p=>p.y);
    const left=Math.min(...xs),top=Math.min(...ys);
    const w=Math.max(...xs)-left,h=Math.max(...ys)-top;
    origin={x:left+w*.5,y:top+h*.5};
    k=Math.min((width-2*padX)/(w+20),(height-2*padY)/(h+18),width/107,height/89);
  }
  // The clock chamber has no walkable bridge: its portal is an inset, not
  // another point to the east. Respect that both when laying out and testing.
  const place=point=>point.id===last?[width-68,27]:
    [width*.5+k*(point.x-origin.x),height*.5+k*(point.y-origin.y)];
  return {origin,k,place,detail,group,trail,ward,annexTitle:appendix?.title};
}
export function transit(way,path){
  return path.some(({path:edge})=>edge.slug===way.slug);
}

export function chain(way,from=way.street,to=way.end){
  const a=islands[from],b=islands[to];
  return [[a.x,a.y],...way.points,[b.x,b.y]];
}

