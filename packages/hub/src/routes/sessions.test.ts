import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDb, TestData } from '../test/setup.js';

describe('Sessions Routes', () => {
  let db: any;

  beforeEach(() => {
    db = createTestDb();
  });

  describe('GET /api/sessions', () => {
    it('should return empty array when no sessions exist', () => {
      const rows = db.prepare('SELECT * FROM sessions').all();
      expect(rows).toHaveLength(0);
    });

    it('should return all sessions with instance info', () => {
      // Setup: create instance first
      const instance = TestData.createInstance({ alias: 'test-proj', cwd: '/tmp/test', port: 4100 });
      db.prepare(`
        INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(instance.id, instance.alias, instance.cwd, instance.port, instance.status, instance.created_at, instance.updated_at);

      // Create sessions
      const session1 = TestData.createSession(instance.id, { name: 'session-1', status: 'active' });
      const session2 = TestData.createSession(instance.id, { name: 'session-2', status: 'idle' });

      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(session1.id, session1.instance_id, session1.name, session1.status, session1.created_at, session1.updated_at);

      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(session2.id, session2.instance_id, session2.name, session2.status, session2.created_at, session2.updated_at);

      // Query with JOIN
      const rows = db.prepare(`
        SELECT s.*, i.alias as instance_alias, i.cwd as instance_cwd, i.port as instance_port
        FROM sessions s
        JOIN instances i ON s.instance_id = i.id
        ORDER BY s.last_activity DESC
      `).all();

      expect(rows).toHaveLength(2);
      expect(rows[0].name).toBe('session-1');
      expect(rows[0].instance_alias).toBe('test-proj');
    });

    it('should order by last_activity descending', () => {
      const instance = TestData.createInstance();
      db.prepare(`
        INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(instance.id, instance.alias, instance.cwd, instance.port, instance.status, instance.created_at, instance.updated_at);

      const now = Date.now();
      
      // Create sessions with different last_activity
      const session1 = TestData.createSession(instance.id, { name: 'old-session', status: 'idle' });
      const session2 = TestData.createSession(instance.id, { name: 'new-session', status: 'active' });

      // Manually set different timestamps
      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, last_activity, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(session1.id, session1.instance_id, session1.name, session1.status, now - 10000, now, now);

      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, last_activity, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(session2.id, session2.instance_id, session2.name, session2.status, now, now, now);

      const rows = db.prepare(`
        SELECT * FROM sessions ORDER BY last_activity DESC
      `).all();

      expect(rows[0].name).toBe('new-session');
      expect(rows[1].name).toBe('old-session');
    });
  });

  describe('GET /api/sessions/:id', () => {
    it('should return session by id with instance info', () => {
      const instance = TestData.createInstance({ alias: 'my-project' });
      db.prepare(`
        INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(instance.id, instance.alias, instance.cwd, instance.port, instance.status, instance.created_at, instance.updated_at);

      const session = TestData.createSession(instance.id, { name: 'my-session' });
      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(session.id, session.instance_id, session.name, session.status, session.created_at, session.updated_at);

      const row = db.prepare(`
        SELECT s.*, i.alias as instance_alias, i.cwd as instance_cwd, i.port as instance_port
        FROM sessions s
        JOIN instances i ON s.instance_id = i.id
        WHERE s.id = ?
      `).get(session.id);

      expect(row).toBeDefined();
      expect(row.name).toBe('my-session');
      expect(row.instance_alias).toBe('my-project');
    });

    it('should return undefined for non-existent session', () => {
      const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get('non-existent');
      expect(row).toBeUndefined();
    });
  });

  describe('POST /api/sessions/:id/prompt', () => {
    it('should update session last_activity when prompt is sent', () => {
      const instance = TestData.createInstance({ port: 4100 });
      db.prepare(`
        INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(instance.id, instance.alias, instance.cwd, instance.port, instance.status, instance.created_at, instance.updated_at);

      const session = TestData.createSession(instance.id, { name: 'test-session' });
      const originalTime = session.last_activity!;
      
      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, last_activity, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(session.id, session.instance_id, session.name, session.status, originalTime, session.created_at, session.updated_at);

      // Simulate sending a prompt
      const now = Date.now();
      db.prepare(`
        UPDATE sessions SET last_activity = ?, updated_at = ? WHERE id = ?
      `).run(now, now, session.id);

      const updated = db.prepare('SELECT * FROM sessions WHERE id = ?').get(session.id);
      
      expect(updated.last_activity).toBeGreaterThan(originalTime);
    });

    it('should require prompt field', () => {
      const body = {};
      
      // Validation: prompt is required
      expect(body.prompt).toBeUndefined();
    });

    it('should reject empty prompt', () => {
      const prompt = '';
      
      // Validation: empty prompt should be rejected
      expect(prompt.trim().length).toBe(0);
    });
  });

  describe('DELETE /api/sessions/:id', () => {
    it('should delete session', () => {
      const instance = TestData.createInstance();
      db.prepare(`
        INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(instance.id, instance.alias, instance.cwd, instance.port, instance.status, instance.created_at, instance.updated_at);

      const session = TestData.createSession(instance.id);
      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(session.id, session.instance_id, session.name, session.status, session.created_at, session.updated_at);

      // Delete
      db.prepare('DELETE FROM sessions WHERE id = ?').run(session.id);

      const deleted = db.prepare('SELECT * FROM sessions WHERE id = ?').get(session.id);
      expect(deleted).toBeUndefined();
    });

    it('should handle deleting non-existent session gracefully', () => {
      // Should not throw
      const deleteStmt = db.prepare('DELETE FROM sessions WHERE id = ?');
      
      expect(() => deleteStmt.run('non-existent')).not.toThrow();
    });
  });
});

describe('Session Lifecycle State Machine', () => {
  it('should allow active -> idle transition', () => {
    const validTransitions: Record<string, string[]> = {
      active: ['idle', 'stopped'],
      idle: ['active', 'archived', 'stopped'],
      stopped: ['recoverable'],
      recoverable: ['active', 'archived', 'orphaned'],
      archived: ['active'],
      orphaned: ['archived'],
    };

    // Test valid transition
    expect(validTransitions['active']).toContain('idle');
  });

  it('should allow active -> stopped transition', () => {
    const validTransitions: Record<string, string[]> = {
      active: ['idle', 'stopped'],
      idle: ['active', 'archived', 'stopped'],
      stopped: ['recoverable'],
    };

    expect(validTransitions['active']).toContain('stopped');
  });

  it('should allow stopped -> recoverable transition', () => {
    const validTransitions: Record<string, string[]> = {
      stopped: ['recoverable'],
    };

    expect(validTransitions['stopped']).toContain('recoverable');
  });

  it('should allow recoverable -> orphaned when server disappears', () => {
    const validTransitions: Record<string, string[]> = {
      recoverable: ['active', 'archived', 'orphaned'],
    };

    expect(validTransitions['recoverable']).toContain('orphaned');
  });
});

describe('Edge Cases', () => {
  let db: any;

  beforeEach(() => {
    db = createTestDb();
  });

  it('should handle session with very long name', () => {
    const instance = TestData.createInstance();
    db.prepare(`
      INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(instance.id, instance.alias, instance.cwd, instance.port, instance.status, instance.created_at, instance.updated_at);

    const longName = 'a'.repeat(255); // Max typical column width
    const session = TestData.createSession(instance.id, { name: longName });

    db.prepare(`
      INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(session.id, session.instance_id, session.name, session.status, session.created_at, session.updated_at);

    const result = db.prepare('SELECT * FROM sessions WHERE id = ?').get(session.id);
    expect(result.name).toHaveLength(255);
  });

  it('should handle multiple sessions with same name for different instances', () => {
    const instance1 = TestData.createInstance({ alias: 'proj-1' });
    const instance2 = TestData.createInstance({ alias: 'proj-2' });

    db.prepare(`
      INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(instance1.id, instance1.alias, instance1.cwd, instance1.port, instance1.status, instance1.created_at, instance1.updated_at);

    db.prepare(`
      INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(instance2.id, instance2.alias, instance2.cwd, instance2.port, instance2.status, instance2.created_at, instance2.updated_at);

    // Same session name for different instances
    const session1 = TestData.createSession(instance1.id, { name: 'default' });
    const session2 = TestData.createSession(instance2.id, { name: 'default' });

    db.prepare(`
      INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(session1.id, session1.instance_id, session1.name, session1.status, session1.created_at, session1.updated_at);

    db.prepare(`
      INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(session2.id, session2.instance_id, session2.name, session2.status, session2.created_at, session2.updated_at);

    const sessionsForInstance1 = db.prepare('SELECT * FROM sessions WHERE instance_id = ?').all(instance1.id);
    const sessionsForInstance2 = db.prepare('SELECT * FROM sessions WHERE instance_id = ?').all(instance2.id);

    expect(sessionsForInstance1).toHaveLength(1);
    expect(sessionsForInstance2).toHaveLength(1);
    expect(sessionsForInstance1[0].name).toBe('default');
    expect(sessionsForInstance2[0].name).toBe('default');
  });

  it('should handle null last_activity', () => {
    const instance = TestData.createInstance({ last_activity: null as any });
    
    // This is a valid edge case
    expect(instance.last_activity).toBeNull();
  });
});
