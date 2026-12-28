import {springFieldAt} from './spring-fields.js';
import {windX} from './spring-wind-sample.js';

// Keep one continuous estuary loop. The curtain and the distance to
// water on the high road muffle the river without filtering the sword.
export function routeAir(s,room){
  if(!s.spring||!s.run||s.fight||!room.water||room.place||s.tide?.arc?.scroll?.inside)return room;
  if(s.wick)return {...room,water:.048,wind:2130,place:'wick'};
  if(s.id!=='Petals'||!(s.p.floor>1))return room;
  const q=springFieldAt(s.p.x,s.p.y);
  if(q?.field.id!=='WindField'||Math.abs(q.floor-s.p.floor)>.1)return room;
  const height=Math.round(Math.min(1,(q.floor-1)/3.6)*6)/6;
  return {...room,place:'high',water:room.water*(1-height*.63),
    wind:6855-height*5940,pan:windX*.18*height};
}

function trim(n,sample,level,tail,hz,rise=.005,sampleOffset=0){
  const q={...n,sample,vol:n.vol*level,rise,tail,sampleOffset,release:.62*tail};
  // Plume already goes through the metal bus. Keep the one-filter
  // signal path of the recorded sound as well as its admission timing.
  if(hz){q.filter='lowpass';q.hz=hz;}
  return q;
}

function curtain(n){
  switch(n.clip){
    case 'plume':return trim(n,'pad',.98,.148); // step or recall
    case 'hatch':return trim(n,'hatch',.86,.447,2810);
    case 'peg':return trim(n,'peg',.96,.397,1630);
    case 'homecall':return trim(n,'homecall',.72,1.04,1920,.02);
    default:return n;
  }
}

function seedAndKite(n){
  // Keep the changing pitch of each individual seed. Stop before
  // the extra knocks in the source take. The last seed catches water.
  if(n.vol===.437&&(n.clip==='peg'||n.clip==='crock'))return trim(n,n.clip,.78,.134,2470);
  if(n.clip==='rise'&&n.vol===.573)return trim(n,'swell',1.42,.6,2920,.075,.487);
  if(n.clip==='peg'&&n.vol===.44&&n.pitch===1.31)return trim(n,'peg',.98,.129,2840);
  if(n.clip==='plume'){
    if(n.vol===.44&&n.pitch===1.02)return trim(n,'breach',1.63,.206,0,.034,.107);
    if(n.vol===.29&&n.delay===.28)return trim(n,'swell',1.74,.395,0,.099,.517);
  }
  return n;
}

// Recuts are local to the live spring visit. Do not change a menu
// confirmation, a scroll cue or an already directed actor contact.
export function routeFoley(s,n){
  if(!s.spring||!s.run||s.fight||s.cut||n.sample||n.tail||s.tide?.arc?.scroll?.inside)return n;
  if(s.wick)return curtain(n);
  if(s.panel?.type==='folio'&&!s.panel.page){
    if(n.clip==='note'&&n.vol===.381)return trim(n,'crock',.88,.151,2550);
    if(n.clip==='click'&&n.vol===.27)return trim(n,'pad',.92,.115,1810);
  }
  if(s.id==='Petals')return seedAndKite(n);
  // The victory edge occurs after combat has been cleared. Leave space
  // for the closing knock and the hand that reaches for the letter.
  if(s.id==='Aurora'||s.id==='Dewfall'){
    if(n.clip==='rise'&&n.vol===.81&&n.pitch===1.13)
      return trim(n,'swell',1.41,.425,2750,.054,.495);
    if(n.clip==='homecall'&&n.delay===.349)return trim(n,'homecall',.57,1.04,1750,.018);
    if(n.clip==='pipe'){
      if(n.delay===.361)return trim(n,'pipe',.64,.545,1510,.022);
      if(n.vol===.42&&n.pitch===1.334)return trim(n,'pad',.73,.142,2170);
      if(n.vol===.299&&n.pitch===1.18)return trim(n,'pipe',.65,.218,1920);
    }
  }
  if(s.id==='Dewfall'||s.id==='Mayfly'){
    if(n.clip==='keel'&&n.vol===.24&&n.pitch===1.22)
      return trim(n,'breach',2.32,.32,2180,.045,.083);
    if(n.clip==='plume'&&n.vol===.42&&(n.pitch===.91||n.pitch===1.21))
      return trim(n,'swell',1.77,.484,0,.087,.477);
  }
  return n;
}
