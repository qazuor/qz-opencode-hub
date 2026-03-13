# QZ OpenCode Remote

A remote control system for OpenCode that allows you to manage OpenCode sessions from CLI and mobile (PWA).

## Features

- **CLI Tool**: Launch, list, attach to OpenCode sessions
- **Local Hub Server**: Registry and API for managing OpenCode instances
- **PWA Mobile Client**: Control sessions from your phone
- **Session Management**: Multi-session per project with lifecycle states
- **Push Notifications**: Web Push for session events
- **Authentication**: Secure access to the system

## Quick Start

### Prerequisites

- Node.js 18+
- OpenCode CLI installed
- npm or yarn

### Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/qz-opencode-hub.git
cd qz-opencode-hub

# Install dependencies
npm install

# Build packages
npm run build
```

### Usage

```bash
# Start the Hub server (in one terminal)
cd packages/hub && npm run dev

# Start the PWA (in another terminal)
cd packages/pwa && npm run dev

# Use the CLI to launch projects
cd your-project
qz-opencode up my-project

# List running instances
qz-opencode list

# Attach to a session
qz-opencode attach

# Open the PWA in browser
qz-opencode open
```

## CLI Commands

| Command | Description |
|---------|-------------|
| `qz-opencode up [project]` | Start OpenCode server for a project |
| `qz-opencode down [project]` | Stop OpenCode server |
| `qz-opencode list` | List all instances and sessions |
| `qz-opencode attach [project]` | Attach to a session |
| `qz-opencode open` | Open PWA in browser |
| `qz-opencode recover` | Recover sessions after restart |
| `qz-opencode prune` | Archive old sessions |
| `qz-opencode doctor` | Check system health |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                     User's PC                        │
│  ┌─────────┐    ┌─────────┐    ┌─────────────┐     │
│  │   CLI   │───▶│  Hub    │───▶│  OpenCode   │     │
│  │qz-opencode   │ Server  │    │  Servers    │     │
│  └─────────┘    └────┬────┘    └─────────────┘     │
│                      │                               │
│                      ▼                               │
│               ┌───────────┐                          │
│               │  SQLite   │                          │
│               └───────────┘                          │
└──────────────────────────────────────────────────────┘
                       │
                       │ Cloudflare Tunnel
                       ▼
┌──────────────────────────────────────────────────────┐
│              https://opencode.qazuor.com             │
│              (PWA + API available publicly)           │
└──────────────────────────────────────────────────────┘
```

## Configuration

Configuration is stored in `~/.qz-opencode/config.json`:

```json
{
  "hubPort": 3000,
  "autoRecoverOnBoot": false,
  "autoStopIdleServersAfterMinutes": 120,
  "autoArchiveIdleSessionsAfterDays": 7,
  "maxActiveSessionsPerProject": 20,
  "defaultTheme": "system"
}
```

## Development

```bash
# Run all packages in dev mode
npm run dev

# Run specific package
npm run dev --workspace=@qz-opencode-hub/hub
npm run dev --workspace=@qz-opencode-hub/pwa
```

## License

MIT
