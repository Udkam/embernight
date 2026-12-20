import * as T from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {handOffer} from './hand-offer.js';
import {stain} from './festival-joinery.js';

export function eclipseLeafState(s){
  return !finished(s,'Umbra')||s.id==='Umbra'&&s.fight?'closed':
    s.tide.arc.readings.includes('Umbra')?'filed':'waiting';
}

// A rubbing of the inclined street below this pool. A short span joins
// the two banks. The same single light stays on the brass after filing.
function alley(b,point,paper){
  const draw=(pts,h,tone)=>b.facet(pts.map(([x,y])=>point(x,y,h)),stain(tone),true,paper?.083:.264);
  const line=(x,y,u,v,w,h,tone)=>{
    const k=w/(2*Math.hypot(u-x,v-y)),a=(y-v)*k,c=(u-x)*k;
    draw([[x+a,y+c],[u+a,v+c],[u-a,v-c],[x-a,y-c]],h,tone);
  };
  const street=paper?'294551':'d69f52';
  line(-.277,.122,-.152,.122,.046,.002,street);
  line(-.158,.122,-.054,.011,.051,.003,street);
  line(.012,-.059,.113,-.166,.051,.003,street);
  line(.102,-.159,.228,-.159,.046,.002,street);
  line(-.066,.024,.026,-.074,.09,.005,paper?'a34b28':'784326');
  line(-.063,.021,.023,-.071,.025,.007,'ffc263');
  // The far corner curls off the page along its diagonal. The little
  // lamp is on that same plane, leaving its matching print flat below.
  const fold=(x,y,h)=>point(x,y,h+(paper?.206*(x-.143-(y+.224)*.209/.157):0));
  if(paper)b.facet([fold(.143,-.224,.005),fold(.337,-.224,.005),fold(.352,-.067,.005)],stain('935834'),true,.176);
  b.facet([fold(.231,-.172,.008),fold(.279,-.216,.008),fold(.324,-.171,.008),fold(.278,-.127,.008)],stain('ffd66c'),true,.387);
}

const bed=.122+.23*.282;
function present(sheet,q,note){
  const take=q?.confirmed;
  const size=take?.91*q.reach:1;
  // The unclaimed leaf lifts at its lower edge, with the opposite corner
  // still on the tray. The confirmed page rests against the palm bead.
  const turn=take?.61+.19*(1-q.reach):.35*(q?.reach||0);
  const c=Math.cos(turn),a=Math.sin(turn);
  sheet.rotation.x=turn;
  sheet.scale.setScalar(size);
  if(take){
    const {palm}=q;
    sheet.position.set(palm.x-note.x,palm.z+.071-bed*c*size,palm.y-note.y-bed*a*size);
  }else{
    sheet.position.set(0,.252*(1-c)+.333*a,.333*(1-c)-.252*a);
  }
}

// A shallow brass letter well stays flush with the walkable floor. Only
// the page projects above the stone, so this is not an invisible obstacle.
export function mountEclipseLeaf(site,note,batch,mat,group){
  if(site.id!=='Umbra'||!note)return ()=>{};
  const facing=.29,L=(x,y,h)=>[x*Math.cos(facing)-y*Math.sin(facing),h,x*Math.sin(facing)+y*Math.cos(facing)];
  const slab=(b,x0,y0,x1,y1,h,c,shade=1)=>b.facet([L(x0,y0,h),L(x1,y0,h),L(x1,y1,h),L(x0,y1,h)],c,true,0,shade);
  const w=batch();
  slab(w,-.64,-.46,.64,.46,.021,'263b45');
  slab(w,-.583,-.409,.583,.409,.026,'836e58');
  slab(w,-.533,-.357,.533,.357,.031,'2d454e');
  slab(w,-.535,.291,.535,.357,.043,'a08b6c');
  for(const x of [-.502,.437])slab(w,x,-.329,x+.064,.33,.043,'96806b');
  const lip=batch();
  const face=(a,b,c,d,c0)=>lip.facet([L(...a),L(...b),L(...c),L(...d)],c0,false,0,.93);
  face([-.51,.32,.031],[.51,.32,.031],[.51,.32,.261],[-.51,.32,.261],'554838');
  face([.51,.32,.031],[.51,-.29,.031],[.51,-.29,.089],[.51,.32,.261],'564d3f');
  face([-.51,-.29,.031],[-.51,.32,.031],[-.51,.32,.261],[-.51,-.29,.089],'514739');
  lip.facet([L(-.51,-.29,.089),L(.51,-.29,.089),L(.51,.32,.261),L(-.51,.32,.261)],stain('704c31'),true,.11);
  const leaf=batch(),page=(x,y,lift=0)=>L(x,y,bed+.282*y+lift);
  leaf.facet([page(-.38,-.23),page(.34,-.228),page(.385,.232),page(-.32,.197)],stain('f5dca2'),true,.433);
  alley(leaf,page,true);
  alley(lip,(x,y,h)=>L(x,y,.173+.282*y+h),false);
  const well=w.bake(mat),tray=lip.bake(mat),sheet=leaf.bake(mat),mount=new T.Group();
  sheet.name='UmbraLetter';tray.name='UmbraLetterBed';
  mount.position.set(note.x-site.x,0,note.y-site.y);
  mount.add(well,tray,sheet);group.add(mount);
  return s=>{
    const stage=eclipseLeafState(s),hand=handOffer(s);
    const q=hand?.kind==='letter'?hand:null;
    mount.visible=stage!=='closed';
    sheet.visible=stage==='waiting'||stage==='filed'&&q?.confirmed===true&&q.reach>.01;
    if(sheet.visible)present(sheet,q,note);
  };
}

