// The chart is a lens on the same survey that supports the player's feet.
// Book state lives on the panel, never in a save or in the simulation.
import { areas, clamp } from '../land.js';

const middle = { x:-1.5, y:15 };
export function lens(m,L) {
  const {w,h,portrait,short,small,u} = L;
  const top=portrait ? 95 : short ? 64 : small ? 74 : 88;
  const width=portrait ? w : w - clamp(w*.298,Math.min(306,w*.353),559);
  const foot=portrait ? (h<740 ? 205 : Math.min(312,h*.285)) : short ? 41 : 57;
  const height=h-top-foot;
  const x=width*.5, y=top+height*.5;
  const z=m.zoom||1;
  const sx=Math.min((width-12)/270,height/185);
  const sy=Math.min(sx*(portrait?1.185:1.036),height/185);
  const rx=sx*z, ry=sy*z;
  const dx=135*(1-1/z), dy=91*(1-1/z);
  const cx=middle.x+clamp((m.look?.x??middle.x)-middle.x,-dx,dx);
  const cy=middle.y+clamp((m.look?.y??middle.y)-middle.y,-dy,dy);
  const at=(q)=>[x+(q.x-cx)*rx,y+(q.y-cy)*ry];
  return {x,y,width,top,height,rx,ry,cx,cy,at,u,z,bottom:top+height,layout:L};
}
export function inspect(m,id) {
  m.cursor=id;
  if (m.zoom>1) m.look={x:areas[id].x,y:areas[id].y};
}
export function toggleLens(m) {
  m.zoom=m.zoom>1.02 ? 1 : 2.685;
  inspect(m,m.cursor);
}
// Coordinates from the pointer are CSS pixels. Coordinates used by the
// brush are virtual design units. Preserve the point beneath the fingers.
export function aimLens(m,point,factor,from=point) {
  const {x,y,u,rx,ry,cx,cy,z}=m.view;
  m.zoom=clamp(z*factor,1,4.8);
  if (m.zoom<1.021) m.zoom=1;
  const k=z/m.zoom;
  m.look={
    x:cx+((from.x/u-x)-(point.x/u-x)*k)/rx,
    y:cy+((from.y/u-y)-(point.y/u-y)*k)/ry,
  };
  if (m.view.layout) m.view=lens(m,m.view.layout);
}
export function overSheet(view,point) {
  return view && point.x<=view.width*view.u && point.x>=0 &&
    point.y>=view.top*view.u && point.y<=view.bottom*view.u;
}
const span=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))});
// Pointer capture can end before a second finger is released. Never send a
// stray tap, pan or page flip to a reopened book or another screen.
export function fingers() {
  const points=new Map();
  function begin(m,id,at,key,touch) {
    if (points.size>=2) return;
    const q={m,at,first:at,key,touch,moved:false};
    if (points.size) {
      for (const v of points.values()) v.pair=true;
      q.pair=true;
    }
    points.set(id,q);
  }
  function move(m,id,at) {
    const q=points.get(id);
    if (!q || !m || q.m!==m || m.page || !m.view) return false;
    const peer=Array.from(points.values()).find(v=>v!==q);
    const from=q.at;
    if (peer) {
      const a=span(from,peer.at), b=span(at,peer.at);
      aimLens(m,b,b.d/a.d,a);
    } else {
      if(Math.hypot(at.x-q.first.x,at.y-q.first.y)>6) q.moved=true;
      if (q.moved && m.view.z>1) aimLens(m,at,1,from);
    }
    q.at=at;
    return true;
  }
  function end(m,id,at,tap,book) {
    const q=points.get(id);
    points.delete(id);
    if (!q || !m || m!==q.m || m.page || !tap || q.pair) return;
    const dx=at.x-q.first.x, dy=at.y-q.first.y;
    if (!q.moved && Math.hypot(dx,dy)<=8) {
      if (q.key) book.press(q.key);
    } else if(q.touch && m.view?.z===1) {
      if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.55))book.navigate(-Math.sign(dx),0);
      else if(Math.abs(dy)>Math.max(35,Math.abs(dx)*1.55))book.navigate(0,-Math.sign(dy));
    }
  }
  return {begin,move,end,clear:()=>points.clear()};
}
