// Static plates are etched once, then clipped to the user's viewing lens.
// Animated locks, routes, labels, and the traveller use live coordinates.
import { areas, roads } from '../land.js';
import { lanes, bend } from './ground.js';
import { quays } from './paths.js';
import {inspectionLine} from './dyke-inspection.js';
import { wards, avenues } from './wards.js';
import { inlets, ferries } from './inlets.js';
import { places } from './story.js';
import { brush, etching } from './engrave.js';
const {PI,sin,cos}=Math;
const palettes={
  west: ['#41716c','#1a3d41','#96c5a3'],
  south:['#7b6151','#3d3b3b','#daba78'],
  east: ['#4c526c','#2b334b','#cb99ac'],
  north:['#61444c','#312c39','#cc8e75'],
  heart:['#366170','#1b3948','#97bbaf'],
};
export const quarter=id=>wards[id]?.ward ||
  ({Keel:'south',Loom:'east',Ink:'west',Grove:'west',Hunt:'north'})[id]||'heart';
const shift=(a,dx,dy)=>a.map(({x,y})=>({x:x+dx,y:y+dy}));
const flat=a=>a.flatMap(v=>[v.x,v.y]);
const tideways=[...lanes.map(i=>({width:roads[i].width,points:[roads[i].from,roads[i].to]})),
  {points:bend,width:4.16},...Object.entries({...quays,...ferries,...avenues}).map(([name,q])=>({
    name,width:q.width,points:q.points.map(([x,y])=>({x,y})),
  }))];
const banks=[-1,1].map(sign=>[[-14,-2.6],[-6,-2.6],[-6,1.62],[-9.6,1.62],[-9.6,7.8],
  [-6.42,7.8],[-6.42,6.1],[5.35,6.1],[5.35,11.73],[-12.77,11.73],[-12.77,2.61],[-14,2.61]].map(([x,y])=>({x:x*sign,y:29+y*sign})));
function horizon(c) {
  const {line,box,oval,path,cast,fade}=brush(c);
  let seed=731;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const sky=c.createLinearGradient(0,-85,0,112);
  sky.addColorStop(0,'#08111f');sky.addColorStop(.34,'#103342');sky.addColorStop(.72,'#0c2c3b');sky.addColorStop(1,'#081826');
  box(-209,-96,418,232,sky);
  fade(-92,-43,75,'#38737394');
  fade(73,22,69,'#54345079');
  fade(0,23,48,'#19889855');
  // A distant eclipse and two silhouettes of a drowned mountain range.
  cast(-98,-44,1,()=>{
    fade(0,0,34,'#fcc17b67');
    oval(0,0,13.844,'#f0bd73');
    for(let i=0;i<78;i++){
      const x=rand()*2-1,y=rand()*2-1;
      if(x*x+y*y<.85) oval(x*13.577,y*13.577,.416+rand()*1.116,'#90563a25');
    }
    oval(-3.39,-3.219,11.55,'#244550');
    for (const r of [15.01,15.47,18.932,23.12])oval(0,0,r,null,'#efc68874',.116);
    for(let j=0;j<96;j++) {
      const a=PI*j/48,d=j%12?16.29:18.76;
      line([15.71*cos(a),15.71*sin(a),d*cos(a),d*sin(a)],'#ffdd8c93',.133);
    }
  });
  const cliff=(x,y,k,f)=>{
    const pts=[-11,0,-8.5,-2.41,-7.814,-5.34,-5.21,-5.88,-4.43,-10.631,-2.774,-13.1,-.804,-18.6,
      1.331,-16.81,3.716,-8.927,5.13,-11.226,6.84,-7.335,8.88,-1.35,11,0];
    cast(x,y,k,()=>{
      path(pts,f,'#a6b49965',.144);
      path([-9.1,-1,-5.6,-4.925,-4.43,-10.631,-2.774,-13.1,-.804,-18.6,-1.66,-11.67,-1.13,-10.31,-3.33,-4.76],'#8abdb439');
      for(let i=0;i<6;i++){
        const n=i*.68;
        line([n-6.85,-1.635,n-3.766,-6.623,n-1.11,-14.315+i*.936],'#beccaf3a',.142);
      }
    });
  };
  for (const [x,y,n,size] of [[-171,-22,13,1.764],[4,-58,19,1.331],[110,101,12,1.784],[-196,106,11,1.45]]) {
    for(let row=0;row<2;row++)for(let i=0;i<n;i++) {
      const u=x+i*9.513+rand()*3;
      cliff(u,y+row*3.914+rand()*4,(.54+rand()*.727)*size*(row?.69:1),row?'#0d2431':'#23505b');
    }
  }
  for(let i=0;i<144;i++){
    const x=rand()*327-164, y=rand()*51-84;
    oval(x,y,.073+rand()*.161,'#ffdd9d98');
    if (i%19===0) {
      line([x-.76,y,x+.76,y],'#efcd9463',.112);
      line([x,y-1.14,x,y+1.14],'#efcd94a3',.124);
    }
  }
  // Thin streaks of cloud on the ridge, curling current lines on open water.
  for(let j=0;j<104;j++) {
    const x=rand()*339-169, y=rand()*184-72;
    const k=.56+rand()*1.214;
    cast(x,y,k,()=>{
      if(y<-17){
        const col=j%2?'#97bbb429':'#d5c49c33';
        line('M-16 1H-4Q-8 .5 -5 -1H4Q9 -1.6 6 -2H1Q-.5 -2.5 2 -3H16',col,.209);
        line([-7,2.39,14,2.39],col,.145);
      }else {
        for(let n=0;n<3;n++) {
          const points=[];
          for(let i=0;i<24;i++)points.push(i*.466,n*.853+sin(i*.585)*.422);
          line(points,'#7dc7c242',.118);
        }
      }
    });
  }
  for (let i=0;i<1320;i++) {
    const x=rand()*342-174,y=rand()*155-38,k=rand();
    line([x,y,x+.386+3.713*k,y+.057],'#91e1d02b',.078+rand()*.127);
  }
  for (const [x,y,k] of [[-74,53,1],[60,77,1.43],[22,42,.638],[123,-47,.67],[-16,67,.535]]) {
    cast(x,y,k,()=>{
      for(let j=0;j<6;j++) {
        const points=[];
        for(let i=0;i<=48;i++) {
          const a=i*.126+j*1.04,r=1.416+i*.169;
          points.push(cos(a)*r,sin(a)*r*.528);
        }
        line(points,'#69d0c53b',.166);
      }
    });
  }
  for(const [x,y,k] of [[70,-54,1.14],[-116,-25,.81],[74,74,.76]]) {
    for(let j=0;j<3;j++) {
      cast(x+j*5.19,y+sin(j*2.376)*2.139-j*1.575,k*(1-j*.19),()=>{
        path('M-4 -.92Q-1 -1.58 0 .13Q1 -1.77 3.77 -1.41Q1.27 -.92 0 1.133Q-1.09 -.52 -4 -.92','#dcc9a9b6');
      });
    }
  }
}
// The outer print is composed like a folding screen. The big silhouettes
// are several blocks long; at close scale a second plate shows the survey.
const shores = [
 ['west',[-125,-6,-116,-12,-104,-9,-92,-18,-77,-23,-68,-13,-64,3,-53,8,-38,4,-23,12,-15,24,-26,32,-47,31,-61,41,-79,39,-89,46,-95,61,-113,69,-127,57,-122,41,-128,27,-124,14,-129,5]],
 ['north',[-66,-52,-56,-65,-35,-67,-28,-61,-23,-55,-6,-55,6,-47,18,-47,33,-37,54,-32,62,-18,53,-7,41,-6,30,-19,15,-21,-5,-29,-17,-33,-30,-30,-25,-19,-21,-11,-33,-2,-48,0,-61,-8,-65,-23,-54,-37,-65,-44]],
 ['east',[30,20,37,8,54,3,68,-8,83,-10,95,-17,106,-24,121,-17,125,-6,119,8,124,22,122,35,106,38,92,39,87,59,73,65,62,55,59,38,39,35]],
 ['south',[-94,75,-82,64,-66,68,-60,53,-52,41,-36,38,-27,49,-25,67,-14,69,-6,72,10,70,22,62,33,67,45,77,41,88,26,95,11,93,-3,98,-21,93,-42,98,-58,92,-75,93,-86,88]],
 ['heart',[-17,1,-9,-11,7,-12,16,-5,12,9,14,21,12,37,18,53,14,62,1,68,-11,66,-16,56,-12,43,-16,30,-12,18,-11,9]],
];
function oldTown(c,lanes) {
  const {line,path,oval,box,cast,fade}=brush(c);
  let seed=773;
  const rand=()=>((seed=(Math.imul(seed,22695477)+1)>>>0)/4294967296);
  const ink='#091626';
  for(const [key,xy] of shores){
    const [upper,lower,shore]=palettes[key];
    const coast=[];
    for(let i=0;i<xy.length;i+=2) {
      const x=xy[i],y=xy[i+1],dx=xy[(i+2)%xy.length]-x,dy=xy[(i+3)%xy.length]-y;
      const n=Math.ceil(Math.hypot(dx,dy)*1.86);
      for(let j=0;j<n;j++) {
        const xx=x+dx*j/n,yy=y+dy*j/n;
        const h=.773*sin(xx*.685+yy*.368)+.531*cos(yy*1.75-xx*1.134)+.647*rand();
        coast.push(xx+dy*h/n,yy-dx*h/n);
      }
    }
    for(const [r,t] of [[6.733,'#5bcdd42e'],[6.4,'#133144'],[3.46,'#a4dcce91'],[2.97,'#142735'],[1.296,'#091923']])
      path(coast,ink,t,r);
    const g=c.createLinearGradient(xy[0],xy[1]-20,xy[0]+16,xy[1]+53);
    g.addColorStop(0,upper);g.addColorStop(.53,lower);g.addColorStop(1,ink);
    path(coast,g,shore+'cd',.393);
    c.save();
    c.beginPath();c.moveTo(coast[0],coast[1]);
    for(let j=2;j<coast.length;j+=2)c.lineTo(coast[j],coast[j+1]);
    c.closePath();c.clip();
    // Recessed inked ridges, mist and scattered squares of lamplight.
    for(let j=0;j<xy.length;j+=2) {
      const a=xy[j], b=xy[j+1];
      fade(a,b,8+rand()*16,shore+'4c');
      const dark=key==='west'||key==='north';
      for(let n=0;n<14;n++) {
        const x=a+rand()*21-10,y=b+rand()*19-10;
        const k=rand()*.627+.244;
        if(dark && rand()>.517) {
          path([x-2*k,y,x,y-6.775*k,x+2*k,y,x,y-.836*k],'#091a24ab',shore+'86',.113);
          line([x,y,x,y-5.426*k],shore+'5a',.147);
        } else {
          box(x-k,y-1.746*k,2*k,1.746*k,'#091b29be');
          line([x-1.275*k,y-1.78*k,x+1.267*k,y-1.78*k],shore+'99',.23);
          box(x-k*.813,y-1.51*k,k*.49,1.264*k,'#ffc58598');
        }
      }
    }
    const xx=xy.filter((_,i)=>!(i%2)), yy=xy.filter((_,i)=>i%2);
    for(let j=0;j<520;j++) {
      const x=Math.min(...xx)+rand()*(Math.max(...xx)-Math.min(...xx));
      const y=Math.min(...yy)+rand()*(Math.max(...yy)-Math.min(...yy));
      line([x,y,x+.21+rand()*3.434,y-.247+rand()*.42],rand()>.29?shore+'29':'#0618265e',.092+rand()*.194);
    }
    c.restore();
  }
  // Diminishing strokes lead from the surveyed bridge mouths to the
  // principal building. Only the larger strokes represent actual trestles.
  const approach=(id,p)=>{
    const a=areas[id];
    if (!a || id==='Steps') return;
    const dx=a.x-p.x,dy=a.y-p.y;
    line([p.x,p.y,p.x+dx*.76,p.y+dy*.76],'#171b24ae',1.4);
    line([p.x,p.y,p.x+dx*.76,p.y+dy*.76],'#ebc584ad',.464);
  };
  for(const i of [0,5,8,10]) {
    const road=roads[i];
    approach(road.a,road.from);approach(road.b,road.to);
  }
  approach('Grove',bend.at(-1));
  for(const {points,name} of lanes) {
    const road=avenues[name]||ferries[name]||quays[name];
    if(!road)continue;
    if(!['Basin','Lintel'].includes(name)) approach(road.street,points[0]);
    approach(road.end || ({Loft:'Haven',Dyke:'Haven'})[name],points.at(-1));
  }
  for(const [w,t] of [[2.06,'#071525cf'],[1.432,'#b9996e'],[.94,'#493c36'],[.421,'#efb967']]) {
    for (const {points,name} of lanes) line(flat(points),name==='Dyke'&&w<1?'#aefcc2':t,w);
  }
  for(const {points} of lanes) for(const point of points) {
    const {x,y}=point;
    oval(x,y,.536,ink,'#dfb773',.205);
  }
  for(const id of places) {
    if(id==='Steps')continue;
    const {x,y}=areas[id];
    const col=palettes[quarter(id)][2];
    fade(x,y-2,15.43,'#091525ee');
    fade(x,y-6.244,9.76,col+'62');
    cast(x,y+1.434,id==='Hunt'?1.346:1.021,()=>etching(c,id));
  }
}
function impression(c,sluice,detail) {
  horizon(c);
  const {line,path}=brush(c);
  const lanes=tideways.filter(q=>q.name!=='Dyke'||sluice);
  if(!detail) oldTown(c,lanes);
  else survey(c,lanes);
  if(sluice){
    line(inspectionLine.flat(),'#12212be8',1.27);
    c.save();c.setLineDash([.62,.34]);
    line(inspectionLine.flat(),'#bcb991df',.44);c.restore();
  }
  for(const bank of banks)path(flat(bank),'#295158','#d8bd82',.384);
  c.save();
  c.setLineDash([.41,.67]);
  line([wards.Tram.x,wards.Tram.y+3.2,wards.Drums.x,wards.Drums.y+3.2],'#f6c1d9ce',.42);
  c.restore();
  for (let i=0;i<11000;i++) {
    const x=(i*.61803398875%1)*324-162,y=(i*.75487766624%1)*205-85;
    c.fillStyle=i%2?'#cfdeac20':'#09132131';
    c.fillRect(x,y,.089+.135*(1+cos(i)),.112+.14*(1+sin(i*.113)));
  }
}
function survey(c,lanes) {
  const {line,path,oval,cast}=brush(c);
  const land=places.filter(id=>id!=='Steps').map(id=>({id,edge:areas[id].edge}));
  // Paint the tidal shelf as one landform. Shoreline contours have a
  // variable margin outside the playable retaining walls.
  for(const {id,edge} of land) {
    const shore=[];
    for (let j=0;j<edge.length;j++) {
      const a=edge[j], b=edge[(j+1)%edge.length];
      const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*1.582);
      for(let i=0;i<n;i++) {
        const v=i/n,x=a.x+(b.x-a.x)*v,y=a.y+(b.y-a.y)*v;
        const d=1.36+sin(x*.839-y*.651)*.554+.671*cos(x*1.568+y*1.463)+sin(x*.347+y*.515)*.495;
        const angle=Math.atan2(y-areas[id].y,x-areas[id].x);
        shore.push(x+d*cos(angle),y+d*sin(angle));
      }
    }
    path(shore,'#1b3845','#59c0bb42',2.789);
    path(shore,'#1b3845','#93c6b681',.231);
  }
  for (const [pad,color] of [[2.31,'#061525af'],[1.1,'#628a88'],[.67,'#25515b']]) {
    for (const {points,width} of lanes) line(flat(points),color,width+pad);
    for(const {edge} of land) path(flat(edge),color,color,pad);
  }
  for (const {points,width,name} of lanes) {
    const p=flat(points);
    line(p,name==='Dyke'?'#f6be71':'#c5b68d',width);
    line(p,'#28383a',width-.515);
    line(p,'#8d8a6e',width-1.05);
    for(let j=1;j<points.length;j++){
      const u=points[j-1],v=points[j];
      cast(u.x,u.y,1,()=>{
        const n=Math.hypot(v.x-u.x,v.y-u.y);
        for(let x=.62;x<n;x+=1.21)line([x,-width*.428,x,width*.428],'#3a3834cc',.212);
      },Math.atan2(v.y-u.y,v.x-u.x));
    }
    line(p,'#ffe3a663',.201);
  }
  for (const {id,edge} of land) {
    const a=areas[id],col=palettes[quarter(id)];
    const p=flat(edge);
    const g=c.createLinearGradient(0,a.y-13,0,a.y+13);
    g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);
    path(flat(shift(edge,0,1.07)),'#071625','#091724',.381);
    path(p,g,col[2],.322);
    const lip=flat(edge.map(({x,y})=>({x:a.x+(x-a.x)*.917,y:a.y+(y-a.y)*.902})));
    path(lip,null,col[2]+'a5',.164);
    // Cut facets, tiny steps and a scaled second engraving on the quay.
    for(let j=0;j<edge.length;j++) {
      const p=edge[j],q=edge[(j+1)%edge.length],a1=lip[j*2],a2=lip[j*2+1];
      if(j%2)path([p.x,p.y,q.x,q.y,a1,a2],col[2]+'44');
      const n=Math.hypot(p.x-q.x,p.y-q.y);
      if (n>9) for(let k=0;k<6;k++) {
        const z=.063*k;
        line([p.x+(q.x-p.x)*z,p.y+(q.y-p.y)*z,a1+(q.x-p.x)*z,a2+(q.y-p.y)*z],col[2]+'9e',.157);
      }
    }
    for (const f of a.walls) oval(f.x,f.y,f.r,f.type==='pit'?'#091e2a':'#0c222df2',col[2]+'7f',.162);
    cast(a.x,a.y+1.497,id==='Hunt'?1.187:.884,()=>etching(c,id));
  }
}
const plates=new WeakMap();
export function copperplate(c,view,sluice) {
  const detail=view.z>1.26;
  let cache=plates.get(c);
  if(!cache||cache.open!==!!sluice) {
    cache={open:!!sluice};plates.set(c,cache);
  }
  if (!cache[detail]) {
    const paper=document.createElement('canvas');
    paper.width=3072;
    paper.height=1616;
    const ink=paper.getContext('2d');
    ink.setTransform(8,0,0,8,1536,694);
    ink.lineJoin=ink.lineCap='round';
    impression(ink,sluice,detail);
    cache[detail]=paper;
  }
  const {at,rx,ry}=view;
  c.imageSmoothingQuality='high';
  c.drawImage(cache[detail],...at({x:-192,y:-86.75}),384*rx,202*ry);
}
