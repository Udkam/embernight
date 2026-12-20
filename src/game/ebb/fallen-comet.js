import {clamp,wrap} from '../land.js';

const smooth=t=>{const x=clamp(t);return x*x*(3-2*x);};
const mix=(x,y,k)=>x+(y-x)*k;

// A sand trail is printed once, but its maker continues to aim until
// attack.locked. On release the comet dives down to the pilgrim's chest.
// On a close cast it hangs up by its tail and drops in place instead.
export function diveComet(e,item,reduced,time){
 const {root,parts:{CometBody:body,CometHead:head,CometTail:tail}}=item;
 const a=e.attack;
 tail.rotation.set(0,0,0);
 if(!e.hp||!a)return;
 const dash=a.id==='cometStreak',fall=a.id==='flareFall';
 if(!dash&&!fall)return;
 // Only travelling charges store duration. A burst carries just the
 // elapsed contact clock, so measure either recovery from its own start.
 const t=time(a),last=a.stage==='recover'?a.recovery-a.left:0;
 const gather=smooth((t+a.wind)/.277)*smooth(1-last/.453);
 const rise=smooth(1+t/a.wind)*smooth(-t/.286);
 const bow=smooth(1+t/.271)*smooth(-t/.124);
 const down=smooth(1+t/.191)*smooth(1-last/.273);
 const arrest=smooth(last/.143)*smooth(1-last/.512);
 const snap=reduced?.526:1;
 // Leave the facing and contact point to the simulation. The mesh's
 // own lead, rather than a floating spark, now names the actual bearing.
 root.rotation.y+=wrap(e.a-a.a)*gather;
 root.rotation.x*=1-gather;root.rotation.z*=1-gather;
 root.position.y=mix(root.position.y,(e.floor||0)+.936+(dash?.354:.792)*rise*snap-
  (dash?.903:1.216)*down+.136*arrest*(!a.contact?1:0)*snap,gather);
 body.rotation.y*=1-gather;body.rotation.z*=1-gather;
 body.rotation.x=mix(body.rotation.x,snap*(dash?-.222*rise+.361*bow+.097*down-.219*arrest:
  .592*rise+.992*bow+.431*down-.317*arrest),gather);
 head.rotation.x=mix(head.rotation.x,dash?-.113*bow+.033*down:.427*rise,gather);
 head.rotation.y*=1-gather;head.rotation.z*=1-gather;
 const feather=dash?.339*rise+.409*bow-.057*down:.911*rise+.648*down;
 tail.rotation.set(snap*(feather-.463*arrest),e.flank*(.498*rise+.319*arrest)*snap,
  e.flank*(dash?.462*rise:.739*down)*snap);
}
