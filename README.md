# Super Arcade Kart 3D

A fully browser-based 3D kart racing game built from scratch using **React**, **Three.js**, and **Web Audio API**. This project features 100% procedural code-generated meshes, textures, animations, and sound effects—meaning zero external assets (no 3D models or audio files) were required!

## Features

- **3D Circuit & Environment**: Race on a closed 3D circuit featuring sweeping turns, hairpins, chicanes, elevated straights, and dynamic terrain. The track is populated with low-poly pine trees, grandstands with cheering spectators, rotating wind turbines, floating hot-air balloons, a start lights gantry, and a checkered finish line.
- **Arcade Kart Physics & Multi-Stage Drift**: Responsive arcade kart dynamics including acceleration, braking, top speed management, and track boundary collision. Features a 3-tier drift mechanic (Blue → Orange → Purple sparks) that triggers a satisfying Mini-Turbo speed boost upon release.
- **Autonomous AI Opponents**: Race against 3 distinct AI racers powered by dynamic spline navigation, varied racing lines, corner drift logic, and forward kart avoidance.
- **Procedural Web Audio Engine**: All sounds are synthesized in real-time via the Web Audio API. Includes an RPM pitch-modulated dual-oscillator engine tone, bandpass drift screech, 3-2-1-GO countdown beeps, collision thuds, lap bells, and victory fanfares.
- **HUD, Minimap & Multi-View Camera**: Real-time circuit radar, digital speedometer, drift charge meter, position badge (1st–4th), and lap timer. Cycle between 4 switchable camera perspectives: Chase, Cockpit, Action, and Top-down.

## Controls

### Desktop
- **Steer**: `A` / `D` or `Left` / `Right Arrow`
- **Accelerate**: `W` or `Up Arrow`
- **Brake / Reverse**: `S` or `Down Arrow`
- **Drift**: `Space` or `Shift` (Hold while turning to charge mini-turbo)
- **Change Camera**: `C`
- **Respawn**: `R`

### Mobile
Fully supported with on-screen touch controls (Steering arrows, Gas, Brake, Drift, and Camera buttons).

## Tech Stack

- **React 18** (UI and HUD)
- **Three.js** (3D WebGL Rendering)
- **Web Audio API** (Procedural Sound Generation)
- **TypeScript** (Strict typing and logic structure)
- **Tailwind CSS** (HUD styling)
- **Vite** (Build tool and dev server)

## Getting Started

To run the project locally:

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000` (or the port specified by Vite).

## License

MIT License - feel free to clone, modify, and build upon this project!
