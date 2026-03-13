import { Hono } from 'hono';
import { db } from '../db/index.js';
import { v4 as uuid } from 'uuid';
import { Session, SessionStatus } from '@qz-opencode-hub/shared/types';

export const sessionRouter = new Hono();

// Helper to map DB row to Session
const mapRowToSession = (row: any): Session => ({
  id: row.id,
  instanceId: row.instance_id,
  name: row.name,
  status: row.status as SessionStatus,
  opencodeSessionId: row.opencode_session_id,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  lastActivity: row.last_activity,
});

// GET /api/sessions - List all sessions
sessionRouter.get('/', (c) => {
  try {
    const rows = db.prepare(`
      SELECT s.*, i.alias as instance_alias, i.cwd as instance_cwd, i.port as instance_port
      FROM sessions s
      JOIN instances i ON s.instance_id = i.id
      ORDER BY s.last_activity DESC, s.created_at DESC
    `).all();
    
    const sessions = rows.map((row: any) => ({
      ...mapRowToSession(row),
      instance: {
        alias: row.instance_alias,
        cwd: row.instance_cwd,
        port: row.instance_port,
      }
    }));
    
    return c.json({
      success: true,
      data: sessions
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// GET /api/sessions/:id - Get session by ID
sessionRouter.get('/:id', (c) => {
  try {
    const id = c.req.param('id');
    
    const row = db.prepare(`
      SELECT s.*, i.alias as instance_alias, i.cwd as instance_cwd, i.port as instance_port
      FROM sessions s
      JOIN instances i ON s.instance_id = i.id
      WHERE s.id = ?
    `).get(id) as any;
    
    if (!row) {
      return c.json({ success: false, error: 'Session not found' }, 404);
    }
    
    return c.json({
      success: true,
      data: {
        ...mapRowToSession(row),
        instance: {
          alias: row.instance_alias,
          cwd: row.instance_cwd,
          port: row.instance_port,
        }
      }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// POST /api/sessions/:id/prompt - Send prompt to session
sessionRouter.post('/:id/prompt', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const { prompt } = body;
    
    if (!prompt) {
      return c.json({ success: false, error: 'prompt is required' }, 400);
    }
    
    // Get session and instance
    const sessionRow = db.prepare(`
      SELECT s.*, i.port as instance_port
      FROM sessions s
      JOIN instances i ON s.instance_id = i.id
      WHERE s.id = ?
    `).get(id) as any;
    
    if (!sessionRow) {
      return c.json({ success: false, error: 'Session not found' }, 404);
    }
    
    // Update session activity
    const now = Date.now();
    db.prepare(`
      UPDATE sessions SET last_activity = ?, updated_at = ? WHERE id = ?
    `).run(now, now, id);
    
    // TODO: Proxy to OpenCode server
    // For now, return success and let client connect to SSE stream
    
    return c.json({
      success: true,
      data: {
        sessionId: id,
        accepted: true,
        streamUrl: `http://localhost:${sessionRow.instance_port}/api/sessions/${id}/stream`
      }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// GET /api/sessions/:id/stream - SSE stream for session output
sessionRouter.get('/:id/stream', (c) => {
  const id = c.req.param('id');
  
  // Set up SSE headers
  c.header('Content-Type', 'text/event-stream');
  c.header('Cache-Control', 'no-cache');
  c.header('Connection', 'keep-alive');
  
  // Send initial event
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // Send welcome message
      controller.enqueue(encoder.encode(`event: connected\ndata: {"sessionId":"${id}"}\n\n`));
      
      // TODO: Connect to actual OpenCode SSE stream
      // For now, send a mock event after delay
      setTimeout(() => {
        controller.enqueue(encoder.encode(`event: output\ndata: {"text":"Session connected. Ready for prompts.","timestamp":${Date.now()}}\n\n`));
      }, 1000);
      
      // Keep alive ping
      const interval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: ping\n\n`));
        } catch (e) {
          clearInterval(interval);
        }
      }, 30000);
      
      // Cleanup on close
      c.req.raw.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    }
  });
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    }
  });
});

// DELETE /api/sessions/:id - Delete session
sessionRouter.delete('/:id', (c) => {
  try {
    const id = c.req.param('id');
    
    const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
    
    if (!row) {
      return c.json({ success: false, error: 'Session not found' }, 404);
    }
    
    db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
    
    return c.json({ success: true });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});
