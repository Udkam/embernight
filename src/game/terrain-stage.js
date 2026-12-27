import {lots,oldBanks,oldDecks,activeLot,courses,borders,within} from './terrain.js';
import {crossings,islands} from './ebb/delta.js';
import {stain,interp} from './ebb/festival-joinery.js';
import {CanvasTexture} from '../vendor/three.min.js';
import {pigments,soak} from './shore-pigment.js';
import {teaPigment} from './ebb/tea-atlas.js';
import {teaGround} from './ebb/tea-ground.js';
import {porcelainGround} from './ebb/porcelain-ground.js';
import {slurryCoat} from './ebb/pottery-slip-paint.js';
import {washCourt} from './ebb/pulp-ground.js';
import {rookFooting} from './ebb/rook-bastion-footing.js';
import {catchFooting} from './ebb/catch-floor.js';
import {wickGround} from './ebb/wick-ground.js';
import {propFloor} from './ebb/prop-room-ground.js';
import {storeGround} from './ebb/reel-warehouse-ground.js';
import {gradeProfile} from './ebb/graded-path.js';

// A carpenter lays one continuous floor, irrespective of the shape
// of the old encounter underneath. The boards share a sawing axis and
// a tide line. Separate wet specular colour from the warm dry fibre.
const finish={
 basalt:'655c53',pine:'514239',brick:'514239',wood:'714c38',clay:'714c38',hemp:'625045',
 snow:'95afb1',jade:'446365',iron:'424843',paper:'916951',sand:'816444',
 terracotta:'735148',tea:'705e49',towpath:'674d37',wick:'795b4a',press:'765143',
};
const floors={
 Firetrail:'clay',HourDrum:'clay',Clappers:'clay',LongWatch:'clay',UnlitToll:'clay',
 Catch:'pine',Winder:'pine',Counter:'pine',Turret:'pine',Pendula:'pine',Bells:'wood',
 Judges:'hemp',Props:'press',Apron:'wood',Wick:'wick',Wings:'wick',Tint:'wick',
 Silt:'terracotta',Spin:'terracotta',Biscuit:'terracotta',Flue:'terracotta',
 Shardgate:'terracotta',Vitrify:'terracotta',
 TeaBarges:'tea',Wither:'tea',TwinPots:'tea',Simmer:'tea',
};
const {min,ceil,floor,abs,hypot}=Math;
const edgeNoise=(x,z)=>{const f=Math.sin(x*31.323+z*17.153)*47379.362;return f-floor(f);};
const tileColour=(name,x,y)=>name==='wood'&&y<-8?'5e3934':x<0?'523f32':finish[name];
const ledgerCentre=islands.Judges;
const stageSkin=`
 if(n.y>.71&&ceramic.y<.001){
   vec2 p=world.xz;
   bool press=p.x<0.;
   bool playhouse=p.x>399.&&p.x<466.&&p.y<0.;
   bool towpath=abs(rough-.628)<.005;
   bool mill=!playhouse&&(towpath||p.x>234.||p.x>210.&&p.y>23.);
   bool iron=abs(rough-.609)<.005;
   bool load=abs(rough-.571)<.005&&world.y<-.055;
   bool stone=abs(rough-.723)<.005;
   bool pulpWood=abs(rough-.799)<.005;
   // Angle, scale and colour in plan describe the direction of travel.
   // Raised stone sills are the only cross joints in the rolling sheds.
   vec2 axis=press?vec2(.392,-.920):mill?vec2(.935,.354):vec2(.823,-.568);
   if(load)axis=vec2(.995,-.10);
   if(p.y<-7.&&!mill&&!press)axis=vec2(.76,.65);
   bool court=!load&&p.x>152.&&p.x<206.&&p.y<14.&&p.y>-36.;
   if(court)axis=vec2(.186,-.98255);
   if(playhouse)axis=load?vec2(.955,-.297):vec2(.358,.934);
   if(pulpWood)axis=vec2(.059,.99826);
   vec2 g=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
   float off=grit(g*vec2(.281,1.313));
   float split=grit(g*vec2(.178,3.12)+off*.31);
   float warp=(off-.5)*.064+(split-.5)*.034;
   float broad=grit(p*.101+off*.102);
   vec2 size=stone?vec2(1.94,1.161):iron?vec2(2.24,1.43):
      pulpWood?vec2(6.47,.633):court?vec2(7.19,.685):
      press?vec2(3.48,.496):mill?vec2(5.87,.67):vec2(4.36,.504);
   vec2 timber=(g+vec2(.03*split,warp))/size;
   float row=floor(timber.y);
   timber.x+=hash(vec2(row,1.609))*.93;
   vec2 grainID=floor(timber);
   vec2 q=fract(timber),d=min(q,1.-q)*size;
   float grain=grit(g*vec2(.63,12.97)+warp*10.+off*.21);
   float line=min(d.x,d.y);
   float foot=clamp(.65*fwidth(line),.005,.054);
   float chip=smoothstep(.49,.72,split)*smoothstep(.46,.63,grain);
   float gap=.008+.009*chip;
   float join=1.-smoothstep(gap-foot,gap+foot,line);
   float wear=1.-smoothstep(.012,.069+chip*.049,line);
   float flow=grit(g*vec2(.49,34.)+grain*.75);
   vec3 pulp=vec3(.036,.022,.009)*(grain-.47)+vec3(.018,.01,.005)*(flow-.5);
   float sun=.27+.73*h;
   float damp=smoothstep(.37,.77,broad*.56+.28*off+.16*grain-.41*world.y);
   vec3 board=base*(.81+.262*hash(grainID)+.14*off);
   // The old procession print is worn into the boards. Break the ink
   // along real joints and missing fibres. It never writes light or depth.
   vec2 sheet=(p-vec2(189.,30.56))/vec2(15.5,14.87)+.5;
   vec3 dye=vec3(0.);
   float pigmentAmount=0.;
   if(hasPrint>.5&&all(lessThan(abs(sheet-.5),vec2(.5)))){
     vec3 pigment=texture2D(tideLion,vec2(sheet.x,1.-sheet.y)).rgb;
     dye=pow(clamp((pigment-.073)*1.19,0.,1.),vec3(1.42));
     float rim=1.-smoothstep(.442,.499,max(abs(sheet.x-.5),abs(sheet.y-.5)));
     float rubbed=.25+.61*smoothstep(.24,.66,.56*grain+.27*split+.17*flow);
     float keep=rim*rubbed*(1.-.83*wear)*(1.-.75*join);
     pigmentAmount=keep;
   }
   if(iron||stone)pulp=vec3(.024*(scuff-.56));
   board+=pulp;
   if(!iron&&abs(rough-.761)>.005&&tideColour>.5)board=rubbed(board,g,!stone,.68-.12*wear);
   board*=1.-.33*join;
   board+=vec3(.033,.022,.009)*wear*(1.-join)*step(d.x<d.y?q.x:q.y,.44);
   vec3 wet=board*vec3(.43,.68,.77)+vec3(.003,.009,.013);
   board=mix(board,wet,damp*.85);
   // Soft pools are cast by the opening between a roof and the bent yard
   // wall. They must continue from the old ring across the new threshold.
   vec2 focusA=press?vec2(-43.,-8.):mill?vec2(246.,25.):vec2(184.77,23.28);
   vec2 l=p-focusA;
   vec2 spread=press?vec2(4.9,10.7):mill?vec2(7.4,14.):vec2(5.45,11.84);
   vec2 lightAxis=press?vec2(.89,.456):mill?vec2(.788,-.616):vec2(.833,-.554);
   vec2 a=vec2(dot(l,lightAxis),dot(l,vec2(-lightAxis.y,lightAxis.x)))/spread;
   float pool=1.-smoothstep(.27,1.43,length(a)+.23*(off-.5));
   if(playhouse){
     // An amber strip reaches out from the gap between the curtains.
     // The cold canal below the flat is lit through its western doorway.
     vec2 veil=p-vec2(436.58,-57.19);
     float fold=abs(veil.x+.39*veil.y)/max(1.42,3.54+.23*veil.y);
     float amber=(1.-smoothstep(.27,1.31,fold+.18*(off-.5)))*(1.-smoothstep(4.,10.6,abs(veil.y)));
     float door=1.-smoothstep(.05,1.2,length((p-vec2(421.12,-33.29))/vec2(4.53,2.41)));
     float screen=1.-smoothstep(.19,1.21,length((p-vec2(424.59,-37.8))/vec2(3.33,4.81)));
     float sky=1.-smoothstep(.14,1.12,length((p-vec2(442.85,-35.4))/vec2(6.34,6.77)));
     pool=load?max(.67*door,.78*screen):.94*amber;
     if(load)board=board*vec3(.89,1.09,1.1)+vec3(.018,.047,.047)+sky*vec3(.063,.037,.018);
     else board=mix(board,board*vec3(1.24,1.18,1.06),amber);
   }else if(court){
     // One strip spills down the post chute from the western roof gap.
     // A second, cold shaft under the shutters picks out the actual sill.
     vec2 slip=p-vec2(169.63,-8.54);
     float run=smoothstep(-4.,.4,slip.y)*(1.-smoothstep(7.3,18.,slip.y+.7*split));
     float beam=abs(slip.x-.324*slip.y)/max(1.7,2.64+.14*slip.y);
     float jail=1.-smoothstep(.39,.52,abs(fract(.8*(slip.x-.324*slip.y))-.5));
     float paper=run*(1.-smoothstep(.36,1.35,beam+.155*(off-.5)))*(.74+.19*jail);
     float shore=1.-smoothstep(.31,1.24,length((p-vec2(174.7,-8.8))/vec2(6.82,3.14))+.16*split);
     vec2 hall=p-vec2(190.3,-21.51);
     float ash=1.-smoothstep(.3,1.34,length(hall/vec2(10.47,10.93))+.12*(broad-.5));
     // Boards recede into the rear benches. Scuffs and carbonised arcs
     // follow the lion's turns without projecting a second combat ring.
     float shuffle=grit(vec2(1.713*length(hall*vec2(.83,1.)),.156*(hall.x-hall.y))+.112*off);
     float lee=smoothstep(-3.,5.,hall.x+.32*hall.y+1.42*broad);
     float litDoor=1.-smoothstep(.13,1.32,length((p-vec2(181.4,-10.9))/vec2(3.12,5.41)));
     float footlights=1.-smoothstep(.51,1.14,length((p-vec2(190.1,-35.87))/vec2(12.4,5.76))+.26*split);
     float sidelight=1.-smoothstep(.07,1.14,length((hall-vec2(-5.,-4.))/vec2(9.2,10.18))+.13*off);
     board=board*vec3(.83,.898,.891)+vec3(.008,.024,.031);
     board=mix(board,board*vec3(.49,.738,.819)+vec3(.064,.047,.038)*(.47+.65*shuffle),ash);
     board+=vec3(.029,.081,.07)*shore;
     pool=max(max(.59*paper,.493*litDoor),max(.516*footlights,.433*sidelight));
     pool=max(pool,.167*ash*(1.-.73*lee));
     damp=max(damp,.81*shore);
   }else if(mill){
     vec2 sluice=p-vec2(270.,20.62);
     float fan=abs(sluice.x-.38*sluice.y)/max(.5,2.12+.218*sluice.y);
     float bay=(1.-smoothstep(.34,1.16,fan+.17*split))*smoothstep(-7.,-3.,sluice.y)*(1.-smoothstep(4.,12.,sluice.y));
     float rolling=1.-smoothstep(.32,1.09,length((p-vec2(269.,35.46))/vec2(8.48,6.64))+.082*split);
     pool=max(pool,max(.81*bay,.56*rolling));
   }
   ${rookFooting}
   ${catchFooting}
   float torch=1.-smoothstep(1.14,6.5,length(p-lantern));
   float pale=smoothstep(.29,.72,broad);
   vec3 moon=vec3(.32,.48,.716)+pale*vec3(.26,.19,.096);
   vec3 kiln=vec3(1.5,1.051,.566);
   vec3 lightwash=mix(moon,kiln,pool);
   float value=.72+.15*off+(court?.15:.32)*torch+.19*pool;
   c=board*lightwash*value*(.41+.59*sun);
   c+=vec3(.113,.045,.006)*warm+vec3(.019,.086,.103)*cold;
   c+=vec3(.056,.026,.006)*pool*sun*(.65+.32*off);
   c+=vec3(.018,.039,.061)*damp*(.13+sun*.87)*smoothstep(.32,.73,grain)*(.5+.5*pale);
   if(playhouse&&load){
     float paper=smoothstep(.19,.77,off+.18*split);
     c+=vec3(.04,.06,.061)*(.76+.32*paper)+vec3(.044,.016,.005)*pool;
   }
   if(iron){
     vec2 bolt=abs(q-.5)-.444;
     c+=vec3(.084,.049,.026)*(1.-smoothstep(.007,.022,length(bolt)));
   }
   // Rice paste trapped in the broken grain catches even the grazing
   // light. Hot lamp wash must not bleach the head above the doorstep.
   float coverage=pigmentAmount*max(dye.r,max(dye.g,dye.b));
   c*=1.-coverage*.69;
   c+=dye*pigmentAmount*vec3(.83,.69,.53)*(.48+.39*sun+.24*torch+.17*pool);
   if(pulpWood){
     // The two rollers squeeze thin slurry onto the same north/south
     // boards. Streaks accumulate south of the working area, in the drain.
     vec2 court=p-vec2(${ledgerCentre.x},${ledgerCentre.y});
     vec2 strips=vec2(abs(court.x-.058*max(0.,court.y+4.6))-6.54,court.y);
     float stock=smoothstep(.87,1.66,1.81-abs(strips.x)+.55*(grain-.54));
     float sweep=grit(strips*vec2(8.17,.176)+split*.21);
     float thin=stock*smoothstep(-5.3,-4.72,court.y)*smoothstep(.25,.8,sweep);
     float spent=smoothstep(9.3,13.55,court.y+.66*off)*smoothstep(.24,.63,sweep);
     float rub=1.-smoothstep(.08,.95,abs(abs(strips.x)-.74)+.183*flow);
     float lift=1.-smoothstep(0.,1.85,abs(strips.x));
     float rollers=1.-smoothstep(.41,1.829,length(vec2(strips.x,court.y+4.6)));
     ${washCourt}
   }
   ${porcelainGround}
   ${teaGround}
 }else if(abs(rough-.837)<.004){
   float damp=smoothstep(-.91,.16,world.y+.267*(coarse-.53));
   c=mix(vec3(.064,.074,.061),vec3(.211,.151,.101),damp)*(.62+.27*coarse+.24*fine)*(.64+.36*h);
 }
`;
const skinFor=name=>({wood:.571,iron:.609,towpath:.628,pine:.647,brick:.647,clay:.685,hemp:.799,terracotta:.761,tea:.837})[name]||.723;
function terrainCoat(light){
 const material=light.material();
 pigments(material);teaPigment(material);
 material.uniforms.printGain={value:0};
 material.uniforms.tideLion={value:null};
 material.uniforms.hasPrint={value:0};
 // Retain the normal, camera-relative shadow, and all dynamic lamp values
 // of lacquer. Isolate this pass from characters and illustrated motifs.
 const needle='if(wick.w>.001)';
 if(material.fragmentShader?.includes(needle))
  material.fragmentShader='uniform sampler2D tideLion;uniform float hasPrint;\n'+material.fragmentShader.replace(needle,stageSkin+needle);
 return material;
}
function loadProcession(material){
 if(typeof Image==='undefined')return;
 const source=new Image();
 source.decoding='async';
 source.onload=()=>{
  const ink=new CanvasTexture(source);
  ink.anisotropy=2;
  material.uniforms.tideLion.value=ink;
  material.uniforms.hasPrint.value=1;
 };
 source.src=new URL('./ebb/tide-lion.png',import.meta.url).href;
}
function top(mesh,name){
 const uv=mesh.geometry.getAttribute('uv'),skin=skinFor(name);
 for(let i=0;i<uv.count;i++)uv.setX(i,skin);
 return mesh;
}
function raised(b,poly,lot,h){
 const c=stain(tileColour(lot.finish,poly[0][0],poly[0][1]));
 if(!lot.slope){b.cap(poly,h+lot.floor,c);return;}
 const surface=([x,y])=>[x,h+lot.slope(y,x),y];
 // Across the landing, the cargo floor curls up to the turning ramp.
 // A single plane between the two banks used to slice through the treads.
 if(lot.crossStep&&poly.length===4){
  const [a,d,e,f]=poly;
  const n=ceil(maxWidth(a,d,e,f)/lot.crossStep);
  let lo=surface(a),hi=surface(f);
  for(let k=1;k<=n;k++){
    const u=surface(interp(a,d,k/n)),v=surface(interp(f,e,k/n));
    b.facet([lo,u,v,hi],c,true);lo=u;hi=v;
  }
 }else b.facet(poly.map(surface),c,true);
}
const maxWidth=(a,d,e,f)=>Math.max(abs(d[0]-a[0]),abs(e[0]-f[0]));
// A foundation continues below the wet band and meets the same water plane
// as the reflection pass. Leave the playable surface free of perimeter rails.
function faceBank(b,a,v,h,u,water,tint){
 const side=(low,high,next,upper,c,t=1)=>b.facet([[a[0],low,a[1]],[a[0],high,a[1]],
  [v[0],upper,v[1]],[v[0],next,v[1]]],stain(c),false,0,t);
 const damp=min(water+.18,min(h,u)-.14);
 side(water-1,damp,water-1,damp,'212b31');
 side(damp,damp+.064,damp,damp+.064,'364542',.76);
 side(damp+.064,h-.077,damp+.064,u-.077,tint,.79+edgeNoise(...a)*.23);
 side(h-.077,h,u-.077,u,'695448');
}
// The sill is cut only a few millimetres beneath a level working floor.
// Never accumulate the identities of unrelated lots into a visible step.
const flatElevation=-.013;
export function layPlot(b,lot){
 if(lot.pave)return lot.pave(b,courses(lot),faceBank);
 const h=lot.slope?-.009:lot.gate?-.011:flatElevation;
 const water=lot.zone.id==='upper'?-4.246:-1.103;
 for(const quad of courses(lot,lot.slope?.35:0))raised(b,quad,lot,h);
 const level=([x,y])=>h+(lot.slope?lot.slope(y,x):lot.floor);
 for(const {a,b:end,dx,dy} of lot.edge){
  const n=ceil(hypot(dx,dy)/1.38);
  for(let i=0;i<n;i++){
   const at=k=>[a[0]+dx*k/n,a[1]+dy*k/n],p=at(i),q=i===n-1?end:at(i+1);
   const m=at(i+.5),l=hypot(dx,dy),w=dy/l*.027,u=-dx/l*.027;
   if(within(lot,m[0]-w,m[1]-u)===within(lot,m[0]+w,m[1]+u))continue;
   faceBank(b,p,q,level(p),level(q),water,lot.finish==='wood'?'48342e':'4b4542');
  }
 }
}
function fallbackRoad(b,way,h,finish){
 // The original load paths are retained under the new yards, level with
 // their thresholds. A centimetre of overlap avoids a crack in old saves.
 const w=way.width*.5;
 for(let i=1;i<way.points.length;i++){
  const a=way.points[i-1],z=way.points[i],dx=z[0]-a[0],dy=z[1]-a[1],l=hypot(dx,dy);
  if(!l)continue;
  const p=(k,n)=>[a[0]+(dx*k-dy*n)/l,a[1]+(dy*k+dx*n)/l];
  const corners=[p(-.17,-w),p(l+.17,-w),p(l+.17,w),p(-.17,w)];
  b.cap(corners,h,stain(tileColour(finish,...a)));
  for(let j=0;j<3;j+=2)faceBank(b,corners[j],corners[j+1],h,h,-1.103,'524339');
 }
}

export function mountTerrain(scene,batch,light){
 const material=terrainCoat(light),entries=[];
 let pottery;
 let screenWood,pressWood,filmWood;
 let printed=false;
 function entry(id,region,x,y,w,z,build,kind){
  entries.push({id,region,x,y,w,z,build,kind,mesh:null});
 }
 for(const lot of lots){
  entry(lot.name,lot,(lot.x0+lot.x1)/2,(lot.y0+lot.y1)/2,(lot.x1-lot.x0)/2,(lot.y1-lot.y0)/2,
   b=>layPlot(b,lot),lot.finish);
 }
 for(const id of oldBanks){
  // The drying bank includes every old foyer corner at full height.
  // Do not place the buried twelve-sided plate back over the planks.
  if(id==='ReelFoyer')continue;
  const o=islands[id];if(!o)continue;
  const kind=floors[id]||'basalt',loop=o.edge.map(([x,y])=>[x+o.x,y+o.y]);
  entry(id,null,o.x,o.y,23,23,b=>{
   b.cap(loop,-.007,stain(tileColour(kind,o.x,o.y)));
   for(const {a,b:q} of borders(loop)){
    if(kind!=='tea'&&kind!=='wick'&&kind!=='press'&&kind!=='terracotta'){
     faceBank(b,a,q,-.007,-.007,-1.103,'4d4242');continue;
    }
    // Buried tea-room walls used to draw a dotted black semicircle
    // through the drying table where the old and new floors overlap.
    const count=ceil(hypot(q[0]-a[0],q[1]-a[1])/.259);
    for(let i=0;i<count;i++){
     const [x,y]=interp(a,q,(i+.5)/count);
     if(lots.some(lot=>(lot.zone.id===kind||(kind==='press'||kind==='terracotta')&&lot.finish===kind)&&
        !(lot.gate&&(lot.zone.id==='wick'||kind==='terracotta'))&&within(lot,x,y,.052)))continue;
     // Both ends of the fly walk enter under a flat board. A vertical
     // fascia across the ramp would show as a dotted line at glancing angles.
     if((id==='Wick'||id==='Wings')&&gradeProfile(crossings.WickToWings.silk,x,y).edge>.036)continue;
     faceBank(b,interp(a,q,i/count),interp(a,q,(i+1)/count),-.007,-.007,-1.103,'4d4242');
    }
   }
  },kind);
 }
 for(const slug of oldDecks){
  const way=crossings[slug];if(!way)continue;
  const a=islands[way.street],z=islands[way.end],kind=floors[a.id]||'basalt';
  entry(slug,null,(a.x+z.x)/2,(a.y+z.y)/2,abs(z.x-a.x)/2+5,abs(z.y-a.y)/2+5,
    b=>fallbackRoad(b,way,flatElevation-.006,kind),kind);
 }
 return (s,f,lower,folded)=>{
  const c=f.center,gates=s.p.openRoutes||0;
  if(lower&&!folded)soak();
  if(lower&&!printed&&abs(c.x-189)<60&&abs(c.z-30)<68){
   printed=true;
   loadProcession(material);
  }
  for(const row of entries){
   const {id,x,y,w,z,region}=row;
   const upper=region?.zone.id==='upper';
   const live=upper?s.run&&s.tide?.voyage&&!f.river&&!f.wardrobe&&f.mode!=='title':lower&&!folded;
   const show=live&&abs(x-c.x)<w+c.w*.5+7&&abs(y-c.z)<z+c.depth+7&&(!region||activeLot(region,gates,s.p));
   if(!show){if(row.mesh)row.mesh.visible=false;continue;}
   if(!row.mesh){
    const b=batch();row.build(b);
    const coat=row.kind==='terracotta'?(pottery??=slurryCoat(terrainCoat(light))).material:
     row.kind==='wick'?(screenWood??=wickGround(light)):
     row.kind==='film'?(filmWood??=storeGround(light)):
     row.kind==='press'?(pressWood??=propFloor(light)):material;
    row.mesh=top(b.bake(coat),row.kind);row.mesh.name='Street · '+id;scene.add(row.mesh);
   }
   row.mesh.visible=true;
  }
  pottery?.draw(s,f);
 };
}
