import {pigments} from '../shore-pigment.js';

const key='if(wick.w>.001)';
const lime=`
 vec2 g=world.xz;
 float shore=smoothstep(4.31,10.77,abs(g.x+.137*g.y)+1.091*coarse);
 float wet=smoothstep(.39,.79,grit(g*.556+coarse*.469));
 c=rubbed(c,g*vec2(1.16,.873),false,.662);
 c*=mix(vec3(.963,.978,.977),vec3(.616,.833,.818),shore);
 c+=vec3(.017,.036,.032)*wet*(.26+.74*shore);
`;
const timber=`
 vec2 g=world.xz;
 // In the southern berth the grain runs up the hull. Here planks are
 // laid across the lock. A damp strip follows each wheel rut downhill.
 float keel=1.-smoothstep(3.54,6.74,abs(g.x+.74-.159*g.y));
 vec2 grain=mix(vec2(g.x-.41*g.y,g.y+.51*g.x),g,keel);
 c=rubbed(c,grain*vec2(.87,1.69),true,.413);
 float scour=grit(grain*vec2(.73,14.3));
 float rubbedEdge=smoothstep(.43,.81,scour);
 float tread=1.-smoothstep(.084,.482,abs(abs(g.x+.95-.136*g.y+.132*coarse)-1.291));
 c*=mix(vec3(.774,.722,.667),vec3(.922,.864,.773),rubbedEdge);
 c*=1.-.183*tread*keel;
`;

export function marketFinish(material,wood=false){
 if(!material.fragmentShader?.includes(key))return material;
 pigments(material);
 material.fragmentShader=material.fragmentShader.replace(key,
  'if(n.y>.705&&world.y<.055&&tideColour>.5){'+(wood?timber:lime)+'}'+key);
 return material;
}

export function tideSlot(material){
 material.uniforms.lockTime={value:0};
 if(!material.fragmentShader?.includes(key))return material;
 material.fragmentShader='uniform float lockTime;\n'+material.fragmentShader.replace(key,`
  {
   float ripple=grit(vec2(world.x*9.11,world.z*3.71+.536*lockTime)+coarse*.771);
   float slit=smoothstep(.63,.91,ripple);
   c=c*.29+vec3(.011,.046,.046)+vec3(.091,.112,.103)*slit;
  }
 `+key);
 return material;
}
