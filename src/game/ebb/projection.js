// The atlas displays the same corners and bends that support the player.
// Global view keeps the kitchen central; detail view fits the entire ward,
// not the old three-room cutout.
import {books,ribbons,heart,last,islands} from './delta.js';

export function atlasFrame(selected,width,height,zoom){
  const trail=selected.outer?ribbons[selected.book]:null;
  const detail=!!zoom&&selected.book>=0;
  const ward=books[selected.book];
  const annex=selected.annex?['Apron','ReelFoyer','LampCinema','Cutcloud']:null;
  const padX=Math.min(width*.18,89),padY=Math.min(height*.22,63);
  let origin=islands[heart],k=Math.min(width/373,height/366);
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
  return {origin,k,place,detail,group,trail,ward,annex};
}
export function transit(way,path){
  return path.some(({path:edge})=>edge.slug===way.slug);
}

export function chain(way){
  const a=islands[way.street],b=islands[way.end];
  return [[a.x,a.y],...way.points,[b.x,b.y]];
}

