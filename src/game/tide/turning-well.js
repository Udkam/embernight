import {wellBanks,serviceLevel} from './well-quays.js';
import {wellCradle,workingSpan} from './well-span.js';
import {mountLock} from './well-lock.js';
import {wellShade,revealGallery} from './well-shade.js';
import {hubY} from './ground.js';
import {soak,quayWash} from '../shore-pigment.js';
import {onLanding} from './harbor-handoff.js';
import {wellWear} from './well-wear.js';
import {tubePose} from './pipe-echo.js';

// Local replacements share the actual GLB hinges and the actual turn.
// The opening cut, earlier versions and the market preserve their cast.
export function mountTurningWell(piece,parts,light){
 if(!parts?.Station)return ()=>false;
 const upper=[false,true,null].map(wood=>{
  const mat=light.material();
  revealGallery(mat,wood===true);
  if(wood!=null)quayWash(mat,wood,true);
  return mat;
 });
 wellWear(upper[0]);
 const lower=wellWear(light.material(),true);
 const banks=piece('WellBanks',wellBanks,upper[0]);
 const span=piece('WellSpan',workingSpan,upper[1]);
 const cradle=piece('WellCradle',wellCradle,upper[2]);
 const stairs=piece('WellUnderpass',serviceLevel,lower);
 const lock=mountLock(piece,parts,upper[2],light);
 const shade=wellShade(parts,light);
 const old=[parts.Street,parts.Bridge,parts.Rotor,parts.West,parts.Underpass,parts.CanalFan].filter(Boolean);
 const former=old.map(p=>p.visible);
 let replaced=false;
 return (s,t,f,lights)=>{
  const modern=!!(s.run&&s.tide?.voyage&&s.tide.chronicle?.modern&&onLanding(s)&&!f.wardrobe&&
   f.mode!=='title'&&!f.home&&!f.river&&parts.Station.visible);
  if(replaced!==modern){
   for(let i=0;i<old.length;i++)old[i].visible=modern?false:former[i];
   replaced=modern;
  }
  banks(modern);cradle(modern);stairs(modern);lock(s,f,modern);shade(s,modern);
  const panel=span(modern);
  if(!modern)return false;
  soak();
  panel.position.z=hubY;
  panel.rotation.y=parts.Bridge.rotation.y;
  upper[1].depthWrite=s.p.floor>=-.35;
  for(const mat of upper)mat.uniforms.peel.value=s.p.floor<-.35?s.p.floor:0;
  const depth=Math.min(1,Math.max(0,(-s.p.floor-1.551)/1.13));
  if(depth<1){
   const w=-1.37*(1-depth);
   lights.push({x:-6.44,y:36.7,z:.984,w},{x:6.44,y:21.3,z:.984,w});
  }
  if(depth&&s.id==='Steps'&&!s.tide.relaying){
   const leaf=tubePose(s,f.reduced)?.leaves[2]??+s.tide.signal;
   lights.push({x:0,y:27.961,z:-2.112,w:depth*(1.312-.842*leaf)});
  }
  return true;
 };
}
