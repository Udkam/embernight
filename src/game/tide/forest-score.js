import {chime} from './script.js';
const {abs,hypot}=Math;
// Same acoustic phrase heard on the opening bank. The walking hills never
// restart the stems; rests and changes of foreground do the dramatic work.
export const woodMixes=Object.freeze({
 woodWalk:Object.freeze({fordBank:.719,canal:.291,fordOars:.134,current:.141}),
 woodBell:Object.freeze({fordBank:.168,canal:.098,fordOars:.027,current:.025}),
 woodRidge:Object.freeze({fordBank:.887,canal:.331,fordOars:.094,current:.066}),
 woodGate:Object.freeze({fordBank:.591,canal:.417,fordOars:.537,current:.16,chain:.118}),
});
export const woodSwells={woodWalk:.503,woodBell:.119,woodRidge:.636,woodGate:.483};
export function woodlandMovement(s){
 const p=s.p,t=s.tide;
 if(s.id==='Hunt'&&t.ledger?.shoal==='won'&&!t.ledger.hunt)return 'woodGate';
 if(s.id!=='Grove'||t.ledger?.shoal!=='won')return null;
 // Protect the original keel/plate reply. An old post-bell save will not
 // replay it; only a live ring at the actual bell extends the pocket.
 const atBell=hypot(p.x-chime.x,p.y-chime.y)<=2.98&&abs(p.floor||0)<.97;
 const liveBell=s.fx?.some(q=>q.kind==='ring'&&q.t<q.time&&hypot(q.x-chime.x,q.y-chime.y)<.04);
 if(atBell&&(!t.chime||liveBell))return 'woodBell';
 if(p.x<-53.8&&p.floor>.61)return 'woodRidge';
 if(p.y<8.42&&abs(p.x+39.4)<9.2)return 'woodGate';
 return 'woodWalk';
}
