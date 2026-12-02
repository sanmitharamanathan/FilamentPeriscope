import {
  ACTIONS,
  DISPLAY_CONFIG,
  GAME_CONFIG,
  GAME_STATES,
  PALETTE,
} from "./config.js";
import { InputManager } from "./input.js";
import { LevelRegistry, LEVELS } from "./levels.js";
import { OBSTACLE_TYPES, ObstacleRegistry } from "./obstacles.js";
import { Player } from "./player.js";
import { EventBus, GameStateManager } from "./state.js";

/**
 * Core game coordinator for G1118: Filament Periscope (Tungsten Periscope).
 * Phase 2 wires centralized configuration, state machine transitions,
 * input action dispatch, and entity/level registries.
 */
export class Game {
  constructor({
    canvas,
    context,
    statusElement = null,
    config = GAME_CONFIG,
    levels = LEVELS,
    inputTarget = typeof window !== "undefined" ? window : null,
  }) {
    this.canvas = canvas;
    this.context = context;
    this.statusElement = statusElement;
    this.config = config;

    this.width = config.display.BASE_WIDTH;
    this.height = config.display.BASE_HEIGHT;
    this.metadata = config.metadata;
    this.obstacleCatalog = OBSTACLE_TYPES;

    this.eventBus = new EventBus();
    this.stateManager = new GameStateManager({
      initialState: GAME_STATES.BOOT,
      eventBus: this.eventBus,
    });
    this.input = new InputManager({
      keyBindings: config.keyBindings,
      target: inputTarget,
    });
    this.levelRegistry = new LevelRegistry(levels);
    this.obstacleRegistry = new ObstacleRegistry();
    this.player = new Player();

    this.initialized = false;
    this.unsubscribers = [];
  }

  init() {
    if (this.initialized) return this.getStateSnapshot();

    this.input.attach();
    this.unsubscribers.push(
      this.eventBus.on("state:change", ({ currentState }) => {
        this.announce(
          `${this.metadata.title} state: ${currentState.toUpperCase()}.`
        );
      }),
      this.input.onAction(ACTIONS.PAUSE, () => {
        if (this.state === GAME_STATES.PLAYING) {
          this.pause();
        } else if (this.state === GAME_STATES.PAUSED) {
          this.resume();
        }
      }),
      this.input.onAction(ACTIONS.RESTART, () => {
        if (
          this.state === GAME_STATES.PLAYING ||
          this.state === GAME_STATES.PAUSED ||
          this.state === GAME_STATES.DEFEAT
        ) {
          this.restart();
        }
      })
    );

    if (this.stateManager.state === GAME_STATES.BOOT) {
      this.stateManager.transition(GAME_STATES.MENU);
    }

    this.initialized = true;
    return this.getStateSnapshot();
  }

  get state() {
    return this.stateManager.state;
  }

  getStateSnapshot() {
    return this.stateManager.getSnapshot();
  }

  startSession(levelIndex = 0) {
    const level = this.levelRegistry.getByIndex(levelIndex);
    this.stateManager.resetLevelSession({ levelIndex });
    if (level) {
      this.player.reset(level.spawn);
    } else {
      this.player.reset({ x: 0, y: 0 });
    }

    return this.stateManager.transition(GAME_STATES.PLAYING, {
      currentLevelIndex: levelIndex,
      levelId: level ? level.id : null,
      levelTitle: level ? level.name : "Unloaded Sector",
    });
  }

  pause() {
    if (this.state !== GAME_STATES.PLAYING) return null;
    return this.stateManager.transition(GAME_STATES.PAUSED);
  }

  resume() {
    if (this.state !== GAME_STATES.PAUSED) return null;
    return this.stateManager.transition(GAME_STATES.PLAYING);
  }

  restart() {
    const levelIndex = this.stateManager.session.currentLevelIndex;
    const level = this.levelRegistry.getByIndex(levelIndex);
    this.stateManager.resetLevelSession({
      levelIndex,
      incrementAttempt: true,
    });
    if (level) {
      this.player.reset(level.spawn);
    } else {
      this.player.reset({ x: 0, y: 0 });
    }
    return this.stateManager.transition(GAME_STATES.PLAYING, {
      currentLevelIndex: levelIndex,
      levelId: level ? level.id : null,
      levelTitle: level ? level.name : "Unloaded Sector",
    });
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
  }

  announce(message) {
    if (this.statusElement) {
      this.statusElement.textContent = message;
    }
  }

  renderInitialScreen() {
    const { context, width, height } = this;
    const baseWidth = DISPLAY_CONFIG.BASE_WIDTH;
    const baseHeight = DISPLAY_CONFIG.BASE_HEIGHT;
    const scale = Math.min(width / baseWidth, height / baseHeight);
    const offsetX = (width - baseWidth * scale) / 2;
    const offsetY = (height - baseHeight * scale) / 2;

    context.save();
    context.clearRect(0, 0, width, height);

    context.fillStyle = PALETTE.CHAMBER;
    context.fillRect(0, 0, width, height);

    context.translate(offsetX, offsetY);
    context.scale(scale, scale);

    context.strokeStyle = PALETTE.TUNGSTEN_SOFT;
    context.lineWidth = 1;
    context.strokeRect(20, 20, baseWidth - 40, baseHeight - 40);

    const centerX = baseWidth / 2;
    const centerY = baseHeight / 2;

    context.textAlign = "center";
    context.textBaseline = "middle";

    context.fillStyle = PALETTE.TUNGSTEN_GLOW;
    context.font = "600 14px ui-monospace, Consolas, monospace";
    context.fillText(this.metadata.code, centerX, centerY - 56);

    context.fillStyle = PALETTE.TEXT_PRIMARY;
    context.font = "700 36px 'Segoe UI', system-ui, sans-serif";
    context.fillText(this.metadata.title.toUpperCase(), centerX, centerY - 6);

    context.fillStyle = PALETTE.TEXT_MUTED;
    context.font = "15px 'Segoe UI', system-ui, sans-serif";
    context.fillText(
      `Architecture & State Engine Ready — State: ${this.state.toUpperCase()}`,
      centerX,
      centerY + 42
    );

    context.restore();
  }

  destroy() {
    this.input.detach();
    for (const unsubscribe of this.unsubscribers) {
      unsubscribe();
    }
    this.unsubscribers = [];
    this.eventBus.clear();
    this.initialized = false;
  }
}
