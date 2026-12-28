// A stroke is wind until swordsman reports contact. Keep the original
// clip ids, screen pan and delay so the strike budget and warning priority
// also apply to these cuts. Times below are in seconds, after retuning.
const low=(sample,gain,tune,tail,hz,rise=.004,release=tail*.58)=>
  ({sample,gain,tune,tail,rise,release,filter:'lowpass',hz});
const high=(...args)=>({...low(...args),filter:'highpass'});
// Metal already has a low-pass on the shared strike bus. Do not stack a
// second filter here. The recorded mix and the game hear the same cut.
const metal=(sample,gain,tune,tail,rise=.004)=>({sample,gain,tune,tail,rise,release:tail*.6});

const contacts={
  cut0:metal('cut0',.98,1.18,.122),
  cut1:metal('plume',.88,1.08,.127,.009),
  cut2:metal('cut1',1.04,1.12,.15),
  iron:metal('iron',1.09,1.13,.154),
  plume:metal('plume',.81,1.07,.146,.01),
  clink:metal('plate',1.29,1.29,.131),
  finish:low('finish',.75,1.05,.188,3440,.009),
  rising:low('rising',.83,1.18,.166,4130),
  crush:metal('cut2',.96,.91,.192),
  return:low('return',.81,1.03,.182,3760),
  // The blade goes in first. Keep the fracture at its +58 ms mark.
  split:{...metal('split',.73,1.48,.203,.011),sampleOffset:.013},
  fracture:low('fracture',.68,1.38,.168,3330,.013),
  break:{...high('break',.96,1.42,.16,231,.01),sampleOffset:.091},
  loss:high('loss',.85,1.19,.193,176,.006),
  guard:low('guard',.85,.93,.124,3310,.01),
  catch:low('iron',.92,1.09,.163,3020),
  perfect:low('perfect',.76,.79,.331,2670,.007,.207),
  evade:high('evade',1.03,1.13,.276,195,.044),
  // These two still start on the exact gold / unblockable warning edges.
  glint:low('glint',.71,.82,.137,2170,.006),
  uncross:low('uncross',1,.82,.271,3020),
  ready:low('crock',.95,.964,.141,2850),
  alarm:low('hatch',1.25,1.41,.183,2760),
  launch:high('launch',.92,1.12,.172,322,.021),
  dash:high('dash',.79,1.12,.167,215,.035),
  boom:high('boom',.91,1.26,.234,114,.012),
  roar:low('roar',.75,1.09,.296,1210,.068),
  rise:high('tide',.77,1.13,.196,286,.054),
  tide:high('tide',.85,1.01,.242,244,.073),
  fall:low('foot3',1.09,.88,.204,1640,.027),
  gong:low('gong',.71,1.22,.677,1050,.013,.496),
  pact:low('pact',.53,1.13,.341,1810,.028),
  pipe:low('pipe',.61,.91,.187,1850,.014),
  hatch:low('hatch',.83,.98,.151,2800),
  plate:low('plate',.89,1.05,.153,2750)
};

// Use a second attack transient for repeated contacts. Leave the learned
// parry, hurt and warning signatures stable across the whole fight.
const alternate={
  cut0:metal('cut1',1.01,1.13,.138,.006),
  cut1:metal('glide',.89,1.23,.126,.009),
  plume:metal('plume',.94,1.21,.121,.017),
  finish:low('rising',.74,.99,.197,3570,.009)
};
const edge=low('fired',.93,.97,.141,3190);
const peal=high('bell',.53,1,.359,242,.031,.278);
const echo=low('pad',.92,.94,.134,1970);
const chip=low('pad',.84,1,.137,2150);
const first=low('glide',.83,1.24,.128,4260,.012);
const second=low('cut1',.96,1.03,.149,4170);
const turn=low('iron',.8,1.04,.193,3720,.006);
const cleave=low('cut2',.89,.93,.206,3570);
const body=high('tide',1.71,1.31,.214,247,.091,.115);
const incoming=high('dash',1.35,1.13,.172,226,.042);
const lift={...high('launch',1.33,1.11,.17,957,.061,.101),sampleOffset:.18};
const swept=high('dash',1.48,1.28,.183,307,.06);
const whiffs=[swept,lift,body];
const gusts=[.497,.785,.618,1.038],eddies=[.061,.172,.284,.098],colour=[1,1.18,.91,1.07];

// Crop different tufts of the existing river recording, with the crest
// just ahead of the first blade contact. A miss carries no steel or thunk.
function wind(n,g,variant){
  // Enemy swings can arrive while the player's blade is also moving.
  // Only the centred attack and miss events belong to the player's hand.
  if(!g||n.pan!==0)return incoming;
  const key=g.key;
  if(n.vol===.42&&(key==='wheel'||key==='flurry'))return whiffs[(g.beat-1)%3]||swept;
  if(n.vol!==.512&&n.vol!==.401)return incoming;
  if(key==='dive'||key==='quake'||key==='execute'||key==='cleave')return body;
  if(key==='lift'||key==='return')return g.slip?swept:lift;
  const back=key==='draw',strong=n.clip==='air2',i=variant%4;
  const peak=Math.min(.132,(g.beats?.[0]??.09)*.76/(g.scale||1));
  const tail=peak+(strong?.121:back?.1:.083);
  const gust=back||i===2;
  return {sample:gust?'swell':'breach',gain:gust?3.47:strong?4.75:3.82,
    tune:strong?1.42:back?1.84:1.61,filter:'bandpass',
    hz:(strong?930:back?2050:1390)*colour[i],
    sampleOffset:(gust?gusts:eddies)[i],rise:peak,tail,release:tail-peak-.004};
}

function take(n,g,variant){
  switch(n.clip){
    case 'air0':case 'air1':case 'air2':return wind(n,g,variant);
    case 'finish':
      if(g?.key==='cleave')return cleave;
      if(g?.key==='wheel')return turn;
      if(g?.key==='flurry')return alternate.finish;
      break;
    case 'glide':return g?.beat===2&&(g.key==='wheel'||g.key==='flurry')?second:first;
    // Only shorten the optional material taps / answer echoes. Preserve
    // actual blocked damage and unrelated bell and pickup interactions.
    case 'plate':return n.delay===.023?edge:contacts.plate;
    case 'pipe':return n.delay===.092?echo:contacts.pipe;
    case 'bell':return n.delay===.139?peal:null;
    case 'note':return n.delay===.52?chip:null;
  }
  return variant%2&&alternate[n.clip]||contacts[n.clip];
}

export function bladeFoley(s,n,heard){
  if(!s.spring||n.sample||n.tail)return n;
  const g=s.p?.swing;
  if(!s.fight&&!(g&&/^air[012]$/.test(n.clip))&&!(s.p?.dodge&&n.clip==='dash'))return n;
  const q=take(n,g,heard[n.clip]||0);
  if(!q)return n;
  const {gain,tune,...cut}=q;
  return {...n,...cut,pitch:n.pitch*tune,vol:n.vol*gain};
}
