# Stream Deck Web App

A customizable virtual Stream Deck you can run from any phone, tablet, or desktop browser on your local network.

![status](https://img.shields.io/badge/status-active-brightgreen)
![license](https://img.shields.io/badge/license-MIT-blue)

## Overview

Stream Deck Web App turns a mobile browser into a hardware-style Stream Deck controller for your computer. It exposes a WebSocket backend that executes system actions and a PWA frontend that looks and feels like a physical deck: chassis, backlit keys, status LEDs, page controls, and themes.

The client auto-connects to the machine that serves it, so opening `http://<your-pc-ip>:5173` on your phone is enough. No IP typing required.

## Features

### Deck & UI
- Physical Stream Deck look: chassis, bevel, key depth, press glow, status LEDs
- Fully customizable layouts with drag & drop, resizing, colors, icons and labels
- Multiple pages with hardware-style navigation dots
- Dark and light themes
- Installable PWA (offline shell) for Android and iOS
- Haptic feedback on key press (where supported)

### Actions
- **Multimedia**: play/pause, next/previous, output mute, volume up/down/set
- **Microphone**: mute, volume up/down/set
- **Keyboard**: shortcut recorder and multi-step macros with delays
- **OBS Studio**: scene switch / next / previous, source visibility, input mute,
  input volume, streaming and recording start/stop/toggle, replay buffer,
  virtual camera, studio mode
- **Apps**: launch a program by path
- **System**: run shell commands

### Connectivity
- Auto-connect to the same host that served the UI (`ws://<host>:3849/ws`)
- Remembers the last chosen server per device
- Real LAN discovery: the server browses mDNS and exposes `GET /api/servers`
- Server picker accessible from the deck toolbar
- In-app OBS connection panel (host, port, password, live scenes/inputs)

### Cross-platform

| Feature | Linux | macOS | Windows |
|---|---|---|---|
| Output volume / mute | `amixer` / `pactl` | `osascript` | Core Audio via PowerShell |
| Microphone volume / mute | `pactl`, fallback `amixer` | `osascript` | Core Audio via PowerShell |
| Keyboard shortcuts | `xdotool` (X11) | AppleScript | `SendKeys` via PowerShell |
| Media keys | `playerctl` / MPRIS | AppleScript | Native media keys |
| App launcher | ✅ | ✅ | ✅ |
| Shell commands | ✅ | ✅ | ✅ |
| OBS Studio | ✅ | ✅ | ✅ |

Windows and macOS support uses built-in PowerShell/AppleScript (no extra installs). Linux needs the packages listed below.

## Tech Stack

**Frontend**
- React 19 + TypeScript
- Vite 8 + `vite-plugin-pwa` 2
- TailwindCSS 4
- Zustand
- `@dnd-kit` for drag & drop

**Backend**
- Node.js + TypeScript
- Fastify 5 + native WebSocket
- `obs-websocket-js`
- `bonjour-service` (mDNS advertise + browse)

**Monorepo**
- npm workspaces + Turborepo
- Shared protocol/types package

## Requirements

- **Node.js 20.19+** (Node 22+ recommended) and npm
- A modern browser (Chrome, Firefox, Safari, Edge, Brave)

### Linux extra packages

```bash
# Debian / Ubuntu
sudo apt install playerctl xdotool alsa-utils

# Arch / Manjaro
sudo pacman -S playerctl xdotool alsa-utils

# Fedora
sudo dnf install playerctl xdotool alsa-utils
```

Or use the bundled installer:

```bash
chmod +x install-deps.sh
./install-deps.sh
```

Notes:
- `xdotool` requires an X11 session (not pure Wayland).
- Microphone control uses `pactl` when PipeWire/PulseAudio is available, otherwise `amixer`.

## Quick Start

```bash
# Clone
git clone git@github.com:aflores01/stream-deck.git
cd stream-deck

# Install dependencies
npm install

# Start backend + frontend
npm run dev
```

Or run them separately:

```bash
npm run dev:server   # http://0.0.0.0:3849
npm run dev:client   # http://0.0.0.0:5173
```

### Connect from a phone or tablet

1. Keep the phone and PC on the same Wi-Fi network.
2. Open `http://<PC-IP>:5173` (for example `http://192.168.1.72:5173`).
3. The deck connects automatically to `ws://<PC-IP>:3849/ws`.
4. Optional: install the PWA from the browser menu ("Add to Home Screen").

To choose a different server:
- Tap the **servers** icon in the deck toolbar, or open `?browse=1`.
- The **Scan** button discovers other Stream Deck servers on the LAN via mDNS.
- You can also enter `host:port` manually.

Direct deep link:

```
http://<PC-IP>:5173/?server=ws://<PC-IP>:3849/ws
```

## Default Profiles

The sample profile includes two pages:

**Page 1 — Multimedia**
- Play/Pause, Next, Previous, Mute, Screenshot
- Output volume fader
- Volume +/-, Fullscreen

**Mic & OBS**
- Mic mute, Mic volume -/+
- Stream and Record toggles
- Previous/Next scene, Studio mode, Replay buffer, Virtual camera
- Microphone volume fader

Profiles are stored in `packages/server/data/profiles.json` (git-ignored). Use the profile manager or export/import JSON to back them up.

## Configuration

### Server environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3849` | Backend HTTP/WebSocket port |
| `HOST` | `0.0.0.0` | Bind address |
| `INSTANCE_NAME` | `stream-deck-<hostname>` | Name shown in discovery |
| `INSTANCE_ID` | auto | Unique instance id |
| `DATA_DIR` | `./data` | Directory for profiles |

### Client URLs

| URL | Behavior |
|---|---|
| `/` | Auto-connect to the serving host |
| `/?server=ws://host:3849/ws` | Connect to a specific server |
| `/?browse=1` | Always show the server picker |

### OBS

Enable the WebSocket server in OBS: **Tools → WebSocket Server Settings** (default port `4455`). Then use the **OBS** button in the deck toolbar to connect and inspect scenes/inputs.

## Project Structure

```
stream-deck/
├── packages/
│   ├── shared/                 # Shared protocol and domain types
│   │   └── src/protocol.ts
│   ├── server/                 # Fastify + WebSocket backend
│   │   └── src/
│   │       ├── index.ts        # Entry point and HTTP API
│   │       ├── websocket.ts    # Connection manager
│   │       ├── handler.ts      # Message handling and key state
│   │       ├── actions.ts      # Action engine
│   │       ├── discovery.ts    # mDNS advertise + browse
│   │       ├── profiles.ts     # Profile persistence
│   │       └── connectors/
│   │           ├── audio.ts    # Linux/macOS microphone control
│   │           ├── windows.ts  # Windows Core Audio + SendKeys
│   │           └── obs.ts      # OBS WebSocket connector
│   └── client/                 # React PWA
│       └── src/
│           ├── components/     # Deck, keys, sliders, modals
│           ├── components/editor/
│           ├── hooks/useWebSocket.ts
│           ├── lib/            # Icons, keyboard mapping
│           └── stores/         # Zustand stores
├── turbo.json
└── package.json
```

## WebSocket Protocol

Client → Server:

```ts
{ type: 'button:press', controlId: string }
{ type: 'button:release', controlId: string }
{ type: 'slider:change', controlId: string, value: number }
{ type: 'knob:change', controlId: string, value: number }
{ type: 'profile:list' }
{ type: 'profile:load', profileId: string }
{ type: 'profile:save', profile: Profile }
{ type: 'profile:delete', profileId: string }
{ type: 'page:switch', pageIndex: number }
{ type: 'layout:request' }
{ type: 'server:info' }
```

Server → Client:

```ts
{ type: 'server:info', info: ServerInfo }
{ type: 'layout:update', layout: Layout }
{ type: 'profile:loaded', profile: Profile }
{ type: 'profiles:list', profiles: ProfileSummary[] }
{ type: 'page:switched', pageIndex: number }
{ type: 'state:update', controlId: string, state: ControlState }
{ type: 'error', code: string, message: string }
```

Keys are momentary by default (lit while pressed). Toggle actions (mic mute, streaming, recording, source mute) keep their state and restore it when a client connects.

## HTTP API

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Server health/info |
| `GET` | `/api/info` | Detailed server info |
| `GET` | `/api/servers` | Discovered LAN servers |
| `GET` | `/api/obs/status` | OBS connection status |
| `POST` | `/api/obs/connect` | Connect to OBS |
| `POST` | `/api/obs/disconnect` | Disconnect from OBS |
| `GET` | `/api/obs/scenes` | Available OBS scenes |
| `GET` | `/api/obs/inputs` | Available OBS inputs |

## Development

```bash
npm run dev          # both packages
npm run dev:server   # backend only (tsx watch)
npm run dev:client   # frontend only (Vite)
npm run build        # production build
npm run clean        # remove build outputs
```

### Adding a new action

1. Add the id to `ActionType` in `packages/shared/src/protocol.ts`.
2. Implement it in `packages/server/src/actions.ts`.
3. Add it to `actionTypes` in `packages/client/src/components/editor/PropertyEditor.tsx`.
4. If it has persistent state, return `state`/`keepActive` and handle it in `getInitialState`.

See [DEVELOPMENT.md](DEVELOPMENT.md) for more details.

## Troubleshooting

### Phone cannot reach the PC
- Confirm both devices are on the same network and the backend listens on `0.0.0.0:3849`.
- Allow ports `3849` and `5173` in your firewall.
- Try the direct deep link with the PC IP.

### Deck appears small or clipped on iOS
- The deck measures its container with `ResizeObserver`; this requires a recent iOS.
- If the PWA shows an old layout, clear the site data or reinstall the PWA (service worker cache).
- Portrait phones are width-limited; rotate to landscape for larger keys.

### Multimedia or shortcuts do nothing (Linux)
- Install `playerctl` and `xdotool`.
- `xdotool` only works on X11 sessions.

### Microphone actions fail
- Linux: install `alsa-utils` and ensure PipeWire/PulseAudio is running (`pactl info`).
- Windows/macOS use built-in APIs; check the server logs for PowerShell/AppleScript errors.

### OBS not connecting
- Enable WebSocket Server in OBS and check host/port/password.
- The OBS connector is independent from the deck; verify `/api/obs/status`.

## Security

⚠️ The server can execute shell commands and control your machine. Run it only on trusted networks and never expose it directly to the internet. Consider adding authentication and TLS before using it beyond a private LAN.

## Roadmap

- [x] Virtual deck UI with themes
- [x] Custom layouts and multi-page profiles
- [x] Multimedia + microphone controls
- [x] OBS Studio integration and live feedback
- [x] Custom shortcuts and macros
- [x] mDNS discovery and auto-connect
- [x] Windows/macOS/Linux action support
- [ ] Authentication and TLS
- [ ] Import/export from the UI (already JSON-backed)
- [ ] More action types (HTTPS requests, MIDI, Home Assistant)

## License

MIT
