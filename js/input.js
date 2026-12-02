import { ACTIONS, KEY_BINDINGS } from "./config.js";

/**
 * Input action tracker for keyboard and pointer controls.
 * Decouples raw DOM events from gameplay systems via action queries and callbacks.
 */
export class InputManager {
  constructor({ keyBindings = KEY_BINDINGS, target = null } = {}) {
    this.keyBindings = keyBindings;
    this.target = target;
    this.activeActions = new Set();
    this.justPressedActions = new Set();
    this.actionListeners = new Map();
    this.pointer = { x: 0, y: 0, active: false, down: false };
    this.attached = false;

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handleBlur = this.clearAll.bind(this);
  }

  attach(target = this.target || (typeof window !== "undefined" ? window : null)) {
    if (!target || this.attached) return;
    this.target = target;
    this.target.addEventListener("keydown", this.handleKeyDown);
    this.target.addEventListener("keyup", this.handleKeyUp);
    this.target.addEventListener("blur", this.handleBlur);
    this.attached = true;
  }

  detach() {
    if (!this.target || !this.attached) return;
    this.target.removeEventListener("keydown", this.handleKeyDown);
    this.target.removeEventListener("keyup", this.handleKeyUp);
    this.target.removeEventListener("blur", this.handleBlur);
    this.attached = false;
    this.clearAll();
  }

  onKeyDown(event) {
    const action = this.keyBindings[event.code];
    if (!action) return;

    if (!this.activeActions.has(action)) {
      this.justPressedActions.add(action);
      this.dispatchAction(action, event);
    }
    this.activeActions.add(action);

    if (
      action === ACTIONS.MOVE_UP ||
      action === ACTIONS.MOVE_DOWN ||
      action === ACTIONS.MOVE_LEFT ||
      action === ACTIONS.MOVE_RIGHT ||
      action === ACTIONS.INTERACT
    ) {
      if (typeof event.preventDefault === "function") {
        event.preventDefault();
      }
    }
  }

  onKeyUp(event) {
    const action = this.keyBindings[event.code];
    if (!action) return;
    this.activeActions.delete(action);
  }

  isActionActive(action) {
    return this.activeActions.has(action);
  }

  consumeAction(action) {
    if (!this.justPressedActions.has(action)) return false;
    this.justPressedActions.delete(action);
    return true;
  }

  onAction(action, listener) {
    if (typeof listener !== "function") {
      throw new TypeError(`Action listener for "${action}" must be a function.`);
    }
    if (!this.actionListeners.has(action)) {
      this.actionListeners.set(action, new Set());
    }
    const bucket = this.actionListeners.get(action);
    bucket.add(listener);
    return () => bucket.delete(listener);
  }

  dispatchAction(action, event) {
    const bucket = this.actionListeners.get(action);
    if (!bucket) return;
    for (const listener of Array.from(bucket)) {
      listener(action, event);
    }
  }

  endFrame() {
    this.justPressedActions.clear();
  }

  clearAll() {
    this.activeActions.clear();
    this.justPressedActions.clear();
    this.pointer.down = false;
  }
}
