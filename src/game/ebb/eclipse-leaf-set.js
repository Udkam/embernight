import * as T from '../../vendor/three.min.js';
import {finished} from './delta.js';

export function eclipseLeafState(s){
  return !finished(s,'Umbra')||s.id==='Umbra'&&s.fight?'closed':
    s.tide.arc.readings.includes('Umbra')?'filed':'waiting';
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
  lip.facet([L(-.51,-.29,.089),L(.51,-.29,.089),L(.51,.32,.261),L(-.51,.32,.261)],'6c573d',true,0,.96);
  const leaf=batch(),page=(x,y,lift=0)=>L(x,y,.122+(y+.23)*.282+lift);
  leaf.facet([page(-.38,-.23),page(.34,-.228),page(.385,.232),page(-.32,.197)],'fef1c6',true,0,1);
  leaf.facet([page(.22,.232,.001),page(.385,.232,.014),page(.32,.079,.001)],'f8dfaa',true,0,.94);
  for(const [x,y,n] of [[-.238,-.072,.245],[-.232,.006,.193],[-.219,.084,.297]])
    leaf.facet([page(x,y,.002),page(x+n,y,.002),page(x+n,y+.019,.002),page(x,y+.019,.002)],'8b5847',true,0,.92);
  const well=w.bake(mat),sheet=leaf.bake(mat),mount=new T.Group();
  mount.position.set(note.x-site.x,0,note.y-site.y);
  mount.add(well,lip.bake(mat),sheet);group.add(mount);
  return s=>{
    const stage=eclipseLeafState(s);
    mount.visible=stage!=='closed';
    sheet.visible=stage==='waiting';
  };
}

