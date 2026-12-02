import { DISPLAY_CONFIG } from "./config.js";
import { Game } from "./game.js";

function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  const statusElement = document.getElementById("game-status");

  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Unable to locate #game-canvas element.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("2D Canvas rendering context is unavailable.");
  }

  const game = new Game({
    canvas,
    context,
    statusElement,
  });
  game.init();

  const handleResize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, DISPLAY_CONFIG.MAX_DPR);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    game.resize(rect.width, rect.height);
    game.renderInitialScreen();
  };

  window.addEventListener("resize", handleResize);
  handleResize();

  window.__FILAMENT_GAME__ = game;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
