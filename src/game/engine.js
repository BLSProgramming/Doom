import {
  TILE, MAP, MAP_W, MAP_H, FOV, HALF_FOV, MAX_DEPTH,
  MOVE_SPEED, PLAYER_MAX_HP, PLAYER_RADIUS,
  GUN_DAMAGE, GUN_COOLDOWN,
  ENEMY_RADIUS, ENEMY_SPEED, ENEMY_DAMAGE,
  ENEMY_ATTACK_RANGE, ENEMY_SIGHT_RANGE, ENEMY_HP, ENEMY_ATTACK_COOLDOWN,
  PICKUP_RADIUS, HEALTH_AMOUNT, AMMO_AMOUNT,
  ENEMY_SPAWNS, PICKUP_SPAWNS,
} from './constants';
import {
  playShoot, playHit, playPickup, playEnemyDie, playPlayerHurt,
} from './audio';
import { getTextures } from './textures';

// ─── helpers ───
function isWall(x, y) {
  const mx = Math.floor(x / TILE);
  const my = Math.floor(y / TILE);
  if (mx < 0 || mx >= MAP_W || my < 0 || my >= MAP_H) return true;
  return MAP[my][mx] !== 0;
}

function canMove(x, y, r) {
  return !isWall(x - r, y - r) && !isWall(x + r, y - r) &&
         !isWall(x - r, y + r) && !isWall(x + r, y + r);
}

function hasLineOfSight(ex, ey, px, py) {
  const dx = px - ex, dy = py - ey;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(dist / 10);
  const sx = dx / steps, sy = dy / steps;
  for (let i = 1; i < steps; i++) {
    if (isWall(ex + sx * i, ey + sy * i)) return false;
  }
  return true;
}

// ─── ray caster ───
function castRay(px, py, angle) {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);

  // Horizontal
  let hDist = Infinity, hTex = 0, hTexX = 0;
  {
    const up = sin < 0;
    const yStep = up ? -TILE : TILE;
    const firstY = up
      ? Math.floor(py / TILE) * TILE - 0.001
      : Math.floor(py / TILE) * TILE + TILE;
    const xStep = yStep / Math.tan(angle);
    let iy = firstY, ix = px + (iy - py) / Math.tan(angle);
    for (let i = 0; i < 40; i++) {
      const mx = Math.floor(ix / TILE), my = Math.floor(iy / TILE);
      if (mx < 0 || mx >= MAP_W || my < 0 || my >= MAP_H) break;
      if (MAP[my][mx] !== 0) {
        hDist = Math.sqrt((ix - px) ** 2 + (iy - py) ** 2);
        hTex = MAP[my][mx];
        hTexX = ix % TILE;
        break;
      }
      ix += xStep; iy += yStep;
    }
  }

  // Vertical
  let vDist = Infinity, vTex = 0, vTexX = 0;
  {
    const left = cos < 0;
    const xStep = left ? -TILE : TILE;
    const firstX = left
      ? Math.floor(px / TILE) * TILE - 0.001
      : Math.floor(px / TILE) * TILE + TILE;
    const yStep = xStep * Math.tan(angle);
    let ix = firstX, iy = py + (ix - px) * Math.tan(angle);
    for (let i = 0; i < 40; i++) {
      const mx = Math.floor(ix / TILE), my = Math.floor(iy / TILE);
      if (mx < 0 || mx >= MAP_W || my < 0 || my >= MAP_H) break;
      if (MAP[my][mx] !== 0) {
        vDist = Math.sqrt((ix - px) ** 2 + (iy - py) ** 2);
        vTex = MAP[my][mx];
        vTexX = iy % TILE;
        break;
      }
      ix += xStep; iy += yStep;
    }
  }

  const side = hDist < vDist ? 0 : 1;
  return {
    dist: Math.min(hDist, vDist),
    tex: side === 0 ? hTex : vTex,
    texX: Math.floor(side === 0 ? hTexX : vTexX),
    side,
  };
}

// ─── create initial state ───
export function createGameState() {
  return {
    player: { x: 2 * TILE, y: 2 * TILE, angle: 0, hp: PLAYER_MAX_HP, ammo: 50 },
    enemies: ENEMY_SPAWNS.map(s => ({
      x: s.x * TILE, y: s.y * TILE, hp: ENEMY_HP,
      alive: true, attackTimer: 0, frame: 0, pain: 0,
    })),
    pickups: PICKUP_SPAWNS.map(s => ({
      x: s.x * TILE, y: s.y * TILE, type: s.type, active: true,
    })),
    score: 0,
    kills: 0,
    gunCooldown: 0,
    gunFrame: 0,
    damageFlash: 0,
    status: 'playing', // 'playing' | 'dead' | 'won'
  };
}

// ─── shoot ───
export function shoot(state) {
  const { player, enemies } = state;
  if (state.gunCooldown > 0 || player.ammo <= 0) return;
  player.ammo--;
  state.gunCooldown = GUN_COOLDOWN;
  state.gunFrame = 6;
  playShoot();

  let closestEnemy = null, closestDist = Infinity;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - player.x, dy = e.y - player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    let ea = Math.atan2(dy, dx) - player.angle;
    while (ea > Math.PI) ea -= 2 * Math.PI;
    while (ea < -Math.PI) ea += 2 * Math.PI;
    const angSz = Math.atan2(ENEMY_RADIUS, dist);
    if (Math.abs(ea) < angSz + 0.03 && dist < closestDist) {
      const wr = castRay(player.x, player.y, Math.atan2(dy, dx));
      if (wr.dist > dist - 10) { closestDist = dist; closestEnemy = e; }
    }
  }

  if (closestEnemy) {
    closestEnemy.hp -= GUN_DAMAGE;
    closestEnemy.pain = 10;
    playHit();
    if (closestEnemy.hp <= 0) {
      closestEnemy.alive = false;
      state.kills++;
      state.score += 100;
      playEnemyDie();
      if (enemies.every(e => !e.alive)) {
        state.status = 'won';
      }
    }
  }
}

// ─── update ───
export function update(state, dt, keys) {
  if (state.status !== 'playing') return;
  const { player, enemies, pickups } = state;

  // movement
  let mx = 0, my = 0;
  if (keys.KeyW || keys.ArrowUp) { mx += Math.cos(player.angle); my += Math.sin(player.angle); }
  if (keys.KeyS || keys.ArrowDown) { mx -= Math.cos(player.angle); my -= Math.sin(player.angle); }
  if (keys.KeyA || keys.ArrowLeft) { mx += Math.cos(player.angle - Math.PI / 2); my += Math.sin(player.angle - Math.PI / 2); }
  if (keys.KeyD || keys.ArrowRight) { mx += Math.cos(player.angle + Math.PI / 2); my += Math.sin(player.angle + Math.PI / 2); }
  const len = Math.sqrt(mx * mx + my * my);
  if (len > 0) {
    const nx = player.x + (mx / len) * MOVE_SPEED;
    const ny = player.y + (my / len) * MOVE_SPEED;
    if (canMove(nx, player.y, PLAYER_RADIUS)) player.x = nx;
    if (canMove(player.x, ny, PLAYER_RADIUS)) player.y = ny;
  }

  // cooldowns
  if (state.gunCooldown > 0) state.gunCooldown -= dt;
  if (state.gunFrame > 0) state.gunFrame -= 0.3;
  if (state.damageFlash > 0) state.damageFlash -= dt * 3;

  // enemies
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = player.x - e.x, dy = player.y - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (e.pain > 0) { e.pain--; continue; }

    if (dist < ENEMY_SIGHT_RANGE && hasLineOfSight(e.x, e.y, player.x, player.y)) {
      if (dist > ENEMY_ATTACK_RANGE) {
        const emx = (dx / dist) * ENEMY_SPEED;
        const emy = (dy / dist) * ENEMY_SPEED;
        if (canMove(e.x + emx, e.y, ENEMY_RADIUS)) e.x += emx;
        if (canMove(e.x, e.y + emy, ENEMY_RADIUS)) e.y += emy;
      }
      if (dist < ENEMY_ATTACK_RANGE) {
        e.attackTimer -= dt;
        if (e.attackTimer <= 0) {
          player.hp -= ENEMY_DAMAGE;
          state.damageFlash = 1;
          playPlayerHurt();
          e.attackTimer = ENEMY_ATTACK_COOLDOWN;
          if (player.hp <= 0) { player.hp = 0; state.status = 'dead'; }
        }
      }
    }
    e.frame += 0.05;
  }

  // pickups
  for (const p of pickups) {
    if (!p.active) continue;
    const dx = player.x - p.x, dy = player.y - p.y;
    if (Math.sqrt(dx * dx + dy * dy) < PICKUP_RADIUS) {
      if (p.type === 'health' && player.hp < PLAYER_MAX_HP) {
        player.hp = Math.min(PLAYER_MAX_HP, player.hp + HEALTH_AMOUNT);
        p.active = false; state.score += 10; playPickup();
      } else if (p.type === 'ammo') {
        player.ammo += AMMO_AMOUNT;
        p.active = false; state.score += 10; playPickup();
      }
    }
  }
}

// ─── render ───
export function render(ctx, W, H, state) {
  const { player, enemies, pickups } = state;
  const textures = getTextures();
  const NUM_RAYS = W;

  // sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H / 2);
  skyGrad.addColorStop(0, '#1a0a0a');
  skyGrad.addColorStop(1, '#330a0a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H / 2);

  // floor
  const floorGrad = ctx.createLinearGradient(0, H / 2, 0, H);
  floorGrad.addColorStop(0, '#222');
  floorGrad.addColorStop(1, '#111');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, H / 2, W, H / 2);

  // walls + depth buffer
  const depthBuffer = new Float32Array(NUM_RAYS);
  for (let i = 0; i < NUM_RAYS; i++) {
    const rayAngle = player.angle - HALF_FOV + (i / NUM_RAYS) * FOV;
    const ray = castRay(player.x, player.y, rayAngle);
    const corrDist = ray.dist * Math.cos(rayAngle - player.angle);
    depthBuffer[i] = corrDist;
    const wallHeight = (TILE * H) / corrDist;
    const wallTop = (H - wallHeight) / 2;

    if (ray.tex && textures[ray.tex]) {
      const texX = Math.min(63, Math.max(0, ray.texX));
      const shade = Math.max(0.15, 1 - corrDist / MAX_DEPTH) * (ray.side === 1 ? 0.7 : 1);
      ctx.drawImage(textures[ray.tex], texX, 0, 1, 64, i, wallTop, 2, wallHeight);
      ctx.fillStyle = `rgba(0,0,0,${1 - shade})`;
      ctx.fillRect(i, wallTop, 2, wallHeight);
    }
  }

  // sprites
  const sprites = [];
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - player.x, dy = e.y - player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    let angle = Math.atan2(dy, dx) - player.angle;
    while (angle > Math.PI) angle -= 2 * Math.PI;
    while (angle < -Math.PI) angle += 2 * Math.PI;
    sprites.push({ kind: 'enemy', dist, angle, pain: e.pain, frame: e.frame });
  }
  for (const p of pickups) {
    if (!p.active) continue;
    const dx = p.x - player.x, dy = p.y - player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    let angle = Math.atan2(dy, dx) - player.angle;
    while (angle > Math.PI) angle -= 2 * Math.PI;
    while (angle < -Math.PI) angle += 2 * Math.PI;
    sprites.push({ kind: p.type, dist, angle });
  }
  sprites.sort((a, b) => b.dist - a.dist);

  for (const s of sprites) {
    if (Math.abs(s.angle) > HALF_FOV + 0.2) continue;
    const screenX = W / 2 + (s.angle / HALF_FOV) * (W / 2);
    const spriteH = (TILE * H * 0.7) / (s.dist * Math.cos(s.angle));
    const spriteTop = (H - spriteH) / 2;
    const spriteW = spriteH * 0.7;
    const rayIdx = Math.floor(screenX);
    if (rayIdx >= 0 && rayIdx < NUM_RAYS && depthBuffer[rayIdx] < s.dist) continue;
    const shade = Math.max(0.2, 1 - s.dist / MAX_DEPTH);

    if (s.kind === 'enemy') {
      drawDemon(ctx, screenX, spriteTop, spriteH, shade, s);
    } else if (s.kind === 'health') {
      drawHealthPack(ctx, screenX, spriteTop, spriteH, shade);
    } else if (s.kind === 'ammo') {
      drawAmmoBox(ctx, screenX, spriteTop, spriteH, shade);
    }
  }

  // gun
  drawGun(ctx, W, H, state);

  // damage flash
  if (state.damageFlash > 0) {
    ctx.fillStyle = `rgba(255,0,0,${state.damageFlash * 0.4})`;
    ctx.fillRect(0, 0, W, H);
  }

  // crosshair
  drawCrosshair(ctx, W, H);

  // minimap
  drawMinimap(ctx, state);
}

// ─── sprite drawing helpers ───
function drawDemon(ctx, cx, spriteTop, spriteH, shade, s) {
  const sz = spriteH * 0.4;
  const cy = spriteTop + spriteH * 0.3;
  const r = s.pain > 0 ? 255 : Math.floor(180 * shade);
  const g = Math.floor(40 * shade);
  const b = Math.floor(40 * shade);

  // body
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + sz * 0.2, sz * 0.5, sz * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // head
  ctx.fillStyle = `rgb(${s.pain > 0 ? 255 : Math.floor(200 * shade)},${Math.floor(50 * shade)},${Math.floor(30 * shade)})`;
  ctx.beginPath();
  ctx.arc(cx, cy - sz * 0.3, sz * 0.3, 0, Math.PI * 2);
  ctx.fill();

  // horns
  ctx.strokeStyle = `rgb(${Math.floor(150 * shade)},${Math.floor(30 * shade)},${Math.floor(20 * shade)})`;
  ctx.lineWidth = Math.max(2, sz * 0.08);
  ctx.beginPath(); ctx.moveTo(cx - sz * 0.2, cy - sz * 0.4); ctx.lineTo(cx - sz * 0.4, cy - sz * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + sz * 0.2, cy - sz * 0.4); ctx.lineTo(cx + sz * 0.4, cy - sz * 0.7); ctx.stroke();

  // eyes
  ctx.fillStyle = `rgb(255,${Math.floor(255 * shade)},0)`;
  ctx.beginPath(); ctx.arc(cx - sz * 0.12, cy - sz * 0.35, sz * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + sz * 0.12, cy - sz * 0.35, sz * 0.06, 0, Math.PI * 2); ctx.fill();

  // mouth
  ctx.fillStyle = `rgb(${Math.floor(80 * shade)},0,0)`;
  ctx.beginPath(); ctx.ellipse(cx, cy - sz * 0.15, sz * 0.15, sz * 0.06, 0, 0, Math.PI); ctx.fill();

  // arms
  const wobble = Math.sin((s.frame || 0) * 3) * sz * 0.1;
  ctx.strokeStyle = `rgb(${Math.floor(160 * shade)},${Math.floor(40 * shade)},${Math.floor(35 * shade)})`;
  ctx.lineWidth = Math.max(2, sz * 0.1);
  ctx.beginPath(); ctx.moveTo(cx - sz * 0.45, cy + sz * 0.1); ctx.lineTo(cx - sz * 0.7, cy - sz * 0.1 + wobble); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + sz * 0.45, cy + sz * 0.1); ctx.lineTo(cx + sz * 0.7, cy - sz * 0.1 - wobble); ctx.stroke();

  // legs
  ctx.beginPath(); ctx.moveTo(cx - sz * 0.2, cy + sz * 0.55); ctx.lineTo(cx - sz * 0.25, cy + sz * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + sz * 0.2, cy + sz * 0.55); ctx.lineTo(cx + sz * 0.25, cy + sz * 0.9); ctx.stroke();
}

function drawHealthPack(ctx, screenX, spriteTop, spriteH, shade) {
  const sz = spriteH * 0.2;
  const cy = spriteTop + spriteH * 0.5;
  ctx.fillStyle = `rgb(${Math.floor(200 * shade)},0,0)`;
  ctx.fillRect(screenX - sz / 2, cy - sz / 2, sz, sz);
  ctx.fillStyle = `rgba(255,255,255,${shade})`;
  ctx.fillRect(screenX - sz * 0.1, cy - sz * 0.35, sz * 0.2, sz * 0.7);
  ctx.fillRect(screenX - sz * 0.35, cy - sz * 0.1, sz * 0.7, sz * 0.2);
}

function drawAmmoBox(ctx, screenX, spriteTop, spriteH, shade) {
  const sz = spriteH * 0.2;
  const cy = spriteTop + spriteH * 0.5;
  ctx.fillStyle = `rgb(${Math.floor(180 * shade)},${Math.floor(150 * shade)},0)`;
  ctx.fillRect(screenX - sz / 2, cy - sz * 0.3, sz, sz * 0.6);
  ctx.fillStyle = `rgb(${Math.floor(100 * shade)},${Math.floor(80 * shade)},0)`;
  ctx.font = `${Math.max(8, sz * 0.4)}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('AMMO', screenX, cy + sz * 0.1);
}

function drawGun(ctx, W, H, state) {
  const gunW = Math.min(350, W * 0.35);
  const gunH2 = gunW * 1.1;
  const recoil = Math.max(0, state.gunFrame) * 8;
  const gunY = H - gunH2 + recoil;
  const bobX = Math.sin(Date.now() * 0.003) * 5;
  const bobY = Math.abs(Math.sin(Date.now() * 0.005)) * 4;

  ctx.save();
  ctx.translate(bobX, bobY);

  if (state.gunFrame > 4) {
    ctx.fillStyle = '#ff0';
    ctx.beginPath(); ctx.arc(W / 2, gunY + 20, 30 + Math.random() * 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(W / 2, gunY + 20, 15, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = '#444';
  ctx.fillRect(W / 2 - 8, gunY + 20, 16, gunH2 * 0.4);
  ctx.fillStyle = '#555';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 40, gunY + gunH2 * 0.35);
  ctx.lineTo(W / 2 + 40, gunY + gunH2 * 0.35);
  ctx.lineTo(W / 2 + 50, gunY + gunH2 * 0.7);
  ctx.lineTo(W / 2 - 50, gunY + gunH2 * 0.7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 15, gunY + gunH2 * 0.65);
  ctx.lineTo(W / 2 + 15, gunY + gunH2 * 0.65);
  ctx.lineTo(W / 2 + 10, gunY + gunH2);
  ctx.lineTo(W / 2 - 10, gunY + gunH2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#666';
  ctx.fillRect(W / 2 - 30, gunY + gunH2 * 0.4, 60, 4);
  ctx.fillRect(W / 2 - 25, gunY + gunH2 * 0.5, 50, 3);
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(W / 2, gunY + 20, 6, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

function drawCrosshair(ctx, W, H) {
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  const cx = W / 2, cy = H / 2;
  ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx - 4, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 4, cy); ctx.lineTo(cx + 12, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy + 12); ctx.stroke();
}

function drawMinimap(ctx, state) {
  const { player, enemies, pickups } = state;
  const s = 4, ox = 10, oy = 10;
  ctx.globalAlpha = 0.6;

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      ctx.fillStyle = MAP[y][x] !== 0 ? '#666' : '#111';
      ctx.fillRect(ox + x * s, oy + y * s, s, s);
    }
  }
  for (const e of enemies) {
    if (!e.alive) continue;
    ctx.fillStyle = '#f00';
    ctx.fillRect(ox + (e.x / TILE) * s - 1, oy + (e.y / TILE) * s - 1, 3, 3);
  }
  for (const p of pickups) {
    if (!p.active) continue;
    ctx.fillStyle = p.type === 'health' ? '#0f0' : '#ff0';
    ctx.fillRect(ox + (p.x / TILE) * s - 1, oy + (p.y / TILE) * s - 1, 2, 2);
  }

  const px = ox + (player.x / TILE) * s;
  const py = oy + (player.y / TILE) * s;
  ctx.fillStyle = '#0f0';
  ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0f0'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(player.angle) * 8, py + Math.sin(player.angle) * 8);
  ctx.stroke();

  ctx.globalAlpha = 1;
}
