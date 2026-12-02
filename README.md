# G1118: Filament Periscope

A futuristic 2D puzzle game set inside vacuum tube laboratories. Rotate tungsten-glow periscope prism stalks to illuminate safe corridors, navigate around patrolling sentries, manage temporary EMP switch locks, and avoid overheating glass anodes.

## Current Status

- **Phase 1 – Project Initialization**: Initial project structure, responsive HTML5 Canvas shell, and modular ES6+ scaffolding are in place.

## Project Structure

```text
g1118-filament-periscope/
├── index.html
├── style.css
├── README.md
├── assets/
└── js/
    ├── main.js
    ├── game.js
    ├── player.js
    ├── levels.js
    └── obstacles.js
```

## Running Locally

Because the project uses native ES modules (`<script type="module">`), serve the directory over a local HTTP server rather than opening `index.html` directly via `file://`:

```bash
# Example using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in a modern browser.
