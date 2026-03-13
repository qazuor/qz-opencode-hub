// Core type definitions for QZ OpenCode Remote

// ============================================
// Instance Types
// ============================================

export type InstanceStatus = 'starting' | 'running' | 'stopped' | 'error';

export interface Instance {
  id: string;
  alias: string;
  cwd: string;
  port: number;
  pid: number | null;
  status: InstanceStatus;
  lastActivity: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface CreateInstanceRequest {
  alias: string;
  cwd: string;
  sessionName?: string;
}

export interface CreateInstanceResponse {
  instance: Instance;
  session: Session;
}

// ============================================
// Session Types
// ============================================

export type SessionStatus = 'active' | 'idle' | 'stopped' | 'recoverable' | 'archived' | 'orphaned';

export interface Session {
  id: string;
  instanceId: string;
  name: string;
  status: SessionStatus;
  opencodeSessionId: string | null;
  createdAt: number;
  updatedAt: number;
  lastActivity: number | null;
}

export interface SessionWithInstance extends Session {
  instance: Instance;
}

export interface SendPromptRequest {
  prompt: string;
}

export interface SendPromptResponse {
  sessionId: string;
  accepted: boolean;
}

// ============================================
// Stream Types
// ============================================

export type StreamEventType = 'output' | 'error' | 'approval' | 'complete';

export interface StreamEvent {
  type: StreamEventType;
  data: string;
  timestamp: number;
  sessionId: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface InstancesResponse {
  instances: Instance[];
}

export interface SessionsResponse {
  sessions: Session[];
}

// ============================================
// Configuration Types
// ============================================

export interface HubConfig {
  hubPort: number;
  autoRecoverOnBoot: boolean;
  autoStopIdleServersAfterMinutes: number;
  autoArchiveIdleSessionsAfterDays: number;
  maxActiveSessionsPerProject: number;
  showArchivedSessionsByDefault: boolean;
  defaultTheme: Theme;
  defaultFont: string;
  defaultFontSize: number;
}

export type Theme = 'opencode' | 'tokyonight' | 'catppuccin' | 'gruvbox' | 'system';

export const DEFAULT_CONFIG: HubConfig = {
  hubPort: 3000,
  autoRecoverOnBoot: false,
  autoStopIdleServersAfterMinutes: 120,
  autoArchiveIdleSessionsAfterDays: 7,
  maxActiveSessionsPerProject: 20,
  showArchivedSessionsByDefault: false,
  defaultTheme: 'system',
  defaultFont: 'system-ui',
  defaultFontSize: 14,
};

// ============================================
// Auth Types
// ============================================

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// ============================================
// CLI Types
// ============================================

export interface CliOptions {
  project?: string;
  session?: string;
  port?: number;
  force?: boolean;
}

export type ResolutionSource = 'explicit' | 'config' | 'cwd';
