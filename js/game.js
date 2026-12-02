import { GAME_METADATA } from "./levels.js";
import { Player } from "./player.js";
import { OBSTACLE_TYPES } from "./obstacles.js";

/**
 * Core game shell for G1118: Filament Periscope.
 * Phase 1 establishes initialization and canvas readiness without gameplay logic.
 */
export class Game {
  constructor({ canvas, context, statusElement = null }) {
    this.canvas = canvas;
    this.context = context;
    this.statusElement = statusElement;
    this.width = 960;
    this.height = 540;
    this.metadata = GAME_METADATA;
    this.player = new Player();
    this.obstacleCatalog = OBSTACLE_TYPES;

    this.announce("G1118: Filament Periscope canvas ready.");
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
    const baseWidth = 960;
    const baseHeight = 540;
    const scale = Math.min(width / baseWidth, height / baseHeight);
    const offsetX = (width - baseWidth * scale) / 2;
    const offsetY = (height - baseHeight * scale) / 2;

    context.save();
    context.clearRect(0, 0, width, height);

    context.fillStyle = "#0b1118";
    context.fillRect(0, 0, width, height);

    context.translate(offsetX, offsetY);
    context.scale(scale, scale);

    context.strokeStyle = "rgba(245, 166, 35, 0.25)";
    context.lineWidth = 1;
    context.strokeRect(20, 20, baseWidth - 40, baseHeight - 40);

    const centerX = baseWidth / 2;
    const centerY = baseHeight / 2;

    context.textAlign = "center";
    context.textBaseline = "middle";

    context.fillStyle = "#f5a623";
    context.font = "600 14px ui-monospace, Consolas, monospace";
    context.fillText(this.metadata.code, centerX, centerY - 52);

    context.fillStyle = "#eef2f7";
    context.font = "700 36px 'Segoe UI', system-ui, sans-serif";
    context.fillText(this.metadata.title.toUpperCase(), centerX, centerY);

    context.fillStyle = "#8ea0b5";
    context.font = "15px 'Segoe UI', system-ui, sans-serif";
    context.fillText(
      "Vacuum Tube Laboratory Canvas Initialized — Phase 1",
      centerX,
      centerY + 46
    );

    context.restore();
  }
}
