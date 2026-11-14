import { getLanguage } from './i18n.js';

const kinds = {
  start: { symbol: '○', en: 'Entrance', zh: '入口' },
  combat: { symbol: '·', en: 'Battle chamber', zh: '战斗房' },
  elite: { symbol: '!', en: 'Elite chamber', zh: '精英房' },
  treasure: { symbol: '◇', en: 'Treasure chamber', zh: '宝藏房' },
  rest: { symbol: '+', en: 'Rest chamber', zh: '休整房' },
  boss: { symbol: '▲', en: 'Boss chamber', zh: '首领房' },
  unknown: { symbol: '?', en: 'Undiscovered chamber', zh: '未知房' },
};

let previousSignature = '';

function makeNode(className) {
  const node = document.createElement('span');
  node.className = className;
  node.setAttribute('aria-hidden', 'true');
  return node;
}

export function updateFloorHud(floor) {
  const map = document.getElementById('floor-map');
  const visible = Boolean(floor?.rooms.length);
  if (map.hidden === visible) map.hidden = !visible;
  const active = String(visible);
  if (document.body.dataset.floorMap !== active) document.body.dataset.floorMap = active;
  if (map.hidden) {
    if (previousSignature) {
      previousSignature = '';
      map.replaceChildren();
      map.removeAttribute('aria-label');
    }
    return;
  }

  const { rooms, links, frame } = floor;
  const language = getLanguage() === 'zh-CN' ? 'zh' : 'en';
  const signature = JSON.stringify([language, rooms, links, frame]);
  if (signature === previousSignature) return;
  previousSignature = signature;

  const { left, right, top, bottom } = frame;
  const centerX = (left + right) / 2, centerY = (top + bottom) / 2;
  map.style.setProperty('--map-cols', Math.max(1, right - left));
  map.style.setProperty('--map-rows', Math.max(1, bottom - top));
  const byId = new Map(rooms.map(room => [room.id, room]));
  const locate = (node, x, y) => {
    node.style.setProperty('--map-x', x - centerX);
    node.style.setProperty('--map-y', y - centerY);
  };

  const connections = [];
  for (const [fromId, toId] of links) {
    const a = byId.get(fromId), b = byId.get(toId);
    if (!a || !b) continue;
    const link = makeNode('floor-map-link');
    locate(link, a.x, a.y);
    const dx = b.x - a.x, dy = b.y - a.y;
    link.style.setProperty('--map-length', Math.hypot(dx, dy));
    link.style.setProperty('--map-angle', `${Math.atan2(dy, dx)}rad`);
    link.dataset.revealed = String(a.visited && b.visited);
    connections.push(link);
  }

  const chambers = rooms.map(room => {
    const kind = room.visited || room.current ? room.kind || 'unknown' : 'unknown';
    const node = makeNode('floor-map-room');
    locate(node, room.x, room.y);
    node.dataset.kind = kind;
    node.dataset.status = room.current ? 'current' : room.cleared ? 'cleared' : room.visited ? 'visited' : 'unknown';
    node.dataset.cleared = String(room.cleared);
    node.textContent = kinds[kind].symbol;
    return node;
  });
  const current = rooms.find(room => room.current);
  const label = kinds[current?.kind || 'unknown'][language];
  const seen = rooms.filter(room => room.visited).length;
  const unknown = rooms.filter(room => !room.visited).length;
  map.setAttribute('aria-label', language === 'zh'
    ? `楼层地图。当前位置：${label}。已探索 ${seen} 间，可前往的未知房间 ${unknown} 间。`
    : `Floor map. Current room: ${label}. Rooms visited: ${seen}. Adjacent undiscovered rooms: ${unknown}.`);
  map.replaceChildren(...connections, ...chambers);
}
