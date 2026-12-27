import {carpentry,frame,stain} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';

const {sin,cos,PI,hypot,sqrt}=Math;
const walnut='433831',heart='614a39',edge='957653',iron='334040',soot='302e2b';

// The old print shop is down to one wall, a sliding paper light and the
// ends of a few joists. The open half faces the press across the water.
export function paperWindow(b){
  const {beam,face,lathe}=carpentry(b),at=frame(-.095,0,-15.75,-.067);
  const bar=(a,d,w,h,c)=>beam(at(...a),at(...d),w,h,c);
  const rail=(l,r,y,z,w,h,c)=>bar([l,y,z],[r,y,z],w,h,c);
  const stile=(x,z,bottom,top,w,d,c)=>bar([x,bottom,z],[x,top,z],w,d,c);
  // Keep the normals of the leaning print and its carved relief facing
  // out of the block even where a tool cut slopes down towards the river.
  const skin=(row,c,k=1)=>b.facet(row,stain(c),false,0,k);
  const kit={at,beam,face,lathe,bar,rail,stile,skin};
  footing(face);
  landing(kit);
  wall(kit);
  brackets(kit);
  paperLight(kit);
  blocks(kit);
  press(kit);
  dryingBlock(kit);
}

// Surveyed in the island frame, not along the skew deck. A single seam
// of slate takes all three front joists. The toe recedes below the gap
// between the two outcrops so the visible sill never reads as a crossing.
function footing(face){
  const sea=ebbEstuarySurface;
  const bed=[
    // x, bearing height, broken edge, wet toe, lateral shear
    [-2.38,-.24,-14.25,-13.86,.032],[-2.18,-.16,-14.02,-13.53,.077],
    [-1.69,-.22,-13.89,-13.31,.094],[-1.16,-.19,-13.96,-13.22,-.083],
    [-.78,-.25,-13.97,-13.41,-.122],[-.51,-.27,-14.12,-13.54,.063],
    [-.195,-.177,-14.07,-13.66,.039],[.083,-.185,-14.103,-13.728,-.062],
    [.38,-.32,-14.19,-13.82,.12],[.84,-.256,-14.16,-13.564,.088],
    [1.35,-.228,-14.083,-13.29,-.129],[1.77,-.19,-14.16,-13.37,-.054],
    [2.076,-.204,-14.18,-13.54,.064],[2.29,-.23,-14.25,-13.85,-.024]
  ];
  const colours=['283d40','374643','4a5851','5f6b5d','3a504e','304442',
    '516556','47645f','3c5a56','27434a'];
  let prev;
  bed.forEach(([x,h,r,t,s],i)=>{
    const row=[[x,-1.21,-14.63],[x,h-.154,-14.63],[x,h,-14.478],
      [x+s,h-.026,r],[x+s*.719,h-.14,r+.103],[x+s*.74,h-.27,r+.076],
      [x+s*.51,h-.302,r+.041],[x,h-.365,t-.111],[x+s,sea+.206,t],
      [x+s*.78,sea+.052,t+.037],[x,-1.21,t+.073]];
    const k=.914+.093*cos(i*.96);
    if(prev)for(let j=0;j<colours.length;j++){
      face([prev[j],prev[j+1],row[j+1],row[j]],colours[j],0,k);
    }
    if(i===0||i===bed.length-1){
      const centre=[x,-.858,-14.366];
      for(let j=1;j<row.length;j++)face([centre,row[j-1],row[j]],'354c4a');
      face([centre,row.at(-1),row[0]],'263f41');
    }
    prev=row;
  });

  // Split along the grain, then bevel only the exposed shoulder. Tops
  // tip towards the water. The pale edge thins out on the soaked side.
  function slab(rim,h,fall,tilt,c,moss=[]){
    const mean=j=>rim.reduce((sum,p)=>sum+p[j],0)/rim.length;
    const x=mean(0),z=mean(1),ridge=[x,h+.027,z];
    const top=(u,v)=>h+(u-x)*tilt-(v-z)*fall;
    const layers=rim.map(([u,v],i)=>{
      const q=.82+.079*sin(i*2.43),a=x+q*(u-x),b=z+q*(v-z),y=top(u,v);
      return [[x+(u-x)*.94,-1.21,z+(v-z)*.924],[u,sea+.071,v],
        [u,y-.181+.043*cos(i*2.74),v],[x+(u-x)*.975,y-.086,z+(v-z)*.975],[a,top(a,b),b]];
    });
    for(let i=0;i<layers.length;i++){
      const a=layers[i],b=layers[(i+1)%layers.length],k=.943+.065*sin(i*1.716);
      for(const [j,hue] of ['253e43','425a58','526660','71806d'].entries()){
        face([a[j],b[j],b[j+1],a[j+1]],hue,0,k);
      }
      face([ridge,a[4],b[4]],c,0,k);
      // Follow the upper planes rather than projecting loose flecks on
      // the stone. Moss only catches on lips facing the stream.
      if(moss.includes(i)){
        const spot=(t,r)=>ridge.map((p,j)=>p*(1-r)+r*(a[4][j]*(1-t)+b[4][j]*t)+(j===1?.006:0));
        face([spot(.018,.864),spot(.14,.648),spot(.59,.732),spot(.89,.988),spot(.32,.958)],'718250');
        face([spot(.228,.608),spot(.498,.477),spot(.765,.612),spot(.481,.587)],'8a9260');
      }
    }
  }
  slab([[-2.318,-14.24],[-1.876,-14.33],[-1.202,-14.184],[-.682,-13.899],
    [-.876,-13.615],[-1.535,-13.46],[-2.178,-13.656]],-.096,.174,.073,'73816d',[4,5]);
  slab([[-1.874,-13.624],[-1.288,-13.752],[-.628,-13.522],[-.757,-13.195],
    [-1.193,-13.003],[-1.696,-13.19]],-.354,.258,-.157,'566d61');
  slab([[-.91,-13.899],[-.554,-14.018],[-.211,-13.691],[-.368,-13.493],
    [-.802,-13.417]],-.241,.263,-.117,'65755e');
  slab([[.584,-14.225],[1.622,-14.339],[2.238,-14.17],[2.253,-13.813],
    [2.038,-13.592],[1.663,-13.458],[.927,-13.609]],-.185,.132,.103,'677871',[4]);
  slab([[1.243,-13.607],[1.869,-13.763],[2.167,-13.416],[2.046,-13.189],
    [1.637,-13.072],[1.462,-13.113]],-.409,.156,.103,'4f6861');
}

function landing({at,lathe,bar,rail,face}){
  // The tide darkens the piles on a level line, independently of the
  // differing lengths of the cantilevered planks above them.
  for(const [x,z,r] of [[-2.29,-.96,.202],[-2.29,1.06,.185],[-.11,1.16,.153],
    [.32,-.99,.174],[2.24,1.28,.211],[2.24,-1.04,.19],[3.46,.64,.136]]){
    lathe((u,y,v)=>at(x+u,y,z+v),[[-1.21,r],[-.95,r*1.05,'253a39'],
      [-.8,r*1.02,'394a42'],[-.41,r*.97,'504a3c'],[-.405,r*1.075,iron],
      [-.314,r*1.075,'47524e'],[-.308,r*.96,iron],[-.105,r,walnut]],8);
  }
  for(const [x,end] of [[-2.29,1.55],[-.11,1.82],[2.24,1.93],[3.46,1.25]]){
    bar([x,-.151,-1.4],[x,-.151,end],.215,.243,'443b32');
    bar([x,-.74,end-.92],[x,-.205,end-.11],.143,.154,'595143');
  }
  rail(-2.61,3.7,-.29,-.98,.21,.199,soot);
  rail(-2.58,2.62,-.29,1.17,.19,.198,walnut);
  const cuts=[[-2.58,3.64],[-2.65,3.79],[-2.68,3.72],[-2.69,3.85],[-2.6,3.8],
    [-2.73,3.87],[-2.68,3.72],[-2.69,3.84],[-2.6,3.78],[-2.51,3.68],[-.42,2.65]];
  cuts.forEach(([a,d],i)=>{
    const z=-1.233+i*.294,y=.048+.005*sin(5*i);
    rail(a,d,y,z,.285,.144,['635445','715b45','594b3e','77634e'][i%4]);
    // Sun-bleached fibres taper off before the end of the split.
    if(i>5)for(const [x,s] of [[a,1],[d,-1]]){
      const v=z+.077*sin(i*3.1+s),h=y+.075;
      face([at(x,h,v),at(x+.64*s,h,v+.022),at(x+(1.09+.23*cos(i))*s,h,v-.018),
        at(x+.35*s,h,v-.018)],i%2?'958067':'4b4136');
    }
  });
}

function wall({at,face,bar,rail,stile}){
  // A lower return at the east end supports the leaning drying board.
  // The darker rear lining only closes the pigeonholes, leaving air above.
  for(let i=0;i<8;i++){
    const x=.03+i*.294;
    stile(x,-.97,.124,2.63+.033*sin(i*1.8),.289,.098,i%2?'3b3730':'42382e');
  }
  for(const [x,z,top,w] of [[-2.42,-.09,3.31,.225],[-.056,-.095,3.69,.238],
    [2.33,-.09,3.15,.19],[3.53,-.12,1.94,.166],[2.32,-.969,2.93,.158],[-.07,-.968,2.87,.166]]){
    stile(x,z,.12,top,w,w*1.11,walnut);
    stile(x,z,.128,.31,w+.054,w*1.11+.055,iron);
    stile(x,z,top-.22,top-.133,w+.025,w*1.11+.026,'44504c');
    rail(x-.4*w,x+.4*w,top-.001,z,w*.9,.013,'927253');
    if(z>-.3){
      const v=z+w*.555+.004;
      face([at(x-.28*w,.35,v),at(x-.13*w,top-.33,v),at(x-.23*w,top-.65,v)],heart);
      bar([x,.96,-.08],[x,.16,-1.057],w*.52,.148,'534133');
    }
  }
  rail(-2.62,2.56,.431,-.09,.249,.188,'5e4836');
  rail(-2.59,2.53,.674,.015,.362,.155,heart);
  rail(-2.54,2.47,.768,.15,.092,.042,edge);
  rail(2.27,3.77,1.55,-.14,.197,.18,heart);
  rail(2.27,3.7,.516,-.14,.176,.153,walnut);
  for(const x of [-.066,2.32]){
    bar([x,2.756,-1.152],[x,2.756,.429],.17,.172,heart);
    bar([x,2.25,-.956],[x,2.754,-.46],.126,.11,walnut);
  }
  // The lintel steps down by a full tenon on the open side. Its scarfed
  // ends are deliberately unequal, with the heavier shoulder over the light.
  for(const [a,d,h] of [[-2.682,.156,3.207],[-.17,2.646,2.944]]){
    rail(a,d,h,-.102,.311,.209,walnut);
    rail(a+.041,d-.061,h+.113,-.113,.348,.058,'866246');
    rail(a+.128,d-.18,h-.116,-.04,.233,.045,'946847');
    for(const side of [-1,1]){
      const x=side===1?a:d;
      face([at(x,h-.052,.058),at(x+side*.763,h-.061,.058),
        at(x+side*1.115,h-.018,.058),at(x+side*.373,h-.036,.058)],'594537');
      face([at(x+side*.067,h+.145,-.196),at(x+side*.751,h+.145,-.13),
        at(x+side*1.091,h+.145,-.149),at(x+side*.438,h+.145,-.192)],'684d3b');
    }
    for(const [x,s] of [[a+.264,1],[d-.315,-1]]){
      bar([x,h-.493,-.096],[x+s*.467,h-.075,-.096],.129,.11,heart);
      rail(x-.069,x+.069,h,.074,.069,.094,'a17852');
      stile(x,.111,h-.067,h+.057,.032,.024,iron);
    }
  }
}

function brackets({at,bar,rail,stile,skin}){
  // Hollow carved knees under the projecting sill. The return steps
  // around the joint, with end grain exposed where a tenon comes through.
  for(const x of [-2.418,-.056,2.326]){
    const section=[[-.056,.175],[.031,.175],[.056,.299],[.086,.362],[.148,.402],
      [.201,.419],[.275,.427],[.293,.508],[.216,.524],[.216,.592],[-.056,.612]];
    for(let i=1;i<section.length;i++){
      const [v,h]=section[i-1],[z,t]=section[i];
      skin([at(x-.095,h,v),at(x+.095,h,v),at(x+.095,t,z),at(x-.095,t,z)],
        ['4e3c33','634d40','704f38','8b6947'][i%4]);
      for(const s of [-1,1]){
        const u=x+s*.095;
        const side=[at(u,h,v),at(u,t,z),at(u,.541,-.038)];
        skin(s===1?side:side.reverse(),heart);
      }
    }
    rail(x-.126,x+.126,.615,.128,.211,.074,'806449');
  }
  // Two different sizes of stopped mortise along the slide. The small
  // rebates are visible from the path above as well as from the yard.
  for(const [x,s] of [[-2.424,1],[-.056,-1]]){
    const u=x+s*.065;
    for(const [h,z,length,depth,c] of [[3.273,-.033,.409,.404,'493a32'],
      [3.196,.008,.315,.423,'72553d'],[3.12,.019,.185,.342,'594236']]){
      rail(u-length*.5,u+length*.5,h,z,depth,.071,c);
    }
    bar([x,2.848,.07],[x,3.161,.246],.086,.108,heart);
    for(const y of [1.056,2.742]){
      stile(x,.039,y-.104,y+.104,.143,.035,iron);
      rail(x-.045,x+.045,y,.061,.023,.044,'977352');
    }
  }
}

// Each relief is drawn in its own tangent plane. A branching cut in the
// block and the paler silhouette in the paper use the same plum bough.
function bough(skin,map,stem,leaf){
  const stroke=(points,c)=>{
    const path=points.map(([x,y,r],i)=>{
      const p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)];
      const dx=q[0]-p[0],dy=q[1]-p[1],t=r/hypot(dx,dy);
      return [map(x+dy*t,y-dx*t),map(x-dy*t,y+dx*t)];
    });
    for(let i=1;i<path.length;i++)skin([path[i-1][0],path[i][0],path[i][1],path[i-1][1]],c);
  };
  stroke([[-.575,-.776,.093],[-.394,-.596,.071],[-.29,-.47,.062],[-.291,-.37,.056],
    [-.19,-.14,.046],[.047,-.046,.041],[.18,.065,.034],[.229,.233,.023],
    [.293,.30,.02],[.55,.43,.006]],stem);
  stroke([[-.207,-.16,.031],[-.39,.07,.025],[-.348,.26,.019],[-.33,.38,.016],[-.52,.56,.004]],stem);
  stroke([[.149,.055,.023],[.427,.022,.018],[.61,.151,.006]],stem);
  stroke([[-.335,.37,.015],[-.13,.5,.012],[-.12,.7,.004]],stem);
  stroke([[.259,.266,.013],[.156,.459,.005]],stem);
  stroke([[-.297,-.405,.025],[-.126,-.36,.02],[.041,-.203,.013],[.358,-.199,.005]],stem);
  stroke([[-.363,.15,.018],[-.581,.263,.012],[-.721,.222,.005]],stem);
  stroke([[.152,.056,.018],[.132,.218,.01],[.039,.306,.004]],stem);
  for(const [x,y,a,r] of [[-.51,.55,2.88,.202],[-.52,.55,1.54,.146],[-.13,.63,.65,.177],
    [-.13,.54,2.55,.148],[.32,.316,1.29,.247],[.534,.425,.39,.194],[.55,.425,-.4,.146],
    [.166,.45,1.94,.157],[.526,.091,-.21,.229],[.43,.028,-.97,.153],[-.377,.105,2.84,.24],
    [-.559,.252,1.97,.144],[-.65,.24,-2.03,.175],[.038,.293,2.27,.159],[.048,.312,1.44,.114],
    [.334,-.187,-.209,.269],[.264,-.204,-1.068,.219],[-.113,-.362,-.87,.175]]){
    const p=(u,v)=>map(x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a)));
    skin([p(0,0),p(.34,-.21),p(.74,-.162),p(1,-.095),p(.57,.099),p(.313,.113)],leaf);
  }
}

function paperLight({at,rail,stile,face,skin}){
  const x=-1.229,y=1.921,r=.908;
  // Paper is let in behind the round muntin. The outer fret stops at
  // the circle rather than drawing another grid across the central print.
  const point=(u,h,v)=>at(x+u,y+h,v);
  for(const [l,d,c] of [[-1.026,-.294,'c7bea1'],[-.294,.397,'d2c7a8'],[.397,1.027,'cabfa2']]){
    face([point(l,-1.092,-.062),point(d,-1.092,-.062),point(d,1.084,-.062),point(l,1.084,-.062)],c);
  }
  // The horizontal tide line left by a second wash breaks across a
  // seam, just below the bough. Its ends disappear into the wooden lip.
  const bank=[[-.855,-.134,-.205],[-.6,-.233,-.302],[-.341,-.298,-.393],
    [-.09,-.392,-.443],[.248,-.474,-.617],[.418,-.419,-.552],[.626,-.316,-.391],[.806,-.302,-.341]];
  for(let i=1;i<bank.length;i++){
    const [x,h,l]=bank[i-1],[u,t,b]=bank[i];
    skin([point(x,l,-.058),point(u,b,-.058),point(u,t,-.058),point(x,h,-.058)],i<5?'b9b69c':'b3b39a');
  }
  bough(skin,(u,h)=>point(u*.92,h*.92,-.053),'838675','a2a188');
  for(const side of [-1,1]){
    stile(x+side*1.013,.013,.79,3.076,.089,.12,'624635');
    rail(x-1.046,x+1.045,y+side*1.054,.036,.142,.084,heart);
    for(const k of [-.72,-.389,0,.389,.72]){
      const t=sqrt(r*r-k*k);
      rail(x+side*(t-.028),x+side*.976,y+k,.006,.065,.04,'644731');
      stile(x+k,.007,y+side*(t-.028),y+side*1.021,.042,.057,'775437');
    }
  }
  const section=a=>[[r+.058,-.013],[r+.058,.042],[r+.036,.071],
    [r-.035,.071],[r-.054,.047],[r-.054,-.048]].map(([s,v])=>point(s*cos(a),s*sin(a),v));
  let last=section(0);
  const hues=['45392d','987553','654633','ac8056','483d32'];
  for(let i=1;i<=40;i++){
    const next=section(i*PI/20);
    for(let j=0;j<hues.length;j++)skin([last[j],next[j],next[j+1],last[j+1]],hues[j]);
    last=next;
  }
  // The other leaf has slid behind this one. Its exposed edge and the
  // recessed finger pull stand proud of the open shelves.
  stile(-.267,.11,.8,3.015,.13,.105,walnut);
  stile(-.268,.172,1.53,1.91,.084,.021,'94734d');
  stile(-.268,.184,1.565,1.877,.047,.012,iron);
}

function blocks({at,beam,rail,stile,face}){
  // Across-grain shelves. The long boards take two bays, the short
  // ones share a bay and leave an opening for lifting a stack by hand.
  for(const y of [.815,1.261,1.703,2.127,2.605]){
    rail(.014,2.284,y,-.511,.872,.077,'614938');
    rail(.042,2.28,y+.013,-.076,.047,.066,'896449');
  }
  for(const [x,b,t] of [[.814,.85,1.223],[1.342,1.298,1.667],
    [1.036,1.741,2.09],[1.63,2.164,2.568]]){
    stile(x,-.521,b,t,.071,.803,walnut);
  }
  // Individual edition boxes slide independently. A few pale bundles
  // have been wrapped and tied, the other end-grains have wooden pulls.
  for(const [x,y,w,v,turn,n,wrap] of [
    [.43,.854,.63,.014,-.061,3],[1.54,.854,1.163,.052,.031,2,true],
    [.693,1.3,1.072,.149,-.079,3],[1.798,1.3,.715,-.075,.036,2],
    [.544,1.742,.786,-.04,.042,2,true],[1.641,1.742,1.014,.079,-.054,3],
    [.817,2.166,1.281,-.116,.013,3],[1.91,2.166,.333,-.008,-.043,1]
  ]){
    const place=frame(x,y,v,turn),p=(u,h,z)=>at(...place(u,h,z));
    for(let i=0;i<n;i++){
      const h=.092*i+.044,off=i%2?-.045:.018;
      const c=wrap?['ae9975','d5c39e'][i]:['77543e','574034','93684c'][i];
      beam(p(-w/2,h,off-.357),p(w/2,h,off-.357),.714,.086,c);
      beam(p(-w*.478,h-.032,off+.003),p(w*.478,h-.032,off+.003),.012,.015,wrap?'877759':soot);
      if(!wrap){
        const s=(i-1)*.024;
        beam(p(s-.067,h+.006,off+.029),p(s+.067,h+.006,off+.029),.072,.038,i===1?'b18961':'654836');
      }
    }
    if(wrap){
      for(const u of [-w*.282,w*.282]){
        beam(p(u,.003,.039),p(u,.188,.039),.047,.028,'5d5344');
        beam(p(u,.183,.046),p(u,.183,-.707),.047,.02,'77654f');
      }
      const seal=.282*w;
      face([p(seal-.059,.046,.056),p(seal+.067,.055,.056),
        p(seal+.053,.146,.056),p(seal-.067,.135,.056)],'9d4431');
    }
  }
}

function press({at,bar,rail,stile,face,skin}){
  for(const x of [-.081,2.161]){
    stile(x,1.292,.116,.856,.148,.137,'574333');
    bar([x,.319,1.283],[x,.825,.686],.099,.107,heart);
    bar([x,.782,.052],[x,.782,1.584],.166,.117,walnut);
  }
  rail(-.228,2.315,.676,1.291,.114,.127,heart);
  for(let i=0;i<4;i++)rail(-.285,2.367,.886,.299+i*.348,.342,.126,
    ['70523c','846147','73563e','946f50'][i]);
  rail(-.207,2.274,.85,1.517,.045,.038,walnut);
  // A thin sheaf caught over the edge by a single river-stone weight.
  // Only the loose end hangs down. The other end lies flat under the stone.
  for(let i=0;i<3;i++){
    const z=.27+i*.025,h=.958+.012*i;
    const p=(x,y,v)=>at(x-.027*i,y,z+v);
    const l=.548+.021*i,r=1.997-.073*i,d=1.135-.006*i;
    face([p(l,h,0),p(l-.036,h,d),p(r,h,d-.004),p(r+.04,h,.021)],['948467','b9a984','d5c9ab'][i]);
    skin([p(l-.036,h-.011,d),p(r,h-.011,d-.004),p(r,h,d-.004),p(l-.036,h,d)],'77654e');
  }
  const bands=[[.993,.372],[1.009,.893],[.997,1.369],[.985,1.521],[.94,1.592],[.837,1.617],[.594,1.619],[.473,1.657]];
  let last;
  for(const [i,[h,v]] of bands.entries()){
    const down=Math.max(0,(i-3)*.25);
    const next=Array.from({length:11},(_,j)=>{
      const u=j*.1,k=down*down;
      return at(.55+1.35*u-.097*down,h+k*(.027*sin(u*7.6)+.114*u*u),v+.062*k*cos(u*9.4+.21));
    });
    if(last)for(let j=0;j<10;j++)face([last[j],next[j],next[j+1],last[j+1]],
      i===4?'e5d8b7':i<5?'d4c7a6':'c9bc9f',0,1+.029*cos(j*1.53));
    last=next;
  }
  // Hand-worn rounded shoulders with a lighter, narrow polished bevel.
  const stone=frame(1.198,1.003,.865,.157);
  const rim=[[-.462,-.064],[-.403,-.129],[.324,-.132],[.464,-.079],
    [.482,.038],[.398,.119],[-.296,.13],[-.48,.063]];
  let prev;
  for(const [h,s,c] of [[0,.963],[.038,1,'384344'],[.142,.956,'53615d'],
    [.185,.842,'879086'],[.207,.715,'6f7c74']]){
    const ring=rim.map(([x,z])=>at(...stone(x*s,h,z*s)));
    if(prev)for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length;
      skin([prev[j],ring[j],ring[k],prev[k]],c);
    }
    prev=ring;
  }
  face(prev,'707c72');
}

function dryingBlock({at,skin}){
  // The foot sits forward of the low return. The upper batten rests on
  // its crosspiece. A second, finer frame is the uninked margin of the cut.
  const point=(x,h,v)=>at(3.117+x-.057*h,.151+.882*h+.471*v,
    .92+.064*x-.471*h+.882*v);
  // Slats, battens and cut share an oblique section. A world-aligned
  // beam would turn the slats through the carved face of the block.
  const plank=(l,r,b,t,z,d,c)=>{
    const rim=v=>[point(l,b,v),point(r,b,v),point(r,t,v),point(l,t,v)];
    const front=rim(z+d/2),back=rim(z-d/2);
    skin(front,c);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      skin([front[i],back[i],back[j],front[j]],c,[.61,.82,1.08,.77][i]);
    }
    skin(back.reverse(),c,.74);
  };
  for(const [h,w] of [[.31,1.48],[1.642,1.562],[2.338,1.43]]){
    plank(-w*.5,w*.5,h-.068,h+.068,-.137,.14,'493931');
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.262,top=2.533+.018*cos(i*3.5);
    plank(x-.13,x+.13,0,top,0,.151,['675144','775846','725541','614a3b','705442'][i]);
  }
  for(const x of [-.671,.671])plank(x-.048,x+.048,0,2.587,.035,.158,'593e30');
  for(const h of [.112,2.438]){
    plank(-.702,.702,h-.064,h+.064,.066,.139,'886448');
    for(const x of [-.59,.59])plank(x-.041,x+.041,h-.031,h+.031,.137,.045,iron);
  }
  for(const x of [-.568,.568])plank(x-.018,x+.018,.3,2.246,.094,.038,'b38c60');
  for(const h of [.288,2.262])plank(-.584,.584,h-.018,h+.018,.095,.042,'b38c60');
  const panel=(u,h,v)=>point(-u*.66,1.266+h*1.121,v);
  plank(-.542,.542,.321,2.225,.08,.02,'443933');
  // Reverse the design for printing. A second, slightly offset pass
  // catches the warm shoulder of each cut above the bed of spent ink.
  for(const [v,offset,stem,leaf] of [[.099,.023,'b88e60','a57b55'],[.11,0,'271f1c','302e27']]){
    bough((row,c)=>skin(row.reverse(),c),(u,h)=>panel(u+offset,h+.69*offset,v),stem,leaf);
  }
  for(const side of [-1,1])for(let i=0;i<7;i++){
    const h=.4+i*.258,x=.473*side,d=.056+.047*sin(i*4.9+side);
    const row=[point(x,h,.096),point(x+.015*side,h+.059,.096),
      point(x-d*side,h+.218,.096),point(x-.044*side,h+.081,.096)];
    skin(side<0?row.reverse():row,'66503e');
  }
}
