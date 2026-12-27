import {die,martenLeaf} from '../tide/woodcut.js';
import {springBeat} from './spring-beat.js';

const {PI,min,max,sin}=Math;
const ink='#11202c',dark='#162f3c',jade='#397071',frost='#a4cbb7',
  paper='#fff0cb',warm='#e8b15c',copper='#bb5333',deep='#14222c';
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};

// The press lets the player compare the two impressions before committing.
// After the choice the illustration follows the actual address, never focus.
export function postPlate(s,leaf,hover){
  if(!s.spring)return null;
  if(leaf.scene==='print'&&leaf.id==='Registry'){
    const index=hover?.startsWith('#')?Number(hover.slice(1)):s.panel?.index;
    return s.panel?.items?.[index]?.key==='docket/return'?'return':'archive';
  }
  const key=s.tide?.chronicle?.paperHome;
  if(key!=='archive'&&key!=='return')return null;
  if(leaf.scene==='hang'&&leaf.id==='NameEaves')return key;
  if(leaf.scene==='answer'&&leaf.id===(key==='archive'?'Aurora':'Dewfall'))return key;
  return null;
}

// Cache only static cut lines in die(). Travel and opening are transforms
// so neither the time nor the window scale creates more Path2D objects.
function blossom({set,path:p,dot},complete){
  for(let i=0;i<(complete?7:6);i++){
    set(0,0,1,i*2*PI/7-.76,()=>{
      p('M0 2C-4-3-13-14-7-20Q-3-24 0-20Q6-24 9-18C12-12 6-3 0 2Z',
        i===6?'#fff':paper,'#88442e',1.42);
      p('M0 0Q-6-7-6-16L-1-9L1-15L1-7L5-11L4-6Z','#e2a367');
      p('M-4-3L-2-9L1-1L3-5L3-1Z',copper);
    });
  }
  dot(0,0,5.1,'#a23b25');dot(.3,-.6,3.7,warm);dot(-.4,-1.3,1.9,paper);
}
function printPaw({path:p,dot,set},colour){
  p('M-12 2Q-4-8-1-6Q5-7 13 3C16 9 11 15 5 12Q0 10-6 13C-13 14-17 9-12 2Z',colour);
  for(const [x,y,a] of [[-15,-6,-.47],[-6,-14,-.23],[5,-14,.17],[14,-7,.47]])
    set(x,y,1,a,()=>dot(0,0,4.2,colour,1.35));
}

function ridges({path:p,dot},tree){
  dot(0,0,129,tree?'#e3a153':'#76a8a1');
  dot(tree?27:-25,-55,55,tree?'#ffdf94':'#d4e4c4');
  dot(tree?27:-25,-55,49,paper);
  p('M-129-59L-77-48L-101-45L-50-44L-25-39L-117-39ZM28-79L72-81L58-85L129-89L129-76Z',paper);
  p('M-132-20L-76-57L-64-44L-46-42L-23-17L-7-28L17-6L49-38L65-45L68-53L97-79L133-42V51H-134Z',
    tree?'#ba7043':'#568d87');
  p('M-117-17L-77-56L-83-31L-71-37L-85-17L-48-28L-22-11L12 4L56-29L73-50L65-23L98-43L125-32L131 51H-133Z',jade);
  p('M-137-4L-115-23L-105-19L-83-26L-68-9L-36-6L-49-2L-22 5L31-1L54-12L89-17L114-44L139-51L130 40H-132Z','#264955');
  p('M-130 7Q-90 12-51 7L-23 13L-52 14Q10 17 57 6L48 11L131 3L133 131H-130Z',dark);
  p('M-107 13L-61 15L-77 18L35 18L-22 25L1 29L-39 34L-29 41L62 34L35 47L95 39L125 44L80 54L138 62L129 139H-137Z',jade);
  p('M-101 24L-60 24L-73 26ZM8 23L67 18L45 23ZM31 30L89 25L64 29ZM-80 47L-39 45L-48 49Z',frost);
}
function bough(pen,answer,k){
  const {path:p,set}=pen;
  p('M-146 73L-80 45C-93 17-84-6-66-25C-47-45-43-52-61-67Q-74-79-108-80L-126-94Q-83-92-66-87L-78-111L-91-123L-74-116L-55-90Q-43-71-26-73Q-2-84 6-112L6-96L22-102L3-88Q-3-74-24-64Q-40-60-37-49C-36-29-48-25-43-16Q-28 1 10-20Q24-30 37-31L76-30L96-46L83-29L118-37L95-25L45-25Q26-23 9-10Q-22 13-51 4Q-61 43-32 48L19 62L54 86L15 72L-32 68Z',ink);
  p('M-86 49Q-98-1-62-31Q-32-54-57-74Q-68-84-89-84Q-62-85-51-76C-6-50-61-27-70-2Q-83 35-42 51L-21 65Z','#804734');
  p('M-104 66C-83 48-88 25-84 9Q-83-4-67-23Q-83 8-72 26Q-65 41-34 58Q-76 46-82 27Q-84 58-104 66ZM-43-64Q-21-68-9-78Q-11-71-35-60Z',warm);
  p('M-75 40Q-58 55-34 60L-4 63M-63 23Q-78-5-50-28M-59-15Q-51 2-28 4M-36-53C-30-34-59-24-46-12Q-25 4 10-17Q27-31 54-27M-57-79L-66-96',null,'#db9651',1.9);
  p('M-44-11Q-14-10-15-42L-10-55L-11-34L8-47L-2-35L-11-29L-14-15Q2-18 16-39L16-31L51-60L52-75L56-64L78-75L54-57L51-46L74-50L45-41L38-30L32-28L43-48L12-24L6-18Q-17 1-44-11Z',deep);
  p('M-94 48Q-61 30-34 53L-14 60L19 60L56 83L93 79L118 86L132 141H-139L-144 61Z',ink);
  p('M-99 62L-74 54L-58 54L-76 57L-49 56L-13 71L-29 69L-9 80L-75 69L-61 76L-100 71ZM-70 92L-45 96L-58 101L9 113L-61 109Z',jade);
  p('M-90 49L-59 46L-27 58L-50 54L-37 59L-69 51Z',warm);
  set(54,-59,.49,-.4,()=>blossom(pen,true));
  set(-14,-43,.31,.52,()=>blossom(pen,true));
  set(70,-30,.44,.17,()=>blossom(pen,true));
  set(27,-19,answer?1.33+.18*k:1.12,.17,()=>blossom(pen,answer));
  if(!answer)set(3,4,.76,.33,()=>p('M-6-9L3-12L6-2L1 8L-4 3Z','#fffbea',warm,1.5));
}
function wheel(pen){
  const {dot,set,path:p}=pen;
  p('M-140 32L-115-21L-117-41L-107-40L-102-11L-62 2L-58 23L-84 37Z',ink);
  set(-74,-19,1,0,()=>{
    dot(0,0,57,ink);dot(0,0,52,'#804635');dot(0,0,48,'#e1a359');
    dot(0,0,46,dark);dot(0,0,43,'#548985');
    for(let i=0;i<12;i++)set(0,0,1,i*PI/6,()=>{
      p('M-4-54L-3 2L5 3L3-51L10-56L9-60L-9-56L-10-51Z',ink);
      p('M-2-48L-1-4L2-12L0-50ZM-8-55L7-58L5-55Z',warm);
    });
    dot(0,0,14,ink);dot(0,0,10,'#a65632');dot(0,0,6,warm);dot(1,2,4,ink);
  });
  p('M-130 7L-116 10L-103 28L-98 18L-96 29L-79 21L-82 31L-55 33L-81 36L-60 39L-115 42Z',frost);
  p('M-110 19L-115 9L-105 17ZM-107 30Q-104 25-97 33L-82 30L-83 35L-55 34L-65 36L-47 37L-92 37Z',paper);
  p('M76-117L68-96L71-57L75-74L77-117L89-87L79-54L83-17L85-51L96-95L107-48L104-19L91 3L107-14L121-62L115-18L123-41L139-87L110-131Z',dark);
  p('M86-70L86-45L78-36L76-51ZM93-35L96-18L84-10ZM77-79L73-60L69-52Z',jade);
  p('M-129 73L-84 55L-92 66L-36 60L-53 68L-16 73L27 68L64 55L107 50L134 46V141H-135Z',ink);
  p('M-109 81Q-81 68-33 74L-63 78L-4 90ZM19 80L70 61L61 69L88 63L65 78Z',jade);
}
// The brush is cut from the tip upward. The same ferrule and white tuft
// hang over the unpainted channel, then lie on the near bank.
function riverBrush({path:p},held){
  if(held){
    p('M-67-153L21-151L33-112L28-91L-2-84L-34-97Z',dark,ink,3);
    p('M-62-141L-20-126L-44-138L-31-101L-15-91L-26-95Z',frost);
    p('M-32-98L-4-87L26-93L29-102L19-96L-4-92Z',warm);
    p('M-14-100Q-30-112-17-123L6-131L21-114L14-99Z',paper,ink,2);
  }else p('M-15-45L-15-32C-14-14-6-18 0 5C3-7 24-30 13-46Z',frost);
  p('M-8-203L9-203L10-69L13-49L-13-49L-10-70Z','#894832',ink,3.2);
  p('M-6-201L1-201L-1-81L6-91L2-64L-8-60Z','#d38b4f');
  p('M-6-185L-4-200L-5-85L-7-77ZM-7-79L10-82L10-77L-8-75Z',warm);
  p('M-10-75L11-77L11-73L-10-71Z',ink);
  p('M-11-47C-21-26-2-15 0 0C5-13 22-28 11-47Z',paper,ink,3);
  p('M-10-44L-1-38L-10-40L-7-26L-4-37L2-26L7-40L12-33L10-45Z','#d4b584');
  p('M-14-34L-9-28L-7-32L-2-29L2-35L4-31L9-37L14-35Q14-25 9-19L10-23L0 1C-2-15-13-19-14-34Z',ink);
  p('M-10-28L-3-20L-3-24L0-13ZM5-27L11-34L6-23L2-18Z','#547b7e');
  p('M-13-68Q0-65 13-68L14-45Q0-41-14-45Z',warm,ink,2.4);
  p('M-13-64L13-64L13-49Q0-46-13-49Z','#9f3525');
  p('M-12-63L8-62L-12-57ZM-8-55L10-60L-1-50L-10-50Z','#f56536');
  p('M-14-56L14-62L12-59L-14-53Z',ink);
  p('M-9-67L3-66L-7-65ZM-9-46L-4-48L-2-45Z',paper);
  if(held){
    p('M15-124Q29-114 15-97Q10-92-6-96Q-12-99-7-103Q-14-106-9-111Q-12-116-6-119Z',paper,ink,2.5);
    p('M-7-111L13-115L5-111ZM-6-103L11-107L4-103ZM13-100L19-114L19-105L13-97L-4-97Z','#ad865f');
  }
}

// Like the folded model, only the letter already handed over can occupy
// the port side. Keep starboard completely clear until the live paw lands.
function letterBoat({path:p,dot,set},home){
  p('M0-54L36-14Q63 48 0 88Q-58 54-35-12Z',paper,ink,3.5);
  p('M-34-12L0-52L35-12Z',copper);
  p('M0-52L35-12L0-13Z','#ee713e');
  p('M0-52L10-41L0-13L-6-45Z',warm);
  p('M-29-4L29-9Q57 43 0 79Q-51 50-29-4Z',dark,ink,1.9);
  p('M-30 9L-20 23L-25 25L-15 51L-3 22L-6 62L22 46L31 19L34 38L17 66L0 79L-27 54L-36 24Z',jade);
  p('M3 18L8 19L0 61L-3 62ZM14 18L17 20L11 34Z',frost);
  p('M-35 43L-9 35L-1 77L8 46L29 49L0 85Z','#88a999',ink,1.84);
  p('M-33 44L-9 35L-12 43L0 84ZM8 46L29 49L12 53L0 84Z',paper);
  p('M-10 40L-15 51L-1 79ZM-4 76L7 52L5 68Z','#c59559');
  p('M-36-12L46-15L46 12L-20 15L-42 4Z','#d2a266',ink,2.8);
  p('M-35-12L46-15L46 9L-20 12L-42 1Z',paper,ink,1.45);
  p('M-36-11L-15-12L-42 1Z','#bc8653');
  p('M-36-12L-15-12L-37-2Z',warm);
  p('M20-6L20-9L24-9M35-9L40-9L40-6M40 1L40 5L35 5M24 5L20 5L20 2',null,'#cd9454',1.3);
  if(home==='return'){
    set(0,0,1,-.25,()=>{
      dot(0,2,6.5,'#b33323',.68);
      for(let i=-2;i<=2;i++)set(0,1,1,i*.63,()=>dot(0,-8.4,1.93,'#b33323',1.37));
    });
  }else if(home==='archive'){
    for(let i=0;i<7;i++)set(-1,-1,1,i*2*PI/7,()=>{
      p('M0 0Q-8-5-3-11L0-14L4-11Q6-4 0 0Z',frost,dark,1.17);
      p('M0-1L-2-11L0-13L3-9Z','#ffffec');
    });
    dot(-1,-1,3.2,ink);dot(-1,-1,2,warm);
  }
}

function riverPrint(pen,home,after,t){
  const {path:p,set,dot}=pen;
  ridges(pen,after);
  // An uncut strip of paper runs from the saddle to the empty print.
  p('M10-16L19-15L14-13L33-10L21-9C53-6 61 0 34 5L52 5Q25 10 23 17L57 14L45 20C132 4 149 46 74 53L109 56Q56 60 26 75L-21 96L-60 77L-11 51L-65 55L-36 47L-78 47Q-59 37-9 32C-35 19-7 8 17 4L3 3L31-3L7-7L19-9L0-12Z',after?'#f2bd69':'#b3d1b4');
  p('M16-11Q62-5 27 4L34 4Q8 10 7 24L25 21L13 30Q52 16 86 24L65 25L93 31L40 32L68 35L-2 52L-36 46L1 41L-22 39L2 33Q-23 13 19 5L10 4Q63-4 16-11Z',paper);
  p('M-129 50L-71 62L-94 64L-62 72L-32 68L11 81L85 53L66 65L131 47L132 138H-136Z',ink);
  p('M-98 69L-48 77L-81 78ZM-47 90L9 85L-10 89L36 92L18 95ZM48 64L104 47L79 60ZM-73 101L-32 104L32 101L-15 112Z',jade);
  p('M62-25L81-47L74-46L91-64L83-63L105-93L111-63L130-47L111-55L127-27L91-40Z',dark);
  p('M69-31L94-57L88-46L108-66L104-58L118-47L103-52L96-48L101-42L90-45ZM89-65L103-87L98-74L104-73Z',jade);
  p('M42-35L87-35L68-32L116-29L50-28L80-30ZM-96-8L-61-10L-78-7L-53-6L-75-4Z',frost);
  p('M-87-38L-98-22L-87-30L-93-19L-104-15ZM-75-49L-69-43L-49-40L-65-38L-54-31L-70-36ZM33-22L51-39L41-23L63-42L53-27Z','#6ba598');
  p('M48-55Q52-60 57-56Q60-62 68-63Q60-59 58-52Q55-56 48-55ZM31-52Q35-55 39-53L46-56L39-50Z',dark);
  if(after){
    p('M-83 26Q-103 55-56 59Q-96 49-83 26ZM41 5Q72 20 31 39Q58 21 41 5Z',paper);
    set(-9,-11,1.18,.24,()=>letterBoat(pen,home));
    p('M-128 65L-80 58L-47 66L-24 80L10 83L48 95L99 88L91 135H-132Z',deep);
    p('M-93 68L-71 61L-40 72L-64 68ZM-53 101L28 102L15 104L37 108L-5 107Z',jade);
    p('M-20 94L-13 70L-8 65L-2 77L9 66L16 96Z',jade,ink,2);
    set(69,90,.91,-1.46,()=>riverBrush(pen,false));
    p('M-21 97L-11 82L-4 90L7 80L15 97Z',frost,ink,2);
    p('M-19 96L-10 89L-5 92L6 84L3 97Z',jade);
  }else{
    p('M-55 63Q-83 87-28 98Q-93 92-55 63ZM25 52Q66 72 5 95Q55 70 25 52ZM-34 107Q-17 113 17 101Q-9 117-34 107Z',frost);
    set(-9,41,.72,.16,()=>letterBoat(pen,home));
    const lift=4*ease(t*1.44);
    set(19,-3-lift,1,-.57,()=>riverBrush(pen,true));
    dot(19,2-lift,1.85,ink,1.45);
  }
}

export function springPostPrint(d,s,leaf,t,hover){
  const after=leaf.scene==='recognition';
  const river=s.spring&&leaf.id==='Landscape'&&(after||
    leaf.scene==='ward'&&s.panel?.items?.some(item=>item.key==='contest'));
  const route=postPlate(s,leaf,hover);
  if(!route&&!river)return false;
  const c=d.c,pen=die(c),{path:p,set}=pen;
  const tree=route==='archive',answer=leaf.scene==='answer',hung=leaf.scene==='hang';
  const k=ease(t*1.75);
  set(0,-7,1,0,()=>{
    c.beginPath();c.arc(0,0,125.8,0,2*PI);c.clip();
    if(river)return riverPrint(pen,s.tide?.arc?.scroll?.home??s.tide?.chronicle?.paperHanded,after,t);
    ridges(pen,tree);
    if(tree)bough(pen,answer,k);else wheel(pen);
    const child=()=>martenLeaf(d,'Rest',springBeat(null,0,true));
    if(tree){
      set(14,42,.49,-.097,child,-1);
    }else{
      c.save();c.globalAlpha*=.41;c.translate(0,51);c.scale(1,-.71);
      set(26,20,.48,.037,child,-1);c.restore();
      set(32,-8,.57,-.095,child,-1);
      p('M-43 36Q0 32 38 36L11 39L-38 37ZM49 40L100 34L77 40ZM-19 48L45 44L1 49Z',frost);
      set(-20,53,.59,-.18,()=>printPaw(pen,paper));
      if(answer){
        set(19,58-.9*k,.64,3.21,()=>printPaw(pen,warm));
        set(-2,51,.57+.18*k,.41,()=>blossom(pen,true));
      }
    }
    // A narrow lower register connects the print to the letter in the yard.
    p('M-99 92Q-56 103-26 93L8 90L38 95L62 89L107 93L73 129H-93Z',dark);
    p('M-69 99L-16 94L14 96L0 97L51 98L-24 102Z',jade);
    set(tree?-55:68,tree?72:65,.76,tree?-.2:.09,()=>{
      p('M-22-21L20-22L22 17L18 21L-20 22Z',paper,copper,2.8);
      p('M-17-15L-17 17L14 17M17 11L17-16L-8-16',null,copper,1.5);
      set(0,1,.78,.03,()=>printPaw(pen,'#bd3d27'));
    });
    if(hung){
      p('M-128-94Q-10-70 129-98',null,ink,6);
      p('M-128-96Q-10-72 129-100',null,warm,2);
      set(8,-85,1,.1,()=>{
        p('M-8-17L8-18L6 14L-9 12Z',warm,ink,2);
        p('M-5-16L1-16L0 7L-6 11Z',paper);
        p('M-9 7L-10 1L10-3L9 4Z',copper,ink,1.4);
        p('M4 4Q19 8 36 32L21 27L21 34Z',copper);
      });
    }
    for(const [x,y,a] of [[-4,-89,.31],[97,-15,1.75],[-69,24,-.63],[40,10,.83]])
      set(x,y+2*sin(t*1.1+a),.7,a,()=>p('M-8 0Q-4-8 7-3Q5 3-8 0Z',paper));
  });
  return true;
}
