import {paintOnlyLayer} from '../lacquer.js';
import {clamp} from '../land.js';
import {carpentry} from './festival-joinery.js';
import {rookRoom} from './rook-yard.js';
import {penAngle} from './strokes.js';
import {rookRackIndices,rookRackKind,toothX,toothHalf} from './rook-ratchet.js';
import {rookGroundStroke} from './rook-sight.js';

const {cos,sin,PI}=Math;

// Work in half-widths. The outer ends of both shoes and both rails
// include the player's collision allowance. The slot in between stays
// exactly empty even while the action raises the teeth.
function shoe(b,beat){
 const {face}=carpentry(b);
 const colours=beat===1?['613520','c87c3a','f7bd65']:['353d40','737f7b','c0d4c9'];
 const [casing,tongue,metal]=colours;
 const panel=(l,r,a,z,y,c,lit=0)=>face([[l,y,a],[r,y,a],[r,y,z],[l,y,z]],c,lit);
 panel(-1,1,-1,1,0,'231e1b');
 for(const k of [-1,1]){
  // Straight runners show the bitten width. The short sides open
  // under two chamfered chisel heads instead of a painted frame.
  panel(k*.812,k,-1,1,.061,tongue,.116);
  panel(k*.899,k,-.884,.884,.078,metal,.302);
  const p=(u,z,h)=>[u,h,k*z];
  face([p(-.706,1,.058),p(.706,1,.058),p(.519,.854,.15),p(-.519,.854,.15)],metal,.222);
  face([p(-.519,.854,.15),p(.519,.854,.15),p(.362,.589,.46),p(-.362,.589,.46)],casing);
  face([p(-.362,.589,.46),p(.362,.589,.46),p(.684,.472,.73),p(-.684,.472,.73)],tongue,.161);
  face([p(-.684,.472,.73),p(.684,.472,.73),p(.564,.391,.83),p(-.564,.391,.83)],metal,.201);
 }
 panel(-.621,.621,-.42,.42,.849,casing,.096);
 for(const u of beat===1?[0]:[-.285,.285]){
  const w=beat===1?.304:.166;
  face([[u-w,.894,-.39],[u+w,.894,-.39],[u+w*.854,.905,.261],[u-w*.854,.905,.261]],'382721');
  face([[u-w,.924,-.288],[u+w,.924,-.288],[u+w*.75,.949,.334],[u-w*.75,.949,.334]],metal,.459);
 }
}

function rail(b){
 const {face}=carpentry(b);
 const bar=(l,r,h,c,lit)=>face([[0,h,l],[1,h,l],[1,h,r],[0,h,r]],c,lit);
 // Unlike the punch, the return rail can be reversed. One long pale
 // lip and a dark centre connect both ends, just as on the lifting gate.
 bar(-1,1,0,'372c3b',0);
 for(const k of [-1,1]){
  bar(k*.831,k,.043,'644957',.09);
  bar(k*.877,k*.984,.092,'edc4df',.51);
 }
}

function steelyard(light,kind){
 const m=light.material(),line=kind==='rail';
 m.uniforms.printGain={value:0};
 m.uniforms.armed={value:0};
 m.uniforms.struck={value:0};
 m.transparent=true;
 const key='if(wick.w>.001)';
 const lightUp=line?'vec3(.682,.428,.539)':'vec3(.926,.353,.081)';
 const opacity=line?'.134+.274*armed+.183*struck+glow':'.51+.37*armed+.14*struck+.28*glow';
 if(m.fragmentShader?.includes(key))m.fragmentShader='uniform float armed;uniform float struck;\n'+m.fragmentShader.replace(key,
  'c=mix(c,base*(.56+.64*armed+.22*glow),.79);'+
  'c+=('+lightUp+')*struck*(.36+.39*glow);'+
  'cutaway*=min(1.,'+opacity+');'+key);
 return m;
}

// The original depth test, including the two feet, shields every actor.
// No projected wooden face can be painted over the player by the HUD.
export function mountRack(o,group,batch,light){
 const plates=[0,1,2].map((pass)=>{
  const b=batch(),m=steelyard(light,pass||'rail');
  if(pass)shoe(b,pass);else rail(b);
  const master=b.bake(m);master.layers.set(paintOnlyLayer);
  return master;
 });
 const banks=[],rails=[];
 function sprout(k,tag){
  const mesh=plates[k].clone(false);
  mesh.name=tag;mesh.visible=false;
  group.add(mesh);
  return mesh;
 }
 function newRank(k){
  const teeth=rookRackIndices(k);
  return {teeth,pieces:teeth.map(i=>sprout(k,'RookPawl'+i))};
 }
 function lightUp(mesh,z,live){
  const u=mesh.material.uniforms;
  u.armed.value=live?1:clamp(1-(z.wind-z.t)/.686);
  u.struck.value=+live;
 }
 return (s,reduced)=>{
  for(const row of banks)if(row)for(const p of row.pieces)p.visible=false;
  for(const r of rails)r.visible=false;
  if(s.id!==rookRoom||!s.fight?.rookRails||s.death||s.cut)return;
  const pad=s.p.r*.226;
  let n=0;
  for(const z of s.fight.strokes||[]){
   if(!rookGroundStroke(s,z)||z.hit||z.cut||z.t>=z.life||z.veiled>z.t)continue;
   const a=penAngle(z),x=z.x-o.x,y=z.y-o.y,v=z.r+pad;
   const live=z.t>=z.wind&&(!z.verbBeat||!!z.verbThrown);
   if(z.kind!==rookRackKind){
    const r=rails[n]??=sprout(0,'FortRail'+n);
    // Crossed rails can have different wind times, even at the same spot.
    if(n&&!r.userData.independent){
     r.material=steelyard(light,'rail');r.userData.independent=true;
    }
    r.visible=true;
    r.position.set(x-pad*cos(a),.067+n*.002,y-pad*sin(a));
    r.rotation.y=-a;r.scale.set(z.reach+pad*2,.048,v);
    lightUp(r,z,live);
    n++;
    continue;
   }
   const rank=z.verbStep,row=banks[rank]??=newRank(rank);
   const rise=live?(reduced?.123:.116+.119*sin(PI*clamp((z.t-z.wind)/(z.life-z.wind)))):.028;
   lightUp(row.pieces[0],z,live);
   for(const [j,i] of row.teeth.entries()){
    const t=toothX(i),p=row.pieces[j];
    p.visible=true;
    p.position.set(x+t*cos(a),.078,y+t*sin(a));
    p.rotation.y=-a;
    p.scale.set(toothHalf+pad,rise,v);
   }
  }
 };
}
