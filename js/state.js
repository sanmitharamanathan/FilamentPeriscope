import { GAME_STATES } from "./config.js";

/**
 * Allowed state machine transitions for the game lifecycle.
 */
export const VALID_TRANSITIONS = Object.freeze({
  [GAME_STATES.BOOT]: [GAME_STATES.MENU, GAME_STATES.PLAYING],
  [GAME_STATES.MENU]: [GAME_STATES.PLAYING],
  [GAME_STATES.PLAYING]: [
    GAME_STATES.PAUSED,
    GAME_STATES.LEVEL_COMPLETE,
    GAME_STATES.VICTORY,
    GAME_STATES.DEFEAT,
    GAME_STATES.MENU,
    GAME_STATES.PLAYING,
  ],
  [GAME_STATES.PAUSED]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.LEVEL_COMPLETE]: [GAME_STATES.PLAYING, GAME_STATES.VICTORY, GAME_STATES.MENU],
  [GAME_STATES.VICTORY]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.DEFEAT]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
});

/**
 * Lightweight event bus for decoupled communication across game modules.
 */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, handler) {
    if (typeof handler !== "function") {
      throw new TypeError(`Event handler for "${eventName}" must be a function.`);
    }
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    const bucket = this.listeners.get(eventName);
    bucket.add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const bucket = this.listeners.get(eventName);
    if (!bucket) return;
    bucket.delete(handler);
    if (bucket.size === 0) {
      this.listeners.delete(eventName);
    }
  }

  emit(eventName, payload) {
    const bucket = this.listeners.get(eventName);
    if (!bucket) return;
    for (const handler of Array.from(bucket)) {
      handler(payload);
    }
  }

  clear() {
    this.listeners.clear();
  }
}

function createInitialSession(levelIndex = 0) {
  return {
    currentLevelIndex: levelIndex,
    levelId: null,
    levelTitle: "",
    elapsedTime: 0,
    levelTime: 0,
    activeNodes: 0,
    totalNodes: 0,
    safeCorridorsLit: 0,
    totalSafeCorridors: 0,
    empCountdown: 0,
    lockedSwitchId: null,
    failureReason: null,
    attempts: 1,
    muted: false,
  };
}

/**
 * Centralized game-state manager with validated transitions and reactive snapshots.
 */
export class GameStateManager {
  constructor({ initialState = GAME_STATES.BOOT, eventBus = new EventBus() } = {}) {
    this.eventBus = eventBus;
    this.currentState = initialState;
    this.previousState = null;
    this.session = createInitialSession(0);
  }

  get state() {
    return this.currentState;
  }

  canTransition(nextState) {
    const allowed = VALID_TRANSITIONS[this.currentState];
    return Array.isArray(allowed) && allowed.includes(nextState);
  }

  transition(nextState, context = {}) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Unknown game state: "${nextState}".`);
    }
    if (!this.canTransition(nextState)) {
      throw new Error(
        `Invalid game state transition from "${this.currentState}" to "${nextState}".`
      );
    }

    const previous = this.currentState;
    this.previousState = previous;
    this.currentState = nextState;

    if (context && typeof context === "object") {
      this.patchSession(context);
    }

    const payload = {
      previousState: previous,
      currentState: nextState,
      session: this.getSnapshot(),
    };
    this.eventBus.emit("state:change", payload);
    this.eventBus.emit(`state:${nextState}`, payload);
    return payload;
  }

  patchSession(partial) {
    Object.assign(this.session, partial);
    this.eventBus.emit("session:update", this.getSnapshot());
  }

  resetLevelSession({ levelIndex = this.session.currentLevelIndex, incrementAttempt = false } = {}) {
    const attempts = incrementAttempt ? this.session.attempts + 1 : 1;
    const muted = this.session.muted;
    this.session = {
      ...createInitialSession(levelIndex),
      attempts,
      muted,
    };
    this.eventBus.emit("session:reset", this.getSnapshot());
  }

  getSnapshot() {
    return {
      state: this.currentState,
      previousState: this.previousState,
      ...this.session,
    };
  }
}
