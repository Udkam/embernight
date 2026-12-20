// Rematches reverse the order. A lingering crescent, the comet's old
// trail and the delayed beam all have their own clocks after release.
export function dustCue(s){
 const active=model=>s.enemies.find(e=>e.hp>0&&e.model===model);
 const moon=active('Lune'),lens=active('Lens'),comet=active('Comet');
 const residue=(e,type)=>e&&s.fight.strokes?.some(q=>q.owner===e.id&&q.kind===type&&
  !q.cut&&!q.hit&&!q.paperSafe&&q.t<q.life);
 const trail=residue(comet,'stardust'),ray=residue(lens,'ray');
 if(moon&&residue(moon,'moon'))return '从月环缺口进';
 if(s.p.parryGlow>0&&s.p.steps>0&&ray&&!s.p.dodge)return '弹开了，横闪出镜光';
 if(s.shots?.some(q=>q.back&&!q.dead&&!q.ally))return '避开来回两趟月刃';
 if(trail&&ray)return '向侧面闪，别踩回两道旧光';
 if(trail)return '侧避赤尾，别踩回拖痕';
 if(ray||lens)return '侧避镜针，别停在地线上';
 if(moon)return '月刃会折返，别站回原处';
 if(comet?.attack?.id==='flareFall')return '离开赤尾脚下';
 return comet?'赤尾冲过，地上还会烫':'留意下一拨';
}
