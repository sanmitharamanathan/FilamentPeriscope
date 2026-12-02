/**
 * Obstacle and interactive apparatus catalog and factory contracts
 * for G1118: Filament Periscope.
 */
export const OBSTACLE_TYPES = Object.freeze({
  PRISM_STALK: "prism-stalk",
  PATROL_SENTRY: "patrol-sentry",
  EMP_SWITCH_LOCK: "emp-switch-lock",
  GLASS_ANODE: "glass-anode",
});

/**
 * Base descriptor for laboratory hazards and puzzle apparatus.
 */
export class ObstacleEntity {
  constructor({ id, type, x = 0, y = 0, active = true, metadata = {} }) {
    if (!Object.values(OBSTACLE_TYPES).includes(type)) {
      throw new Error(`Unsupported obstacle type: "${type}".`);
    }
    this.id = id ?? `${type}-${Math.random().toString(36).slice(2, 8)}`;
    this.type = type;
    this.x = x;
    this.y = y;
    this.active = active;
    this.metadata = { ...metadata };
  }

  reset() {
    this.active = true;
  }
}

export class ObstacleRegistry {
  constructor() {
    this.factories = new Map();
    for (const type of Object.values(OBSTACLE_TYPES)) {
      this.registerFactory(type, (config) => new ObstacleEntity({ ...config, type }));
    }
  }

  registerFactory(type, factory) {
    if (typeof factory !== "function") {
      throw new TypeError(`Obstacle factory for "${type}" must be a function.`);
    }
    this.factories.set(type, factory);
  }

  create(type, config = {}) {
    const factory = this.factories.get(type);
    if (!factory) {
      throw new Error(`No obstacle factory registered for "${type}".`);
    }
    return factory(config);
  }
}
