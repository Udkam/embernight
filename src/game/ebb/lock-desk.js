import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {lockCourt,lockLedger,lockPads} from './lock-layout.js';

// A soft-edged skin of water over the existing paved channel. This is only
// an appearance cue in the three shots; the real surge uses its own contact.
function filmedCurrent(group){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{beat:{value:0}},
    vertexShader:`
      varying vec2 tex;
      void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
    `,
    fragmentShader:`
      uniform float beat;varying vec2 tex;
      void main(){
        float drift=(tex.x-beat*.31)*23.0;
        float curl=sin(drift*.72+tex.y*7.5)*.085+sin(drift*.31)*.071;
        float shore=1.0-smoothstep(.13,.51,abs(tex.y-.48+curl));
        float head=smoothstep(.04,.27,tex.x)*(1.0-smoothstep(.75,.98,tex.x));
        float comb=sin(drift+sin(tex.y*12.2+drift*.22)*.49);
        float glint=smoothstep(.54,.97,comb)*smoothstep(-.42,.89,sin(drift*.282-tex.y*14.0));
        vec3 dyed=mix(vec3(.09,.31,.38),vec3(.57,.74,.73),glint*.81);
        gl_FragColor=vec4(dyed,shore*head*(.43+.31*glint));
      }
    `,
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(15.2,3.92),mat);
  mesh.rotation.x=-Math.PI/2;
  mesh.position.set(.18,.159,.67);
  mesh.visible=false;mesh.layers.set(paintOnlyLayer);group.add(mesh);
  return active=>{
    mesh.visible=!!active&&active.gauge>.058&&active.part<.999;
    if(mesh.visible){
      mat.uniforms.beat.value=active.quiet?.54:active.gauge*.73+active.part*.694;
      mesh.position.x=-2.31+3.69*active.gauge;
    }
  };
}

export function mountLockDesk(o,put,batch,mat,group){
  if(o.id!==lockCourt)return ()=>{};
  const [x,z]=lockLedger;
  // It is the real signed ledger at the south rail. The cut does not
  // move the table nearer to the fighters, nor the character to the rail.
  const desk=put('LockShiftRegister',x,z+.37,1.155,.163,.007);
  const card=desk.getObjectByName('LockShiftCard'),arm=desk.getObjectByName('LockShiftNeedle');
  const rest=card?.position.clone(),stand=arm?.rotation.z??0;
  const showWater=filmedCurrent(group);
  const sign=batch();
  for(const [x,z,span,depth] of lockPads.slice(2)) {
    const w=span-.095,h=depth-.055;
    const [u,v]=[x-w,z-h];
    for(const [wx,wz,a,b] of [[u,v,1,1],[x+w,v,-1,1],[u,z+h,1,-1],[x+w,z+h,-1,-1]]){
      sign.line([wx,wz+b*.52],[wx,wz],.1,.161,'ffefc6',.654);
      sign.line([wx,wz],[wx+a*.52,wz],.1,.161,'ffefc6',.654);
    }
  }
  const pads=sign.bake(mat);pads.visible=false;group.add(pads);
  return (s,f)=>{
    const active=s.id===o.id&&f.lockShift,core=s.tide?.arc;
    const signed=core?.lockSigned,choice=core?.lockFirst;
    if(card&&rest){
      card.position.copy(rest);
      card.position.x+=active ? active.sign*.81 : signed ? .64 : 0;
      card.position.y+=active?.sign?Math.sin(active.sign*Math.PI)*.218:0;
      card.rotation.y=active?-.36*active.sign:signed?(choice==='weight'?-.57:.38):0;
    }
    if(arm)arm.rotation.z=stand+(active?.gauge ? -.966*active.gauge:signed?(choice==='gauge'?.537:-.813):0);
    showWater(active);
    pads.visible=!!active&&active.brace>.09;
  };
}
