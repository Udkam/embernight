import {polish} from './spring-steel.js';

// One visit uses a violet dawn wash. Author it in display space after the
// regular depth edges. HUD, parry sparks and the hurt vignette stay distinct.
export const dawnWash = `
    vec3 old=max(c,vec3(0.));
    float value=dot(old,vec3(.26,.61,.13));
    float warm=smoothstep(.027,.194,old.r-old.b);
    float gold=warm*smoothstep(.185,.66,old.g);
    float silk=smoothstep(.092,.5,old.r-max(old.g,old.b));
    float cold=smoothstep(.021,.174,min(old.b,old.g)-old.r);
    float leaf=smoothstep(.029,.14,old.g-max(old.b,old.r));
    float glint=smoothstep(.54,.92,value);
    vec3 soot=vec3(.045,.045,.086);
    vec3 slate=mix(vec3(.484,.484,.579),vec3(.603,.546,.562),warm);
    vec3 paper=vec3(1.,.939,.85);
    vec3 brush=mix(soot,slate,min(value*1.99,1.));
    brush=mix(brush,paper,clamp((value-.5)*1.98,0.,1.));
    brush+=cold*vec3(.025,.016,.072)*(1.-glint)+leaf*vec3(.038,.012,-.017);
    float keep=clamp(.358+.112*warm+.209*gold+.273*silk+.192*glint+.117*cold,0.,.873);
    // The ferry's yellow-green sun patches should be quiet warm stone.
    // Preserve saffron and vermilion on the scarf and staff.
    float lime=smoothstep(.05,.27,min(old.r,old.g)-old.b)*(1.-smoothstep(.004,.124,old.r-old.g));
    brush=mix(brush,vec3(.91,.839,.795)*value+.017,lime*.89);
    keep*=1.-.79*lime;
    // Keep high-value cyan strike cues distinct from the dim pool.
    keep=max(keep,.694*cold*smoothstep(.57,.935,old.g));
    c=mix(brush,old,keep);
`;

// The mask is glazed, the coat is velvet and the scarf is dyed gauze.
// Expose all three on a turn with one raking light and cool ground bounce.
// Work from the authored vertex colour before the old stone wash. This also
// keeps the window dark and leaves the luminous eyes and heated edge intact.
export const martenLight = `
    {
      vec3 dye=max(1.055*pow(paint,vec3(.41666667))-.055,vec3(.012));
      float velvet=smoothstep(.807,.89,rough);
      float scarf=smoothstep(.65,.71,rough)*(1.-smoothstep(.76,.804,rough));
      float clay=china*smoothstep(.32,.72,dye.r);
      vec3 lampSide=normalize(vec3(-.811,.672,.265));
      float key=dot(n,lampSide), up=.5+.5*n.y;
      float fill=dot(n,normalize(vec3(.68,.51,-.735)));
      float day=smoothstep(-.27,.86,key)*(.64+.36*h);
      float pocket=smoothstep(-.95,.28,n.y);
      float skim=pow(clamp(edge,0.,1.),2.4);
      float back=smoothstep(.04,1.,fill);
      float spine=smoothstep(.16,.87,key);
      vec3 bounce=mix(vec3(.292,.251,.324),vec3(.518,.583,.74),up);
      vec3 castLight=bounce+day*vec3(.544,.451,.272)+back*vec3(.17,.139,.10);
      castLight+=warm*vec3(.32,.178,.039)+cold*vec3(.039,.167,.219);
      vec3 cover=dye*castLight;
      vec3 rimLight=mix(vec3(.382,.539,.727),vec3(1.,.714,.375),spine);
      // Grazing light hits the fine hairs, without turning the whole dark
      // side of the animal white or outlining every fold in the sleeve.
      float furLight=.68*spine+.52*back;
      vec3 coat=cover*(.81+.27*pocket)+rimLight*skim*(.062+.346*furLight);
      coat+=vec3(.061,.052,.07)*pow(max(0.,dot(n,normalize(lampSide+v))),6.);
      vec3 silk=cover*(.928+.173*pocket)+dye*(.175*spine+.084*up)
        +vec3(.306,.169,.019)*skim*(spine+.61*back);
      vec3 sky=normalize(vec3(-.647,.63,-.139)+v);
      float catchlight=pow(max(0.,dot(n,sky)),88.);
      vec3 mask=cover+vec3(.184,.141,.107)*catchlight+rimLight*skim*(.11+.139*back);
      mask+=vec3(.087,.055,.021)*(1.-pocket);
      float clear=1.-smoothstep(.03,.63,glow);
      c=mix(c,coat,.831*velvet*clear);
      c=mix(c,silk,.806*scarf*clear);
      c=mix(c,mask,.89*clay*clear);
      ${polish}
    }
`;

// The game and the small reflection pass must deform the exact same vertices.
export function springVertex(source){
  return '#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n'+source.replace(/void main\(\)\s*\{/,m=>m+`
        vec3 transformed=position;
        vec3 objectNormal=normal;
        #include <morphtarget_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <skinning_vertex>
      `).replace('localPoint=position','localPoint=transformed')
        .replace('normalMatrix * normal','normalMatrix * objectNormal')
        .replace('max(0.,normal.y)','max(0.,normalize(objectNormal).y)')
        .replace('modelMatrix*vec4(position,','modelMatrix*vec4(transformed,')
        .replace('modelViewMatrix*vec4(position,','modelViewMatrix*vec4(transformed,')
        .replace('paint = color.rgb;',`paint = color.rgb;
        #ifdef SPRING_PRUNER
           // Leave the bronze, bone and celadon in the authored palette.
           // Only the darkest dye gathers a violet undercolour.
           float value=dot(paint,vec3(.243,.649,.108));
           float shadow=(1.-smoothstep(.042,.201,value))*smoothstep(.008,.073,paint.b-paint.r);
           paint+=vec3(.008,-.003,.02)*shadow;
        #endif`);
}
