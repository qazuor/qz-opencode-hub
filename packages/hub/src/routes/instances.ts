import { Hono } from 'hono';
import { db } from '../db/index.js';
import { v4 as uuid } from 'uuid';
import { Instance, InstanceStatus } from '@qz-opencode-hub/shared/types';

export const instanceRouter = new Hono();

// Helper to map DB row to Instance
const mapRowToInstance = (row: any): Instance => ({
  id: row.id,
  alias: row.alias,
  cwd: row.cwd,
  port: row.port,
  pid: row.pid,
  status: row.status as InstanceStatus,
  lastActivity: row.last_activity,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// GET /api/instances - List all instances
instanceRouter.get('/', (c) => {
  try {
    const rows = db.prepare(`
      SELECT * FROM instances 
      ORDER BY last_activity DESC, created_at DESC
    `).all();
    
    const instances = rows.map(mapRowToInstance);
    
    // Get sessions for each instance
    const sessionsStmt = db.prepare(`
      SELECT * FROM sessions 
      WHERE instance_id = ? 
      ORDER BY created_at DESC
    `);
    
    const instancesWithSessions = instances.map(instance => {
      const sessions = sessionsStmt.all(instance.id).map((s: any) => ({
        id: s.id,
        instanceId: s.instance_id,
        name: s.name,
        status: s.status,
        opencodeSessionId: s.opencode_session_id,
        createdAt: s.created_at,
        updatedAt: s.updated_at,
        lastActivity: s.last_activity,
      }));
      
      return { ...instance, sessions };
    });
    
    return c.json({
      success: true,
      data: instancesWithSessions
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// POST /api/instances - Create new instance
instanceRouter.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { alias, cwd, sessionName } = body;
    
    if (!alias || !cwd) {
      return c.json({ success: false, error: 'alias and cwd are required' }, 400);
    }
    
    const id = uuid();
    const now = Date.now();
    
    // Find available port
    const port = await findAvailablePort(4100, 4200);
    
    // Insert instance
    db.prepare(`
      INSERT INTO instances (id, alias, cwd, port, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'running', ?, ?)
    `).run(id, alias, cwd, port, now, now);
    
    // Create session if provided
    let session = null;
    if (sessionName) {
      const sessionId = uuid();
      db.prepare(`
        INSERT INTO sessions (id, instance_id, name, status, created_at, updated_at)
        VALUES (?, ?, ?, 'active', ?, ?)
      `).run(sessionId, id, sessionName, now, now);
      
      session = {
        id: sessionId,
        instanceId: id,
        name: sessionName,
        status: 'active',
        opencodeSessionId: null,
        createdAt: now,
        updatedAt: now,
        lastActivity: now,
      };
    }
    
    const instance = {
      id,
      alias,
      cwd,
      port,
      pid: null,
      status: 'running' as InstanceStatus,
      lastActivity: now,
      createdAt: now,
      updatedAt: now,
      sessions: session ? [session] : [],
    };
    
    return c.json({ success: true, data: { instance, session } });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// GET /api/instances/:id - Get instance by ID
instanceRouter.get('/:id', (c) => {
  try {
    const id = c.req.param('id');
    
    const row = db.prepare('SELECT * FROM instances WHERE id = ?').get(id);
    
    if (!row) {
      return c.json({ success: false, error: 'Instance not found' }, 404);
    }
    
    const sessions = db.prepare(`
      SELECT * FROM sessions WHERE instance_id = ?
    `).all(id);
    
    return c.json({
      success: true,
      data: {
        ...mapRowToInstance(row),
        sessions: sessions.map((s: any) => ({
          id: s.id,
          instanceId: s.instance_id,
          name: s.name,
          status: s.status,
          opencodeSessionId: s.opencode_session_id,
          createdAt: s.created_at,
          updatedAt: s.updated_at,
          lastActivity: s.last_activity,
        }))
      }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// DELETE /api/instances/:id - Stop and remove instance
instanceRouter.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    
    // Get instance
    const row = db.prepare('SELECT * FROM instances WHERE id = ?').get(id) as any;
    
    if (!row) {
      return c.json({ success: false, error: 'Instance not found' }, 404);
    }
    
    // Kill process if running
    if (row.pid) {
      try {
        const kill = (await import('tree-kill')).default;
        kill(row.pid, 'SIGTERM');
      } catch (e) {
        console.error('Failed to kill process:', e);
      }
    }
    
    // Delete sessions first
    db.prepare('DELETE FROM sessions WHERE instance_id = ?').run(id);
    
    // Delete instance
    db.prepare('DELETE FROM instances WHERE id = ?').run(id);
    
    return c.json({ success: true });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Helper to find available port
async function findAvailablePort(start: number, end: number): Promise<number> {
  const net = await import('net');
  
  for (let port = start; port <= end; port++) {
    const available = await new Promise<boolean>((resolve) => {
      const server = net.createServer();
      server.once('error', () => resolve(false));
      server.once('listening', () => {
        server.close();
        resolve(true);
      });
      server.listen(port);
    });
    
    if (available) {
      return port;
    }
  }
  
  // Default if no port found
  return start;
}
