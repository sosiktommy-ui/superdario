export const GAME = {
  WIDTH: 480,
  HEIGHT: 854,
  BG_COLOR: '#0d1b2a',
};

export const PHYSICS = {
  GRAVITY_Y: 2000,
  MOVE_SPEED: 178,
  ACCEL: 1190,
  AIR_ACCEL: 850,
  DRAG_GROUND: 1530,
  DRAG_AIR: 340,
  JUMP_VELOCITY: -1020,   // высота прыжка ≈ 260px
  JUMP_CUT: 0.38,         // ранний отпуск = низкий прыжок
  STOMP_BOUNCE: -480,
  COYOTE_MS: 120,
  JUMP_BUFFER_MS: 150,
};

export const RULES = {
  START_LIVES: 3,
  COIN_SCORE: 10,
  ENEMY_SCORE: 50,
  INVULN_MS: 1300,
};
