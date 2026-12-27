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
