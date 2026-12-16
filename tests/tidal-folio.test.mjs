import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutIndex, technique } from '../src/game/tide/collection.js';
import { riverFinds } from '../src/game/tide/heirlooms.js';
import { relics } from '../src/game/catalog.js';
import { engravings } from '../src/game/tide/engravings.js';
import { keeps } from '../src/game/tide/bills.js';
import { gifts } from '../src/game/tide/errands.js';
import { souvenirs } from '../src/game/tide/souvenirs.js';
import { applyLayout, standard } from '../src/game/layout.js';
import { spacing } from '../src/game/tide/offerings.js';
import { optionGrid } from '../src/game/menus.js';
import { RiverJourney } from '../src/game/tide/river.js';
import { Controller } from '../src/game/controller.js';
import { touchSlots, topLayout } from '../src/game/tide/ribbon.js';
import { rehearsal, turntable } from '../src/game/tide/wardrobe.js';
import { STEP } from '../src/game/journey.js';

function atDock(handlers={}) {
  const j=new RiverJourney(214,undefined,undefined,handlers);
  j.press('accept');
  j.press('skip');
  assert.ok(j.encounter('pier'));
  return j;
}
test('night chart, wardrobe and settings share one control. Closing settings restores the last reading leaf',()=>{
  let remaps=0;
  const j=atDock({remap:()=>remaps++});
  j.press('map');
  const m=j.s.panel;
  assert.equal(m.title,'夜图');
  j.navigate(1,0);
  assert.equal(m.title,'行囊');
  j.navigate(1,0);
  assert.equal(m.title,'设置');
  assert.equal(j.s.tide.folio,1);
  const original=j.settings.music;
  j.press('accept');
  j.navigate(-1,0);
  assert.equal(m.page,2);
  assert.ok(j.settings.music<original);
  j.press('pause');
  assert.equal(m.edit,false);
  j.press('#0');
  assert.equal(j.settings.music,80);
  j.press('minus/0');
  assert.equal(j.settings.music,70);
  j.press('#'+m.items.findIndex(it=>it.key==='remap'));
  assert.equal(remaps,1);
  j.press('map');
  assert.equal(j.s.panel,null);
  j.press('map');
  assert.equal(j.s.panel.page,1);
  j.press('page/2');
  j.press('more');
  assert.equal(j.s.panel.type,'pause');
  assert.ok(j.s.panel.items.some(it=>it.key==='backup'));
});
test('inspect uses a disposable pose, even when the real actor is winding up with a live enemy',()=>{
  for(const form of ['flurry','tide','veil']) {
    const j=atDock(),s=j.s;
    s.form=form;
    for(let i=0;i<141;i++)j.step();
    j.press('light');
    j.step();
    const arena=()=>structuredClone([s.now,s.played,s.p,s.fight,s.enemies,s.fields,s.shots,s.cash]);
    const before=arena();
    j.press('map');
    j.navigate(1,0);
    const m=s.panel;
    j.press('accept');
    assert.equal(m.lookAt,true);
    for (const [i,kind] of ['cut','cleave',form].entries()) {
      j.press('#'+i);
      for(let k=0;k<(i===1?91:13);k++)j.step({x:1,light:true});
      const subject={};
      rehearsal(s,subject,false);
      if(kind==='veil')assert.equal(subject.clone,1);
      else assert.equal(subject.swing?.key,kind);
    }
    j.navigate(-1,0);
    j.navigate(0,-1);
    assert.equal(m.page,1);
    assert.ok(m.rotation<0 && m.loupe>0);
    for(let i=0;i<288;i++)j.step({x:1,guard:true});
    assert.ok(m.focusDepth>.19);
    assert.deepEqual(arena(),before);
    j.press('pause');
    assert.equal(m.lookAt,false);
    j.press('inspect');
    j.press('map');
    assert.equal(s.panel,null);
    j.step();
    assert.notDeepEqual(arena(),before);
  }
});
test('one finger turns and tilts, two zoom without rotating, leaving a leaf releases both',()=>{
  const g=turntable(),m={type:'folio',page:1,lookAt:true};
  g.begin(m,3,{x:12,y:44});
  g.move(m,3,{x:36,y:64},393,852);
  assert.ok(m.rotation>0&&m.pitch>0);
  const a=m.rotation;
  g.begin(m,4,{x:108,y:64});
  g.move(m,4,{x:302,y:64},393,852);
  assert.equal(m.loupe,1);
  assert.equal(a,m.rotation);
  g.end(4);
  m.page=2;
  assert.equal(g.move(m,3,{x:44,y:0},393,852),false);
  m.page=1;
  assert.equal(g.move(m,3,{x:12,y:42},393,852),false);
});
test('controller View toggles the entire book while B steps out of inspection',()=>{
  const j=atDock(),ctl=new Controller();
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[]};
  function sample(button) {
    pad.buttons=Array.from({length:16},(_,i)=>({pressed:i===button}));
    const f=ctl.sample([pad],STEP,j.s);
    if(f.nav)j.navigate(...f.nav);
    f.commands.forEach(k=>j.press(k));
  }
  function tap(i){sample(i);sample(-1);}
  tap(8);
  assert.equal(j.s.panel?.page,0);
  tap(15);tap(0);
  assert.equal(j.s.panel.lookAt,true);
  tap(1);
  assert.equal(j.s.panel.lookAt,false);
  tap(0);tap(8);
  assert.equal(j.s.panel,null);
});

test('combat keys form three columns and two stable rows, with clear touch targets after a seal',()=>{
  const s=atDock().s;
  for(const [W,H] of [[320,568],[393,852],[480,320],[640,360],[844,390],[1120,630],[1920,1080]]){
    const portrait=W/H<.928;
    const u=portrait?Math.min(1.395,Math.max(.728,W/482)):Math.min(1.724,Math.max(.611,Math.min(W/1400,H/805)));
    const w=W/u,h=H/u,L={w,h,u,mx:w/2,small:h<686,portrait,cozy:w<974};
    const original=touchSlots(s,L);
    const keys=original.filter(a=>a.key!=='heal').sort((a,b)=>a.y-b.y||a.x-b.x);
    assert.deepEqual(keys.map(a=>a.key),['lock','art','heavy','dash','guard','light']);
    assert.ok(keys[0].scale<keys.at(-1).scale);
    for(let i=0;i<3;i++)assert.equal(keys[i].x,keys[i+3].x);
    assert.equal(new Set(keys.map(v=>v.y)).size,2);
    if(W===844)assert.ok((h-keys[0].y)*u<99);
    s.seals=['hound'];
    const slots=touchSlots(s,L);
    assert.deepEqual(slots.filter(a=>a.key!=='interact'),original);
    for(const [i,a] of slots.entries()){
      assert.ok(a.n*1.868*u>=44);
      assert.ok(a.x-a.n*.934>=0&&a.x+a.n*.934<=w&&a.y-a.n*.948>=0&&a.y+a.n*.948<=h);
      for(const b of slots.slice(i+1))
        assert.ok(Math.abs(a.x-b.x)>=.934*(a.n+b.n)||Math.abs(a.y-b.y)>=.948*(a.n+b.n),a.key+' / '+b.key);
    }
    const ui=topLayout(L);
    assert.ok(ui.width>0&&ui.bossX-ui.width*.5>=0);
    s.seals=[];
  }
});

test('portrait and landscape prints have separate targets and a free legend, even on short screens',()=>{
  for(const [W,H] of [[320,568],[375,667],[480,320],[568,320],[640,360],[844,390],[1024,768],[1280,720],[1920,1080]]){
    const portrait=W/H<.928;
    const u=portrait?Math.min(1.395,Math.max(.728,W/482)):Math.min(1.724,Math.max(.611,Math.min(W/1400,H/805)));
    const w=W/u,h=H/u,L={w,h,u,mx:w/2,small:h<686,portrait};
    for(const count of [1,2,3]) {
      const {side,cells,cap,base}=spacing(L,count);
      assert.equal(cells.length,count);
      assert.ok(cap>0&&base<h);
      for (const [i,{x,y,width,tile}] of cells.entries()) {
        assert.ok(Math.min(width,tile)*u>=44);
        assert.ok(x>=width/2 && x+width/2<=w);
        assert.ok(y-tile/2>=cap-.01 && y+tile/2<=base+.01);
        if(i)assert.ok(side?y-cells[i-1].y>tile:x-cells[i-1].x>width);
      }
    }
    const g=optionGrid(L,9,true);
    assert.ok(g.note>g.items[8].y+g.step/2 && g.note+(L.small?56:63)<h);
    for (const row of g.items) {
      assert.ok(row.left+111<row.minus && row.plus<row.x+g.width);
      assert.ok(row.x>=0 && row.x+g.width<=w);
    }
  }
});

test('the illustrated index keeps one visible selection, including full bags on small screens',()=>{
  for(const [W,H] of [[320,356],[320,568],[370,482],[390,844],[480,320],[568,320],[844,390],[1024,768],[1280,720],[1920,1080]]){
    const portrait=W/H<.928;
    const u=portrait?Math.min(1.395,Math.max(.728,W/482)):Math.min(1.724,Math.max(.611,Math.min(W/1400,H/805)));
    const w=W/u,h=H/u,L={w,h,u,small:h<686,portrait};
    const left=portrait?Math.max(22,w*.055):w*.505,right=portrait?w-left:w*.925;
    const top=portrait?h*.467+(h<806?62:83):Math.max(89,h*.132);
    for(let n=3;n<=18;n++)for(let scroll=0;scroll<n;scroll++){
      const {grid,foot,cells}=layoutIndex(L,{scroll,items:Array(n)},left,right,top);
      assert.ok(grid-top>62 && foot<h);
      assert.equal(cells.filter(v=>v.i===scroll).length,1);
      assert.ok(cells.length>1);
      for(const [i,a] of cells.entries()){
        assert.ok(a.x-a.width/2>=left-.1 && a.x+a.width/2<=right+.1);
        assert.ok(a.y-a.height/2>=grid-.1 && a.y+a.height/2<=foot-29);
        assert.ok((Math.min(a.width,a.height)-1.5)*u>=44);
        for(const b of cells.slice(i+1))assert.ok(
          Math.abs(a.x-b.x)>=a.width-.1 || Math.abs(a.y-b.y)>=a.height-.1);
      }
    }
  }
});

test('trophies and district keepsakes have their own large print; the book follows live bindings',()=>{
  const painted=['current','rivet','mantle',...Object.keys(riverFinds),...Object.keys(engravings)];
  assert.deepEqual(painted.sort(),Object.keys(relics).sort());
  assert.equal(new Set(Object.values(riverFinds)).size,Object.keys(riverFinds).length);
  const art=Object.values(keeps).flat().map(k=>engravings[k]);
  assert.equal(new Set(art).size,9);
  assert.ok(art.every(v=>typeof v==='function'));
  for(const key of [...Object.keys(gifts),'concord','letter','receipt','hound','undertow'])
    assert.equal(typeof souvenirs[key],'function');
  assert.equal(technique('whirl',{}),'J  →  J  →  L');
  assert.equal(technique('lift',{touch:true}),'轻  →  重  →  轻');
  assert.equal(technique('undertow',{touch:true},'veil'),'反  →  留影');
  const next={...standard,'guard.0.0':'KeyZ','art.0.0':'KeyV','art.1.0':standard['guard.1.0'],'guard.1.0':standard['art.1.0']};
  try {
    assert.ok(applyLayout(next));
    assert.equal(technique('undertow',{}),'Z  →  V');
    assert.equal(technique('undertow',{pad:true}),'RB  →  LB');
  } finally { applyLayout(standard); }
});

test('tapping a leaf, inspecting the actor and changing tabs preserve item and battle state',()=>{
  const j=atDock(),s=j.s;
  s.bag.push('gild','ink','whirl');
  const before=structuredClone([s.now,s.bag,s.p,s.fight]);
  j.press('map');j.press('page/1');
  const m=s.panel;
  j.press('leaf/5');
  assert.equal(m.items[m.index].key,'whirl');
  j.press('accept');j.press('art');j.press('back');
  j.press('page/2');j.press('page/1');
  assert.equal(m.index,5);
  j.press('leaf/6');j.press('leaf/-1');
  assert.equal(m.index,5);
  j.navigate(0,-1);
  assert.equal(m.items[m.index].key,'ink');
  j.press('map');
  assert.deepEqual([s.now,s.bag,s.p,s.fight],before);
});
