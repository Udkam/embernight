import {carpentry,frame,stain} from '../ebb/festival-joinery.js';
import {inlets,ferries} from './inlets.js';
import {riverMark} from './keel-yard-hull.js';
const {PI,sin,cos,hypot}=Math;
const o=inlets.Keel,edge=o.edge.map(([x,y])=>[x+o.x,y+o.y]);

export function shipFloor(b){
 // A thin wood lining over a broad masonry footing. All the old landing
 // surfaces stay at zero, including both halves of the south-east sill.
 b.cap(edge,-.022,stain('71523b'));
 const {beam,face}=carpentry(b);
 for(let i=0;i<edge.length;i++){
  const a=edge[i],d=edge[(i+1)%edge.length];
  const dx=d[0]-a[0],dy=d[1]-a[1],l=hypot(dx,dy);
  const at=(t,h,n=0)=>[a[0]+dx*t+n*dy/l,h,a[1]+dy*t-n*dx/l];
  const foot=riverMark-.84;
  face([at(0,foot),at(1,foot),at(1,-.03),at(0,-.03)],'453d36');
  beam(at(0,-.193,-.107),at(1,-.193,-.107),.295,.277,'725339');
  beam(at(0,-.372,-.14),at(1,-.372,-.14),.456,.18,'352922');
  const count=Math.ceil(l/2.57);
  for(let j=0;j<count;j++){
   const t=(j+.5)/count;
   beam(at(t,foot,.28),at(t,-.391,.027),.33,.45,'40332a');
   beam(at(t,-1.17,.213),at(t,-1.17,-.227),.521,.449,'624532');
  }
 }
 // Serrated chisel marks, spaced from a single bow centre. These are
 // flush scribed lines; nothing on the moulding floor is a barrier.
 for(const side of [-1,1]){
  const at=t=>[-41.18+10.51*t,-.004,49.32+6.17*t+side*3.74*sin(t*PI)];
  for(let j=0;j<23;j++){
   if(j===5||j===17||side===1&&j<7)continue;
   const a=at(j/23),d=at((j+.954)/23);
   b.line([a[0],a[2]],[d[0],d[2]],.023,-.003,stain('906644'));
  }
 }
}
export function basinSkids(b){
 const [[x,z],[u]]=ferries.Basin.points,w=ferries.Basin.width*.5;
 const {beam}=carpentry(b);
 b.cap([[u,z-w],[x,z-w],[x,z+w],[u,z+w]],-.036,stain('77553e'));
 for(const d of [-1,1]){
  beam([u,-.243,z+d*(w-.117)],[x,-.243,z+d*(w-.117)],.276,.39,'6e4d31');
  beam([u,-.557,z+d*(w-.128)],[x,-.557,z+d*(w-.128)],.366,.249,'342821');
  for(const h of [-28.537,-25.337]){
   const y=z+d*(w-.167);
   beam([h,-5.009,y],[h,-.19,y],.41,.414,'3b302a');
   beam([h,-1.56,y],[h-1.09,-.517,y],.261,.298,'71543e');
  }
 }
}
export function capstans(b){
 const {lathe,beam,cord}=carpentry(b);
 const [[x,z,r],[u,v,w]]=o.props;
 const drum=frame(o.x+x,0,o.y+z,-.416),rope=frame(o.x+u,0,o.y+v,-.311);
 // Same round anchor stones as the two collision footprints. On the
 // western bed the lever drives a windlass with a horizontal axle.
 lathe(drum,[[-.047,r],[.132,r,'45362c'],[.193,r-.07,'76523d']],14);
 for(const d of [-1,1]){
  beam(drum(d*.519,.188,-.519),drum(d*.519,.188,.521),.264,.181,'5e402b');
  for(const end of [-1,1])beam(drum(.521*d,.206,.411*end),drum(.521*d,1.162,0),.172,.212,'ad7442');
  lathe((x,h,y)=>drum(d*(.437+h),1.038+x,y),[[-.078,.42],[.052,.452,'493329'],
    [.077,.395,'97623d'],[.143,.151,'543b2c'],[.202,.11,'97643e']],12);
 }
 lathe((x,h,y)=>drum(h,x+1.038,y),[[-.66,.18],[-.38,.269,'43332a'],[.38,.269,'855a3e'],[.66,.18,'493329']],14);
 beam(drum(.671,.622,.207),drum(.671,1.596,-.278),.108,.133,'a97a4c');
 beam(drum(.654,1.596,-.278),drum(.842,1.596,-.278),.093,.103,'775237');
 let last;
 for(let k=0;k<=102;k++){
  const a=k*PI/7.91;
  const p=drum(-.326+k*.00645,1.038-.309*sin(a),.309*cos(a));
  if(last)beam(last,p,.117,.114,k%3===0?'a7814e':'c29b63');
  last=p;
 }
 cord(last,drum(.334,.158,-.54),.094,.101,'997448');
 // Across the floor this drum has already been removed. Flattened rope
 // is laid over the wet base and pinned down by its own wooden toggle.
 lathe(rope,[[-.038,w],[.102,w,'493832'],[.164,w-.046,'6d5037']],16);
 last=null;
 for(let k=0;k<=154;k++){
  const a=k*PI/11,turn=k/22;
  const radius=.815-.177*(turn%3.7);
  const p=rope(cos(a)*radius,.247+.04*turn+.034*sin(3*a),sin(a)*radius*.904);
  if(last)beam(last,p,.163,.172,k%4?'b7894c':'a37545');
  last=p;
 }
 beam(rope(-.724,.491,-.236),rope(.649,.558,.243),.207,.167,'483328');
 beam(rope(-.731,.494,-.239),rope(-.624,.496,-.208),.224,.175,'b5824e');
 for(const d of [-1,1])cord(rope(d*.31,.302,-.586),rope(d*.236,.347,.6),-.295,.082,'73522c');
}
export function shipGong(b){
 const {beam,lathe,cord}=carpentry(b);
 const at=frame(o.x,0,o.y,-.12);
 for(const sign of [-1,1]){
  beam(at(.536*sign,.084,-.347),at(.536*sign,.084,.344),.193,.188,'463423');
  beam(at(.545*sign,.036,0),at(.514*sign,1.927,0),.145,.162,'70462d');
  beam(at(.536*sign,.183,.272),at(.523*sign,.626,0),.082,.093,'a46a3f');
  cord(at(.326*sign,1.823,0),at(.247*sign,1.518,0),.017,.051,'b5894a');
 }
 beam(at(-.683,1.857,0),at(.683,1.857,0),.204,.155,'ab7741');
 // The bell plate hangs vertically; its mallet rests in a notch beside it.
 lathe((x,h,z)=>at(x,1.131+z,h),[[-.102,.426],[-.073,.472,'57482d'],[.041,.475,'db9d46'],
  [.083,.407,'9e6630'],[.073,.194,'c48736',.064],[.146,.143,'dda54b',.331],
  [.165,.082,'f0bf66',.551]],24);
 beam(at(.48,.742,.122),at(.087,.317,.327),.062,.058,'a46635');
 beam(at(.144,.381,.285),at(.089,.316,.326),.155,.169,'be5e35');
}
const surface=`
 if(n.y>.75 && world.y>-.062){
   vec2 p=world.xz-vec2(-43.35,51.6);
   vec2 w=mat2(.931,-.364,.364,.931)*p;
   float coarse=grit(w*vec2(.247,.583));
   float row=floor((w.y+.022*coarse)/.775);
   vec2 board=w/vec2(6.71,.775)+vec2(hash(vec2(row,7.2)),.019*coarse);
   float fiber=grit(w*vec2(.51,14.83)+.419*coarse);
   vec2 seam=abs(fract(board+.5)-.5)*vec2(6.71,.775);
   float kerf=min(seam.x,seam.y);
   float split=(1.-smoothstep(.003,.039+.014*coarse,kerf));
   float plane=grit(vec2(.371*w.x,3.19*w.y+.171*coarse));
   float glue=grit(vec2(.136*w.y+3.89*coarse,.491*w.x+.516*plane));
   float grade=smoothstep(-8.33,2.77,w.y+4.78*coarse-1.59);
   float drag=abs(w.x-(.225*w.y-2.71-.591*sin(w.y*.394))+.18*(fiber-.416));
   float wet=1.-smoothstep(.571,3.121,drag+plane*.593);
   vec3 dry=mix(vec3(.069,.045,.039),vec3(.179,.114,.073),.43*coarse+.57*grade);
   vec3 wood=mix(dry,vec3(.042,.067,.057),(.688*wet+.271*(1.-grade))*(.752+.384*glue));
   wood*=.768+.137*hash(floor(board))+.176*plane+.17*fiber;
   wood*=1.-.409*split;
   wood+=vec3(.083,.051,.028)*(1.-smoothstep(.016,.085,abs(kerf-.072)))*.274*plane;
   vec2 left=p-vec2(-8.6,3.2),right=p-vec2(7.65,-4.6);
   float baseGap=min(length(left),length(right));
   wood*=.573+.427*smoothstep(.541,1.814,baseGap);
   float bright=smoothstep(-33.46,-27.41,world.x);
   float loft=smoothstep(.016,1.37,world.y);
   wood+=vec3(.044,.022,.009)*bright+vec3(.101,.046,.016)*loft;
   wood+=vec3(.029,.017,.006)*smoothstep(.37,.686,glue)*(.69+grade);
   c=mix(c,wood*(.871+.262*h),.83);
 }
`;
const wetShell=`
 if(glow<.11){
   vec2 grain=vec2(.673*world.x+.517*world.z,world.y*4.781+world.z*.699);
   float patina=grit(grain+grit(grain*.127)*.735);
   float streak=grit(vec2(grain.x*.416,grain.y*2.87+patina));
   float tide=world.y+4.246+.157*(patina-.52);
   float low=1.-smoothstep(-.77,3.73,tide);
   c*=.821+.116*patina+.174*streak;
   c=mix(c,vec3(.026,.064,.057)*(.67+.73*patina),low*.791);
   c+=vec3(.107,.116,.084)*(1.-smoothstep(.072,.245,abs(tide)))*streak;
 }
`;
export function slipCoat(light,floor=false){
 const m=light.material(),key='if(wick.w>.001)';
 Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0}});
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,
   (floor?surface:'')+wetShell+key);
 return m;
}
