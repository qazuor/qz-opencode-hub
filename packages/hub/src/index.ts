import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serve } from '@hono/node-server';
import { instanceRouter } from './routes/instances.js';
import { sessionRouter } from './routes/sessions.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { HubConfig, DEFAULT_CONFIG } from '@qz-opencode-hub/shared/types';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
}));

// Get config
const getConfig = (): HubConfig => {
  return { ...DEFAULT_CONFIG };
};

// Routes
app.route('/api/health', healthRouter);
app.route('/api/instances', instanceRouter);
app.route('/api/sessions', sessionRouter);
app.route('/api/auth', authRouter);

// Error handling
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({ success: false, error: err.message }, 500);
});

// Start server
const config = getConfig();
const port = config.hubPort;

console.log(`🚀 QZ OpenCode Hub starting on port ${port}...`);

serve({
  fetch: app.fetch,
  port,
});

console.log(`✅ Hub Server running at http://localhost:${port}`);
