// Tile & rendering
export const TILE = 64;
export const FOV = Math.PI / 3;
export const HALF_FOV = FOV / 2;
export const MAX_DEPTH = 1200;

// Player
export const MOVE_SPEED = 3;
export const ROT_SPEED = 0.003;
export const PLAYER_MAX_HP = 100;
export const PLAYER_RADIUS = 10;

// Gun
export const GUN_DAMAGE = 35;
export const GUN_COOLDOWN = 300; // ms

// Enemy
export const ENEMY_RADIUS = 20;
export const ENEMY_SPEED = 1.2;
export const ENEMY_DAMAGE = 8;
export const ENEMY_ATTACK_RANGE = 50;
export const ENEMY_SIGHT_RANGE = 500;
export const ENEMY_HP = 60;
export const ENEMY_ATTACK_COOLDOWN = 800; // ms

// Pickups
export const PICKUP_RADIUS = 30;
export const HEALTH_AMOUNT = 25;
export const AMMO_AMOUNT = 15;

// Map
export const MAP = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,2,2,2,2,0,0,0,0,3,0,0,0,0,0,2,2,2,0,0,0,1],
  [1,0,0,2,0,0,2,0,0,0,0,3,0,0,0,0,0,2,0,2,0,0,0,1],
  [1,0,0,2,0,0,2,0,0,0,0,3,0,0,0,0,0,2,0,2,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,4,0,0,0,0,0,4,0,0,0,0,0,0,0,0,1],
  [1,0,0,3,3,3,0,0,4,0,0,0,0,0,4,0,0,0,3,3,3,0,0,1],
  [1,0,0,0,0,0,0,0,4,0,0,0,0,0,4,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,4,4,0,0,0,4,4,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,1],
  [1,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,1],
  [1,0,0,2,2,2,2,0,0,0,3,3,3,0,0,0,2,2,2,2,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

export const MAP_H = MAP.length;
export const MAP_W = MAP[0].length;

// Spawn definitions
export const ENEMY_SPAWNS = [
  { x: 5.5, y: 4.5 }, { x: 19, y: 4.5 }, { x: 12, y: 2 },
  { x: 10, y: 10 }, { x: 12, y: 10 }, { x: 14, y: 10 },
  { x: 4, y: 15 }, { x: 19, y: 15 }, { x: 12, y: 18 },
  { x: 2, y: 9 }, { x: 21, y: 9 }, { x: 8, y: 6 },
  { x: 16, y: 6 }, { x: 12, y: 14 },
];

export const PICKUP_SPAWNS = [
  { x: 1.5, y: 1.5, type: 'health' },
  { x: 22, y: 1.5, type: 'ammo' },
  { x: 1.5, y: 19, type: 'health' },
  { x: 22, y: 19, type: 'ammo' },
  { x: 12, y: 6, type: 'health' },
  { x: 12, y: 16, type: 'ammo' },
  { x: 6, y: 10, type: 'health' },
  { x: 18, y: 10, type: 'ammo' },
];
