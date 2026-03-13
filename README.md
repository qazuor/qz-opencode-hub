# QZ OpenCode Remote

<p align="center">
  <strong>A remote control system for OpenCode that allows you to manage OpenCode sessions from CLI and mobile (PWA).</strong>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> •
  <a href="#installation">Installation</a> •
  <a href="#cli-commands">CLI Commands</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#api-reference">API</a> •
  <a href="#roadmap">Roadmap</a> •
  <a href="MOTIVATION.md">Why This Project?</a>
</p>

---

## Why QZ OpenCode Remote?

OpenCode is an extremely powerful AI coding assistant, but when used intensively, several operational limitations appear:

- **No session registry** - Can't list all active sessions globally
- **No attach mechanism** - Hard to reconnect to existing sessions
- **Multiple runtimes** - Easy to accidentally create duplicate runtimes
- **No remote access** - Can't control OpenCode from mobile
- **No notifications** - Can't know when agents need attention

QZ OpenCode Remote adds a **control layer** around OpenCode to solve these problems while keeping OpenCode as the engine.

> **Read more**: [MOTIVATION.md](MOTIVATION.md) - Detailed explanation of why this project exists

---

## Features

### Core Features
- **CLI Tool** - Full command suite to manage OpenCode sessions
- **Local Hub Server** - Registry and API for managing OpenCode instances
- **PWA Mobile Client** - Control sessions from your phone
- **Session Management** - Multi-session per project with lifecycle states (active/idle/stopped/recoverable/archived/orphaned)
- **Push Notifications** - Web Push for session events
- **Authentication** - Secure access with HTTP-only cookies

### Session Lifecycle
Each session tracks its state through a complete lifecycle:

```
active → idle → archived
   ↓       ↓
stopped → recoverable → orphaned
```

---

## Quick Start

### Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | 18+ |
| OpenCode CLI | Latest |
| npm or yarn | Latest |

### Installation

```bash
# Clone the repository
git clone https://github.com/qazuor/qz-opencode-hub.git
cd qz-opencode-hub

# Install dependencies
npm install

# Build all packages
npm run build
```

### Running the System

```bash
# Terminal 1: Start the Hub server
cd packages/hub && npm run dev

# Terminal 2: Start the PWA (optional - for mobile access)
cd packages/pwa && npm run dev
```

### Basic Usage

```bash
# Navigate to your project
cd ~/projects/my-awesome-project

# Start an OpenCode session (auto-generates session name)
qz-opencode up

# Start with explicit session name
qz-opencode up my-project/auth-refactor

# List all running instances and sessions
qz-opencode list

# Attach to a session (interactive selector)
qz-opencode attach

# Attach to specific session
qz-opencode attach my-project/auth-refactor

# Open the PWA in your browser
qz-opencode open

# Stop an instance
qz-opencode down my-project

# System health check
qz-opencode doctor
```

---

## CLI Commands

| Command | Alias | Description |
|---------|-------|-------------|
| `qz-opencode up [project]` | | Start OpenCode server for a project |
| `qz-opencode down [project]` | | Stop OpenCode server |
| `qz-opencode list` | `qz-opencode ls` | List all instances and sessions |
| `qz-opencode attach [project]` | | Attach to a session |
| `qz-opencode open` | | Open PWA in browser |
| `qz-opencode recover` | | Recover sessions after restart |
| `qz-opencode prune` | | Archive old sessions |
| `qz-opencode cleanup` | | Clean up broken metadata |
| `qz-opencode doctor` | | Check system health |

### Argument Resolution

The CLI supports flexible argument formats with automatic inference:

```bash
# Explicit project and session
qz-opencode up asistia/auth-ui

# Explicit project, auto-generate session
qz-opencode up asistia

# Inferred from current directory
# (if cwd is ~/projects/asistia)
qz-opencode up
qz-opencode up auth-work

# Session only (project inferred from cwd)
qz-opencode attach auth-refactor
```

---

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         User's Machine                               │
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────────────┐    │
│  │      CLI      │───▶│     Hub      │───▶│   OpenCode        │    │
│  │ qz-opencode   │    │   Server     │    │   Runtimes       │    │
│  └──────┬───────┘    └──────┬───────┘    └───────────────────┘    │
│         │                  │                                        │
│         │                  ▼                                        │
│         │          ┌──────────────┐                                │
│         │          │   SQLite      │                                │
│         │          │   Database    │                                │
│         │          └──────────────┘                                │
└─────────│──────────────────────────────────────────────────────────┘
          │
          │ Cloudflare Tunnel
          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     Public Internet                                  │
│                                                                      │
│              https://opencode.qazuor.com                             │
│              (PWA + Hub API exposed publicly)                        │
└─────────────────────────────────────────────────────────────────────┘
```

### Components

#### 1. CLI (`packages/cli`)
- Built with Commander.js
- Commands: up, down, list, attach, open, recover, prune, cleanup, doctor
- Hub client for API communication
- Interactive session selection with Inquirer

#### 2. Hub Server (`packages/hub`)
- Built with Hono (fast, lightweight)
- SQLite for metadata persistence
- REST API + SSE for streaming
- Session lifecycle management
- Basic authentication

#### 3. PWA (`packages/pwa`)
- Built with React + Vite + Tailwind
- PWA with offline support
- Service Worker for push notifications
- Deep linking support (`/server/:project/session/:id`)

#### 4. Shared (`packages/shared`)
- TypeScript types and interfaces
- Shared between all packages

---

## API Reference

### Base URL

```
http://localhost:3000/api
```

### Authentication

All endpoints (except `/health` and `/auth/login`) require authentication via HTTP-only cookies.

### Endpoints

#### Health
```http
GET /api/health
```

#### Instances
```http
GET    /api/instances              # List all instances
POST   /api/instances              # Create new instance
GET    /api/instances/:id          # Get instance details
DELETE /api/instances/:id          # Stop and remove instance
```

#### Sessions
```http
GET    /api/sessions               # List all sessions
GET    /api/sessions/:id           # Get session details
POST   /api/sessions/:id/prompt    # Send prompt to session
GET    /api/sessions/:id/stream    # SSE stream for output
DELETE /api/sessions/:id           # Delete session
```

#### Authentication
```http
POST   /api/auth/login             # Login
POST   /api/auth/logout            # Logout
GET    /api/auth/me               # Get current user
```

---

## Configuration

### Default Config Location
```
~/.qz-opencode/config.json
```

### Configuration Options

| Option | Default | Description |
|--------|---------|-------------|
| `hubPort` | `3000` | Port for Hub server |
| `autoRecoverOnBoot` | `false` | Auto-recover sessions on startup |
| `autoStopIdleServersAfterMinutes` | `120` | Stop idle servers after X minutes |
| `autoArchiveIdleSessionsAfterDays` | `7` | Archive idle sessions after X days |
| `maxActiveSessionsPerProject` | `20` | Maximum active sessions per project |
| `showArchivedSessionsByDefault` | `false` | Show archived sessions in listings |
| `defaultTheme` | `system` | Default PWA theme |
| `defaultFont` | `system-ui` | Default font family |
| `defaultFontSize` | `14` | Default font size |

---

## Database Schema

### Tables

```sql
-- Users for authentication
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT,
  created_at INTEGER NOT NULL
);

-- OpenCode instances (one per project)
CREATE TABLE instances (
  id TEXT PRIMARY KEY,
  alias TEXT NOT NULL,
  cwd TEXT NOT NULL,
  port INTEGER NOT NULL,
  pid INTEGER,
  status TEXT DEFAULT 'starting',
  last_activity INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Sessions (many per instance)
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  instance_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'starting',
  opencode_session_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_activity INTEGER,
  FOREIGN KEY (instance_id) REFERENCES instances(id) ON DELETE CASCADE
);

-- Key-value settings
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

---

## Development

### Running in Development Mode

```bash
# Run all packages in dev mode
npm run dev

# Run specific package
npm run dev --workspace=@qz-opencode-hub/hub
npm run dev --workspace=@qz-opencode-hub/pwa
npm run dev --workspace=@qz-opencode-hub/cli
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests for specific package
cd packages/hub && npm test
cd packages/cli && npm test
cd packages/pwa && npm test
```

### Building

```bash
# Build all packages
npm run build

# Build specific package
npm run build --workspace=@qz-opencode-hub/hub
npm run build --workspace=@qz-opencode-hub/cli
npm run build --workspace=@qz-opencode-hub/pwa
```

---

## Roadmap

### Phase 1: Core Infrastructure ✅ (Complete)
- [x] CLI initial setup with Commander.js
- [x] Hub server with Hono + SQLite
- [x] Instance registration and management
- [x] Basic attach functionality
- [x] Interactive session selection

### Phase 2: Mobile Remote Control ✅ (Complete)
- [x] PWA with React + Vite + Tailwind
- [x] Project and session listing
- [x] Session view with prompt input
- [x] Streaming output display
- [x] Basic authentication
- [x] Deep linking support

### Phase 3: Advanced UI Features 🔲 (Planned)
- [ ] Theme synchronization with OpenCode themes
  - [ ] tokyonight
  - [ ] catppuccin  
  - [ ] gruvbox
  - [ ] opencode
- [ ] Font selection and sizing controls
- [ ] Session favorites and bookmarks
- [ ] Session history with search
- [ ] Advanced filters (by status, date, project)
- [ ] Full-text search across sessions

### Phase 4: Advanced Agent Control 🔲 (Planned)
- [ ] Approve/reject actions from mobile
- [ ] Interactive diff viewer
- [ ] Multi-user collaboration support
- [ ] Session snapshots and restore
- [ ] Advanced notification rules
- [ ] Webhook integrations

### Future Ideas 🔮
- [ ] Terminal emulator in PWA
- [ ] Claude Code / Cursor integration
- [ ] MCP server support
- [ ] Team sharing and collaboration
- [ ] Session templates
- [ ] Scheduled agent runs
- [ ] Usage analytics dashboard

---

## Related Documentation

| Document | Description |
|----------|-------------|
| [MOTIVATION.md](MOTIVATION.md) | Why this project exists, problems it solves |
| [DEPLOYMENT.md](DEPLOYMENT.md) | How to deploy with Cloudflare Tunnel for public access |
| [API Docs](./docs/api.md) | Complete API reference (future) |
| [Architecture](./docs/architecture.md) | Deep dive into system design (future) |

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting PRs.

### Project Structure

```
qz-opencode-hub/
├── packages/
│   ├── shared/       # Shared TypeScript types
│   ├── hub/          # Hub server (Hono + SQLite)
│   ├── cli/          # CLI tool (Commander.js)
│   └── pwa/          # PWA (React + Vite + Tailwind)
├── docs/             # Documentation
├── MOTIVATION.md     # Project motivation and context
├── README.md         # This file
└── CHANGELOG.md      # Version history
```

---

## Acknowledgments

- [OpenCode](https://opencode.ai) - The amazing AI coding assistant this tool extends
- [Hono](https://hono.dev) - Fast web framework
- [Commander.js](https://github.com/tj/commander.js) - CLI framework
- [Better Auth](https://better-auth.com) - Authentication solution
