import {courier,mailSites,shipLamp} from './districts.js';
import * as T from './three.min.js';
import { origins } from './pivots.js';
import {sites,areas,open,clamp,local,pi,offset,dist,pt} from './world.js';
import {yaw,progress,handSweep} from './combat.js';
import {boatPoint,easing} from './story.js';

const {sin,cos,PI}=Math;

// Quantization folds a childless node's offset into its mesh transform.
// Restore the original Sculta group pivot without moving any vertices.
export function mount(scene,model,light){
  const nodes={},leaves=[],unused=new Set();
  const environment=light.material();
  model.traverse(o=>{
    if(o.isMesh){
      unused.add(o.material);
      o.material=environment;
      if(origins[o.name]) leaves.push(o);
    }
  });
  for(const m of unused) m.dispose();
  for(const mesh of leaves){
    const pivot=new T.Group();
    pivot.position.fromArray(origins[mesh.name]);
    pivot.name=mesh.name; mesh.name+='_surface';
    mesh.position.sub(pivot.position);
    mesh.parent.add(pivot); pivot.add(mesh);
  }
  model.traverse(o=>{if(o.name) nodes[o.name]=o;});
  scene.add(model);
  nodes.Actors.visible=false;
  const wheels=Object.entries(nodes).filter(([key])=>/(Gear[0-4]|Side[02]|Drive[02]|Flywheel|Pinion)$/.test(key));
  const piers=['WestPier','EastPier','WorksLeft','WorksRight','Maple','MapleChild','BazaarPier0','BazaarPier1','BazaarPier2','BazaarPier3'].map(key=>{
    const o=nodes[key],mat=light.material();
    mat.transparent=true;mat.depthWrite=true;
    mat.side=T.FrontSide;
    o.traverse(m=>{if(m.isMesh)m.material=mat;});
    return {o,mat,wide:key.startsWith('Maple')};
  });

  function make(name,kind=1){
    const root=nodes[name].clone(true);
    const parts={},mat=light.material(kind);
    root.traverse(o=>{
      if(o.isMesh) o.material=mat;
      if(o.name) parts[o.name]=o;
    });
    scene.add(root);
    return {root,parts,mat};
  }
  const hero=make('Pilgrim'), cook=make('Keeper'), echo=make('Pilgrim',2);
  const enemies=new Map();
  const pools={Beetle:[],Pot:[],Moth:[],Regent:[],Crane:[],Carp:[],Kiln:[]};
  const shade=make('Pilgrim',2),twin=make('Pilgrim',3);
  const beacon=make('Orbit').root;
  const notes=Object.fromEntries(mailSites.map(k=>[k,make('Courier').root]));

  function pilgrim(actor,p,t,seat=false){
    const {root,parts:m,mat}=actor;
    const moving=Math.min(1,(p.move||0)/4),dash=p.dash>0,breath=sin(t*2.66);
    const swing=sin(p.step)*moving,cast=(p.kick||0)/.21+(p.casting?.471:0);
    const travel=.057*moving*Math.abs(cos(p.step));
    root.visible=true;
    const turn=seat?.136:0;
    root.rotation.y=PI/2-p.face-turn;
    root.position.set(p.x,seat?.406:.016+travel+(p.air||0),p.y);
    root.scale.setScalar(seat?.965:1);
    m.Mantle.position.y=.682+.024*breath;
    m.Mantle.rotation.set(seat?.09:dash?.41:.067*moving-.089*cast,0,-.052*swing);
    m.Visor.rotation.set(-.201+.043*breath+.064*cast,(seat?.257:.059)*sin(t*1.32)-turn*.4,.05*swing);
    for(const side of ['L','R']){
      const sign=side==='R'?1:-1,advance=sign*swing;
      m['Thigh'+side].rotation.x=seat?-1.403:dash?sign*.85-.18:advance*.739-.16*moving;
      m['Shin'+side].rotation.x=seat?1.624:dash?.62:moving*(.165+.7*Math.max(0,-sign*cos(p.step)));
      m['Arm'+side].rotation.x=seat?-.322:sign===1?-.273-.663*cast-advance*.361:.276-advance*.57;
      m['Arm'+side].rotation.z=sign*(.181+.082*breath);
      const ribbon=m['Silk'+side];
      ribbon.rotation.y=sign*.286+.063*sin(t*2.17);
      ribbon.rotation.x=seat?-.07:dash?-.28:!moving?-.3:0;
      for(let i=0;i<7;i++){
        const segment=m['Tail'+side+i];
        const phase=t*(moving?10.86:4.37)-i*.837+sign*.84;
        segment.rotation.x=.139*sin(phase)-.031+moving*.024;
        segment.rotation.z=.061*sign+.065*cos(phase);
        segment.rotation.y=.05*sin(phase*.73);
      }
    }
    mat.uniforms.flash.value=p.flash>0?.62:p.iframes>.26?.19+.18*sin(t*22):0;
  }

  function foe(e,item,t){
    const {root,parts:m,mat}=item;
    root.visible=true;
    if(['Carp','Crane','Kiln'].includes(e.kind)){
      spirit(e,item,t);return;
    }
    const moth=e.kind==='Moth'||e.kind==='Regent', boss=e.kind==='Regent';
    const start=e.arrival??1;
    const wake=Math.min(1,start*1.36);
    const stunned=e.action==='stun';
    const fly=(boss?1.779:1.337)+.123*sin(t*(boss?4.87:7.93)+e.id)+(e.action==='wind'?progress(e)*.274:e.action==='strike'?-.28:0);
    root.position.set(e.x,moth?fly-(stunned?.37:0):.013,e.y);
    const size=(boss?1.527:moth?.879:1.017)*(.01+.99*wake);
    root.scale.setScalar(size);
    const pitch=moth?(stunned?.622:e.action==='strike'?.206:-.168):0;
    root.rotation.set(pitch,yaw(e.angle),moth?e.bank+.07*sin(t*2.9+e.id):0,'YXZ');
    mat.uniforms.flash.value=clamp(e.blink/.133,0,1);
    if(moth){
      const beat=sin(t*(boss?9.688:21.628)+e.id);
      const flare=e.action==='cocoon'||e.action==='wind';
      for(const side of ['L','R']){
        const sign=side==='R'?1:-1;
        const wing=m[e.kind+'Wing'+side];
        wing.rotation.y=sign*(flare?-.781+.162*beat:.78*beat-.17);
        wing.rotation.z=sign*(stunned?-.638:.265*beat);
      }
    }else{
      const shell=m[e.kind+'Carapace'];
      const load=e.action==='wind';
      shell.rotation.x=stunned?.491:load?-.264:e.action==='strike'?.189:.04*sin(t*9);
      shell.rotation.z=stunned?.398:.043*sin(e.step*2);
      shell.position.y=(e.kind==='Pot'?.45477:.584784)+.043*sin(e.step*2)-.098*Number(load);
      for(let j=0;j<6;j++){
        const leg=m[e.kind+'Leg'+j],phase=e.step+(j%2)*PI;
        leg.rotation.z=(j<3?1:-1)*(.133*Math.max(0,sin(phase))+.025*cos(t*8+j));
        leg.rotation.y=.235*cos(phase);
      }
    }
  }


  function spirit(e,item,t){
    const {root,parts:m,mat}=item;
    const stun=e.action==='stun',live=e.action==='strike',tell=e.action==='wind'?progress(e):0;
    const air=e.kind!=='Kiln',crane=e.kind==='Crane';
    root.position.set(e.x,air?(crane?1.86:1.424)+sin(t*4.186)*.148+.219*tell-(stun?.481:0):0,e.y);
    const pitch=air?(stun?.476:live?.233:-.08-.194*tell):0;
    root.rotation.set(pitch,yaw(e.angle),air?e.bank+.053*sin(t*2.971):0,'YXZ');
    mat.uniforms.flash.value=clamp(e.blink/.133,0,1);
    root.scale.setScalar(e.arrival||1);
    if(crane){
      for(const side of ['L','R']){
        const sign=side==='L'?-1:1;
        m['CraneWing'+side].rotation.set(.134+tell*.321,-sign*(.151+tell*.542),
          sign*(stun?-.82:live?-.43:.624*sin(t*6.347)+.17+.336*tell));
      }
      m.CraneRibbon.rotation.z=.2*sin(t*4.131);
      m.CraneRibbon.rotation.x=.346+.3*cos(t*4.017);
    }else if(e.kind==='Carp'){
      for(let j=0;j<5;j++){
        const joint=m['CarpSpine'+j];
        joint.rotation.set(.065*sin(t*5.31-j*.681),
          (stun?.071:.198)*sin(t*6.38-j*.66),.064*cos(t*3.721-j*.163));
      }
      m.CarpTail.rotation.y=.566*sin(t*6.38-3.457);
      m.CarpFinL.rotation.z=.529*cos(t*8.247);
      m.CarpFinR.rotation.z=-m.CarpFinL.rotation.z;
    }else{
      m.KilnBody.rotation.x=stun?.443:-.187*tell+.032*sin(t*4.367);
      m.KilnBody.position.y=1.174+.031*sin(e.step)-.174*tell;
      for(let j=0;j<6;j++){
        const leg=m['KilnLeg'+j],phase=e.step+(j%2)*pi;
        leg.rotation.z=(j<3?1:-1)*(.237*Math.max(0,sin(phase))+.062*tell);
        leg.rotation.y=.213*cos(phase);
      }
      for(const side of ['L','R']){
        const sign=side==='L'?-1:1;
        m['KilnArm'+side].rotation.y=sign*(.51*tell-(live?.438:0));
        m['KilnArm'+side].rotation.x=stun?.61:-.62*tell+.13*sin(t*4.123+sign);
        for(const i of [-1,1])m['KilnClaw'+side+(i+1)].rotation.y=i*(.211*sin(t*6.47)+.331*tell);
      }
    }
  }
  const measure=new T.Vector3();
  const sitter=(seat,face)=>({x:-38+(seat ? .728 : 3.51),y:-3.675,face,step:0});
  function draw(s,t,view,center,shot){
    const f=shot?.key;
    const u=shot?.u||0,cinema=!!shot;
    const shop=['meal','ending','whole','return'].includes(f)||f==='first'&&shot.i===2||s.finished;
    const guest=s.won||shop;
    const p=s.p;
    const pivot=view.title?{x:40.087,y:-3.24,face:2.32,step:0}:p;
    const room=sites.reduce((a,k)=>dist(areas[k],{x:center.x,y:center.z})<dist(areas[a],{x:center.x,y:center.z})?k:a,'Kitchen');
    for(const name of sites){
      const v=areas[name];
      nodes[name].visible=Math.abs(center.x-v.x)<18+center.w*.61&&Math.abs(center.z-v.y)<18+center.depth;
    }
    for(let j=0;j<8;j++){
      const m=nodes['Span'+j];
      m.visible=Math.abs(center.x-m.position.x)<8+center.w*.64&&Math.abs(center.z-m.position.z)<9+center.depth;
    }
    nodes.Gate.position.y=open(s)?-2.758:0;
    const boss=s.enemies.find(e=>e.kind==='Regent');
    const alert=boss?.action==='wind'?progress(boss):0;
    const hit=boss?.action==='strike'||f==='ring';
    nodes.FireShutter.position.y=-1.405*(hit?1:alert);
    const hand=handSweep(s);
    nodes.SunHand.rotation.y=s.locked&&boss?-PI*.5-(hand?.angle??boss.angle):-t*.076;
    nodes.SunHand.scale.set(1,1,hand?1.768:1);
    for(let j=0;j<12;j++){
      const press=hit?.85:clamp(alert*12-j,0,1);
      nodes['HourKey'+j].position.y=.017+.142*press;
    }
    for(const [name,o] of wheels){
      const speed=(/[24]$|Flywheel/.test(name)?1:-1)*(name.includes('Pinion')?.567:.263);
      o.rotation.z=t*speed*(f==='Works'?2:1);
    }
    for(let j=0;j<2;j++){
      const m=nodes[j?'SealWest':'SealEast'];
      m.rotation.y=s.voices.includes('Works')?t*.473:0;
      const q=nodes['Chalice'+j],[x,y]=areas.Rain.targets[j];
      const r=s.rainStep?pi*.5:0;
      q.position.x=x*cos(r)-y*sin(r);q.position.z=y*cos(r)+x*sin(r);
      q.rotation.y=t*.847;
    }
    for(let j=0;j<3;j++){
      const m=nodes['Kite'+j],cut=s.kites[j];
      nodes['Knot'+j].visible=!cut;
      m.visible=!cut||f==='Garden';
      m.position.y=1.689+.123*sin(t*2.58+j)+(cut?easing(u)*7:0);
      m.rotation.set(.08*sin(t*2.4+j),.258*sin(t*.971+j),.147*cos(t*2.15+j));
    }
    nodes.Mill.rotation.z=t*(s.flow||s.voices.includes('Rain')||f==='Rain'?-1.037:-.074);
    nodes.Orbit.rotation.y=t*(s.practice?1.628:.56);
    nodes.Orbit.position.y=.973+.147*sin(t*2.62);
    beacon.visible=!!s.trial&&!cinema&&!view.title;
    if(beacon.visible){
      const q=shipLamp(s);
      beacon.position.set(q.x,1.232+.131*sin(t*3.52),q.y);
      beacon.scale.setScalar(.632);
      beacon.rotation.set(-.156,t*1.45,-.37);
    }
    const boat=boatPoint(s.film,view.reduced);
    nodes.Quay.visible=nodes.Quay.visible||f==='boat';
    nodes.Skiff.position.set(boat.x,-.578+.1*sin(t*1.92),boat.y-30);
    nodes.Skiff.rotation.set(.028*sin(t*1.53),f==='boat'?-.617+.45*boat.u:0,.036*cos(t*1.846));
    const stroke=f==='ring'?sin(PI*u):hit?.771:0;
    nodes.Chime.rotation.z=.015*sin(t*2.834)+.174*stroke*sin(t*6.3);
    nodes.Clapper.rotation.z=-.042*sin(t*2.834)-.31*stroke*sin(t*6.3+.38);
    const seat=f==='meal'||f==='ending'||f==='whole'||s.finished;
    const actor=seat?sitter(true,-1.017+.078*sin(t*2)):f==='boat'?
      {x:boat.x-.446,y:boat.y+.621,step:0,face:-.797,air:.041}:
      {...pivot,flash:s.hurt,casting:!!s.thread,air:p.fade>0?.32*sin(pi*p.fade/.207):0};
    pilgrim(hero,actor,t,seat);
    if(seat){
      hero.parts.Visor.rotation.x=.182+.129*sin(t*2.013);
      hero.parts.ArmL.rotation.x=-1.18+.268*cos(t*2.225);
      hero.parts.ArmR.rotation.x=-.841;
    }
    if(view.title){
      hero.root.scale.setScalar(1.254);hero.parts.Visor.rotation.y=-.174+.074*sin(t*.862);
    }
    echo.root.visible=false;
    shade.root.visible=!!s.decoy&&!cinema&&!view.title;
    if(shade.root.visible){
      pilgrim(shade,s.decoy,t);
      shade.mat.uniforms.fade.value=Math.min(.533,s.decoy.t);
    }
    twin.root.visible=!!s.partner&&!view.title&&!cinema;
    if(twin.root.visible){
      pilgrim(twin,s.partner.actor,t-.529);
      twin.mat.uniforms.fade.value=.913*clamp((s.partner.end+.18-s.partner.at)*4,0,1);
      twin.mat.uniforms.flash.value=.167;
    }
    for(const [k,o] of Object.entries(notes)){
      const point=courier(s,k);
      o.visible=!!point&&nodes[k].visible&&!cinema&&!view.title;
      if(!o.visible)continue;
      o.position.set(point.x,1.126+.171*sin(t*2.468),point.y);
      o.scale.setScalar(1.327);o.rotation.set(-.074,t*.928,.147*sin(t*4.713));
    }
    const seatedGuest=guest&&nodes.Kitchen.visible&&(shop||s.zone==='Kitchen'&&!s.thread);
    if(seatedGuest){
      pilgrim(echo,sitter(false,-2.268+.294*sin(t*1.637)),t-.373,true);
      echo.mat.uniforms.fade.value=f==='whole'?.928:.746;
      echo.parts.ArmL.rotation.x=-1.072+.327*sin(t*2.34);
    }else if(s.thread&&!view.title&&!cinema){
      const e=s.thread.end;
      pilgrim(echo,{...e,face:Math.atan2(p.y-e.y,p.x-e.x),step:p.step,move:s.thread.t<s.thread.travel?5:0,
        casting:true,air:.098+.096*sin(t*3.82)},t-.084);
      echo.mat.uniforms.fade.value=.758;
    }
    cook.root.visible=nodes.Kitchen.visible;
    if(cook.root.visible){
      nodes.Serving1.visible=shop||s.won||!s.meal;
      nodes.Serving0.visible=shop||!s.meal||s.won;
      nodes.Serving1.position.y=1.579+(f==='meal'?.188*Math.max(0,1-3*u):0);
      cook.root.position.set(-35.778,.66+.043*sin(t*2.63),-7.073);
      cook.root.scale.setScalar(1.061);
      cook.root.rotation.y=.064*sin(t*2.26)+clamp((p.x+35.778)*.097,-.336,.214);
      cook.parts.Lid.position.y=1.81+.058*Math.max(0,sin(t*5.26));
      cook.parts.Spoon.rotation.y=.31+.243*sin(t*3.013);
      cook.parts.Spoon.rotation.x=.28*cos(t*3.013)+(shop?.381*sin(u*PI):0);
    }
    for(const [id,item] of enemies){
      if(view.title||!s.enemies.some(e=>e.id===id&&e.kind===item.root.name)){
        item.root.visible=false;
        pools[item.root.name].push(item);enemies.delete(id);
      }
    }
    if(!view.title)for(const e of s.enemies){
      if(!enemies.has(e.id))enemies.set(e.id,pools[e.kind].pop()||make(e.kind));
      const waking=f==='arrival'&&e.kind==='Regent';
      const other=waking?{...e,arrival:shot.i?clamp(.288+u*1.871,0,1):.018,
        angle:PI*.5+(.83-.83*u),y:e.y-3.95*(1-u)}:e;
      const character=f===e.kind?{...other,arrival:.331+.669*easing(Math.min(u*2.73,1)),angle:pi*.5+.763*cos(u*3.14159)}:other;
      foe(character,enemies.get(e.id),t);
    }
    for(const {o,mat,wide} of piers){
      const pos=o.getWorldPosition(measure);
      const hide=q=>Math.abs(q.x-pos.x)<(wide?3.37:1.06)&&q.y<pos.z+(wide?1.53:.15)&&q.y>pos.z-(wide?5.31:2.61);
      const obscured=hide(p)||s.partner&&hide(s.partner.actor)||s.enemies.some(hide)||s.thread&&hide(s.thread.end);
      const hideNow=obscured&&!view.orbit&&!cinema&&!view.title;
      mat.uniforms.pier.value=hideNow?.204:1;
      mat.depthWrite=!hideNow;
    }
    return {p:actor,room,guest:s.won,boat};
  }
  function bearings(){
    return [...enemies].map(([id,{root}])=>{
      const forward=new T.Vector3(0,0,1).applyQuaternion(root.quaternion);
      return {id,model:root.name,yaw:root.rotation.y,heading:Math.atan2(forward.z,forward.x)};
    });
  }
  return {draw,bearings};
}
