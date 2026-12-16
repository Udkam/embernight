// User-facing offline and printable control reference. Run with an absolute .html destination.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute } from 'node:path';
import { bindings, brief, groups, groupSize, chainText } from '../../src/game/bindings.js';
const file = process.argv[2];
if (!file || !isAbsolute(file) || !file.endsWith('.html')) throw Error('Choose an absolute .html output');
const emblem = (await readFile(new URL('../../src/assets/pilgrim.svg', import.meta.url))).toString('base64');
const maps = [0, 1, 2].map(bindings);
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const devices = ['键盘与鼠标', '标准手柄', '触屏'];
const table = (i, name, list) => `
<section><h2><b>0${i + 1}</b>${name}</h2>
<table aria-label="${name}"><thead><tr><th>动作</th>${devices.map((t) => '<th>' + t + '</th>').join('')}<th>用法</th></tr></thead><tbody>
 ${list.map(([act, keys, tip]) => '<tr><th scope="row">' + act + '</th>' + keys.map((k, j) => '<td data-device="' + devices[j] + '"><kbd>' + escape(k) + '</kbd></td>').join('') + '<td class="note">' + escape(tip) + '</td></tr>').join('\n')}
</tbody></table></section>`;
const notes = {
  move: '后按的方向优先',
  heavy: '长按蓄力，松开出刀',
  map: '再按合上。金线引路',
  path: '脱战后传到安定处',
  pages: '夜图、行囊、设置',
  manual: '左右换栏，上下翻页',
  pause: '键盘 N 切换静音',
  accept: '键盘 1–4 直选',
  cut: '右键也能跳过整段',
  fullscreen: '按键或点按图标',
};
const tables = groups
  .map((g, i) =>
    table(
      i,
      g,
      maps[0]
        .slice(i * groupSize, i * groupSize + groupSize)
        .map((q, n) => [q.label, maps.map((m) => m[i * groupSize + n].keys.join(' / ')), notes[q.id] || q.note]),
    ),
  )
  .join('');
const moves = table(
  2,
  '连段',
  brief.map(([name, keys, how]) => [name, [0, 1, 2].map((device) => chainText(keys, device)), how]),
);
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>按键映射与连段 · 断钟长夜</title>
<link rel="icon" href="data:image/svg+xml;base64,${emblem}">
<style>
:root{color-scheme:light;--ink:#152e38;--teal:#105e63;--bronze:#935321;--rule:#d8cbb2}
*{box-sizing:border-box}body{margin:0;background:#091927;color:var(--ink);font-family:"Microsoft YaHei UI","PingFang SC",sans-serif}
main{margin:28px auto;max-width:1150px;padding:42px 54px 29px;background:#fbf8ef;border-top:5px solid #d7a458}
header{display:flex;gap:16px;align-items:center;border-bottom:2px solid var(--ink);padding-bottom:18px}
img{width:64px;height:64px}h1,h2,p{margin:0}h1,h2{font-family:STKaiti,KaiTi,serif}h1{font-size:39px;letter-spacing:2px}
small,b{font: bold 13px Georgia,"Songti SC",serif;color:var(--bronze);letter-spacing:2px}
button{margin-left:auto;background:transparent;border:1px solid currentColor;padding:10px 17px;color:var(--teal);font:inherit;cursor:pointer}
button:focus-visible,button:hover{background:var(--teal);color:white}
h2{display:flex;align-items:center;gap:12px;font-size:23px;margin:23px 0 9px}
h2:after{content:"";flex:1;height:1px;background:var(--rule)}
p{font-size:14px;line-height:1.7}.lead{margin:13px 0 0;color:var(--teal);font-weight:600}
table{border-collapse:collapse;width:100%;font-size:14px;text-align:left;line-height:1.52;table-layout:fixed}
thead th{font-weight:600;color:var(--bronze);border-bottom:1.2px solid #ab9876}
th,td{border-bottom:1px solid var(--rule);padding:6px 4px;overflow-wrap:anywhere}
tbody tr:hover{background:#e9f2eb}kbd{font:600 14px "Microsoft YaHei UI",sans-serif;color:var(--teal)}
th:nth-child(1){width:13%}th:nth-child(2){width:17%}th:nth-child(3){width:16%}th:nth-child(4){width:17%}
.note{color:#354d53;font-size:13.2px}
footer{margin-top:23px;border-top:2px solid var(--ink);padding-top:11px}
@media screen and (max-width:970px){main{margin:0;padding:27px 20px}th,td{font-size:13px}kbd{font-size:13px}}
@media screen and (max-width:700px){
 main{padding:22px 18px}button,thead{display:none}header{gap:11px}img{width:49px;height:49px}small{font-size:11px}
 h1{font-size:clamp(21px,6.8vw,32px)}h2{font-size:21px}
 table,tbody{display:block}tr{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:14px 0;border-bottom:1px solid var(--rule)}
 th,td{border:none;padding:0}tr th:nth-child(1){width:100%;font-size:17px;grid-column:1/-1}
 .note{grid-column:1/-1}td[data-device]:before{content:attr(data-device);display:block;font-size:12px;color:var(--bronze)}
}
@page{size:A4 portrait;margin:10mm 11mm}
@media print{
 body,main{margin:0;padding:0;background:white;border:none}main{max-width:none}
 button{display:none}header{padding-bottom:8px}img{width:46px;height:46px}h1{font-size:27px}small,b{font-size:10px}
 h2{font-size:18px;margin:11px 0 3px}.lead{margin-top:8px}p{font-size:11px;line-height:1.47}
 th,td,kbd,.note{font-size:10.5px;line-height:1.34}th,td{padding:4px 2px}footer{margin-top:13px;padding-top:7px}
 section,tr{break-inside:avoid}
}
</style></head><body><main>
<header><img alt="" src="data:image/svg+xml;base64,${emblem}"><div><small>断钟长夜　·　EMBERNIGHT</small>
<h1>按键映射与连段</h1></div><button onclick="window.print()">打印速查表</button></header>
<p class="lead">默认按键　·　设置中可改键　·　循灯向北，听桥下的回敲</p>
${tables}
${moves}
<footer><p><strong>闪金弹反，赤焰冲刺。</strong> 箭头表示依次出招。手柄采用标准布局。标题、暂停和设置页右上角可切换全屏。</p><p>行囊用 ↑ ↓、滚轮或点图标翻看物品。Enter 检视角色，左右转身，上下缩放，1–3 演练。触屏可拖动和双指缩放。</p></footer>
</main></body></html>`;
await mkdir(dirname(file), { recursive: true });
await writeFile(file, html + '\n', 'utf8');
console.log('Controls', file, Buffer.byteLength(html) + 1, 'bytes');
