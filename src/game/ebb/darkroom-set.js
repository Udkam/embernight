import {reel,last} from './delta.js';
import {clamp} from '../land.js';
import {lightSource,mountLightAt,showNegative,filmLips} from './darkroom-cues.js';

export function mountDarkroomWitness(o,put){
 if(o.id!==last)return ()=>{};
 // Pools share the signed geometry and material with the kit. No per-frame
 // mesh, lamp, second collision map, or recreated event is introduced.
 const cameras=Array.from({length:3},()=>{
   const shutter=put('DarkroomShutter67',0,0),plate=put('DarkroomTracePlate67',0,0);
   const iris=shutter.getObjectByName('DarkroomAperture67');
   const leaves=['Near','Far'].map((side,i)=>{
     const item=shutter.getObjectByName('DarkroomShutterLeaf'+side+'67');
     return {item,home:item.position.y,sign:i?1:-1};
   });
   return {shutter,plate,iris,leaves};
 });
 const lips=Array.from({length:4},()=>put('DarkroomFilmLip67',0,0));
 const place=(asset,p,a,h)=>{
   asset.visible=!!p;
   if(!p)return;
   asset.position.set(p.x-o.x,h,p.y-o.y);
   asset.rotation.y=-a;
 };
 return (s,frame)=>{
   let shots=0,rails=0;
   if(s.fight?.key===reel&&!s.death&&s.id===o.id){
     for(const z of s.fight.strokes||[]){
       if(z.cut||z.veiled>z.t)continue;
       if(z.shape==='shade'&&shots<cameras.length){
         const {shutter,plate,iris,leaves}=cameras[shots++];
         const x=mountLightAt(z)?lightSource(z):null;
         const f=clamp((z.t-(z.veiled||0))/(z.wind-(z.veiled||0)));
         place(shutter,x,z.a,.015);place(plate,showNegative(z,s.p)?z:null,z.a,.055);
         iris.scale.y=iris.scale.z=frame.reduced?.845:.67+.406*f;
         for(const {item,home,sign} of leaves)
           item.position.y=home+(frame.reduced?.08:.03+.119*f)*sign;
       }
       if(z.shape==='reel'){
         for(const lip of filmLips(z)){
           if(!lip||rails===lips.length)continue;
           place(lips[rails++],lip.p,z.a,.063);
         }
       }
     }
   }
   for(let i=shots;i<cameras.length;i++)cameras[i].shutter.visible=cameras[i].plate.visible=false;
   for(let i=rails;i<lips.length;i++)lips[i].visible=false;
 };
}
