import * as T from '../../vendor/three.min.js';
import {clamp,dist,sin,PI,mix} from '../land.js';
import {paperEligible,backwash,washer,receiver,tether,washTicks} from './backwash.js';

export function mountBackwash(scene,parts){
 const root=new T.Group(), put=(name,q,a)=>{
   const mesh=parts[name]?.clone(true);
   if(!mesh)throw Error('Missing backwash part '+name);
   mesh.position.set(q.x,0,q.y);mesh.rotation.y=a;root.add(mesh);
   return mesh;
 };
 scene.add(root);
 const wheel=put('BackwashSplinedWheel',washer,.39), pinion=wheel.getObjectByName('BackwashWheelPinion');
 const shelf=put('BackwashRunnelSill',receiver,-.39);
 const channel=put('BackwashStoneRunnel',{x:(washer.x+receiver.x)/2,y:(washer.y+receiver.y)/2},Math.atan2(washer.y-receiver.y,receiver.x-washer.x));
 const page=put('BackwashGoosePaper',washer,.17), feather=page.getObjectByName('BackwashWetFeathers');
 const rail=put('BackwashGooseTie',tether,-.421),loop=rail.getObjectByName('BackwashCordLoop');
 const courier=put('BackwashCourier',tether,-.94);
 const left=courier.getObjectByName('BackwashCourierWingL'),right=courier.getObjectByName('BackwashCourierWingR');
 return (s,t,f,lights)=>{
   const falls=f.room==='Falls',hall=f.room==='ReedHall',x=backwash(s);
   root.visible=!!s.run&&!f.wardrobe&&f.mode!=='title'&&(falls||hall)&&paperEligible(s);
   if(!root.visible)return;
   wheel.visible=shelf.visible=channel.visible=falls;
   rail.visible=hall&&x?.read!=null;
   const live=s.id===f.room&&!s.cut&&!s.fight, reduced=f.reduced;
   const bent=x?clamp((s.now-x.wet)/washTicks):0;
   const u=reduced&&bent>0?1:bent*bent*(3-2*bent);
   if(pinion)pinion.rotation.z=2.82*u;
   if(loop)loop.rotation.z=x?.sent==null?(reduced?-.28:-.28+.071*sin(t*1.79)):-1.591;
   const flight=x?.sent!=null?s.now-x.sent:null;
   const dive=flight==null||reduced ? .58 : clamp(flight/2.79);
   const birdX=tether.x+(flight==null?0:8.09*dive);
   const birdY=tether.y-(flight==null?0:4.22*dive+.42*sin(dive*PI));
   const birdZ=flight==null?.935:.96+1.96*sin(PI*dive)-1.89*dive**3;
   courier.visible=live&&hall&&x?.read!=null&&(flight==null||flight<(reduced?1.19:2.79));
   if(courier.visible){
     courier.position.set(birdX,birdZ,birdY);
     courier.rotation.set(flight==null?-.091:.11-.88*dive**2,flight==null?-.331:-1.09,-.08-.22*sin(dive*PI));
     const pulse=reduced?.11:flight==null?.13+.083*sin(s.now*3.76):.17+.78*sin(flight*16.4)*sin(dive*PI+.21);
     if(left)left.rotation.z=pulse;
     if(right)right.rotation.z=-pulse;
   }
   page.visible=live&&(falls?x?.read==null:courier.visible);
   if(page.visible&&falls){
      // This same paper rides from the wheels to the second sill.
      page.scale.setScalar(1);
      page.position.set(mix(washer.x,receiver.x,u),mix(.732,.639,u)+.442*sin(PI*u),
        mix(washer.y,receiver.y,u)-.243*sin(PI*u));
      page.rotation.set(.29*sin(PI*u),mix(.171,-.43,u)+.56*sin(PI*u),.33*sin(u*PI));
   }
   if(page.visible&&hall){
      page.scale.setScalar(flight==null?.91:.54);
      page.position.set(flight==null?tether.x+.087:birdX+.021,flight==null?.625:birdZ-.114,
        flight==null?tether.y-.066:birdY+.12);
      page.rotation.set(flight==null?-.36:-.641,-.39,flight==null?0:sin(s.now*10)*.35);
   }
   if(feather)feather.visible=hall||bent>.621;
   const aim=falls?(x?x.read==null?receiver:null:washer):x?.read!=null&&x.sent==null?tether:null;
   if(live&&aim&&lights&&dist(s.p,aim)<11.1)
      lights.unshift({x:aim.x,y:aim.y,z:.881,w:.684});
 };
}
