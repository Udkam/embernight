// Warnings start on the actual object: a moving freight shadow, a live
// stitch between two bobbins, the marks left in wet ink and a paper fold.
import { PI, TAU, clamp, sin, cos, lerp, ahead, dist, direction, mix } from '../land.js';
import { safeOnDeck, darts, edge, crane, charged } from './traces.js';
import {weaveSluice} from './sluice-threads.js';
import {refugeLayout} from './keel-yard-raft.js';

const ink=[.019,.031,.076],rose=[1,.063,.271],linen=[1,.857,.641],aqua=[.059,.737,1],
  lacquer=[.379,.049,.074],red=[1,.116,.041],violet=[.692,.174,.991];
const up=(q,z)=>({...q,z});
const between=(a,b,u)=>({...lerp(a,b,u),z:mix(a.z,b.z,u)});

function band(mesh,p,q,r,c,k,tail=r,end=k) {
  const theta=direction(p,q)+PI*.5;
  const a=cos(theta),b=sin(theta);
  mesh.ribbon([p.x-r*a,p.y-r*b,p.z,c,k],[p.x+r*a,p.y+r*b,p.z,c,k],
    [q.x-tail*a,q.y-tail*b,q.z,c,end],[q.x+tail*a,q.y+tail*b,q.z,c,end]);
}
function cord(mesh,p,q,r,c,k){
  const a=[p.x-r,p.y,p.z,c,k], b=[p.x+r,p.y,p.z,c,k];
  mesh.ribbon(a,b,[q.x-r,q.y,q.z,c,k],[q.x+r,q.y,q.z,c,k]);
  mesh.ribbon([p.x,p.y-r,p.z,c,k],[p.x,p.y+r,p.z,c,k],[q.x,q.y-r,q.z,c,k],[q.x,q.y+r,q.z,c,k]);
}
function chain({from,to,e},t,{trace,dye,hot,glow,white}) {
  const fall=e.attack?.id==='bale', live=e.attack?.cue;
  const n=Math.min(32,Math.floor(Math.hypot(dist(from,to),from.z-to.z)*3.74)+2);
  const point=u=>{
    const v=between(from,to,u);
    v.z-=.231*sin(PI*u);
    return v;
  };
  let last=from;
  for(let i=1;i<=n;i++){
    const v=point(i/n);
    const strong=(i%2===0);
    cord(dye,last,v,strong?.059:.031,ink,.94);
    band(trace,last,v,strong?.042:.018,live?white:hot,.816);
    glow(v,v.z,.075,live?white:hot,.442);
    last=v;
  }
  const p=up(to,.112);
  glow(p,p.z,.462,fall?red:hot,.44);
}

function wash(mesh,q,r,h,c,k,t=0,power=.017) {
  let left=null;
  const middle=[q.x,q.y,h,c,k];
  for(let i=0;i<=44;i++){
    const a=i*TAU/44;
    const v=r*(1+power*(sin(a*11+q.y*3)+.5*cos(21*a+t)+sin(9*a)));
    const pt=[q.x+v*cos(a),q.y+v*sin(a),h,c,k*.821];
    if(left)mesh.ribbon(middle,left,middle,pt);
    left=pt;
  }
}

function plankStorm(s,env,a,t,tools) {
  const {trace,glow,dye,hot,cyan,white,line,grain}=tools;
  const progress=clamp(a.winded/a.wind);
  const heat=clamp((progress-.578)*2.66);
  const foam=clamp(1-a.live/.45);
  for(const berth of refugeLayout(a.rafts)){
    if(!berth)continue;
    const {q,outside,lamps}=berth;
    const strength=clamp(progress*8)*foam;
    for(let i=0;i<18;i++){
      const theta=TAU*grain(i*8+q.x);
      const u=(t*(.63+grain(i)*.421)+i*.318)%1;
      const p=ahead(q,theta,q.r-.106+.054*sin(t*7+i));
      if(!outside(p.x-q.x,p.y-q.y,.134))continue;
      const h=.142+(i%3===2?.973:.581)*u;
      const k=sin(PI*u)*strength;
      glow(p,h,.115,cyan,k,.309);
      cord(trace,up(p,h),up(p,h-.213),.014,white,k);
    }
    for(const [x,y] of lamps)glow({x:q.x+x,y:q.y+y},.461,.81,cyan,.47*foam,1.183);
  }
  if(safeOnDeck(s.p,a))glow(s.p,1.199,1.911,cyan,.412);
  for (const q of env.loads) {
    const v=clamp((progress-.184)*2)*foam;
    const r=(q.ship?2.239:1.242)*(.84+.117*heat);
    const width=q.ship?.801:.973;
    const a=up(ahead(q,-q.yaw,-r),.114),b=up(ahead(q,-q.yaw,r),.114);
    const k=v*(.36+.31*heat);
    if(q.tun)wash(dye,q,r*.82,.087,ink,v*.817,t,.04);
    else {
      const tip=up(lerp(a,b,.63),.094);
      band(dye,a,tip,q.ship?.194:.733,ink,v*.732,q.ship?.816:.757);
      band(dye,tip,b,q.ship?.816:.757,ink,v*.732,q.ship?.156:.722);
      for(const side of [-1,1]){
        const angle=side*PI*.5-q.yaw;
        const u=ahead(tip,angle,width*.76);
        line(u,ahead(a,angle,q.ship?.23:.636),.041,.116,red,k);
        line(u,ahead(b,angle,q.ship?.21:.671),.041,.116,red,k);
      }
    }
    for(let j=0;j<3;j++) {
      const dir=q.yaw*.87+2.178*j;
      line(ahead(q,dir,.771),ahead(q,dir,1.765),.049,.129,red,v*.68);
    }
    glow(q,.128,r*1.439,red,v*(.251+.327*heat),1.728);
    if(progress<.513)continue;
    const fall=(progress*3.1+q.time*10)%1;
    const dir=direction(a,b);
    for(let j=0;j<4;j++){
      const p=ahead(q,dir+j*1.886,r*.613);
      const z=(1-fall)*(3.762+grain(q.x+j)*3);
      cord(trace,up(p,z+1.931),up(p,z),.024,j%2?hot:red,v*heat*.844);
      glow(p,z,.123,hot,v*heat);
    }
  }
}

function hull(e,a,t,tools){
  const {trace,dye,glow,hot,line}=tools;
  const q=crane(e);
  if(a?.id==='bale'){
    const heat=clamp(a.winded/a.wind);
    const site=a.origin;
    const s=2.06*(.625+.375*heat);
    const locked=a.locked?.844:.389;
    const turn=q.x*.3+q.y;
    wash(dye,site,s,.112,ink,locked,t,.094);
    for(const i of [-1,1]){
      const k=turn+PI*.5*i;
      const a=ahead(site,k,s);
      const b=ahead(a,k-PI*.5,s);
      line(a,b,.056,.124,red,.885);
    }
    for(let j=0;j<22;j++){
      const angle=j*2.4+sin(j)*.056;
      line(ahead(site,angle,s),ahead(site,angle,s+(.53+.561*heat)*sin(j*3.5)),.049,.129,red,locked);
    }
    glow(site,.12,s*1.311,red,locked*.651,1.34);
  }else{
    wash(dye,q,.941,.112,ink,.586,t);
    if(a?.id==='winch'&&a.stage==='live'){
      const progress=a.live/.754;
      const point=v=>up(ahead(a.origin,a.a+a.dir*(v-.5)*2.856,a.orbit),.391+.039*v);
      let last=q;
      for(let i=0;i<19;i++){
        const p=point(clamp(progress*progress*(3-2*progress)-i*.027));
        if(i)band(trace,last,p,.172,hot,.681*(1-i/19));
        last=p;
      }
    }
  }
}

export function playhouse(s,t,env,tools){
  if(!s.fight)return;
  tools.dye.base(0);
  for(const h of env.windups){
    const {a,pose}=h;
    if(a.steps && a.stage==='wind')a.steps.forEach((q,i)=>{
      const wait=a.wind-q.at+.052+.214*i;
      imprint(q,(a.winded-q.at)/wait,t,tools,a.id==='brine');
    });
    if(a.id==='negative') {
      const v=pose.u;
      const q=a.mirror;
      wash(tools.dye,q,v*2.06,.106,ink,.697,t,.147);
      for(let j=0;j<19;j++){
        const p=ahead(q,j*2.38+t,v*2.06);
        tools.glow(p,.339+1.681*tools.grain(j),.133,tools.cyan,sin(PI*v),.467);
      }
    }
    if(a.id==='swell')swelling(h,t,tools);
    if(weaveSluice(s,h,tools))continue;
    if(a.lines)tapestry(a,pose,t,tools);
    else if(darts.has(a.id)||a.id==='fold')pin(h,t,tools);
  }
  for(const e of s.enemies) {
    if(e.image && e.hp)wash(tools.dye,e.image,1.492,.071,ink,.571,t,.124);
    if(!e.hp||!e.pools)continue;
    for(const q of e.pools)imprint(q,1+(q.t-q.life)*(q.spent?2.09:.694),t,tools,e.model==='Puffer');
  }
  for(const roping of env.falls){
    chain(roping,t,tools);
    const {e}=roping;
    const a=e.attack?.stage==='recover'?null:e.attack;
    hull(e,a,t,tools);
    if(a?.id==='holdfast')plankStorm(s,env,a,t,tools);
  }
}

// Hairpin ends, the three threads of a braid and its displaced reflection.
// When snipped both ends pull back into their own spools. The empty lane is safe.
function tapestry(a,pose,t,{dye,trace,glow,line,grain,white,cyan}) {
  const live=a.stage==='live', heat=live?1:1-clamp(a.left/.544);
  const tint=live?red:charged(a)?rose:cyan;
  const phase=live?clamp(1-pose.release**2):1;
  for(const [i,l] of a.lines.entries()){
    const {start,end,cut}=l;
    const span=dist(start,end), progress=clamp((a.winded-l.at)*4.94);
    const retract=cut?clamp((a.winded-l.cutAt)*2.643):0;
    const strength=phase*(1-retract);
    if(!strength)continue;
    const color=cut?white:tint;
    const split=cut?clamp(l.split,.086,.914):1;
    const u=direction(start,end)+PI*.5;
    const n=live?9:3;
    for(const p of [start,end]){
      const tall=1.527*progress;
      wash(dye,p,.427,.074,ink,.681*strength);
      cord(dye,up(p,.105),up(p,tall),.083,ink,strength);
      cord(trace,up(p,.194),up(p,tall),.042,color,strength);
      glow(p,tall,.329,color,strength);
      for(let k=0;k<4;k++){
        const v=Math.PI*k*.5+t;
        const q=up(ahead(p,v,.166),tall-.251);
        cord(trace,up(p,tall),q,.039,white,strength);
        cord(trace,up(p,tall-.472),q,.033,color,strength);
      }
    }
    if(!cut) {
      band(dye,up(start,.071),up(end,.071),.132+.32*heat,lacquer,.425*progress);
      for(const k of [-1,1])
        line(ahead(start,u,.489*k),ahead(end,u,.489*k),.028,.091,rose,.811*progress);
    }
    function stitch(k,v) {
      const coil=v*span*1.63+TAU*k/3-t*7.8;
      const s=sin(v*PI);
      const wave=live&&k>2?(grain(k*37+i+Math.floor(v*21)+Math.floor(t*27))-.5)*1.18:0;
      const offset=(.115+.062*heat)*cos(coil)*s+.29*wave;
      const q=ahead(lerp(start,end,v),u,offset);
      return up(q,1.163-.761*s*(1-.563*heat)+.167*sin(coil)*s+wave*s);
    }
    for(const rev of (cut?[false,true]:[false])){
      const tail=rev?1:0;
      const to=rev?mix(split,1,retract):split*progress*(1-retract);
      for(let k=0;k<n;k++){
        let last=stitch(k,tail);
        for(let j=1;j<=24;j++){
          const v=mix(tail,to,j/24);
          const p=stitch(k,v);
          if(k===0)band(dye,last,p,.111,ink,.921*strength);
          band(trace,last,p,k===0?.052:k>2?.017:.031,k===0?color:k===1?white:live?rose:violet,
            k===0?strength:strength*.716);
          if(k===0&&j%2===0)glow(p,p.z,.473+heat*.477,color,strength*(.166+.179*heat));
          last=p;
        }
      }
      const knot=stitch(0,to);
      glow(knot,knot.z,.468,white,.871*strength);
      for(let k=0;k<7;k++){
        const v=(k*.171+t*.473)%1;
        const p=stitch(1,mix(tail,to,v));
        glow(p,p.z+.337*grain(i+k),.094,color,sin(v*PI)*strength,.286);
      }
    }
  }
}

function pin(h,t,{dye,trace,glow,line,white,hot}) {
  const {a,tip,pose}=h;
  const dart=a.id==='fold', live=a.stage==='live', k=live?1:clamp(pose.u*1.577);
  const origin=a.origin, aim=ahead(origin,a.a,a.reach), color=a.cue?hot:dart?linen:rose;
  const speed=live?pose.release:0;
  // A fine line in the water runs parallel to the needle above it.
  const u=a.a+PI*.5;
  band(dye,up(origin,.076),up(aim,.076),.116,ink,k*.512);
  const p=live?up(aim,.841):up(lerp(origin,aim,k),.949);
  if(!dart||!live) {
    band(trace,tip,p,live?.089:.018,color,.757,live?.149:.013);
    line(ahead(origin,u,.038),p,.054,.126,color,.696*k);
  }
  if(dart&&live) {
    const a1=edge(a,speed),z=1.032+.387*sin(PI*speed);
    const turn=a.a+(speed>.5?PI:0),tail=up(ahead(a1,turn,-.535),z);
    for(const j of [-1,1]){
      const b=up(ahead(tail,u,j*.673),z+.183*sin(speed*29));
      const pt=up(ahead(a1,turn,.295),z);
      band(dye,b,pt,.203,ink,.826,.091);
      band(trace,b,pt,.182,j===-1?linen:white,.985,.014);
      line(a1,ahead(a1,turn,-1.627),.173,z,hot,.788);
    }
    glow(a1,z,.691,color,.858);
  }else if(!dart&&live){
    const q=up(ahead(origin,a.a,a.reach*speed),.924);
    glow(q,q.z,.792,white,.756);
  }
  for(let i=0;i<9;i++){
    const v=(i*.112+1.139*t)%1;
    const q=lerp(origin,aim,v);
    glow(q,.931,.111,color,sin(PI*v)*k*.943,.273);
  }
}

function imprint(q,age,t,tools,water=false){
  const {dye,glow,trace,grain,line,cyan,hot,white}=tools;
  const r=q.r, v=clamp(age), burst=clamp((age-1)*1.42);
  const k=clamp(v*3.7)*(1-burst);
  const pulse=clamp((v-.638)*2.872);
  const size=r*(.587+.413*clamp(v*2.37));
  if(k<.001)return;
  if(water){
    // Swelling bubbles and the fine specular threads on their upper rim.
    wash(dye,q,size,.081,[.021,.278,.376],k*.784,t,.032);
    for(let i=0;i<7;i++){
      const radius=size*(i?.147:.47);
      const u=i?ahead(q,TAU*i/6,size*.72):q;
      const h=radius*(.436+pulse);
      glow(u,h,radius*1.434,cyan,.526*k);
      let old=up(ahead(u,.416,radius),h);
      for(let j=1;j<15;j++){
        const pt=up(ahead(u,j*.32+.416,radius),h+.194*sin(j*.321));
        band(trace,old,pt,.032,j<7?white:cyan,k);
        old=pt;
      }
    }
  }else{
    // Wet wash darkens first, with dry flecks breaking off the advancing lip.
    wash(dye,q,size,.078,ink,.89*k,t,.13);
    wash(dye,q,size*.761,.089,lacquer,k*(.737+.251*pulse),-t,.116);
    for(let j=0;j<21;j++){
      const a=j*2.479;
      const rad=size*(.752+grain(j+q.y)*.498);
      const pt=ahead(q,a,rad);
      band(dye,up(ahead(q,a,rad*.57),.096),up(pt,.092),.126,ink,k,.037);
      if(j%3){
        const tip=ahead(pt,a,.326*grain(j));
        line(pt,tip,.075,.107,j%2?linen:rose,k);
      }
      if(j%5===0)glow(pt,.158+sin(j+t)*.076,.139,white,k*.657);
    }
    // Split hoof, or a mirrored stroke when the player was swinging.
    for(const side of [-1,1]){
      const p=ahead(q,q.a+side*PI*.5,.136*size);
      const a=q.a-side*.283;
      band(dye,up(ahead(p,a,-.27*size),.112),up(ahead(p,a,.28*size),.115),.167*size,linen,k,.031);
      band(trace,up(p,.123),up(ahead(p,a,.224*size),.123),.095,hot,k,.014);
    }
    if(q.reach>0) {
      for(let i=0;i<17;i++){
        const a=q.a+(i/8-1)*1.286;
        const p=ahead(q,a,q.reach);
        const v=clamp(i/16);
        const height=.166+.426*sin(v*PI);
        line(p,ahead(p,a+PI*.5,.644),.059,height,rose,k);
        line(p,ahead(q,a,.152),.153,.091,rose,k*.417);
      }
    }
  }
  glow(q,.177,size*1.224,red,(.174+.486*pulse)*k,.993);
  for(let j=0;j<9;j++){
    const a=TAU*j/9;
    const pt=ahead(q,a,size*(.172+burst*.752));
    const h=.13+pulse*.47+burst*2.913*grain(j*7);
    const b=up(pt,h);
    band(trace,b,up(ahead(pt,a,.153),.119),.067,red,pulse*k,.034);
    glow(pt,h,.134,red,pulse*k,.419);
  }
}

function swelling(h,t,{trace,line,glow,hot,white,grain}){
  const {e,pose,a}=h;
  for(let i=0;i<19;i++) {
    const theta=TAU*i/19;
    const k=clamp(pose.load+pose.cast);
    const r=a.stage==='wind'?1.017+2.924*pose.load:3.944;
    const start=ahead(e,theta,.827);
    const point=ahead(e,theta,r);
    const bright=i%3===0;
    line(point,start,.041,.128,hot,.92*k);
    const u=pose.release || ((t*2.4+grain(i))%1)*.29;
    const tip=lerp(start,point,u);
    const tail=lerp(start,point,clamp(u-.407));
    const z=1.261*(1-u)+sin(u*PI)*.341;
    band(trace,up(tail,z+.219),up(tip,z),.118,bright?white:red,k,.002);
    glow(tip,z,.317,hot,k);
  }
}
