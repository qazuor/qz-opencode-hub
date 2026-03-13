import Database from 'better-sqlite3';
import { v4 as uuid } from 'uuid';

// Create in-memory database for testing
export function createTestDb(): Database.Database {
  const db = new Database(':memory:');
  
  // Initialize schema
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      created_at INTEGER NOT NULL
    );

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

    CREATE TABLE settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX idx_sessions_instance_id ON sessions(instance_id);
    CREATE INDEX idx_sessions_status ON sessions(status);
    CREATE INDEX idx_instances_alias ON instances(alias);
  `);
  
  return db;
}

// Test data factories
export const TestData = {
  createInstance: (overrides: Partial<{
    id: string;
    alias: string;
    cwd: string;
    port: number;
    status: string;
  }> = {}) => {
    const now = Date.now();
    return {
      id: uuid(),
      alias: 'test-project',
      cwd: '/tmp/test-project',
      port: 4100,
      pid: null,
      status: 'running',
      last_activity: now,
      created_at: now,
      updated_at: now,
      ...overrides,
    };
  },

  createSession: (instanceId: string, overrides: Partial<{
    id: string;
    instance_id: string;
    name: string;
    status: string;
  }> = {}) => {
    const now = Date.now();
    return {
      id: uuid(),
      instance_id: instanceId,
      name: 'test-session',
      status: 'active',
      opencode_session_id: null,
      created_at: now,
      updated_at: now,
      last_activity: now,
      ...overrides,
    };
  },

  createUser: (overrides: Partial<{
    id: string;
    email: string;
    password: string;
    name: string;
  }> = {}) => {
    const now = Date.now();
    return {
      id: uuid(),
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      created_at: now,
      ...overrides,
    };
  },
};
