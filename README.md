<div align="center">
  <img src="assets/icon.png" width="72" height="72" alt="WaitMate Icon" />
  <h1>WaitMate</h1>
  <p><strong>The floating desktop companion that turns AI waiting times into focused micro-breaks.</strong></p>
</div>

<p align="center">
  <img src="https://img.shields.io/badge/Tauri-v2.0-blue?logo=tauri&style=flat-square" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/Rust-1.80+-orange?logo=rust&style=flat-square" alt="Rust" />
  <img src="https://img.shields.io/badge/React-19-cyan?logo=react&style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/Platform-macOS-lightgrey?logo=apple&style=flat-square" alt="macOS" />
  <img src="https://img.shields.io/badge/License-MIT-emerald?style=flat-square" alt="License" />
</p>

## Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center" width="25%">
        <img src="assets/screenshot-welcome.png" alt="WaitMate Onboarding — Hi, I'm Bit" width="100%" />
        <br />
        <sub><strong>Onboarding · Meet Bit</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="assets/screenshot-menu.png" alt="WaitMate Cozy Keycaps Activity Hub" width="100%" />
        <br />
        <sub><strong>Cozy Keycaps Hub</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="assets/screenshot-snake.png" alt="WaitMate Pixel Snake CRT" width="100%" />
        <br />
        <sub><strong>Pixel Snake CRT</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="assets/screenshot-idle.png" alt="WaitMate Idle Companion" width="180" />
        <br />
        <sub><strong>Calm Idle Mode</strong></sub>
      </td>
    </tr>
  </table>
</div>

---

## Why WaitMate?

When working with modern LLMs and agentic coding tools (Antigravity, Claude Code, Ollama, Aider), developers spend dozens of 15–60 second intervals waiting for answers, tool executions, and file diffs. 

Context-switching to a browser tab or social media destroys flow state. **WaitMate** stays discretely on your screen:
- **Calm and compact in Idle**: 160×160 px circular companion in the corner of your screen.
- **Auto-deploys in milliseconds** as soon as your AI starts thinking.
- **Auto-retracts instantly** with zero delay the exact moment your answer is ready.

---

## Features

### Universal AI Detection
- **Native Antigravity and agy Watcher**: High-frequency real-time transcript monitoring (`120ms`) covering both the Antigravity IDE and the `agy` terminal CLI.
- **CLI Process Scanner**: Automatically detects active terminal AI commands including `claude`, `ollama run`, `aider`, `gemini`, `llm`, and `sgpt`.
- **Universal CLI Wrapper (`wm`)**: Prefix custom terminal commands with `wm` (e.g. `wm python script.py`, `wm curl ...`) to trigger WaitMate during execution.
- **Zsh Shell Hook**: `preexec`/`precmd` hook integration for zero-effort shell triggering.
- **HTTP Webhook API**: Local REST endpoint on port `9999` (`POST /start` & `POST /stop`).

### Activity Hub & Mini-Apps
- **Real-Time News Reader**: Browse live headlines categorized into *Top*, *World*, *Tech*, and *Business* with source attribution and direct browser reading.
- **Snake Arcade**: Responsive 2D retro canvas game maximized for desktop with fluid keyboard controls (`Arrows`, `WASD`, `ZQSD`, `Space`).
- **Ambient YouTube Player**: Type keywords (e.g. `lofi`, `cats`, `gaming`) to launch clean, muted, distraction-free ambient clips without intrusive YouTube overlays.

### Window & Display Controls
- **Keep Open (Pinned Mode)**: Toggle between auto-closing on AI completion or keeping the window open to finish reading news, listening to audio, or playing.
- **Robust Multi-Monitor Support**: Strict per-monitor boundary clamping prevents window clipping across dual-screen or multi-display setups.
- **First-Launch Onboarding**: Clean, friendly introduction card displayed on initial startup.
- **Native macOS Experience**: Transparent, frameless window with **Always-on-Top**, menu bar integration, and zero Dock clutter.

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Rust & Cargo](https://rustup.rs/) (v1.75+)

### Clone & Install

```bash
# Clone the repository
git clone https://github.com/ndaden/waitmate.git
cd waitmate

# Install frontend dependencies
npm install

# Run in development mode
npm run tauri dev
```

### Build for Production

```bash
# Build standalone macOS .app & .dmg
npm run tauri build
```

> **Note on macOS Security (Gatekeeper):** 
> As an open-source project, WaitMate is not signed with a paid Apple Developer certificate. If macOS says the app is damaged and only offers to move it to the Trash:
> 1. Move WaitMate to your **Applications** folder.
> 2. Open your **Terminal** and run the following command to remove the quarantine flag:
>    ```bash
>    xattr -cr /Applications/WaitMate.app
>    ```
> 3. Launch WaitMate normally.

---

## Terminal Integration

### 1. Universal `wm` CLI Wrapper
A standalone wrapper script is provided in `~/.local/bin/wm`:

```bash
# Run any CLI AI or command with WaitMate
wm ollama run llama3 "Explain quantum computing"
wm claude "Add unit tests to src/watcher.rs"
wm python my_agent.py
```

### 2. Zsh Hook (Optional)
Add this line to your `~/.zshrc` to automatically detect recognized AI commands on `Enter`:

```bash
echo 'source ~/.config/waitmate/waitmate.zsh' >> ~/.zshrc
source ~/.zshrc
```

### 3. HTTP Webhook API
You can also trigger WaitMate from any script or editor plugin:

```bash
# Start WaitMate
curl -X POST http://127.0.0.1:9999/start \
  -H "Content-Type: application/json" \
  -d '{"model": "Claude", "prompt": "Refactoring components..."}'

# Stop WaitMate
curl -X POST http://127.0.0.1:9999/stop \
  -H "Content-Type: application/json" \
  -d '{"success": true}'
```

---

## Tech Stack

- **Framework**: [Tauri v2](https://tauri.app/) (Rust backend)
- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **System Monitoring**: `sysinfo` crate for low-overhead process tracking

---

## License

This project is open source and available under the [MIT License](LICENSE).

