import {destination} from './tomorrow.js';
import {elite,courier,allowed,shipLamp,cleats} from './districts.js';
// Short lived effects are drawn in batches of real geometry. A soft
// transparent quad is used only for light falloff, steam and contact shadows.
import * as T from './three.min.js';
import {focus} from './journey.js';
import {handSweep,splice,tailOpen,perfect,threat,targetList,caught,progress,threaded,lineSegments,range,flying} from './combat.js';
import {areas,spans,local,dist,angle,offset,clamp,landmark,open,pointOn,gateX,pt} from './world.js';
import {has} from './craft.js';
const {sin,cos,PI}=Math,TAU=2*PI;
const teal=0x57ffe0,ivory=0xfffee6,amber=0xffbb4a,red=0xff5345,ink=0x351821;
const seed=i=>{const x=sin(i*77.541)*3829.22;return x-Math.floor(x);};

export function stageEffects(scene){
  const dummy=new T.Object3D(),palette=new Map(),all=[];
  const color=c=>{
    if(!palette.has(c)) palette.set(c,new T.Color().setHex(c,T.LinearSRGBColorSpace));
    return palette.get(c);
  };
  function batch(geo,capacity,blend=0,soft=false){
    const fade=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
    geo.setAttribute('density',fade);
    const mat=new T.ShaderMaterial({
      vertexShader:`
        attribute float density;
        varying vec4 light;
        varying vec2 xy;
        void main(){
          xy=uv*2.-1.;
          light=vec4(instanceColor,density);
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec4 light;
        varying vec2 xy;
        void main(){
          float a=light.a;
          ${soft?'a*=pow(max(0.,1.-dot(xy,xy)),2.56);':''}
          gl_FragColor=vec4(light.rgb,a);
        }`,
      depthWrite:!blend,side:T.DoubleSide,transparent:!!blend,
      blending:blend===2?T.AdditiveBlending:T.NormalBlending,
    });
    mat.forceSinglePass=true;
    const pack=new T.InstancedMesh(geo,mat,capacity);
    pack.instanceMatrix.setUsage(T.DynamicDrawUsage);
    pack.frustumCulled=false;pack.renderOrder=all.length;
    pack.setColorAt(0,color(ivory));
    scene.add(pack);all.push(pack);
    return (c,a,x,h,z,w,b=w,d=w,rx=0,ry=0,rz=0,q=null)=>{
      const n=pack.count;
      if(n>=capacity||a<=.002||w<=0)return;
      dummy.position.set(x,h,z);dummy.scale.set(w,b,d);
      if(q) dummy.quaternion.copy(q);
      else dummy.rotation.set(rx,ry,rz,'YXZ');
      dummy.updateMatrix();
      pack.setMatrixAt(n,dummy.matrix);pack.setColorAt(n,color(c));
      fade.setX(n,a); pack.count++;
    };
  }
  const shade=batch(new T.PlaneGeometry(2,2),72,1,true);
  const bars=batch(new T.BoxGeometry(1,1,1),852,1);
  const loops=batch(new T.RingGeometry(.948,1,72),116,1);
  const orbs=batch(new T.SphereGeometry(1,12,8),286);
  const wisps=batch(new T.IcosahedronGeometry(1,0),240);
  const dust=batch(new T.IcosahedronGeometry(1,0),570,2);
  const bloom=batch(new T.PlaneGeometry(2,2),312,2,true);
  const smoke=batch(new T.PlaneGeometry(2,2),120,1,true);
  const ring=(c,a,x,z,r,h=.098)=>loops(c,a,x,h,z,r,r,r,-PI*.5);
  const contact=(x,z,r,a=.82,h=.063)=>shade(0x040c16,a,x,h,z,r,r*.8,1,-PI*.5);

  const floor=batch(new T.CircleGeometry(1,48),84,1);
  const fog=batch(new T.PlaneGeometry(2,2),224,2,true);
  const palette2=[0xfcdf88,0x78f9eb,0x99dbfb];
  // Dynamic translucent triangular patches for pin fields and sector telegraphs.
  const patches=new T.BufferGeometry();
  const positions=new T.Float32BufferAttribute(new Float32Array(3*3*384),3);
  const colors=new T.Float32BufferAttribute(new Float32Array(3*4*384),4);
  patches.setAttribute('position',positions);patches.setAttribute('tint',colors);
  const area=new T.Mesh(patches,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'attribute vec4 tint;varying vec4 c;void main(){c=tint;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec4 c;void main(){gl_FragColor=c;}'}));
  area.frustumCulled=false;area.renderOrder=-1;scene.add(area);
  let count=0;
  function triangle(a,b,c,h,tint,density){
    const col=color(tint);
    for(const p of [a,b,c]){
      positions.setXYZ(count,p.x,h,p.y);
      colors.setXYZW(count++,col.r,col.g,col.b,density);
    }
  }
  function line(a,b,h,width,c,alpha=1,thick=width){
    const d=dist(a,b);
    if(d<=.003)return;
    bars(c,alpha,(a.x+b.x)*.5,h,(a.y+b.y)*.5,d,thick,width,0,-angle(a,b),0);
  }
  function arc(p,h,rad,a,b,c,alpha=.8,width=.068,fill=0){
    const n=Math.max(3,Math.ceil((b-a)*9.33));
    let start=offset(p,a,rad);
    for(let j=1;j<=n;j++){
      const finish=offset(p,a+(b-a)*j/n,rad);
      line(start,finish,h,width,c,alpha,.029);
      if(fill)triangle(p,start,finish,h-.018,c,fill);
      start=finish;
    }
  }
  function disk(q,r,c,alpha,h=.077){floor(c,alpha,q.x,h,q.y,r,r,1,-PI/2);}
  function draw(s,t,view,camera,room,p,center,shot,boat){
    count=0;
    for(const pack of all) pack.count=0;
    const glow=(x,h,z,r,c,a)=>bloom(c,a,x,h,z,r,r,1,0,0,0,camera.quaternion);
    function vapor(x,h,z,r,alpha=1){
      for(let i=0;i<9;i++){
        const u=(t*.478+i*.372)%1;
        const b=(.127+u*.208)*r;
        smoke(0xffebbd,alpha*.224*(1-u),x+sin(9*u+i)*.129*r,h+u*r,z+cos(10*u+i)*.091,b,b*1.76,1,0,0,0,camera.quaternion);
      }
    }

    const show=!(view.title||view.orbit||shot||s.finished);
    const active=show&&s.mode!=='choice';
    const near=(x,z,r=1)=>Math.abs(center.x-x)<center.w*.56+r&&Math.abs(center.z-z)<center.depth+r;
    const bloomAt=(o,h,r,c,a)=>glow(o.x,h,o.y,r,c,a);
    const field=(q,r,c,a,h=.079)=>fog(c,a,q.x,h,q.y,r,r,1,-PI/2);
    function strand(a,b,c,opacity=1,elevation=.889,weight=1){
      const d=dist(a,b);
      if(d<.034)return;
      line(a,b,elevation,.126*weight,0x10303e,.78*opacity);
      line(a,b,elevation+.041,.079*weight,c,opacity);
      line(a,b,elevation+.073,.027*weight,ivory,opacity*.954);
      line(a,b,.097,.076,c,.271*opacity);
      for(let j=0;j<d*1.83;j++){
        const u=(j/(d*1.83)+t*(.27+.031*seed(j)))%1;
        const q=offset(pointOn(a,b,u),angle(a,b)+PI/2,.103*sin(t*8+u*12.8));
        dust(j%3?c:ivory,opacity*.819,q.x,elevation+.081+.063*cos(t*5+j),q.y,.084,.034,.033,0,-angle(a,b),.31);
        if(j%3===0)bloomAt(q,elevation,.476,c,.197*opacity);
      }
    }
    function needle(o,c,h=.968){
      contact(o.x,o.y,.531,.858);
      for(const j of [-1,1])ring(c,.684,o.x,o.y,.478+j*.064,.135);
      bars(0x712f29,1,o.x,h*.461,o.y,.106,h*.904,.106);
      orbs(c,1,o.x,h,o.y,.157,.216,.157);
      wisps(ivory,1,o.x,h+.147,o.y,.076,.184,.076);
      bloomAt(o,h,.897,c,.426);
    }
    function target(o,ct,c){
      const alpha=.73+.27*sin(t*3.024);
      const h=1.44+.097*sin(t*3+o.x);
      contact(o.x,o.y,.682,.427);
      ring(c,alpha,o.x,o.y,.638,.116);
      ring(ct?ivory:c,alpha,o.x,o.y,.821+.044*sin(t*4),.118);
      field(o,1.321,c,ct?.59:.211);
      if(ct)glow(o.x,h*.71,o.y,.908,c,.556);
    }
    const hearth=0xff8825;
    for(const [key,o] of Object.entries(areas)){
      const x=o.x,z=o.y;
      if(!near(x,z,17))continue;
      const kitchen=key==='Kitchen';
      if(kitchen||key==='Tower'||key==='Works'){
        glow(x-(kitchen?1:0),1.47,z-7.67,3.63,hearth,.51);
        for(const sign of [-1,1])glow(x+sign*7.96,1.19,z-7.31,1.883,hearth,.287);
        for(let j=0;j<32;j++){
          const u=(t*(.331+.073*seed(j+7))+seed(j+6))%1;
          dust(hearth,.78*(1-u),x-(kitchen?1:0)+(seed(j+3)-.5)*3+.18*sin(u*9),.419+u*3.78,z-7.57+seed(j),.026,.04,.021);
        }
      }
      if(kitchen){
        glow(x-3.21,2.89,z-7.326,1.72,amber,.386);
        glow(x+5.983,3.11,z-7.489,2.278,amber,.471);
        glow(x+.76,2.981,z-7.09,1.971,amber,.569);
        vapor(x+4.945,2.48,z-5.853,1.491);
        if(!s.meal||s.won||shot)for(const a of [.728,3.51])vapor(x+a,1.975,z-5.117,.863);
      }
      if(key==='Tower')for(const sign of [-1,1])glow(x+sign*6.34,1.947,z-7.611,1.971,amber,.48);
      if(key==='Rain'){
        for(const j of [-1,1]){
          const q=pt(x+j*2.986,z-8.864);
          for(let k=0;k<5;k++){
            const sx=q.x+(k-2)*.173;
            bars(0x6abfd9,.619,sx,2.089,q.y,.1834,4.121,.164);
            const u=(t*.913+k*.137)%1;
            bars(0xd9fcfc,.587,sx,.26+u*3.617,q.y+.086,.131,.581,.055);
            vapor(sx,.113,q.y+.211,.684,.83);
          }
          field(q,1.572,0x61e3fc,.347);
        }
        if(!view.reduced)for(let j=0;j<180;j++){
          const sx=x-15+30*seed(j+362),sy=z-10+20*seed(j+437);
          const u=(t*1.43+seed(j))%1;
          if(!near(sx,sy))continue;
          bars(0x91dce8,.29,sx+u*.42,(1-u)*7.911,sy,.015,.387,.012,0,0,.089);
          if(u>.845)ring(0xc2f1ff,.182,sx+.416,sy,.086+(u-.845)*1.911,.048);
        }
      }
      if(key==='Garden'){
        for(let j=0;j<74;j++){
          const u=(t*(.14+seed(j+1)*.11)+seed(j+22))%1;
          const sx=x-11+seed(j)*12+u*11.67,sy=z+sin(t*.883+j)+18*(seed(j+14)-.5);
          if(near(sx,sy))wisps(j%3?0xec6531:amber,1,sx,.132+(1-u)*5.7,sy,.112,.035,.066,t*2+j,j+t*2,.86*sin(t*4+j));
        }
      }
      if(key==='Quay'&&near(boat.x,boat.y)){
        for(let j=0;j<3;j++){
          const u=(t*.371+j/3)%1;
          loops(0x90cfed,.261*(1-u),boat.x,-4.975,boat.y,1.63+u*2.767,3.47+u*2.154,1,-PI*.5);
        }
      }
      if(key==='Atrium')glow(0,1.089,0,1.477,amber,.387);
      for(let j=0;j<64;j++){
        const a=seed(j*3)*TAU;
        const sx=x+(seed(j+147)-.5)*30+.481*cos(t*.522+j),sy=z+(seed(j+48)-.5)*20+.38*sin(t*.55+j);
        if(near(sx,sy)){
          const h=.27+((seed(j+73)+t*.118)%1)*4.38;
          const size=.016+.013*sin(t*2.61+a);
          dust(j%4?0xffdf8e:teal,.647,sx,h,sy,size,size*1.387,size);
        }
      }
    }
    for(const b of spans){
      for(const mouth of [b.from,b.to]){
        for(const sign of [-1,1]){
          const q=offset(mouth,b.east?PI/2:0,sign*2.75);
          if(near(q.x,q.y))bloomAt(q,1.29,1.22,amber,.389);
        }
      }
    }
    if(!open(s))glow(gateX,1.131,.85,1.97,red,.33);
    contact(p.x,p.y,.673,.871);
    if(show&&s.mode==='play'){
      const ahead=offset(p,p.angle,.682);
      const back=s.stanza.length===3&&!s.thread&&destination(s);
      if(back&&dist(back,p)>.94){
        // A double bracket shows exactly where an empty-handed recall lands.
        for(const k of [0,PI])arc(back,.129,.673,t+k,t+k+2.617,0xfbd5f4,.879,.057);
        for(let i=2;i<s.tempo.frames.length;i+=5){
          const a=s.tempo.frames[i];
          dust(0xffc8e8,.765,a.x,.158,a.y,.043,.073,.048);
        }
      }
      if(s.partner){
        const q=s.partner.actor;
        contact(q.x,q.y,.719,.373);
        arc(q,.167,.812,0,TAU,0xffd0eb,.86,.052);
        for(let i=0;i<12;i++){
          const v=offset(q,t*2+i*2.32,.644);
          dust(0xffdfac,.923,v.x,.28+(t+i*.12)%1.58,v.y,.058,.077,.05);
        }
        if(q.end)for(const [a,b] of lineSegments(q,q))strand(a,b,0xffd9b7,.819,.73,1.031);
      }
      field(p,1.271,teal,.122);
      wisps(0xffdc92,1,ahead.x,.141,ahead.y,.147,.042,.082,0,-p.angle,.24);
      if(s.parry>0||s.guard){
        const col=s.parry>0?ivory:0x9bceff;
        ring(col,.91,p.x,p.y,.867,.773);
        bloomAt(p,.978,1.091,col,.256);
      }
      if(s.zone==='Kitchen'||s.zone==='Atrium'||s.zone==='Quay'||s.won&&s.zone==='Tower'){
        const o=landmark(s.zone),far=!focus(s);
        if(!s.trial){
          target(o,!far,amber);
          if(far){wisps(amber,1,o.x,1.603+.13*sin(t*3),o.y,.119,.249,.1);bloomAt(o,1.6,1,amber,.35);}
        }
      }
      if(s.thread){
        const q=s.thread.end,anchor=s.thread.pin;
        const c=s.thread.wind>=.98?amber:teal;
        if(anchor){
          triangle(p,q,anchor,.118,teal,.139);
          strand(p,anchor,amber,.837,.754,.871);
          strand(anchor,q,amber,.837,.754,.871);
          needle(anchor,amber);
          if(has(s,'glaze')){disk(anchor,3.8,0x5bd2fe,.137);ring(0x89e9ff,.422,anchor.x,anchor.y,3.8);}
        }
        strand(p,q,c);
        contact(q.x,q.y,.68);
        ring(c,.78,q.x,q.y,.728);
        arc(p,.173,.763,-PI*.5,-PI*.5+TAU*s.thread.wind,c,.933,.058);
        if(dist(p,q)>range(s)+2.06)ring(red,.89,p.x,p.y,.977);
      }
    }

    if(active){
      const letter=courier(s);
      if(letter&&near(letter.x,letter.y)){
        glow(letter.x,1.166,letter.y,1.344,amber,.444);
        ring(amber,.623,letter.x,letter.y,.491+.037*sin(t*5));
        field(letter,1.62,amber,.258);
        for(let i=0;i<11;i++){
          const q=offset(letter,i*.983+t,.535);
          dust(amber,.731,q.x,(i*.248+t*.487)%1.93,q.y,.031,.056,.031);
        }
      }
      for(const net of s.traps){
        const {a,b,c}=net,opacity=clamp((net.life-net.t)*3,0,1);
        triangle(a,b,c,.122,0x84a4ff,.214*opacity);
        for(const [x,y] of [[a,b],[b,c],[c,a]]){
          strand(x,y,0xb8bdff,.76*opacity,.237,.763);needle(x,0xb8bdff,.31);
        }
      }
      for(const wheel of s.blades){
        strand(wheel,offset(wheel,wheel.t*6.89,3.18),0xff9245,.87,.653,1.67);
      }
      for(const trace of s.scars){
        if(trace.fire)strand(trace.a,trace.b,0xff722f,.831*(1-trace.age/trace.life),.173,.833);
      }
      for(const memory of s.echoes){
        const {a,b,t:age,delay}=memory;
        const knot=splice(p,s.thread,memory);
        const c=knot?teal:age<delay?0xff728b:0xff293f;
        if(knot){
          ring(teal,.997,knot.x,knot.y,.341+.093*sin(t*7),.319);
          wisps(ivory,1,knot.x,.735,knot.y,.156,.257,.139,0,t*2.5,.785);
          bloomAt(knot,.792,1.23,teal,.73);
        }
        const k=clamp(age/delay,0,1);
        line(a,b,.157,1.19,c,.164+.14*k,.033);
        for(const j of [-1,1]){
          const da=angle(a,b)+PI/2;
          line(offset(a,da,j*.583),offset(b,da,j*.583),.182,.058,c,.775,.039);
        }
        if(k===1)strand(a,b,c,1,.772,2.72);
        else{
          const mid=pointOn(a,b,.5);
          for(const y of [a,b])line(y,pointOn(y,mid,k),.246,.134,ivory,.81);
        }
      }
      for(const f of s.drafts){
        const k=clamp(f.t/f.delay,0,1);
        disk(f,f.r,red,.253);
        if(f.ice)ring(0xb3e9ff,.858,f.x,f.y,f.r-.19,.175);
        ring(amber,.911,f.x,f.y,f.r,.146);
        disk(f,f.r*k,0xff7653,k*.41,.155);
        if(k===1)for(let j=0;j<14;j++){
          const q=offset(f,j*2.27,f.r*seed(j));
          dust(f.ice?0x6bddff:j%2?red:amber,.917,q.x,.766,q.y,.117,1.12,.112);
        }
      }
      if(s.trial){
        const lamp=shipLamp(s);
        bloomAt(lamp,1.28,1.74,teal,.741);
        line(lamp,boat,.273,.067,teal,.8);
        for(const [j,v] of cleats.entries()){
          if(s.ropes[j]){strand(v,boat,amber,.77,.712,.65);ring(teal,.853,v.x,v.y,.583);}
          else line(lamp,v,.253,.073,amber,.51);
        }
      }
      for(const o of targetList(s)){
        if(o.cut)continue;
        const linked=caught(o,p,s.thread,.656);
        const owner=s.enemies.find(elite);
        if(owner&&owner.kind!=='Regent'&&!owner.armour)continue;
        if(o.dim){
          ring(0x4a8ba6,.677,o.x,o.y,.593,.114);
          continue;
        }
        const v=linked&&(o.tail?tailOpen(s,owner,s.thread):s.zone!=='Garden'||allowed(s,o.k,s.thread));
        if(o.cup){
          bloomAt(o,.912,1.31,0x87faff,.724);
          for(let j=0;j<12;j++){
            const q=offset(o,t+j*2.21,.574);
            dust(0xcbffff,.82,q.x,(j*.152+t)%1.745,q.y,.043,.142,.043);
          }
        }
        if(o.tail&&owner){
          const c=tailOpen(s,owner,s.thread)?teal:amber;
          line(owner,o,.211,.078,c,.933);
          arc(o,.214,.998,owner.angle-.682,owner.angle+.682,ivory,.819,.097);
        }
        if(s.zone==='Garden'&&!o.tail&&o.k){
          if(o.k===1){
            ring(amber,.917,o.x,o.y,1.032,.142);
            for(let j=0;j<4;j++){
              const q=offset(o,j*PI/2+t*.562,.962);
              wisps(amber,1,q.x,.183,q.y,.102,.086,.126);
            }
          }else{
            for(let j=0;j<3;j++)line(offset(o,j*TAU/3,1.113),offset(o,(j+1)*TAU/3,1.113),.164,.058,0x7ffbde);
          }
        }
        const c=v||o.lamp?teal:s.zone==='Rain'?0x8edcff:amber;
        target(o,v,c);
        if(s.zone==='Tower'){
          needle(o,c,1.382);
        }
      }
      for(const ringlet of s.rings){
        const c=0xff6357;
        for(const k of [-1,1]){
          ring(c,.92,ringlet.x,ringlet.y,Math.max(.014,ringlet.r+ringlet.width*k),.134);
        }
        for(let j=0;j<47;j++){
          const a=j/47*TAU,q=offset(ringlet,a,ringlet.r);
          dust(amber,.89,q.x,.3+.109*sin(t*9+j),q.y,.171,.046,.036,0,-a+PI/2,.07);
        }
      }
    }
    if(active){
      const hand=handSweep(s);
      if(hand){
        const {pivot,hub,spin,start,tip,angle:a,live,wind}=hand;
        const c=live?red:amber;
        const safe=dist(p,pivot)<=hub;
        ring(safe?teal:ivory,.86,pivot.x,pivot.y,hub,.152);
        disk(pivot,hub,teal,safe?.27:.123,.142);
        for(let j=0;j<12;j++){
          const arm=offset(pivot,j*TAU/12,2.007);
          wisps(j*1/12<=wind?c:ivory,.886,arm.x,.312,arm.y,.059,.093,.137,0,-j*TAU/12,.13);
        }
        if(!live){
          arc(pivot,.175,hub+1.31,a+Math.min(0,spin*1.29),a+Math.max(0,spin*1.29),c,.742,.061);
          const head=offset(pivot,a+spin*1.29,hub+1.31);
          triangle(head,offset(head,a+spin*.03,.394),offset(head,a+spin*2.862,.394),.188,c,.894);
        }
        line(start,tip,.208,.41,c,live?.498:.209,.059);
        line(start,pointOn(start,tip,wind),.292,.096,c,.991,.067);
        if(live)strand(start,tip,c,.955,.429,1.31);
        const q=offset(tip,a,-.66);
        triangle(offset(tip,a,.109),offset(q,a+PI*.5,.298),offset(q,a-PI*.5,.298),.256,c,.986);
        bloomAt(tip,.48,.847,c,.58);
      }
    }
    for(const e of s.enemies){
      if(e.action==='cocoon'&&!view.title){
        const build=shot?clamp(shot.u*2.71,0,1):1;
        const ties=targetList(s).filter(o=>!o.cut);
        for(const o of ties){
          if(shot)needle(o,amber,1.382);
          const q=pointOn(o,e,build);
          strand(o,q,0xff9561,.927,1.313,1.073);
        }
        // Two helices close around the actual winged actor, then unravel as
        // the player cuts the corresponding floor knots.
        for(const o of ties){
          const turns=2.67*TAU;
          const phi=o.k*PI+t*.593;
          for(let j=0;j<59*build;j++){
            const u=j/59;
            const r=(1.342+.568*sin(u*PI))*(.946+.054*cos(t*3+u*TAU));
            const a=phi+turns*u;
            const x=offset(e,a,r),y=offset(e,a+turns/59,r);
            const h=.433+2.503*u;
            line(x,y,h,.052,j%4?amber:ivory,.862);
            if(j%4===0)wisps(0xffcf8e,.949,x.x,h,x.y,.084,.112,.073);
          }
        }
      }
      contact(e.x,e.y,e.r*1.497,flying(e)?.66:.87);
      const r=e.r,fly=flying(e),boss=elite(e);
      if(e.kind==='Carp'){
        for(const lamp of targetList(s)){
          if(lamp.dim||!e.armour)continue;
          const pulse=caught(lamp,p,s.thread,.716)&&caught(e,p,s.thread,.716);
          line(e,lamp,.132,.05,pulse?ivory:0x63bcd6,pulse?.94:.657);
        }
      }
      if(e.kind==='Kiln')vapor(e.x,2.21,e.y,1.112,.77);
      const y=fly?boss?1.907:1.484:.82;
      const eye=offset(e,e.angle,r*.931);
      const gold=perfect(e);
      const c=gold?0xffd854:0xff5251;
      if(active&&e.action!=='cocoon'){
        const h=.154;
        const focus=offset(e,e.angle,r+.411);
        const pointing=offset(e,e.angle,r+.776);
        triangle(offset(focus,e.angle+PI/2,.205),offset(focus,e.angle-PI/2,.205),pointing,h,c,.827);
        const top=fly?boss?3.29:2.289:1.819;
        if(!boss){
          const extent=r*2.087;
          const a=offset(e,PI,extent*.5),b=offset(e,0,extent*.5);
          line(a,b,top,.128,0x161621,.95);
          line(a,pointOn(a,b,e.hp/e.max),top+.056,.083,0xf96555,1,.098);
        }
        if(e.plates){
          for(let j=0;j<e.plates;j++){
            const slot=offset(e,0,(j-(e.plates-1)*.5)*.249);
            wisps(j<e.armour?0x8bd8fd:0x455162,1,slot.x,top+.244,slot.y,.098,.144,.083,0,0,.115);
          }
        }
        for(let j=0;j<e.knots;j++){
          const q=offset(e,t*4+j*PI,r+.102);
          wisps(teal,1,q.x,y+.54,q.y,.117,.147,.122,t,0,t*2);
          bloomAt(q,y+.54,.5,teal,.493);
        }
        if(e.riposte&&!gold){
          arc(e,.176,r+.377,-PI*1.433+t,-PI*.631+t,0x93d5ff,.94,.101);
          arc(e,.176,r+.377,-PI*.433+t,PI*.369+t,0x93d5ff,.94,.101);
        }
        if(e.action==='stun'){
          if(boss)arc(e,.159,r+.38,-PI*.5,-PI*.5+TAU*(1-progress(e)),amber,.953,.105);
          for(let j=0;j<3;j++){
            const q=offset(e,t*3.71+j*TAU/3,r*.861);
            dust(amber,.95,q.x,top+.192,q.y,.109,.139,.098);
          }
        }
        if(e.action==='wind'||e.action==='strike'){
          const live=e.action==='strike';
          const u=live?1:progress(e);
          const q=threat(e);
          bloomAt(eye,y,gold?1.39:.59+.48*u,c,.61);
          if(gold){
            arc(e,.228,r+.343,0,TAU,amber,1,.097);
            ring(ivory,.66,e.x,e.y,r+.672,.213);
          }
          if(e.attack==='bell'||e.attack==='pool'||e.attack==='slag'){
            if(e.attack==='bell')ring(c,.631,e.x,e.y,e.reach,.113);
            arc(e,.187,r+.327,-PI*.5,-PI*.5+TAU*u,c,.943,.102);
            disk(e,r+u*.548,c,.315);
          }else if(e.attack==='fan'){
            for(const side of [-1,1])line(e,offset(e,e.angle+e.spread*side,e.reach),.121,.072,c,.813);
            arc(e,.158,e.reach,e.angle-e.spread,e.angle+e.spread,c,.845,.082,live?.438:.16);
            arc(e,.211,u*e.reach,e.angle-e.spread,e.angle+e.spread,ivory,.582,.057);
          }else if(q.range){
            line(e,q.to,.101,q.width*2,c,.21,.04);
            for(const side of [-1,1]){
              const a=e.angle+PI/2;
              line(offset(e,a,side*q.width),offset(q.to,a,side*q.width),.133,.043,c,.811,.04);
            }
            if(!live){
              line(e,pointOn(e,q.to,u),.171,.071,gold?ivory:red,.93);
              if(e.attack==='sweep'){
                arc(e,.131,2.267,e.angle+Math.min(0,e.spin*3.36),e.angle+Math.max(0,e.spin*3.36),red,.78,.049,.11);
              }
            }else if(['dart','sweep'].includes(e.attack)){
              strand(eye,q.to,c,1,.849,2.267);bloomAt(q.to,.783,1.177,red,.63);
            }
          }
        }
      }
    }
    if(show)for(const f of s.fx){
      const a=clamp(f.t/f.max,0,1),u=1-a;
      const color=f.kind==='hurt'||f.kind==='mirror'?red:['parry','pin','shell','break','hit'].includes(f.kind)?amber:teal;
      if(f.end)strand(f,f.end,color,a,.74,f.size*(.77+u*2.42));
      else{
        const r=(.244+u)*f.size;
        ring(color,a,f.x,f.y,r,.159);
        for(let i=0;i<14;i++){
          const q=offset(f,i*2.432+f.a,r*(.555+.725*seed(i)));
          const h=f.kind==='mend'?u*2.37:.661+sin(u*PI)*r*.688*seed(i+4)-u*.45;
          dust(i%3?color:ivory,a,q.x,h,q.y,(.127+r*.045)*a,.043*a,.054*a,0,-i*2.432,u*.731);
        }
        bloomAt(f,.832,r*.751,color,a*.507);
      }
    }
    area.visible=count>0;patches.setDrawRange(0,count);positions.needsUpdate=colors.needsUpdate=true;
    for(const pack of all){
      pack.visible=!!pack.count;
      if(!pack.count)continue;
      pack.instanceMatrix.needsUpdate=true;pack.instanceColor.needsUpdate=true;
      pack.geometry.attributes.density.needsUpdate=true;
    }
  }
  return {draw,dispose(){area.material.dispose();patches.dispose();for(const pack of all){pack.dispose();pack.geometry.dispose();pack.material.dispose();}}};
}
