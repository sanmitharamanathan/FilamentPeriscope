import { GAME_METADATA } from "./config.js";

export { GAME_METADATA };

/**
 * Level registry and schema contract for G1118: Filament Periscope.
 * Concrete level definitions for Level 1 and Level 2 will be populated in later phases.
 */
export const LEVELS = [];

export function validateLevelDefinition(level) {
  if (!level || typeof level !== "object") {
    throw new TypeError("Level definition must be a non-null object.");
  }
  const requiredFields = ["id", "name", "spawn", "exit"];
  for (const field of requiredFields) {
    if (!(field in level)) {
      throw new Error(`Level definition is missing required field: "${field}".`);
    }
  }
  return true;
}

export class LevelRegistry {
  constructor(levels = LEVELS) {
    this.levels = [];
    this.byId = new Map();
    for (const level of levels) {
      this.register(level);
    }
  }

  register(level) {
    validateLevelDefinition(level);
    if (this.byId.has(level.id)) {
      throw new Error(`Duplicate level id "${level.id}".`);
    }
    this.levels.push(level);
    this.byId.set(level.id, level);
  }

  getByIndex(index) {
    return this.levels[index] ?? null;
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }

  count() {
    return this.levels.length;
  }

  listSummaries() {
    return this.levels.map((level, index) => ({
      index,
      id: level.id,
      name: level.name,
      difficulty: level.difficulty ?? "standard",
    }));
  }
}
