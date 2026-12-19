// Street scenery, moving machinery, the rain line and the puppet play.
// Authored joints and terrain use the same east/south axes as the actor.
import { wards, avenues } from './wards.js';
import { inlets, ferries } from './inlets.js';
import { PI, clamp, sin, cos, dist, mix } from '../land.js';
import {backwash} from './backwash.js';
import {fallsSink} from './falls-survey.js';

const all={ ...inlets,...wards };
const buildings=Object.entries(all);
const links=Object.entries({...avenues,...ferries}).map(([id,a])=>({
  id:(avenues[id]?'Road':'Pier')+id,
  points:a.points, pad:Math.max(...a.points.slice(1).map(([x,y],i)=>Math.hypot(a.points[i][0]-x,a.points[i][1]-y)))*.5+a.width,
}));
const smooth=(x)=>clamp(x)**2*(3-2*clamp(x));
export function carriage(s) {
  const a=wards.Tram,b=wards.Drums;
  const reverse=s.cut?.name==='downline';
  const u=(reverse?-1:1)*smooth((s.cut.elapsed-.56)/7.62)+(reverse?1:0);
  const arc=sin(PI*u);
  return { x:mix(a.x,b.x,u),y:mix(a.y+3.2,b.y+3.2,u),floor:.12+arc*11.4,arc,u };
}

export function skyline(parts,s,t,f,lights,active,near) {
  if (!parts.Avenues) return;
  parts.Avenues.visible=active;
  if (active) for (const link of links)
    parts[link.id].visible=link.points.some(([x,y])=>near(x,y,link.pad));
  for(const [id,o] of buildings) {
    const root=parts[id];
    root.visible=active && (id==='Tram' && !!f.carriage || near(o.x,o.y,28.91));
    if (!root.visible) continue;
    root.position.set(o.x,0,o.y);
    const lantern=parts[id+(inlets[id]?'Summon':'Latch')];
    lantern.visible=!s.fight && !f.carriage && !(inlets[id] && s.done?.[id]);
    const edge=dist(o,s.p);
    const open=s.tide.city?.visited?.includes(id);
    const ebb=s.tide.city?.pulse;
    const age=ebb?.id===id ? s.now-ebb.at : 32;
    const push=age<4 ? sin(smooth(age/3.2)*PI) : 0;
    lantern.position.y=.027*(1+sin(t*2.619+o.x));
    if (id==='Tram'||id==='Signs'||id==='Glass'||id==='Loom') lantern.rotation.y=.619*t;
    else if (inlets[id]) lantern.rotation.y=.226*sin(t*1.49)+push*PI;
    if(edge<14.6 && lantern.visible)
      lights.unshift({x:o.x,y:o.y,z:1.74,w:(o.ward==='east'||id==='Loom'||id==='Falls' ? -1:1)*(1.53+.147*sin(t*2.14)+push*1.12)});
    {
      const facade=parts[id+'Front'];
      // A player on the northern approach must see the ramp ahead. Lower
      // the roof line of the nearer district while crossing behind it.
      const north=s.p.y-o.y;
      const lowerRoof=!s.cut && north< -7.36 && north>-37 && Math.abs(s.p.x-o.x)<(id==='Keel'?39:19);
      // Ink's front includes an east spur 23 metres from the district.
      // At the screw press its peak covers the player from behind. Keep
      // the original Ink view and lower this facade from the Grove only.
      const eastSpur=id==='Ink'&&s.p.groveRoot&&(s.id==='Grove'||s.id==='Hunt')?
       smooth((s.p.x+60.04)/4.46)*smooth((18.51-s.p.y)/4.82):0;
      const weight=Math.max(eastSpur,lowerRoof ? smooth((-north-7.36)*.245)*smooth((37+north)*.163) : 0);
      facade.position.y=id==='Falls'?fallsSink(s):-weight*15.16;
      facade.visible=weight<.997 || id==='Tram';
      if (id==='Tram') {
        parts.HighCable.position.y=-facade.position.y;
        parts.HighCable.visible=!!f.carriage || s.id!=='Glass';
      }
    }
    if(id==='Glass') {
      const amplitude=open ? .812+.188*smooth(age) : .29;
      for(let k=0;k<6;k++) {
        const leaf=parts['PrismLeaf'+k], a=k*PI/3;
        const bloom=open?smooth((age-.098*k)/1.27):0;
        // Move the radial hinge as well as the leaf, like a mechanical iris.
        leaf.rotation.set(0,a,-1.246+1.133*bloom+.052*sin(t*1.82+k),'YXZ');
        leaf.position.set(cos(a)*.594,1.318+.191*bloom+.126*sin(2*t+k*.23),-sin(a)*.594);
        leaf.visible=!s.fight;
      }
      if(edge<19)for(const side of [-1,1]){
        lights.push({x:o.x+side*4.7,y:o.y-7.9,z:3.71,w:(side>0?-1:1)*(1.838+amplitude)});
      }
    } else if(id==='ReedHall') {
      const hand=backwash(s),ownFlight=hand?.sent!=null&&ebb?.at===hand.sent;
      const sent=['ReedHall','Falls','Scribe'].every(q=>s.tide.city?.visited.includes(q));
      const flying=open&&!ownFlight&&age<6.82;
      for(let i=0;i<7;i++) {
        const bird=parts['LetterBird'+i], j=i-3;
        const launch=smooth((age-.2*i)/2.412), dive=smooth((age-1.617)/3.763);
        const arc=i===6&&sent?dive:launch;
        const wing=sin(t*(arc>0?9.61:3.73)+i*1.462)*(.183+.654*sin(PI*arc))+.111;
        parts['FolioWing'+i+'0'].rotation.z=wing;
        parts['FolioWing'+i+'2'].rotation.z=-wing;
        bird.visible=!(i===6&&hand?.read!=null)&&(!open || flying || (i===6&&!sent));
        const low=sent&&i===6;
        const advance=flying && (i!==6 || low) ? arc : 0;
        bird.position.set(j*2.308+advance*4.367*sin(j*1.71+advance*5.72),5.617-.148*Math.abs(j)+
          .109*sin(t*2.191+i)+(low?sin(advance*PI)*2.233-advance*10.583:advance*14.69),-9.641+advance*25.436);
        bird.rotation.x=(low ? -.946:.731)*advance;
        bird.rotation.y=.519*advance*cos(PI*advance+j);
      }
    } else if(id==='School') {
      const flying=smooth(age/2.078)*Number(open);
      for (let i=0;i<2;i++) {
        const student=parts['Pupil'+i];
        student.visible=s.tide.route==='turn';
        student.rotation.set(.131+.158*cos(t*2.184+i),sin(t*.766+i)*.363,.069*sin(t*3.127+i));
      }
      const kite=parts.SchoolKite;
      kite.rotation.set(-.224+.131*cos(t*2.314),.501*sin(t*1.618),-.083+.153*sin(.871*t));
      kite.position.set(-3.18+1.691*sin(t*.871),2.45+flying*3.214+.552*sin(t*2.635),-5.31+1.133*cos(t*.914));
    } else if(id==='Beacon') {
      for(let k=0;k<3;k++) {
        const orbit=parts['OrbitRing'+k];
        const angle=.43+k*.923+t*(k%2?-1:1)*(.39+.047*k);
        const stop=open?smooth(age/1.763):0;
        const phase0=angle-age*(k%2?-1:1)*(.39+.047*k);
        const turn=angle-2*PI*Math.round(phase0/(2*PI));
        orbit.rotation.set(1.18+.481*sin(t*.9+k)*(1-stop)+k*.24,turn*(1-stop)+k*.203*stop,.14*sin(t*1.22+k));
      }
      parts.Orrery.rotation.y=.683*t;
      lights.push({x:o.x,y:o.y-4,z:4.62,w:2.353});
      parts.BeaconGlass.rotation.y=t*(open ? .71 : .26);
      parts.BeaconGear0.rotation.z=t*.14;
      parts.BeaconGear2.rotation.z=-t*.14;
    } else if (id==='Ferry') {
      parts.CrossingBoat.position.set(2.46+3.632*sin(t*.317),-2.344+.187*sin(t*2.17),17.412+.613*sin(t*.443));
      parts.CrossingBoat.rotation.set(.06*sin(t*1.86),.076*cos(t*.427),.043*cos(t*1.66));
    } else if (id==='Radio') {
      parts.RadioSweep.rotation.y=.672*sin(t*.877);
      parts.RadioSweep.rotation.x=.116*sin(t*1.373);
    } else if (id==='Drums') {
      parts.DrumStick0.rotation.x=smooth(sin(t*PI*2))*.327-.137;
      parts.DrumStick2.rotation.x=smooth(sin(t*PI*2-2.461))*.311-.151;
    } else if (id==='Sluices') {
      const reverse=(!open?0:1)*smooth(age/2.21);
      for(let i=0;i<2;i++) {
        const lift=i ? reverse : 1-reverse;
        parts['CounterHome'+i].position.y=-3.194+5.411*lift+.071*cos(t*.63+i*PI);
        parts['CounterWheel'+i].rotation.z=lift*6.81+.048*sin(t*.63+i*PI);
      }
    } else if (id==='Keel') {
      const q=sin(.71*t)*.251 + (s.fight?.duel && s.id===id ? .761:0);
      parts.UnfinishedHull.position.y=1.593-q;
      parts.UnfinishedHull.rotation.z=.032*sin(t*1.18);
      parts.DavitE.rotation.z=q*.537;
      parts.DavitW.rotation.z=-q*.537;
    } else if (id==='Ink') parts.InkMoon.position.y=5.76+.141*sin(t*.58);
    else if (id==='Loom') {
      parts.CloudShuttle.rotation.z=-t*.144;
      for(const k of [-1,1]) lights.push({x:o.x+9.56*k,y:o.y-8.74,z:2.1,w:-2.17});
    } else if (id==='Opera') {
      const time=s.cut?.name==='silk' ? s.cut.elapsed : t%10.71;
      const crank=smooth((time-1.637)/1.64);
      const sink=smooth((time-2.873)/2.271);
      const swing=(s.cut?.name==='silk' ? 1 : 1-smooth((time-9)/1.697));
      parts.PuppetHome.position.y=3.618-sink*2.873*swing;
      parts.PuppetArm.rotation.z=.17+crank*.754*swing+.119*sin(time*3.61);
      const rise=2.17*sink*swing+.092*sin(time*3.62);
      parts.PuppetSkiff.position.y=2.09+rise;
      parts.PuppetSkiff.rotation.z=.048*sin(time*2.364);
      parts.PuppetArm.position.y=3.047+rise;
    }
  }
  parts.LineCab.visible=!!f.carriage;
  if (f.carriage) {
    const {x,y,floor,arc}=f.carriage;
    parts.LineCab.position.set(x-wards.Tram.x,floor,y-wards.Tram.y);
    parts.LineCab.rotation.z=.022*sin(t*3.277)*arc;
  }
}
