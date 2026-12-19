// Keep the instruction on the boss strip in step with the actual
// transfer. The opening run can show both the strip and an objective.
export function houndCue(e){
 if(!e?.hp||e.phase!==2)return '';
 if(e.phaseTime>0&&e.collar<2)return '炉火正被吸走';
 if(e.stagger)return '破势 · 近身追击';
 if(e.attack?.ventOpen&&e.attack.stage!=='recover')return '从火圈缺口穿过';
 if(e.collar)return '引它撞向熄火的炉口';
 return '绕到背后追击';
}
