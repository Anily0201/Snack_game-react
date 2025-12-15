# 🐍 Neon Space Snake

A modern, high-fidelity reimagining of the classic Snake arcade game, built with **React**, **TypeScript**, and the **HTML5 Canvas API**. This project features a stunning "Deep Space" aesthetic, procedural audio, realistic creature rendering, and a fully responsive mobile experience with glassmorphism UI.

---

## ✨ Features

### 🎮 core Gameplay
-   **Classic Snake Logic**: Eat food, grow longer, and avoid collisions.
-   **Intelligent AI Opponent**: A computer-controlled snake that competes against you for food using pathfinding logic.
-   **Dynamic Speed**: The game gradually increases in speed as you eat, ramping up the difficulty.

### 🎨 Visuals & Immersion
-   **"Game Space" Aesthetics**: Deep void background with animated starfields, dust particles, and smoke trails.
-   **Realistic Rendering**: Snakes are rendered as 3D-style tubes with procedural scales, gradients, and shadows.
-   **Oriented Geometry**: The snake's head (eyes and tongue) dynamically rotates to face the direction of movement.
-   **Particle Effects**: Explosions and shockwaves occur when food is eaten or collisions happen.
-   **Glassmorphism UI**: Beautiful, semi-transparent HUD overlays and menus.

### 📱 Mobile Experience
-   **Responsive Design**: The game canvas automatically resizes to fit any device viewport.
-   **Touch Controls**:
    -   **Swipe Gestures**: Swipe anywhere on the screen to turn.
    -   **Glass D-Pad**: A modern, semi-transparent on-screen D-Pad for precise inputs.
-   **App-Like Feel**: Scrollbars are globally hidden, and zoom/scroll interactions are disabled for a native app experience.

### 🔊 Audio
-   **Procedural Sound Engine**: All sound effects (movement, eating, crashing) are synthesized in real-time using the **Web Audio API**.
-   **Synthwave Soundtrack**: A rhythmic, procedurally generated bassline (120 BPM) drives the gameplay intensity.

---

## 🚀 Getting Started

### Prerequisites
-   **Node.js** (v14 or higher)
-   **npm** or **yarn**

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/neon-space-snake.git
    cd neon-space-snake
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open in Browser:**
    Navigate to `http://localhost:5173` to play!

---

## 🕹️ Controls

### Desktop
| Key | Action |
| :--- | :--- |
| **Arrow Up** | Move Up |
| **Arrow Down** | Move Down |
| **Arrow Left** | Move Left |
| **Arrow Right** | Move Right |
| **Esc / P** | Pause Game |

### Mobile
-   **Swipe**: Swipe in any direction on the screen.
-   **D-Pad**: Tap the transparent arrows at the bottom of the screen.

---

## 📂 Project Structure

```bash
src/
├── components/
│   ├── GameCanvas.tsx    # Core game loop, rendering, and physics engine
│   ├── Overlay.tsx       # UI overlays (Start Screen, Game Over, Pause)
│   └── ParticleSystem.ts # Particle effects logic
├── utils/
│   └── audio.ts          # Web Audio API synthesizer for SFX and Music
├── App.tsx               # Main application layout and state management
├── index.css             # Global styles, variables, and animations
└── main.tsx              # Application entry point
```

## 🛠️ Built With

-   [React](https://reactjs.org/) - Frontend UI Library
-   [TypeScript](https://www.typescriptlang.org/) - Strongly typed programming
-   [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
-   [HTML5 Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) - High-performance 2D rendering

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
