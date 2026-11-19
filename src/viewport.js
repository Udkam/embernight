/** Shared centered-stage viewport math for rendering and pointer inverse-aim.
 * World geometry (doors, obstacles, collision) never reads viewport coordinates. */
export const COMPACT_WORLD_WIDTH = 640;
export const COMPACT_WORLD_HEIGHT = 384;
export const COMPACT_TILE_SIZE = 32;

export function computeStageViewport({
  canvasWidth,
  canvasHeight,
  worldWidth,
  worldHeight,
  compact = false,
  coarse = false,
}) {
  const cw = Math.max(1, Number(canvasWidth) || worldWidth);
  const ch = Math.max(1, Number(canvasHeight) || worldHeight);
  const ww = Math.max(1, Number(worldWidth) || COMPACT_WORLD_WIDTH);
  const wh = Math.max(1, Number(worldHeight) || COMPACT_WORLD_HEIGHT);

  if (!compact) {
    return {
      x: 0,
      y: 0,
      width: cw,
      height: ch,
      scaleX: cw / ww,
      scaleY: ch / wh,
      scale: Math.min(cw / ww, ch / wh),
      compact: false,
      layout: ch > cw ? 'portrait' : 'landscape',
    };
  }

  const portrait = ch > cw;
  const narrowPortrait = portrait && cw <= 700;
  const shortLandscape = !portrait && ch <= 500;

  let padLeft = 24;
  let padRight = 24;
  let padTop = 96;
  let padBottom = 96;
  let layout = 'desktop';

  if (narrowPortrait) {
    // Keep the full 640x384 stage centered between the top HUD/minimap band
    // and the bottom dual-joystick control band with zero overlap.
    layout = 'mobile-portrait';
    padLeft = 0;
    padRight = 0;
    padTop = Math.min(132, Math.max(96, Math.round(ch * 0.155)));
    padBottom = Math.min(238, Math.max(196, Math.round(ch * 0.275)));
  } else if (shortLandscape) {
    // Place joysticks and compact controls in left/right gutters and top bar
    // above the stage so no HUD or touch control covers any door or arena floor.
    layout = 'mobile-landscape';
    const sideGutter = cw >= 740 ? 116 : cw >= 660 ? 92 : 16;
    padLeft = sideGutter;
    padRight = sideGutter;
    padTop = 64;
    padBottom = 8;
  } else if (coarse) {
    padTop = 96;
    padBottom = 160;
    padLeft = 24;
    padRight = 24;
  }

  const availW = Math.max(1, cw - padLeft - padRight);
  const availH = Math.max(1, ch - padTop - padBottom);
  const scale = Math.min(availW / ww, availH / wh);
  const stageW = ww * scale;
  const stageH = wh * scale;
  const x = padLeft + (availW - stageW) / 2;
  const y = padTop + (availH - stageH) / 2;

  return {
    x,
    y,
    width: stageW,
    height: stageH,
    scaleX: scale,
    scaleY: scale,
    scale,
    compact: true,
    layout,
  };
}

export function screenToWorld({ clientX, clientY, box, viewport, cameraOffset = { x: 0, y: 0 } }) {
  if (!box?.width || !box?.height || !viewport?.scaleX || !viewport?.scaleY) return null;
  const localX = clientX - box.left;
  const localY = clientY - box.top;
  return {
    x: (localX - viewport.x) / viewport.scaleX - (cameraOffset.x || 0),
    y: (localY - viewport.y) / viewport.scaleY - (cameraOffset.y || 0),
  };
}
