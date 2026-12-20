import {activeChronicle,landingTrace,sceneHint} from './chronicle.js';
import {clamp,dist,sin} from '../land.js';
import {cargo} from './script.js';
import {eastDikeCoda} from './east-dyke.js';
import {onLanding} from './harbor-handoff.js';
const tallySpot={x:cargo.x+.99,y:cargo.y+1.024};

// A two-post canopy eases the eye from the row of dim moorings to the outboard
// warm medicines. The lane under the visible eave is wide enough to turn.
export function mountLanding(scene,parts){
  function item(name,x,y,z,angle){
    const model=parts[name].clone(true);
    model.position.set(x,z,y);model.rotation.y=angle;model.visible=false;
    scene.add(model);return model;
  }
  const roof=item('EastMedicineAwning',11.74,57.49,.014,-.327);
  const salt=item('MedicineCoping',11.47,50.67,-.067,.737);
  const tally=item('DockReceiptTally',tallySpot.x,tallySpot.y,-.021,.16);
  const page=tally.getObjectByName('DockReceiptLeaf');
  const flap=roof.getObjectByName('EastMedicineFlap'),lamp=roof.getObjectByName('EastMedicineHood');
  return (s,t,f,lights)=>{
    const seen=activeChronicle(s)&&s.run&&!f.wardrobe&&f.mode!=='title'&&
      (s.id==='Docks'||Math.abs(f.center.x-11.74)<16&&Math.abs(f.center.z-57.49)<17);
    const wreck=!!(s.tide?.voyage&&onLanding(s));
    roof.visible=salt.visible=!!(seen&&!wreck);
    tally.visible=!!seen;
    if(seen){parts.RationSeal.visible=false;page.visible=!s.tide.letter;}
    if(!seen||wreck)return;
    const open=s.tide.chronicle.trace?.326:.073;
    if(flap)flap.rotation.x=.079*sin(t*1.67)+open;
    if(lamp)lamp.rotation.z=.073*sin(t*1.72)+.039*sin(t*3.06);
    if(Math.abs(f.center.z-57.49)<13){
      const aim=s.tide.letter?.91:1.41;
      lights?.unshift({x:10.88,y:57.21,z:1.497,w:aim+.035*sin(t*3.27)});
      if(!s.tide.letter)lights?.unshift({x:tallySpot.x+.13,y:tallySpot.y+.35,z:1.033,w:.91});
    }
  };
}
export function landingInk(d,s,v,L){
 if(!activeChronicle(s)||s.id!=='Docks'||s.fight||s.panel)return;
 const u=L.u,p=s.p;
 const x=q=>{const z=v.project(q.x,q.y,.116);return [z.x/u,z.y/u];};
 if(!s.tide.letter){
  // One warm paper diamond above the real, hitherto unclaimed tag. Nothing
  // pulses underneath the bridge's combat sign or the map.
  if(dist(p,tallySpot)<10.2){
    const z=v.project(tallySpot.x,tallySpot.y,1.52);
    d.diamond(z.x/u,z.y/u,4.31,'#ffcf88','#514234',1.37);
  }
 }else if(!s.tide.chronicle.trace&&dist(p,landingTrace)<5.4){
  const [a,b]=x(landingTrace);
  d.segment(a-4.45,b,a+4.45,b,'#f7dfaa',2.41);
 }
}
export function chapterInk(d,s,L,opts){
 const cue=sceneHint(s);
 if(!cue||cue.kind==='end'&&eastDikeCoda(s))return false;
 const finish=cue.kind==='end';
 const age=cue.at, wide=L.portrait?L.w-52:Math.min(L.w*.47,518),cx=L.mx;
 const cy=finish?Math.min(L.h*.513,L.h/2):Math.max(174,Math.min(L.h*.263,247));
 const opacity=opts.reduced?1:clamp(Math.min(age*4.65,(finish?4.31-age:1.2-age)*5.1));
 if(opacity<=0)return false;
 d.group(()=>{
   d.shade(cx,cy,wide+30,finish?82:62,.88);d.segment(cx-wide*.37,cy-18,cx+wide*.37,cy-18,'#a58151',1.77);
   d.text(cue.title,cx,cy,L.portrait?19.74:22.1,'#f4d093','center','serif',700,wide,.98);
   d.text(cue.text,cx,cy+21,L.portrait?15.42:17.24,'#fbf3d9','center','serif',580,wide,1.38);
 },0,0,0,opacity);
 return true;
}
