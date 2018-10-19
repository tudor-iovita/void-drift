# VoidDrift

A 60 FPS 2D vector space combat and asteroid-mining arcade game built in vanilla ES2017 JavaScript and HTML5 `<canvas>`, with zero external dependencies or build tools.

## Features

- **Fixed-Timestep Physics Loop:** Deterministic 60 Hz simulation step decoupled from `requestAnimationFrame` rendering.
- **Spatial Hash Grid:** Uniform 128x128px grid cells for fast broad-phase collision checks.
- **Zero-Allocation Hot Loop:** Pre-allocated object pools for bullets, particles, and floating combat text alongside mutable `Vec2` math.
- **Autonomous Enemy Steering:** Seek, separation, and asteroid avoidance behaviors paired with predictive target-leading shots.
- **Procedural Web Audio:** Runtime laser, thruster, explosion, and ore pickup synthesis via `AudioContext`.

## Running Locally

Serve the directory over HTTP using any built-in static server (for example on macOS):

```bash
ruby -run -e httpd . -p 8080
```

Then open `http://localhost:8080` in your browser.

## Controls

- **WASD / Arrow Keys:** Thrust & rotate
- **Shift / E:** Impulse dash
- **Space / Left Click:** Fire lasers
- **1 / 2 / 3:** Buy upgrades between waves
- **P / Esc:** Pause
