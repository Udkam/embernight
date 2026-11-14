import { t } from './i18n.js';

const SIDES = {
  north: { inwardX: 0, inwardY: 1, edge: 'top', wallDepth: 29 },
  east: { inwardX: -1, inwardY: 0, edge: 'right', wallDepth: 10 },
  south: { inwardX: 0, inwardY: -1, edge: 'bottom', wallDepth: 10 },
  west: { inwardX: 1, inwardY: 0, edge: 'left', wallDepth: 10 },
};
const ROUTES = {
  hunt: { light: '#ffbe88', iron: '#65473c', shadow: '#382a27' },
  refuge: { light: '#a0e8c8', iron: '#46615b', shadow: '#263936' },
  sluice: { light: '#a9dbff', iron: '#415b6e', shadow: '#273947' },
  rift: { light: '#e1bdff', iron: '#5c4969', shadow: '#332a40' },
};
const HALLS = {
  passage: { light: '#b4d9d1', iron: '#414d4e', shadow: '#263233' },
  elite: { light: '#e2ad78', iron: '#58504b', shadow: '#332d2b' },
  treasure: { light: '#ebc47c', iron: '#5b5242', shadow: '#342e26' },
  rest: { light: '#9fd9ba', iron: '#445348', shadow: '#26352f' },
  boss: { light: '#e5a295', iron: '#5b454b', shadow: '#39282d' },
};

export function arrivalDoorGate(state, bounds) {
  const side = state.arrivalDoor, direction = SIDES[side];
  if (!direction) return null;
  const { inwardX, inwardY, edge } = direction;
  return {
    side, route: state.route,
    x: inwardX ? bounds[edge] + inwardX * 18 : (bounds.left + bounds.right) / 2,
    y: inwardY ? bounds[edge] + inwardY * 18 : (bounds.top + bounds.bottom) / 2,
  };
}

export function cardinalDoorInward(gate, distance) {
  const { inwardX, inwardY } = SIDES[gate.side];
  return { x: gate.x + inwardX * distance, y: gate.y + inwardY * distance };
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [index, [x, y]] of points.entries()) {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHallSign(ctx, kind, light, rear) {
  // The signs are inset into masonry next to the opening, separate from lock state.
  const y = rear + 5;
  ctx.fillStyle = '#1a2023';
  ctx.fillRect(33, y - 2, 13, 13);
  ctx.fillStyle = light;
  if (kind === 'treasure') {
    polygon(ctx, [[35,y+4],[39,y],[43,y+4],[39,y+8]], light);
    ctx.fillStyle = '#423528'; ctx.fillRect(38,y+3,2,2);
  } else if (kind === 'rest') {
    ctx.fillRect(38,y,2,8); ctx.fillRect(35,y+3,8,2);
  } else if (kind === 'elite') {
    ctx.fillRect(36,y,2,8); ctx.fillRect(41,y,2,8);
  } else if (kind === 'boss') {
    polygon(ctx, [[34,y+8],[39,y],[44,y+8]], light);
    ctx.fillStyle = '#542c31'; ctx.fillRect(38,y+5,2,3);
  }
}

export function drawCardinalDoor(ctx, gate, bounds, material, open) {
  const { inwardX, inwardY, edge, wallDepth } = SIDES[gate.side];
  const hall = gate.route === 'hall';
  const hallDetail = hall && ['elite', 'treasure', 'rest', 'boss'].includes(gate.kind);
  const color = hall ? (HALLS[gate.kind] || HALLS.passage) : ROUTES[gate.route];
  const x = Math.round(inwardX ? bounds[edge] : gate.x);
  const y = Math.round(inwardY ? bounds[edge] : gate.y);
  const progress = 1 - (1 - open) ** 2;
  const aperture = Math.round(24 * progress);

  ctx.save();
  // The local x-axis lies across the doorway, and local y points into the room.
  ctx.transform(inwardY ? 1 : 0, inwardX ? 1 : 0, inwardX, inwardY, x, y);
  const pathLight = ctx.createLinearGradient(0, 2, 0, 48);
  pathLight.addColorStop(0, `${color.light}${gate.armed === false ? '19' : '35'}`);
  pathLight.addColorStop(1, `${color.light}00`);
  if (aperture) polygon(ctx, [[-24, 3], [24, 3], [35, 46], [-35, 46]], pathLight);

  // Stone cuts across the wall band. The darker throat starts behind the sill.
  const rear = 3 - wallDepth;
  polygon(ctx, [[-34, rear + 2], [-25, rear - 1], [25, rear - 1], [34, rear + 2],
    [34, 9], [28, 14], [-28, 14], [-34, 9]], material.face);
  polygon(ctx, [[-22, rear], [22, rear], [27, 7], [-27, 7]], '#101619');
  ctx.fillStyle = '#1a2226';
  ctx.fillRect(-21, rear + 2, 42, Math.max(2, -rear));
  if (hall && aperture) {
    polygon(ctx, [[-14, rear + 2], [14, rear + 2], [22, 9], [-22, 9]], color.shadow);
    ctx.fillStyle = color.iron;
    ctx.fillRect(-17, 1, 34, 1);
    if (wallDepth > 10) ctx.fillRect(-12, rear + 7, 24, 1);
  }
  ctx.fillStyle = material.wall;
  ctx.fillRect(-32, rear + 2, 6, 8 - rear);
  ctx.fillRect(26, rear + 2, 6, 8 - rear);
  ctx.fillStyle = material.edge;
  ctx.fillRect(-31, rear + 3, 2, 5 - rear);
  ctx.fillRect(29, rear + 3, 2, 5 - rear);
  ctx.fillRect(-23, rear, 46, 2);

  // Both iron leaves retract into the stone cheeks, exposing the passage itself.
  for (const side of [-1, 1]) {
    const leaf = 24 - aperture, left = side < 0 ? -24 : aperture;
    if (!leaf) continue;
    ctx.fillStyle = color.iron;
    ctx.fillRect(left, -5, leaf, 16);
    ctx.fillStyle = color.shadow;
    ctx.fillRect(left, -1, leaf, 3);
    ctx.fillRect(left, 7, leaf, 3);
    if (leaf > 3) {
      ctx.fillStyle = material.edge;
      ctx.fillRect(side < 0 ? left + leaf - 3 : left + 1, 2, 2, 5);
    }
  }

  polygon(ctx, [[-27, 10], [27, 10], [31, 18], [26, 23], [-26, 23], [-31, 18]], material.wall);
  ctx.fillStyle = material.face;
  ctx.fillRect(-26, 20, 52, 3);
  ctx.fillStyle = aperture ? color.light : material.edge;
  ctx.globalAlpha = aperture ? (gate.armed === false ? .38 : .82) : .69;
  ctx.fillRect(-24, 11, 48, 2);
  ctx.fillRect(-31, 4, 3, 6);
  ctx.fillRect(28, 4, 3, 6);
  if (aperture) {
    polygon(ctx, [[-7, 34], [0, 27], [7, 34], [3, 34], [0, 31], [-3, 34]], color.light);
  }
  if (hallDetail) {
    ctx.globalAlpha = aperture ? .9 : .65;
    drawHallSign(ctx, gate.kind, color.light, rear);
  }
  ctx.restore();
}

export function drawCardinalDoorLabel(ctx, gate, scaleX, scaleY) {
  const { inwardX, inwardY } = SIDES[gate.side];
  const color = ROUTES[gate.route].light;
  const riftLabels = { echo: 'RIFT · ECHO', surge: 'RIFT · SURGE', glass: 'RIFT · GLASS' };
  const label = gate.route === 'sluice' ? t('SLUICE −{cost}', { cost: gate.cost })
    : gate.route === 'rift' ? t(riftLabels[gate.riftRule] || riftLabels.echo)
    : gate.route === 'refuge' ? t('REFUGE +1 HP') : t('HUNT +EMBERS');
  ctx.save();
  ctx.translate(gate.x + inwardX * 17, gate.y + inwardY * 23);
  ctx.scale(1 / scaleX, 1 / scaleY);
  ctx.font = '650 13px system-ui, "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const width = Math.ceil(ctx.measureText(label).width) + 14;
  const x = inwardX ? inwardX < 0 ? -width : 0 : -width / 2;
  const y = inwardY > 0 ? 0 : inwardY < 0 ? -24 : -12;
  ctx.fillStyle = 'rgba(13,16,22,.94)';
  ctx.fillRect(x, y, width, 24);
  ctx.fillStyle = color;
  if (inwardX) ctx.fillRect(x + (inwardX < 0 ? width - 1 : 0), y, 1, 24);
  else ctx.fillRect(x, y + (inwardY < 0 ? 23 : 0), width, 1);
  ctx.fillText(label, x + width / 2, y + 12);
  ctx.restore();
}

export function drawCardinalArrival(ctx, state, arrival) {
  const { width, height } = state;
  const side = arrival.side ?? state.arrivalDoor, direction = SIDES[side];
  if (!direction) return;
  const { inwardX, inwardY } = direction;
  const progress = Math.max(0, Math.min(1, arrival.progress));
  const span = inwardX ? width : height;
  const x = side === 'east' ? width : 0, y = side === 'south' ? height : 0;
  // The shadow pulls back through the entry wall while input stays live.
  const depth = span * (.56 - .38 * progress);
  const shade = ctx.createLinearGradient(x, y, x + inwardX * depth, y + inwardY * depth);
  shade.addColorStop(0, 'rgba(8,12,17,.66)');
  shade.addColorStop(.48, 'rgba(8,12,17,.25)');
  shade.addColorStop(1, 'rgba(8,12,17,0)');
  ctx.save();
  ctx.globalAlpha = 1 - progress;
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export function cardinalSlide(side, progress, width, height) {
  const direction = SIDES[side];
  if (!direction) return null;
  const { inwardX, inwardY } = direction;
  // The entering room starts opposite its own entry edge. Ease toward stillness.
  const remaining = (1 - Math.max(0, Math.min(1, progress))) ** 2;
  return { x: Math.round(inwardX * width * remaining), y: Math.round(inwardY * height * remaining),
    oldX: -inwardX * width, oldY: -inwardY * height };
}
