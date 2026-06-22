export const GAME = {
  WIDTH: 480,
  HEIGHT: 854,
  BG_COLOR: '#0d1b2a',
};

export const PHYSICS = {
  GRAVITY_Y: 2000,
  MOVE_SPEED: 210,        // медленнее — удобнее управлять
  ACCEL: 1400,            // плавный разгон
  AIR_ACCEL: 1000,        // в воздухе медленнее набирает скорость
  DRAG_GROUND: 1800,      // торможение на земле
  DRAG_AIR: 400,          // торможение в воздухе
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
