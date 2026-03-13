import { Hono } from 'hono';
import { db } from '../db/index.js';

export const healthRouter = new Hono();

healthRouter.get('/', (c) => {
  try {
    // Check database
    db.prepare('SELECT 1').get();
    
    return c.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: Date.now(),
        database: 'connected'
      }
    });
  } catch (error) {
    return c.json({
      success: false,
      error: 'Database check failed'
    }, 503);
  }
});
