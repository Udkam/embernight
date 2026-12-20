// Metres on the old fighting surface. Adjacent graded ramps, including
// their overlaps, decide their own tread before using these material lines.
// Inputs are world X / Z. Positive distance means beyond that deposit.
const centre=[274,99];
export function strandLines(x,y){
 const u=x-centre[0],v=y-centre[1];
 const snow=-v-4.423+.14*u+.068*u*u+.727*Math.sin(.671*u-.457)+.432*Math.cos(.417*u-.907);
 const wet=v-3.781-.316*u-.047*u*u+.027*Math.min(u,0)**2+.75*Math.sin(.482*u-.137)+.6*Math.cos(.419*u+.226);
 return {snow,wet};
}
export function strandFoot(x,y){
 const {snow,wet}=strandLines(x,y);
 return snow>0?'snow':wet>0?'wet':'pine';
}
export const strandShader=`
 vec2 strandDeposits(vec2 worldPos){
  vec2 q=worldPos-vec2(274.,99.);
  float u=q.x,v=q.y;
  float snow=-v-4.423+.14*u+.068*u*u+.727*sin(.671*u-.457)+.432*cos(.417*u-.907);
  float wet=v-3.781-.316*u-.047*u*u+.027*min(u,0.)*min(u,0.)+.75*sin(.482*u-.137)+.6*cos(.419*u+.226);
  return vec2(snow,wet);
 }`;

// The old slip and the graded shore overlap near radius 11. Use the
// same wet frosted shelf on both sides of that join. This patch ends
// well before the west arrow, where the player is still on dark sand.
export const strandSill=`
 {
  vec2 lip=world.xz-vec2(274.,99.);
  float sweep=length(lip)-10.97;
  float course=lip.x+.0746*lip.y;
  float bare=grit(lip*vec2(1.183,.637)+.46*coarse);
  float scrubbed=grit(lip*vec2(3.863,1.727)+.338*bare);
  float dry=sweep+.89*(bare-.5)+.518*(scrubbed-.5);
  float melt=smoothstep(-1.78,.72,dry-.28*abs(course));
  vec3 rock=rubbed(vec3(.193,.236,.239),lip+vec2(.61,.433),false,.912);
  vec3 slush=mix(rock,vec3(.487,.554,.555),melt*(.49+.489*scrubbed));
  slush+=vec3(.093,.093,.082)*(1.-smoothstep(.06,.357,abs(dry-.141)))*bare;
  float cover=1.-smoothstep(3.394,4.115,abs(course));
  cover*=smoothstep(6.1,7.66,lip.y);
  cover*=1.-smoothstep(.426,2.524,abs(sweep)+.389*(scrubbed-.5));
  c=mix(c,slush,cover);
 }`;
