import { GridPartItem, PlanetStageId, RocketSubsystem } from '../types';

export const ROCKET_CELL_SIZE = 24;
export const ROCKET_CENTER_R = 5;
export const ROCKET_CENTER_C = 4;

export interface RocketWorldBlock {
  key: string;
  part: GridPartItem;
  lx: number;
  ly: number;
  bx: number;
  by: number;
}

export interface RocketBlockHit {
  key: string;
  part: GridPartItem;
  contactX: number;
  contactY: number;
  distance: number;
}

export interface RocketLocalBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface Vec2 {
  x: number;
  y: number;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const closestPointOnSegment = (p: Vec2, a: Vec2, b: Vec2): Vec2 => {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 1e-6) return { x: a.x, y: a.y };
  const t = clamp(((p.x - a.x) * abx + (p.y - a.y) * aby) / lenSq, 0, 1);
  return { x: a.x + abx * t, y: a.y + aby * t };
};

const pointInTriangle = (p: Vec2, a: Vec2, b: Vec2, c: Vec2): boolean => {
  const cross = (u: Vec2, v: Vec2, w: Vec2) =>
    (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x);
  const d1 = cross(a, b, p);
  const d2 = cross(b, c, p);
  const d3 = cross(c, a, p);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
};

const distanceToTriangle = (p: Vec2, a: Vec2, b: Vec2, c: Vec2): { dist: number; closest: Vec2 } => {
  if (pointInTriangle(p, a, b, c)) {
    return { dist: 0, closest: { x: p.x, y: p.y } };
  }
  const c1 = closestPointOnSegment(p, a, b);
  const c2 = closestPointOnSegment(p, b, c);
  const c3 = closestPointOnSegment(p, c, a);
  const d1 = Math.hypot(p.x - c1.x, p.y - c1.y);
  const d2 = Math.hypot(p.x - c2.x, p.y - c2.y);
  const d3 = Math.hypot(p.x - c3.x, p.y - c3.y);
  if (d1 <= d2 && d1 <= d3) return { dist: d1, closest: c1 };
  if (d2 <= d3) return { dist: d2, closest: c2 };
  return { dist: d3, closest: c3 };
};

const distanceToBox = (
  px: number,
  py: number,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number
): { dist: number; closest: Vec2 } => {
  const qx = clamp(px, cx - halfW, cx + halfW);
  const qy = clamp(py, cy - halfH, cy + halfH);
  return { dist: Math.hypot(px - qx, py - qy), closest: { x: qx, y: qy } };
};

const distanceToTrapezoid = (
  px: number,
  py: number,
  cx: number,
  cy: number,
  topHalfW: number,
  bottomHalfW: number,
  halfH: number
): { dist: number; closest: Vec2 } => {
  const qy = clamp(py, cy - halfH, cy + halfH);
  const t = (qy - (cy - halfH)) / Math.max(1e-6, halfH * 2);
  const hwAtY = topHalfW + (bottomHalfW - topHalfW) * t;
  const qx = clamp(px, cx - hwAtY, cx + hwAtY);
  return { dist: Math.hypot(px - qx, py - qy), closest: { x: qx, y: qy } };
};

export const getRocketLocalBounds = (
  gridState: Record<string, GridPartItem | null>,
  excludedCategories?: Set<RocketSubsystem>
): RocketLocalBounds => {
  const half = ROCKET_CELL_SIZE / 2;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let found = false;

  for (const [key, part] of Object.entries(gridState)) {
    if (!part || excludedCategories?.has(part.category)) continue;
    found = true;
    const [rStr, cStr] = key.split('-');
    const r = parseInt(rStr, 10);
    const c = parseInt(cStr, 10);
    const lx = (c - ROCKET_CENTER_C) * ROCKET_CELL_SIZE;
    const ly = (r - ROCKET_CENTER_R) * ROCKET_CELL_SIZE;
    minX = Math.min(minX, lx - half);
    maxX = Math.max(maxX, lx + half);
    minY = Math.min(minY, ly - half);
    maxY = Math.max(maxY, ly + half);
  }

  if (!found) {
    return { minX: -24, maxX: 24, minY: -48, maxY: 48 };
  }
  return { minX, maxX, minY, maxY };
};

export const getRocketWorldBlocks = (
  shipX: number,
  shipY: number,
  tilt: number,
  gridState: Record<string, GridPartItem | null>,
  excludedCategories?: Set<RocketSubsystem>
): RocketWorldBlock[] => {
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const blocks: RocketWorldBlock[] = [];

  for (const [key, part] of Object.entries(gridState)) {
    if (!part || excludedCategories?.has(part.category)) continue;
    const [rStr, cStr] = key.split('-');
    const lx = (parseInt(cStr, 10) - ROCKET_CENTER_C) * ROCKET_CELL_SIZE;
    const ly = (parseInt(rStr, 10) - ROCKET_CENTER_R) * ROCKET_CELL_SIZE;
    blocks.push({
      key,
      part,
      lx,
      ly,
      bx: shipX + lx * cosT - ly * sinT,
      by: shipY + lx * sinT + ly * cosT
    });
  }
  return blocks;
};

/**
 * Exact shape-accurate rocket part hitbox resolver in ship-local rotated space.
 * Returns only the single closest colliding block so one meteor never hits phantom empty space
 * or damages multiple subsystems unintentionally.
 */
export const findExactRocketBlockHit = (
  shipX: number,
  shipY: number,
  tilt: number,
  gridState: Record<string, GridPartItem | null>,
  bounds: RocketLocalBounds,
  worldX: number,
  worldY: number,
  circleRadius: number,
  excludedCategories?: Set<RocketSubsystem>
): RocketBlockHit | null => {
  const dx = worldX - shipX;
  const dy = worldY - shipY;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  // Rotate world offset by -tilt into rocket local coordinates
  const lx = dx * cosT + dy * sinT;
  const ly = -dx * sinT + dy * cosT;

  // Fast AABB broadphase check
  if (
    lx < bounds.minX - circleRadius ||
    lx > bounds.maxX + circleRadius ||
    ly < bounds.minY - circleRadius ||
    ly > bounds.maxY + circleRadius
  ) {
    return null;
  }

  const half = ROCKET_CELL_SIZE / 2;
  const p: Vec2 = { x: lx, y: ly };

  let best: RocketBlockHit | null = null;
  let bestDist = Infinity;

  for (const [key, part] of Object.entries(gridState)) {
    if (!part || excludedCategories?.has(part.category)) continue;
    const [rStr, cStr] = key.split('-');
    const cx = (parseInt(cStr, 10) - ROCKET_CENTER_C) * ROCKET_CELL_SIZE;
    const cy = (parseInt(rStr, 10) - ROCKET_CENTER_R) * ROCKET_CELL_SIZE;
    const shape = part.shapeType;

    let res: { dist: number; closest: Vec2 };

    if (
      shape === 'nose' ||
      shape === 'nose_laser' ||
      shape === 'nose_stealth' ||
      shape === 'nose_solar' ||
      shape === 'nose_antimatter'
    ) {
      res = distanceToTriangle(
        p,
        { x: cx, y: cy - half - 1 },
        { x: cx + half - 1, y: cy + half },
        { x: cx - half + 1, y: cy + half }
      );
    } else if (
      shape === 'wing_left' ||
      shape === 'wing_jet_left' ||
      shape === 'wing_stealth_left' ||
      shape === 'wing_solar_left'
    ) {
      res = distanceToTriangle(
        p,
        { x: cx + half, y: cy - half + 2 },
        { x: cx - half, y: cy + half - 2 },
        { x: cx + half, y: cy + half }
      );
    } else if (
      shape === 'wing_right' ||
      shape === 'wing_jet_right' ||
      shape === 'wing_stealth_right' ||
      shape === 'wing_solar_right'
    ) {
      res = distanceToTriangle(
        p,
        { x: cx - half, y: cy - half + 2 },
        { x: cx + half, y: cy + half - 2 },
        { x: cx - half, y: cy + half }
      );
    } else if (
      shape === 'engine' ||
      shape === 'engine_plasma' ||
      shape === 'engine_afterburner' ||
      shape === 'engine_cryo' ||
      shape === 'engine_nuclear' ||
      shape === 'engine_warp' ||
      shape === 'engine_singularity'
    ) {
      res = distanceToTrapezoid(p.x, p.y, cx, cy, half - 4, half - 1.5, half);
    } else if (shape === 'fuel_compact') {
      res = distanceToBox(p.x, p.y, cx, cy, half - 3, half - 1);
    } else {
      res = distanceToBox(p.x, p.y, cx, cy, half - 0.5, half - 0.5);
    }

    if (res.dist <= circleRadius && res.dist < bestDist) {
      bestDist = res.dist;
      const worldContactX = shipX + res.closest.x * cosT - res.closest.y * sinT;
      const worldContactY = shipY + res.closest.x * sinT + res.closest.y * cosT;
      best = {
        key,
        part,
        contactX: worldContactX,
        contactY: worldContactY,
        distance: res.dist
      };
    }
  }

  return best;
};

export const renderPlanetBackdrop = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  planetId: PlanetStageId,
  altitude: number,
  timeMs: number,
  isCountdown: boolean,
  skyColors: [string, string, string]
) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, skyColors[0]);
  gradient.addColorStop(0.55, skyColors[1]);
  gradient.addColorStop(1, skyColors[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const starScroll = isCountdown ? 0 : altitude * 0.32 + timeMs * 0.04;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 120; i++) {
    const sx = (i * 137) % Math.max(1, width);
    const sy = ((i * 91) + starScroll) % Math.max(1, height);
    const size = i % 3 === 0 ? 2.4 : i % 2 === 0 ? 1.7 : 1.1;
    ctx.globalAlpha = 0.4 + (i % 5) * 0.09;
    ctx.fillRect(sx, sy, size, size);
  }
  ctx.globalAlpha = 1;

  const t = timeMs * 0.001;

  if (planetId === 'mercury') {
    // Glowing sun-scorched planet arc & floating ember craters
    const glow = ctx.createRadialGradient(width - 120, 120, 12, width - 120, 120, 130);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
    glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.25)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(width - 120, 120, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
    for (let i = 0; i < 18; i++) {
      const ex = ((i * 97 + t * 25) % Math.max(1, width));
      const ey = (height - ((i * 73 + t * 70) % Math.max(1, height)));
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (planetId === 'venus') {
    // Dense toxic sulfuric cloud bands drifting laterally
    for (let i = 0; i < 6; i++) {
      const cy = ((i * 140 + (isCountdown ? 0 : t * 28)) % (height + 120)) - 60;
      const cx = (width * 0.5) + Math.sin(t * 0.5 + i) * 160;
      const cg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 220);
      cg.addColorStop(0, 'rgba(250, 204, 21, 0.14)');
      cg.addColorStop(0.6, 'rgba(132, 204, 22, 0.07)');
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 260, 60, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (planetId === 'earth') {
    // Curved blue Earth horizon & orbiting satellite silhouettes
    const px = width - 135;
    const py = 145;
    const eg = ctx.createRadialGradient(px - 18, py - 18, 12, px, py, 74);
    eg.addColorStop(0, '#38bdf8');
    eg.addColorStop(0.6, '#0284c7');
    eg.addColorStop(1, '#0f172a');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(px, py, 74, 0, Math.PI * 2);
    ctx.fill();

    // Background orbital satellite drifting horizontally
    const satX = ((t * 42) % (width + 140)) - 70;
    const satY = 115 + Math.sin(t * 1.1) * 14;
    ctx.save();
    ctx.translate(satX, satY);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-6, -4, 12, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-24, -3, 16, 6);
    ctx.fillRect(8, -3, 16, 6);
    ctx.restore();
  } else if (planetId === 'mars') {
    // Red Martian rock horizon ridges at bottom & blowing dust particles
    ctx.fillStyle = 'rgba(127, 29, 29, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 60) {
      const peak = height - 45 - Math.abs(Math.sin(x * 0.015 + 1.2)) * 55;
      ctx.lineTo(x, peak);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(248, 113, 113, 0.3)';
    for (let i = 0; i < 20; i++) {
      const dx = ((i * 83 + t * 140) % Math.max(1, width));
      const dy = (i * 59) % Math.max(1, height);
      ctx.fillRect(dx, dy, 8, 1.5);
    }
  } else if (planetId === 'jupiter') {
    // Great Red Spot storm vortex + turbulent cloud bands
    const vx = width * 0.5;
    const vy = height * 0.34;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(t * 0.35);
    for (let r = 1; r <= 4; r++) {
      ctx.strokeStyle = r % 2 === 0 ? 'rgba(251, 146, 60, 0.14)' : 'rgba(220, 38, 38, 0.14)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 70, r * 42, 0.15, 0, Math.PI * 1.65);
      ctx.stroke();
    }
    ctx.restore();
  } else if (planetId === 'saturn') {
    // Sweeping golden planetary ring bands across the backdrop
    ctx.save();
    ctx.translate(width * 0.5, height * 0.35);
    ctx.rotate(-0.26);
    for (let r = 0; r < 5; r++) {
      ctx.strokeStyle = `rgba(253, 230, 138, ${0.06 + r * 0.025})`;
      ctx.lineWidth = 5 + r * 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 290 + r * 38, 65 + r * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (planetId === 'uranus') {
    // Frigid cyan aurora & icy mist streaks
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.22)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 111 - t * 180) % Math.max(1, width) + width) % width;
      const sy = (i * 67) % Math.max(1, height);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 26, sy + 6);
      ctx.stroke();
    }
  } else if (planetId === 'neptune') {
    // Deep cobalt high-velocity winds & icy diamond glints
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 97 + t * 240) % Math.max(1, width));
      const sy = (i * 53) % Math.max(1, height);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 36, sy + 8);
      ctx.stroke();
    }
  }
};

export const renderPlanetBossSprite = (
  ctx: CanvasRenderingContext2D,
  planetId: PlanetStageId,
  x: number,
  y: number,
  radius: number,
  phaseTimer: number,
  hitFlash: number,
  shieldActive: boolean,
  telegraphingLaserOrDash: boolean,
  dashDirX: number,
  canvasHeight: number
) => {
  ctx.save();
  ctx.translate(x, y);

  if (telegraphingLaserOrDash) {
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.6);
    ctx.lineTo(dashDirX * 0.6, canvasHeight - y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const hit = hitFlash > 0;

  if (planetId === 'mercury') {
    // Quái vật dung nham (Molten Lava Monster)
    const aura = ctx.createRadialGradient(0, 0, 14, 0, 0, radius + 18);
    aura.addColorStop(0, 'rgba(249, 115, 22, 0.45)');
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 18, 0, Math.PI * 2);
    ctx.fill();

    // Jagged obsidian body + horns
    ctx.beginPath();
    ctx.moveTo(-radius, 4);
    ctx.lineTo(-radius * 0.72, -radius * 0.85);
    ctx.lineTo(-radius * 0.25, -radius * 0.45);
    ctx.lineTo(0, -radius * 0.7);
    ctx.lineTo(radius * 0.25, -radius * 0.45);
    ctx.lineTo(radius * 0.72, -radius * 0.85);
    ctx.lineTo(radius, 4);
    ctx.lineTo(radius * 0.55, radius * 0.78);
    ctx.lineTo(0, radius * 0.58);
    ctx.lineTo(-radius * 0.55, radius * 0.78);
    ctx.closePath();
    ctx.fillStyle = hit ? '#ffffff' : '#292524';
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glowing molten veins & fiery eyes
    ctx.beginPath();
    ctx.arc(0, 6, 16, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#ffffff' : '#fb923c';
    ctx.fill();
    [-18, 18].forEach(ex => {
      ctx.beginPath();
      ctx.arc(ex, -10, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
    });
  } else if (planetId === 'venus') {
    // Rồng bão Venus (Winged Toxic-Storm Dragon)
    const flap = Math.sin(phaseTimer * 7.8) * 16;
    // Wings
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(-radius - 14, -26 + flap);
    ctx.lineTo(-radius + 4, 20 + flap * 0.5);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fillStyle = hit ? '#ffffff' : '#a16207';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(radius + 14, -26 + flap);
    ctx.lineTo(radius - 4, 20 + flap * 0.5);
    ctx.lineTo(10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Serpent torso & horned head
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#ffffff' : '#ca8a04';
    ctx.fill();
    ctx.strokeStyle = '#bef264';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    [-9, 9].forEach(ex => {
      ctx.beginPath();
      ctx.arc(ex, 8, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#a3e635';
      ctx.fill();
    });
  } else if (planetId === 'earth') {
    // Vệ thần hành tinh (Orbital Planetary Guardian)
    ctx.save();
    ctx.rotate(phaseTimer * 1.1);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, radius - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-radius * 0.85, 0);
    ctx.lineTo(-28, -32);
    ctx.lineTo(28, -32);
    ctx.lineTo(radius * 0.85, 0);
    ctx.lineTo(28, 32);
    ctx.lineTo(-28, 32);
    ctx.closePath();
    ctx.fillStyle = hit ? '#ffffff' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#ffffff' : '#0ea5e9';
    ctx.fill();
  } else if (planetId === 'mars') {
    // Người máy sao Hỏa (Heavy Crimson War Mech)
    // Shoulder cannons
    ctx.fillStyle = hit ? '#ffffff' : '#475569';
    ctx.fillRect(-radius, -14, 18, 38);
    ctx.fillRect(radius - 18, -14, 18, 38);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-radius, -14, 18, 38);
    ctx.strokeRect(radius - 18, -14, 18, 38);

    // Armored torso
    ctx.fillStyle = hit ? '#ffffff' : '#991b1b';
    ctx.beginPath();
    ctx.roundRect(-34, -28, 68, 56, 10);
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Glowing mech visor
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-20, -10, 40, 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-15, -5, 30, 5);
  } else if (planetId === 'jupiter') {
    // Vua bão Jupiter (Great Red Spot Tempest King)
    ctx.save();
    ctx.rotate(phaseTimer * 2.2);
    for (let k = 0; k < 6; k++) {
      const ang = (k * Math.PI * 2) / 6;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * (radius - 10), Math.sin(ang) * (radius - 10), 10, 0, Math.PI * 2);
      ctx.fillStyle = k % 2 === 0 ? '#fb923c' : '#fde047';
      ctx.fill();
    }
    ctx.restore();

    const jGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 38);
    jGrad.addColorStop(0, '#fef08a');
    jGrad.addColorStop(0.5, '#ea580c');
    jGrad.addColorStop(1, '#7c2d12');
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#ffffff' : jGrad;
    ctx.fill();
    ctx.strokeStyle = '#fdba74';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (planetId === 'saturn') {
    // Hộ vệ vành đai (Ringed Guardian with Orbiting Rock Shards)
    ctx.save();
    ctx.rotate(-0.22);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius + 12, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#ffffff' : '#b45309';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Orbiting stone nodes
    for (let i = 0; i < 6; i++) {
      const ang = phaseTimer * 1.8 + (i * Math.PI * 2) / 6;
      const rx = Math.cos(ang) * (radius + 6);
      const ry = Math.sin(ang) * 18;
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(rx, ry, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (planetId === 'uranus') {
    // Băng thần Uranus (Crystalline Ice Deity)
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(24, -14);
    ctx.lineTo(radius, -20);
    ctx.lineTo(42, 16);
    ctx.lineTo(18, 38);
    ctx.lineTo(0, 26);
    ctx.lineTo(-18, 38);
    ctx.lineTo(-42, 16);
    ctx.lineTo(-radius, -20);
    ctx.lineTo(-24, -14);
    ctx.closePath();
    const uGrad = ctx.createLinearGradient(0, -40, 0, 38);
    uGrad.addColorStop(0, hit ? '#ffffff' : '#cffafe');
    uGrad.addColorStop(0.5, hit ? '#ffffff' : '#06b6d4');
    uGrad.addColorStop(1, '#164e63');
    ctx.fillStyle = uGrad;
    ctx.fill();
    ctx.strokeStyle = '#a5f3fc';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else {
    // Chúa tể đại dương không gian (Neptune Final Boss)
    ctx.save();
    ctx.rotate(phaseTimer * 1.8);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([20, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Abyssal trident crest & fins
    ctx.beginPath();
    ctx.moveTo(-radius, -10);
    ctx.lineTo(-32, -40);
    ctx.lineTo(0, -24);
    ctx.lineTo(32, -40);
    ctx.lineTo(radius, -10);
    ctx.lineTo(40, 32);
    ctx.lineTo(0, 44);
    ctx.lineTo(-40, 32);
    ctx.closePath();
    const nGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, radius);
    nGrad.addColorStop(0, hit ? '#ffffff' : '#38bdf8');
    nGrad.addColorStop(0.55, hit ? '#ffffff' : '#1d4ed8');
    nGrad.addColorStop(1, '#020617');
    ctx.fillStyle = nGrad;
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glowing trident core
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#67e8f9';
    ctx.fill();
  }

  // Earth Boss / Energy Shield Barrier Overlay
  if (shieldActive) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = phaseTimer * 0.9 + (i * Math.PI) / 3;
      const hx = Math.cos(ang) * (radius + 14);
      const hy = Math.sin(ang) * (radius + 14);
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
};
