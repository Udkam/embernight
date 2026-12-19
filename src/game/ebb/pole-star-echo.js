import {ahead,clamp} from '../land.js';
import {patterns} from '../catalog.js';
import {onScreenLine} from '../contact.js';
import {huntBoss,huntRoom} from './reed-hunt.js';
import {exchangeBoss,exchangeRoom} from './star-exchange.js';

const ivory=[.918,.869,.681],water=[.399,.701,.742],copper=[.928,.461,.176];
// The two original solo attacks emit an anonymous cut. Keep player
// strokes and anything outside the matching encounter on the old path.
export function poleStarEcho(s,f,line,reduced){
 if(!f.enemy||f.kind!=='cut'||s.fight?.id!==s.id)return false;
 const pole=s.id===huntRoom;
 if(!pole&&s.id!==exchangeRoom)return false;
 const spec=pole?patterns.poleCut:patterns.compassHook;
 if(f.r!==spec.reach||f.spread!==spec.spread)return false;
 const owner=s.enemies.find(e=>e.model===(pole?huntBoss:exchangeBoss));
 if(!owner)return false;
 if(!owner.hp||s.p.who===owner.id&&s.p.parryGlow)return true;
 const u=clamp(f.t/f.time),fade=(1-u)**2;
 const wet=(a,b,width,z,tint,opacity)=>{
  if(onScreenLine(s,f,a)&&onScreenLine(s,f,b))line(a,b,width,z,tint,opacity*fade);
 };
 if(pole){
  // The scoop drops across the front. A broken wake shears off the
  // working edge and settles at the player's feet, below the blade.
  const q=reduced?.53:clamp(u*1.88);
  for(let i=0;i<13;i++){
   const along=v=>ahead(f,f.a+.874-.895*q-v*1.019,2.89+.95*v+.115*q);
   wet(along(i/13),along((i+.94)/13),.045+i*.006,.327-.181*q,i%3?water:ivory,.744);
   if(!reduced&&i%3===1){
    const out=along((i+.76)/13),tip=ahead(out,f.a+.357-q,.321*(1-u));
    wet(out,tip,.054,.433+.267*Math.sin(Math.PI*u),ivory,.87);
   }
  }
 }else{
  // Three copper teeth catch the strike in succession. Leave clear
  // gaps so it cannot read as another, much larger sword sweep.
  const q=reduced?.5:clamp(u*1.96);
  for(const d of [-1,0,1]){
   const a=f.a+.382*d+.161-.597*q,r=3.366-.354*Math.abs(d);
   const p=ahead(f,a,r),v=ahead(f,a+.198,r-.537);
   wet(v,p,.126,1.021-.384*q,copper,.809);
   wet(p,ahead(f,a-.071,r-.115),.083,1.016-.384*q,ivory,.924);
  }
 }
 return true;
}
