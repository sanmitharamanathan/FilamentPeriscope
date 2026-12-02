/**
 * Central configuration and immutable constants for G1118: Filament Periscope
 * (Tungsten Periscope).
 */

export const GAME_METADATA = Object.freeze({
  code: "SECTOR G1118",
  title: "G1118: Filament Periscope",
  codename: "Tungsten Periscope",
  subtitle: "Vacuum Tube Optical Puzzle Laboratory",
  version: "0.2.0",
});

export const DISPLAY_CONFIG = Object.freeze({
  BASE_WIDTH: 960,
  BASE_HEIGHT: 540,
  TILE_SIZE: 40,
  GRID_COLS: 24,
  GRID_ROWS: 13.5,
  MAX_DPR: 2,
  FIXED_DT: 1 / 60,
  MAX_FRAME_DT: 0.05,
});

export const GAME_STATES = Object.freeze({
  BOOT: "boot",
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  LEVEL_COMPLETE: "level-complete",
  VICTORY: "victory",
  DEFEAT: "defeat",
});

export const PALETTE = Object.freeze({
  VOID: "#070a0f",
  CHAMBER: "#0b1118",
  FLOOR: "#101824",
  WALL: "#1c2838",
  STEEL_BORDER: "#223042",
  TUNGSTEN_GLOW: "#f5a623",
  TUNGSTEN_SOFT: "rgba(245, 166, 35, 0.25)",
  SAFE_CORRIDOR: "#38d9a9",
  SENTRY_ALERT: "#ff5c6c",
  EMP_PULSE: "#7c8cff",
  ANODE_HEAT: "#ff7b3b",
  TEXT_PRIMARY: "#eef2f7",
  TEXT_MUTED: "#8ea0b5",
});

export const ENTITY_DEFAULTS = Object.freeze({
  PLAYER_RADIUS: 12,
  PLAYER_SPEED: 185,
  PERISCOPE_ROTATION_STEP: Math.PI / 4,
  PERISCOPE_ROTATION_SPEED: Math.PI * 1.5,
  PERISCOPE_RANGE: 420,
  EMP_INTERVAL_SECONDS: 9,
  EMP_LOCK_DURATION_SECONDS: 4,
  ANODE_OVERHEAT_SECONDS: 5,
  ANODE_COOLDOWN_SECONDS: 3.5,
});

export const ACTIONS = Object.freeze({
  MOVE_UP: "move-up",
  MOVE_DOWN: "move-down",
  MOVE_LEFT: "move-left",
  MOVE_RIGHT: "move-right",
  ROTATE_LEFT: "rotate-left",
  ROTATE_RIGHT: "rotate-right",
  INTERACT: "interact",
  PAUSE: "pause",
  RESTART: "restart",
});

export const KEY_BINDINGS = Object.freeze({
  KeyW: ACTIONS.MOVE_UP,
  ArrowUp: ACTIONS.MOVE_UP,
  KeyS: ACTIONS.MOVE_DOWN,
  ArrowDown: ACTIONS.MOVE_DOWN,
  KeyA: ACTIONS.MOVE_LEFT,
  ArrowLeft: ACTIONS.MOVE_LEFT,
  KeyD: ACTIONS.MOVE_RIGHT,
  ArrowRight: ACTIONS.MOVE_RIGHT,
  KeyQ: ACTIONS.ROTATE_LEFT,
  BracketLeft: ACTIONS.ROTATE_LEFT,
  KeyE: ACTIONS.ROTATE_RIGHT,
  BracketRight: ACTIONS.ROTATE_RIGHT,
  Space: ACTIONS.INTERACT,
  Enter: ACTIONS.INTERACT,
  KeyP: ACTIONS.PAUSE,
  Escape: ACTIONS.PAUSE,
  KeyR: ACTIONS.RESTART,
});

export const GAME_CONFIG = Object.freeze({
  metadata: GAME_METADATA,
  display: DISPLAY_CONFIG,
  states: GAME_STATES,
  palette: PALETTE,
  defaults: ENTITY_DEFAULTS,
  actions: ACTIONS,
  keyBindings: KEY_BINDINGS,
});
