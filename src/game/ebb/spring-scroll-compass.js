import {scrollFrame,setScrollFocus,callScroll,signing} from './spring-scroll-space.js';
import {inkLanding} from './ink-borrow.js';
import {passCue,savedRidge} from './spring-scroll-pass.js';

export function scrollPlaces(s){
  const f=scrollFrame(s),rows=[];
  const dock=inkLanding(s);
  if(!f)return rows;
  const nearest=f.nodes.filter(n=>n.kind==='echo').sort((a,b)=>
    Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];
  for(const n of f.nodes){
    if(n.kind==='home')rows.push({...n,name:'白渡'});
    else if(n.kind==='master'&&!f.won)rows.push({...n,name:'墨岸 · 画师'});
    else if(n.kind==='seal'&&f.won)rows.push({...n,name:f.state.reply?'回信':f.signed?'送舟处':'送舟 · 空印'});
    else if(n.kind==='echo'?n===nearest:!['seal','master'].includes(n.kind)&&!n.done)
      rows.push(n);
  }
  if(dock)rows.push({kind:'inkboat',id:'inkboat',name:'逆流渡船',x:dock.x-319,z:dock.y+137-48});
  const gate=f.pass?.appeared?f.pass:savedRidge(f.state);
  if(gate)rows.push(passCue(f.state,gate)||{kind:'pass',id:'pass',name:'折鹭山口',x:gate.x,z:gate.z});
  return rows;
}

export function scrollSelection(rows,m,f){
  return rows.find(q=>q.id===m.scrollId)||rows.find(q=>q.id===f.cue?.id)||
    rows.find(q=>q.kind===f.cue?.kind)||rows[0];
}

export function chooseScrollPlace(visit){
  const s=visit.s,f=scrollFrame(s),m=s.panel;
  if(!f||f.combat||s.cut||!m||signing(s))return;
  const rows=scrollPlaces(s),goal=scrollSelection(rows,m,f);
  setScrollFocus(s,goal);
  visit.show(null);visit.handlers.flush?.();
  if(!callScroll(s))visit.sound('click',.27);
}
