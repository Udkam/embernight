import {callSpring} from './spring-season.js';

// Keep both the visit and the preview at the landing. Only the preview's
// lighting clock advances, so visiting the title never spends a step.
export function ferrySunrise(s){
  const preview={...s,notes:[]};
  if(callSpring(preview,true))preview.now+=4.65;
  return preview;
}

// One explicit launch gesture. The scene is live WebGL, but the player,
// opening pan, notifications and seasonal clock haven't started yet.
export async function startSpring(doc,fullscreen,draw,unlock){
  const win=doc.defaultView;
  const section=doc.getElementById('spring-start');
  const start=section.querySelector('button');
  const ui=doc.getElementById('script');
  const loading=doc.getElementById('loading');
  const label=start.querySelector('span');
  const reflect=()=>{
    label.textContent=fullscreen.supported&&!fullscreen.active()?'全屏进入':'进入流萤渡';
  };
  reflect();
  draw();
  loading.hidden=true;
  section.hidden=false;
  start.focus({preventScroll:true});
  let entering=false;
  let finish,fail;
  const gate=new Promise((resolve,reject)=>{finish=resolve;fail=reject});
  function enter(){
    if(entering)return;
    entering=true;
    try{
      unlock();
      const request=fullscreen.supported&&!fullscreen.active()?fullscreen.enter():null;
      Promise.resolve(request).then(finish,fail);
    }catch(err){fail(err)}
  }
  function key(event){
    if(event.isComposing||event.ctrlKey||event.metaKey||event.shiftKey||
      !['Enter','NumpadEnter'].includes(event.code))return;
    // Consume Alt+Enter here so the warm-up shortcut can't immediately exit.
    event.preventDefault();
    event.stopImmediatePropagation();
    if(!event.repeat)enter();
  }
  function redraw(){
    if(!entering)try{draw()}catch(err){fail(err)}
  }
  win.addEventListener('keydown',key,true);
  win.addEventListener('resize',redraw);
  doc.addEventListener('fullscreenchange',reflect);
  doc.addEventListener('webkitfullscreenchange',reflect);
  start.addEventListener('click',enter);
  try{
    await gate;
  }finally{
    start.removeEventListener('click',enter);
    doc.removeEventListener('fullscreenchange',reflect);
    doc.removeEventListener('webkitfullscreenchange',reflect);
    win.removeEventListener('resize',redraw);
    win.removeEventListener('keydown',key,true);
    section.hidden=true;
    ui.focus({preventScroll:true});
  }
}
