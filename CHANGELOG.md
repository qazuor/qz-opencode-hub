# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- This is the initial release with MVP features

---

## [1.0.0] - 2026-03-12

### Added

#### Core Infrastructure
- **Monorepo setup** with npm workspaces
- **Shared TypeScript types** for Instance, Session, StreamEvent, HubConfig
- **Vitest configuration** for testing across all packages

#### Hub Server (`packages/hub`)
- **Hono-based REST API server** with CORS and logging middleware
- **SQLite database** with tables for users, instances, sessions, and settings
- **Instance management**:
  - `POST /api/instances` - Create new instance
  - `GET /api/instances` - List all instances
  - `GET /api/instances/:id` - Get instance details
  - `DELETE /api/instances/:id` - Stop and remove instance
- **Session management**:
  - `GET /api/sessions` - List all sessions
  - `GET /api/sessions/:id` - Get session details
  - `POST /api/sessions/:id/prompt` - Send prompt to session
  - `GET /api/sessions/:id/stream` - SSE stream for real-time output
  - `DELETE /api/sessions/:id` - Delete session
- **Authentication**:
  - `POST /api/auth/login` - User login
  - `POST /api/auth/logout` - User logout
  - `GET /api/auth/me` - Get current user
- **Health check**: `GET /api/health`
- **Session lifecycle states**: active, idle, stopped, recoverable, archived, orphaned

#### CLI Tool (`packages/cli`)
- **Full command suite** with Commander.js:
  - `qz-opencode up [project]` - Start OpenCode server for a project
  - `qz-opencode down [project]` - Stop OpenCode server
  - `qz-opencode list` - List all instances and sessions
  - `qz-opencode attach [project]` - Attach to a session (interactive)
  - `qz-opencode open` - Open PWA in browser
  - `qz-opencode recover` - Recover sessions after restart
  - `qz-opencode prune` - Archive old sessions
  - `qz-opencode cleanup` - Clean up broken metadata
  - `qz-opencode doctor` - Check system health
- **Smart project/session resolution** with fallback to CWD
- **Interactive session selection** with Inquirer
- **Auto-generated session names** with timestamps

#### PWA (`packages/pwa`)
- **React + Vite + Tailwind** setup with PWA plugin
- **Pages**:
  - Login page with authentication
  - Projects list with status indicators
  - Sessions list per project
  - Session view with streaming output
  - Settings page
- **Components**:
  - PromptInput - Send prompts to sessions
  - OutputStream - Display streaming output with styling
- **Features**:
  - Service Worker for offline support
  - Deep linking (`/server/:project/session/:id`)
  - React Router for navigation
  - TanStack Query for data fetching
  - Auth context for authentication state

#### Documentation
- **README.md** - Complete project documentation
- **MOTIVATION.md** - Project context and rationale
- **Test suites** for all packages:
  - Hub: instances, sessions, auth routes + edge cases
  - CLI: resolution logic, error handling
  - Shared: type validation
  - PWA: components, API client, deep linking

---

## [Planned] - Future Releases

### Next: Phase 3 - Advanced UI Features
- Theme synchronization (tokyonight, catppuccin, gruvbox)
- Font selection and sizing
- Session favorites and bookmarks
- Session history with search
- Advanced filters

### Future: Phase 4 - Advanced Agent Control
- Approve/reject actions from mobile
- Interactive diff viewer
- Multi-user collaboration
- Session snapshots
- Advanced notification rules
- Webhook integrations

---

## Migration Notes

### From 0.x to 1.0.0
This is the first official release. No migration needed.

---

## Known Limitations

- Session streaming is currently mocked (not connected to real OpenCode SSE)
- OpenCode process spawning not yet implemented (stubs in place)
- Cloudflare Tunnel configuration not included (manual setup required)
- Push notifications require VAPID keys setup
- Passwords stored in plaintext (MVP only - should use bcrypt in production)

---

## Credits

Built with:
- [Hono](https://hono.dev) - Fast web framework
- [Commander.js](https://github.com/tj/commander.js) - CLI framework
- [React](https://react.dev) - UI library
- [Vite](https://vitejs.dev) - Build tool
- [Tailwind CSS](https://tailwindcss.com) - CSS framework
- [Better SQLite3](https://github.com/WiseLibs/better-sqlite3) - SQLite bindings
- [Vitest](https://vitest.dev) - Testing framework
