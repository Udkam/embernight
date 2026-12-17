
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint as snapshot,validCheckpoint} from '../src/game/tide/record.js';
import {counterPositions} from '../src/game/ebb/foil.js';
import {dist,pathAround,clear,lineFree,direction,cos,sin} from '../src/game/land.js';
import {habit} from './pilot.mjs';

function session(cp){
  assert.ok(validCheckpoint(cp));
  const j=new Crossing(cp.state.seed,structuredClone(cp));j.resume();
  const s=j.s,tape=[],proof=[];
  const press=(k,a=null)=>{
    tape.push(a==null?k:{key:k,a});
    j.press(k,a,a==null?null:'look');
  };
  const wait=(n,i={})=>{
    const {x=0,y=0,light=false,heavy=false,guard=false}=i;
    tape.push([n,x,y,+light+2*heavy+4*guard]);
    for(let k=0;k<n;k++)j.step({x,y,light,heavy,guard});
  };
  const mark=name=>{
    const q=s.fight?.counterfoil,e=enemy();
    proof.push({name,length:tape.length,clock:s.fight?.timer,phase:e?.phase,hp:s.p.hp,enemyHP:e?.hp,
      x:s.p.x,y:s.p.y,ex:e?.x,ey:e?.y,actions:q?.actions.slice(),trace:q?.trace,order:q?.order?structuredClone(q.order):null,last:q?.last,empty:q?.empty,rewrites:q?.rewrites});
  };
  if(s.panel?.type==='wake')press('accept');
  if(s.countdown)wait(s.countdown);
  const enemy=()=>s.enemies.find(q=>q.model==='DebtGuest'&&q.hp);
  const walk=(at,d=.38)=>{
    if(dist(s.p,at)<d)return {};
    const a=direction(s.p,pathAround(s.id,s.p,at)[0]||at);
    return {x:cos(a),y:sin(a)};
  };
  return {s,tape,proof,press,wait,mark,enemy,walk};
}

export function watchReceipt(cp){
  const blank=session(cp),{s,mark,press,wait,enemy,walk}=blank;
  wait(12,{x:0,y:1});
  mark('before');press('light');
  let marked=false,read=false,opened=false,worked=false;
  for(let n=0;n<320&&enemy()&&!s.death;n++){
    const f=s.fight,q=f.counterfoil,o=q?.order,t=q?.last,e=enemy();
    if(q?.trace?.key==='empty'&&!marked){mark('imprint-empty');marked=true;}
    if(o&&o.list[o.idx]==='empty'&&!read){mark('offer-empty');read=true;}
    if(t?.open&&!opened){
      mark('empty-open');opened=true;
      if(dist(s.p,e)<3.59){press('heavy');}
    }
    if(opened&&e.hp<2540){mark('punish');worked=true;break;}
    let i={};
    if(read){
      i=walk(e,2.13);
      if(opened&&!s.p.swing&&!s.p.charge&&dist(s.p,e)<2.75&&!worked)press('light');
    }
    wait(6,i);
  }
  assert.ok(marked&&read&&opened&&worked,'a naturally settled empty stroke must make a usable opening '+JSON.stringify({marked,read,opened,worked,proof:blank.proof,last: s.fight?.counterfoil,p:s.p.hp,e:enemy()?.hp,panel:s.panel?.type,cut:s.cut?.name}));

  const far=session(cp),a=far.s;
  far.press('guard');far.mark('brace-start');
  let cast=false,hurt=false,foot=0;
  for(let n=0;n<310&&!a.death&&far.enemy();n++){
    const q=a.fight.counterfoil,e=far.enemy(),o=q?.order,t=q?.last;
    if(o?.list[o.idx]==='brace'&&!foot){far.mark('offer-brace');foot=1;}
    if(!cast&&t?.key==='brace'){far.mark('cast-brace');cast=true;}
    if(cast&&(a.fight.strokes||[]).some(z=>z.foilVerb==='brace'&&z.t>z.wind-.035)){
      far.mark('step-out');hurt=a.fight.strokes.some(z=>z.foilVerb==='brace'&&z.hit);break;
    }
    let i={};
    if(foot){
      const d=direction(e,a.p);
      const t=(a.p.x>e.x?1:-1)*Math.PI*.5;
      i={x:cos(d+t),y:sin(d+t)};
      if(!clear({x:a.p.x+i.x*.2,y:a.p.y+i.y*.2},.4,a.id))i={x:cos(d),y:sin(d)};
    }
    far.wait(6,i);
  }
  assert.ok(cast&&!hurt,'a copied brace must remain dodgeable under ordinary movement');

  const cut=session(cp),r=cut.s;
  let shot=null,done=false;
  for(let n=0;n<3600&&r.fight&&!r.death;n++){
    const f=r.fight,q=f.counterfoil,e=cut.enemy(),o=q?.order;
    if(!e)break;
    if(q?.rewrites&&shot){
      cut.mark('receipt-torn');
      for(let k=0;k<155&&f.counterfoil.order;k++)cut.wait(1);
      cut.mark('replacement-cast');
      done=f.counterfoil.last?.key!==shot.selected;
      break;
    }
    let i=null;
    const usable=e.phase>1&&!e.phaseTime&&o&&o.cut<0&&f.timer-o.at<.91;
    if(usable){
      const at=counterPositions()[o.idx],d=dist(r.p,at);
      if(!r.p.swing&&!r.p.charge&&!r.p.dodge&&!r.p.stun&&d<2.787&&lineFree(r.id,r.p,at,.19)){
        const snap=snapshot(r);
        assert.ok(validCheckpoint(snap));
        if(!shot){shot={checkpoint:snap,at,selected:o.list[o.idx]};cut.mark('physical-cut-ready');}
        cut.press('light',direction(r.p,at));i={};
      }else if(usable)i=cut.walk(at,1.62);
    }
    if(!i)i=habit({s:r,press:cut.press},'arc',n);
    cut.wait(6,i);
  }
  assert.ok(done&&shot,'true combat inputs must reach phase-two and tear a live receipt');
  return {blank:{tape:blank.tape,proof:blank.proof},brace:{tape:far.tape,proof:far.proof},cut:{tape:cut.tape,proof:cut.proof,...shot}};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const one=watchReceipt(JSON.parse(readFileSync(process.argv[2],'utf8')));
 const dst=resolve(process.argv[3]);const {checkpoint,...cut}=one.cut;
 writeFileSync(resolve(dst,'44-receipt-actions.json'),JSON.stringify({...one,cut}));
 writeFileSync(resolve(dst,'44-physical-cut-ready.json'),JSON.stringify(checkpoint));
 console.log(JSON.stringify(['blank','brace','cut'].map(k=>[k,one[k].tape.length,one[k].proof.map(q=>[q.name,q.enemyHP,q.hp,q.order?.idx,q.last?.key,q.empty,q.rewrites])])));
}
