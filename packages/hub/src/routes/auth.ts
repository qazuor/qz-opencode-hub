import { Hono } from 'hono';
import { db } from '../db/index.js';

export const authRouter = new Hono();

// In-memory session store (for MVP - replace with better-auth in production)
const sessions = new Map<string, { userId: string; expiresAt: number }>();

// GET /api/auth/me - Get current user
authRouter.get('/me', (c) => {
  try {
    const cookie = c.req.header('Cookie');
    const sessionId = cookie?.match(/session=([^;]+)/)?.[1];
    
    if (!sessionId || !sessions.has(sessionId)) {
      return c.json({
        success: true,
        data: { user: null, isAuthenticated: false }
      });
    }
    
    const session = sessions.get(sessionId)!;
    
    if (session.expiresAt < Date.now()) {
      sessions.delete(sessionId);
      return c.json({
        success: true,
        data: { user: null, isAuthenticated: false }
      });
    }
    
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(session.userId);
    
    if (!userRow) {
      return c.json({
        success: true,
        data: { user: null, isAuthenticated: false }
      });
    }
    
    const user = {
      id: (userRow as any).id,
      email: (userRow as any).email,
      name: (userRow as any).name,
      createdAt: (userRow as any).created_at,
    };
    
    return c.json({
      success: true,
      data: { user, isAuthenticated: true }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// POST /api/auth/login - Login (simplified for MVP)
authRouter.post('/login', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;
    
    if (!email || !password) {
      return c.json({ success: false, error: 'Email and password required' }, 400);
    }
    
    // For MVP: accept any login, create user if not exists
    let userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    
    if (!userRow) {
      // Create user
      const { v4: uuid } = await import('uuid');
      const id = uuid();
      const now = Date.now();
      
      // Note: In production, hash the password!
      db.prepare(`
        INSERT INTO users (id, email, password, name, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(id, email, password, email.split('@')[0], now);
      
      userRow = { id, email, name: email.split('@')[0], created_at: now };
    }
    
    // Create session
    const { v4: uuid } = await import('uuid');
    const sessionId = uuid();
    const expiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days
    
    sessions.set(sessionId, { userId: userRow.id, expiresAt });
    
    // Set cookie
    c.header('Set-Cookie', `session=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`);
    
    return c.json({
      success: true,
      data: {
        user: {
          id: userRow.id,
          email: userRow.email,
          name: userRow.name,
          createdAt: userRow.created_at,
        }
      }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// POST /api/auth/logout - Logout
authRouter.post('/logout', (c) => {
  const cookie = c.req.header('Cookie');
  const sessionId = cookie?.match(/session=([^;]+)/)?.[1];
  
  if (sessionId && sessions.has(sessionId)) {
    sessions.delete(sessionId);
  }
  
  c.header('Set-Cookie', 'session=; Path=/; HttpOnly; Max-Age=0');
  
  return c.json({ success: true });
});

// Auth middleware (for protecting routes)
export const authMiddleware = async (c: any, next: () => Promise<void>) => {
  const cookie = c.req.header('Cookie');
  const sessionId = cookie?.match(/session=([^;]+)/)?.[1];
  
  if (!sessionId || !sessions.has(sessionId)) {
    return c.json({ success: false, error: 'Unauthorized' }, 401);
  }
  
  const session = sessions.get(sessionId)!;
  
  if (session.expiresAt < Date.now()) {
    sessions.delete(sessionId);
    return c.json({ success: false, error: 'Unauthorized' }, 401);
  }
  
  // Attach user to context
  c.set('userId', session.userId);
  
  await next();
};
