import {Color} from '../../vendor/three.min.js';
import {martenPlantAge} from './marten-motion.js';
import {springFieldAt} from './spring-fields.js';
import {isSpringFoot} from './spring-paths.js';
import {windFieldGust,windX,windZ} from './spring-wind-sample.js';

const {sin,cos,abs,min,max}=Math;
const clamp=(x,r)=>max(-r,min(r,x));
const ease=x=>{const u=min(1,max(0,x));return u*u*(3-2*u);};
const sides=['L','R'];

// Project the silver grass front onto the actual heading, including a
// backpedal. The short ear responds first, then the two hems and white tip.
function breeze(f,m,weight,{expression:e,channels:c},sign){
  const {x,y:z,t,yaw}=m,[cx,cz]=f.field.center;
  const across=abs((x-cx)*windZ-(z-cz)*windX);
  const along=abs((x-cx)*windX+(z-cz)*windZ);
  const gust=weight*f.wind*ease(f.edge/1.2)*ease((7.5-across)/2)*ease((12-along)/2);
  if(!gust)return;
  const side=sign*(windX*sin(yaw)-windZ*cos(yaw)),ahead=windX*cos(yaw)+windZ*sin(yaw);
  const air=lag=>gust*windFieldGust(x,z,t-lag);
  const ear=air(0);
  for(const key of sides){
    const rim=e['ear'+key],k=key==='R'?1:.73;
    rim[0]+=.11*ahead*ear*k;
    rim[2]-=.16*side*sign*ear*k;
    // Each leaf is swept back further by the running pose. Bend across
    // its own length, keeping the knot and the shoulder absolutely still.
    const angle=(key==='R'?.54:.18)-e['silk'+key][1];
    const cross=ahead*cos(angle)-side*sin(angle);
    const cloth=c['scarf'+key];
    for(let i=0;i<3;i++){
      const pressure=air(.035+.039*i);
      cloth[i][1]+=(.086+.049*i)*cross*pressure;
      cloth[i][0]+=.044*(side*m.run-ahead*(1-m.run))*pressure;
      cloth[i][2]+=(key==='R'?.078*side:-.057*ahead*m.run)*pressure;
    }
  }
  // The last two tangents reverse when the tail uncoils into a run.
  const bend=air(.083),tip=air(.14),curve=1-2*e.stream;
  const a=c.tail[2],b=c.tail[3];
  a[0]=clamp(a[0]-.044*(curve*ahead+(1-e.stream)*side)*bend,.12);
  a[1]=clamp(a[1]+.067*side*bend,.12);
  a[2]=clamp(a[2]+.028*ahead*bend,.1);
  b[0]=clamp(b[0]+.028*ahead*tip,.202);
  b[1]=clamp(b[1]+(.135*side+.08*curve*ahead)*tip,.202);
}

const lapis=new Color(0x31558c),cinnabar=new Color(0xb45640),shell=new Color(0xecdec0);
const hems=new WeakMap();

// Only an actual wet step pays for a private scarf. The cast shares its
// decoded surfaces with echoes, inspectors and other instances of the kit.
function prepareHem(mesh){
  const original=mesh.geometry.attributes.color;
  mesh.geometry=mesh.geometry.clone();
  const {color,position,skinIndex,skinWeight}=mesh.geometry.attributes;
  const joint=mesh.skeleton.bones.findIndex(b=>b.name==='Scarf'+mesh.name.at(-1)+'03');
  const marks=[];
  let low=Infinity,high=-Infinity;
  for(let i=0;i<position.count;i++){
    low=min(low,position.getX(i));high=max(high,position.getX(i));
  }
  for(let i=0;i<color.count;i++){
    const u=(high-position.getX(i))/(high-low);
    if(u<.7)continue;
    for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===joint){
      // A narrow undyed chevron across the last fold. Keep the gold veins.
      const fold=abs(position.getY(i)+.23);
      const reserve=1-ease((abs(u+.095*fold-.878)-.012)/.036);
      const scale=ease((u-.7)/.12)*skinWeight.getComponent(i,k);
      marks.push({i,reserve,scale:scale*(original.getY(i)>.55?.35:.93)});
      break;
    }
  }
  const hem={original,color,marks,amount:0};
  hems.set(mesh,hem);
  return hem;
}

function stain(mesh,amount,pigment){
  const hem=hems.get(mesh)??(amount>0?prepareHem(mesh):null);
  if(!hem||hem.amount===amount&&(!amount||hem.pigment===pigment))return;
  const {original,color,marks}=hem;
  if(!amount)color.array.set(original.array);
  else for(const {i,reserve,scale} of marks){
    const w=amount*scale,ink=w*(1-reserve),paper=w*reserve;
    color.setXYZ(i,original.getX(i)*(1-w)+pigment.r*ink+shell.r*paper,
      original.getY(i)*(1-w)+pigment.g*ink+shell.g*paper,
      original.getZ(i)*(1-w)+pigment.b*ink+shell.b*paper);
  }
  color.needsUpdate=true;
  hem.amount=amount;hem.pigment=pigment;
}

function wetStep(p,m,key,mesh,weight,sign){
  const age=martenPlantAge(p,key,.26);
  if(!(age<.26)||m['lift'+key]>.001)return stain(mesh,0);
  // Same centre of support as the foot lock, in world X/Z.
  const u=sign*(m['x'+key]+.102*sin(m['toe'+key])),v=m['z'+key]+.102*cos(m['toe'+key]);
  const x=m.x+u*sin(m.yaw)+v*cos(m.yaw),z=m.y-u*cos(m.yaw)+v*sin(m.yaw);
  const spot=springFieldAt(x,z);
  if(!spot?.wet||spot.floor>=-.36)return stain(mesh,0);
  const phase=m.pawPhase-(key==='R'?.5:0);
  const remaining=.134-.039*abs(m.lateral)-(phase-Math.round(phase))*m.stride;
  const toe=m.moving?ease(remaining/max(.05,m.speed*.018)):1;
  const pulse=ease(age/.021)*(1-ease((age-.065)/.195))*toe;
  stain(mesh,weight*spot.wet*ease((-.36-spot.floor)/.07)*pulse,x<260?lapis:cinnabar);
}

export function martenFields(parts,p,m,pose,act){
  // A released grip blends for up to .16 s. Let the scarf catch the air
  // as the accepted action relaxes, without waiting for the last hand key.
  const returning=m.entry&&m.relaxed>0;
  const free=m.tracked&&isSpringFoot(p)&&!pose.fight&&!pose.inspect&&!pose.reduced&&!pose.story&&
    !pose.source&&!pose.ago&&!pose.end&&!pose.roll&&!pose.ouch&&!p.dodge&&!m.dash&&m.z<=.001&&
    (returning||!pose.strike&&!pose.parry&&!pose.charge);
  const weight=free?ease(m.relaxed)*(1-m.land)*(1-(pose.sight?.strength||0)):0;
  const field=weight>0&&springFieldAt(m.x,m.y);
  const sign=Math.sign(parts.Visor.scale.x);
  if(field?.wind)breeze(field,m,weight,act,sign);
  const water=field?.wet?weight*ease((-.36-m.floor)/.07):0;
  for(const key of sides){
    const mesh=parts['Ginkgo'+key];
    if(water&&m['load'+key])wetStep(p,m,key,mesh,water,sign);
    else stain(mesh,0);
  }
}
