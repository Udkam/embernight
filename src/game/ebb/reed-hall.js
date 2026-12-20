import {Group} from '../../vendor/three.min.js';
import {reedRoom} from './carillon-reeds.js';
import {stain,carpentry,frame,interp} from './festival-joinery.js';
import {reedSeats} from './reed-hall-bellows.js';
import {hallTone} from './reed-hall-tone.js';
import {reedTimber} from './reed-hall-wood.js';
import {reedShell,soundCuts,returnLeaf} from './reed-hall-shell.js';

export {reedRoom};

// A folded slip in the fork of a real pipe. After the letter is taken,
// only the short extension of the retaining strap remains.
function slip(group,batch,mat,x,z,[a,v]){
 const p=frame(x,.016,z,-.394),paper=batch(),slot=batch();
 const {face,beam}=carpentry(paper),stamp=carpentry(slot);
 stamp.face([p(-.35,0,-.509),p(.35,0,-.509),[a,.015,v+.42],[a,.015,v-.226]],'694023');
 stamp.beam(p(.18,.008,-.46),[a,.022,v+.324],.121,.028,'b8783e');
 stamp.beam(p(-.32,.009,-.45),p(.32,.009,-.45),.108,.052,'916038');
 stamp.beam(p(-.29,.016,-.45),p(.29,.016,-.45),.044,.054,'bc844a');
 const clamp=slot.bake(mat);
 clamp.name='PaperClamp';group.add(clamp);
 // The player approaches from the south. Curl the loose end back along
 // the clamp so it clears their head in projection. The foot of the fold
 // remains at the exact interaction point.
 const rows=[[0,-.41,.027,.24],[0,.01,.118,.29],[0,.38,.164,.283],
  [.12,.57,.241,.284],[.32,.524,.377,.313],[.516,.063,.522,.333],[.606,-.407,.677,.344]];
 let prev;
 for(const [i,[u,v,y,w]] of rows.entries()){
  const a=p(u-w,y,v),b=p(u+w,y+.012,v);
  if(prev){
   face([prev[0],a,b,prev[1]],i>4?'ffe2ac':'cc8642',.25);
   if(i===6)for(const k of [.19,.35,.71]){
    const left=interp(prev[0],a,k),right=interp(prev[1],b,k);
    beam(interp(left,right,.2),interp(left,right,.63+k*.26),.019,.013,'76523a');
   }
  }
  prev=[a,b];
 }
 const note=paper.bake(mat);note.name='ThirteenthReed';group.add(note);
 return {note,clamp};
}

export function mountReedHall(o,batch,light,letter){
 const group=new Group(),lamps=[],surface=reedTimber(o,light);
 group.position.set(o.x,0,o.y);group.name='ReedHall';
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const deck=batch(),sides=batch(),cuts=batch();
 // Continuous even at the gallery inset, where the old swept pavement
 // ends 4 mm below the travel plane. No floating rim above the feet.
 deck.cap(o.edge,.002,stain('65534b'));
 reedShell(sides,o.edge);
 soundCuts(cuts);
 for(const [name,piece,finish] of [['ResonatorLid',deck,surface.floor],
  ['SoundingChamber',sides,surface.shell],['ReedSlits',cuts,mat]]){
  const mesh=piece.bake(finish);mesh.name=name;group.add(mesh);
  if(piece===deck){
   // The common roughness above .7 scatters stone flakes in lacquer.
   // Only the longitudinal wet fibres should break up this surface.
   const uv=mesh.geometry.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setX(i,.681);
  }
 }
 const seats=reedSeats(o,group,batch,mat);
 const {note,clamp}=slip(group,batch,mat,letter.x-o.x,letter.y-o.y,o.props[1]);
 const leaf=returnLeaf(group,batch,surface.shell);
 return {group,lamps,draw(s,t,f){
  const here=s.id===o.id,combat=here&&!!s.fight;
  const result=s.tide.ledger[o.key],won=result==='won'&&!combat;
  const tone=hallTone(s,f.reduced);
  clamp.visible=!!result&&!combat;
  note.visible=clamp.visible&&!s.tide.arc.readings.includes(o.id);
  surface.draw(tone,won,s.now,f.reduced);
  for(const show of seats)show(s,tone,won,f.reduced);
  leaf(tone,won,s.now,f.reduced);
 }};
}
