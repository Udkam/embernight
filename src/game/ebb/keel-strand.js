import {Group} from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {iron} from './whale-slip-metal.js';
import {strandPaint,swatches} from './keel-strand-paint.js';
import {strandShell} from './keel-strand-shell.js';

const {cos,sin,PI}=Math;

// A curling fracture of the same buried rib, tapering along the colour
// test in the snow. Keep the shoulders inside the true blocking disc.
function tooth(b,at,r,west,dye){
 const {face}=carpentry(b);
 const rows=[
  // Width and depth narrow at a different pace as the bone turns up.
  [.995,.01,.995,0,0],[.954,.168,.913,.018,.016],
  [.831,.352,.803,.074,.043],[.653,.487,.678,.143,.11],
  [.604,.688,.538,.219,.206],[.569,.947,.425,.283,.29],
  [.566,1.094,.339,.367,.288],[.537,1.133,.317,.396,.279]
 ];
 const end=west?1:-1;
 const sections=[];
 for(let j=0;j<24;j++){
  const a=PI*2*j/24,u=sin(a),v=cos(a);
  const notch=Math.max(0,1-Math.abs(u-.27)*3.37);
  const cut=west?.27*u+.119*v-.239*notch:-.236*u+.147*v-.371*notch;
  const row=rows.map(([sx,y,sz,f,g],k)=>{
   const rise=y+cut*Math.max(0,(k-4)/3);
   return at(r*(u*sx-end*g),rise*(west?1.264:1),r*(v*sz+end*f));
  });
  sections.push(row);
 }
 const centre=at(-end*r*.279,west?1.073:.862,end*r*.396);
 for(let j=0;j<sections.length;j++){
  const prev=sections[j],row=sections[(j+1)%sections.length];
  for(const [i,c] of ['4b402f','746044','947653','b7956d','a78c68','c7b692','e4d4ba'].entries()){
   const side=sin((j+.5)*PI/12);
   const mark=(j===12||j===23)&&i!==4;
   const hollow=side>.457&&(i===2||i===3);
   face([prev[i],prev[i+1],row[i+1],row[i]],mark?dye:hollow?'67503c':c,0,.934-.177*side);
  }
  const a=prev.at(-1),d=row.at(-1),l=interp(a,centre,.326),m=interp(d,centre,.326);
  face([a,d,m,l],'b69f7a');
  face([l,m,centre],j%4===0?'6e5234':'7f684b');
 }
}

function ribs(o,put,batch,paint){
 for(const [x,z,r] of o.props){
  const slat=batch(),west=x<0;
  const p=frame(o.x+x,0,o.y+z,Math.atan2(4,7));
  tooth(slat,p,r,west,west?swatches[0]:swatches.at(-1));
  put(slat,paint.marks,west?'StrandRib1':'StrandRib7');
 }
}

// A child's paper whale on the real letter, with a pointed tail folded
// out of the page. No bottle, light, collision or false second pickup.
function fold(b,letter){
 const p=frame(letter.x,.017,letter.y,-.37);
 const {face,beam}=carpentry(b);
 const line=[[-.556,.111,.092],[-.443,.31,.235],[-.211,.38,.274],
  [.056,.327,.281],[.31,.183,.187],[.521,.144,.092],[.647,.219,.053]];
 let last;
 for(const [i,[x,h,w]] of line.entries()){
  const row=[p(x,.036,-w),p(x,h,-w*.213),p(x,h*.802,.807*w),p(x,.017,w)];
  if(last)for(const [j,c] of ['c89359','f5d795','deaf6c'].entries()){
   face([last[j],last[j+1],row[j+1],row[j]],c,.161);
  }
  if(i===0||i===line.length-1)face(row,'d7a365',.089);
  last=row;
 }
 for(const k of [-1,1]){
  face([p(.497,.146,0),p(.639,.217,k*.046),p(.787,.334,k*.263),p(.611,.274,k*.371)],'eaca87',.143);
  face([p(-.036,.231,k*.183),p(.162,.086,k*.418),p(.237,.12,k*.177)],'b87939');
 }
 beam(p(-.389,.183,.234),p(-.341,.185,.244),.067,.064,'432b21');
}

export function mountKeelStrand(o,batch,light,letter){
 const group=new Group(),paint=strandPaint(light);
 group.name='KeelStrand';
 const put=(b,m,name)=>{
  const mesh=iron(b.bake(m));mesh.name=name;group.add(mesh);return mesh;
 };
 const bed=batch(),shell=batch(),paper=batch();
 strandShell(o,bed,shell);
 put(bed,paint.bed,'StrandSlip');put(shell,paint.shell,'StrandBow');
 ribs(o,put,batch,paint);
 fold(paper,letter);
 const note=put(paper,paint.shell,'WhaleFold');
 return {group,lamps:[],draw(s){
  const quiet=!s.fight&&!s.cut;
  note.visible=quiet&&finished(s,o.id)&&!s.tide.arc.readings.includes(o.id);
  paint.fighting.value=+!!(s.fight&&s.id===o.id);
 }};
}
