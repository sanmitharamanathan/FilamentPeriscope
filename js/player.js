import { ENTITY_DEFAULTS } from "./config.js";

/**
 * Player entity model for G1118: Filament Periscope.
 * Movement physics and collision boundaries will be implemented in later phases.
 */
export class Player {
  constructor({
    x = 0,
    y = 0,
    radius = ENTITY_DEFAULTS.PLAYER_RADIUS,
    speed = ENTITY_DEFAULTS.PLAYER_SPEED,
  } = {}) {
    this.spawn = { x, y };
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = radius;
    this.speed = speed;
    this.facing = 0;
    this.alive = true;
  }

  reset(spawn = this.spawn) {
    this.spawn = { x: spawn.x, y: spawn.y };
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 0;
    this.alive = true;
  }
}
