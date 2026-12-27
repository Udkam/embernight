import {Group} from '../../vendor/three.min.js';
import {companyTimber} from './wick-screen.js';
import {bankSection} from './reel-warehouse-bank.js';
import {warehouseShell} from './reel-warehouse-shell.js';
import {mountShutter} from './reel-warehouse-shutter.js';

// Use the existing camera-ray cutout only behind the very end of the
// stage backdrop. Never change a player's material, or lower the whole
// building when a camera happens to be looking towards this bank.
export function bathSightline(court,light){
 const wall=court.getObjectByName('ApronLip');
 if(!wall)return null;
 const normal=wall.material;
 let veil;
 return s=>{
  const p=s.p;
  if(!s.run||s.fight||s.cut||s.death||s.id!=='Apron'&&s.id!=='ReelFoyer'||
    !p||p.x<451||p.x>459.57||p.y< -83.84||p.y> -72.736||p.floor>.045){
   wall.material=normal;return;
  }
  if(!veil){
   veil=light.material();veil.transparent=true;
   veil.uniforms={...normal.uniforms,peel:veil.uniforms.peel};
  }
  veil.uniforms.peel.value=Math.min(-.041,p.floor||0);
  wall.material=veil;
 };
}

export function mountWarehouse(o,court,batch,light){
 const local=new Group();
 local.name='ReelWarehouse';
 local.position.set(-o.x,0,-o.y);
 court.add(local);
 const skin=companyTimber(light),shell=batch();
 warehouseShell(shell);
 bankSection(shell);
 const timber=shell.bake(skin);timber.name='ReelDryingHouse';
 local.add(timber);
 return mountShutter(local,batch,skin);
}
