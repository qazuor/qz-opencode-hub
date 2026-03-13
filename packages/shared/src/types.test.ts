import { describe, it, expect } from 'vitest';
import {
  Instance,
  Session,
  InstanceStatus,
  SessionStatus,
  HubConfig,
  DEFAULT_CONFIG,
  CreateInstanceRequest,
  SendPromptRequest,
  StreamEvent,
  ApiResponse,
} from '../src/types';

describe('Shared Types', () => {
  describe('Instance Types', () => {
    it('should validate InstanceStatus values', () => {
      const validStatuses: InstanceStatus[] = ['starting', 'running', 'stopped', 'error'];
      
      expect(validStatuses).toContain('starting');
      expect(validStatuses).toContain('running');
      expect(validStatuses).toContain('stopped');
      expect(validStatuses).toContain('error');
    });

    it('should create valid Instance object', () => {
      const now = Date.now();
      const instance: Instance = {
        id: 'test-id',
        alias: 'my-project',
        cwd: '/tmp/my-project',
        port: 4100,
        pid: 12345,
        status: 'running',
        lastActivity: now,
        createdAt: now,
        updatedAt: now,
      };

      expect(instance.id).toBeDefined();
      expect(instance.alias).toBe('my-project');
      expect(instance.cwd).toBe('/tmp/my-project');
      expect(instance.port).toBe(4100);
      expect(instance.status).toBe('running');
    });

    it('should allow null pid', () => {
      const instance: Instance = {
        id: 'test-id',
        alias: 'test',
        cwd: '/tmp/test',
        port: 4100,
        pid: null,
        status: 'starting',
        lastActivity: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(instance.pid).toBeNull();
      expect(instance.lastActivity).toBeNull();
    });
  });

  describe('Session Types', () => {
    it('should validate SessionStatus values', () => {
      const validStatuses: SessionStatus[] = ['active', 'idle', 'stopped', 'recoverable', 'archived', 'orphaned'];
      
      expect(validStatuses).toContain('active');
      expect(validStatuses).toContain('idle');
      expect(validStatuses).toContain('stopped');
      expect(validStatuses).toContain('recoverable');
      expect(validStatuses).toContain('archived');
      expect(validStatuses).toContain('orphaned');
    });

    it('should create valid Session object', () => {
      const now = Date.now();
      const session: Session = {
        id: 'session-id',
        instanceId: 'instance-id',
        name: 'my-session',
        status: 'active',
        opencodeSessionId: 'opencode-sess-123',
        createdAt: now,
        updatedAt: now,
        lastActivity: now,
      };

      expect(session.id).toBeDefined();
      expect(session.instanceId).toBe('instance-id');
      expect(session.name).toBe('my-session');
      expect(session.status).toBe('active');
      expect(session.opencodeSessionId).toBeDefined();
    });

    it('should allow null opencodeSessionId', () => {
      const session: Session = {
        id: 'session-id',
        instanceId: 'instance-id',
        name: 'test',
        status: 'stopped',
        opencodeSessionId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastActivity: null,
      };

      expect(session.opencodeSessionId).toBeNull();
    });
  });

  describe('Request Types', () => {
    it('should validate CreateInstanceRequest', () => {
      const request: CreateInstanceRequest = {
        alias: 'my-project',
        cwd: '/path/to/project',
      };

      expect(request.alias).toBeDefined();
      expect(request.cwd).toBeDefined();
      expect(request.sessionName).toBeUndefined();
    });

    it('should allow optional sessionName in CreateInstanceRequest', () => {
      const request: CreateInstanceRequest = {
        alias: 'my-project',
        cwd: '/path/to/project',
        sessionName: 'my-session',
      };

      expect(request.sessionName).toBe('my-session');
    });

    it('should validate SendPromptRequest', () => {
      const request: SendPromptRequest = {
        prompt: 'Explain this code',
      };

      expect(request.prompt).toBeDefined();
      expect(typeof request.prompt).toBe('string');
    });
  });

  describe('Stream Types', () => {
    it('should validate StreamEventType values', () => {
      const validTypes: StreamEvent['type'][] = ['output', 'error', 'approval', 'complete'];
      
      expect(validTypes).toContain('output');
      expect(validTypes).toContain('error');
      expect(validTypes).toContain('approval');
      expect(validTypes).toContain('complete');
    });

    it('should create valid StreamEvent', () => {
      const event: StreamEvent = {
        type: 'output',
        data: 'Some output text',
        timestamp: Date.now(),
        sessionId: 'session-123',
      };

      expect(event.type).toBe('output');
      expect(event.data).toBeDefined();
      expect(event.timestamp).toBeDefined();
      expect(event.sessionId).toBeDefined();
    });
  });

  describe('Response Types', () => {
    it('should create successful ApiResponse', () => {
      const response: ApiResponse<Instance> = {
        success: true,
        data: {
          id: 'test',
          alias: 'test',
          cwd: '/tmp',
          port: 4100,
          pid: null,
          status: 'running',
          lastActivity: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      };

      expect(response.success).toBe(true);
      expect(response.data).toBeDefined();
      expect(response.error).toBeUndefined();
    });

    it('should create error ApiResponse', () => {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Not found',
      };

      expect(response.success).toBe(false);
      expect(response.error).toBeDefined();
      expect(response.data).toBeUndefined();
    });
  });

  describe('Config Types', () => {
    it('should have valid DEFAULT_CONFIG', () => {
      expect(DEFAULT_CONFIG.hubPort).toBe(3000);
      expect(DEFAULT_CONFIG.autoRecoverOnBoot).toBe(false);
      expect(DEFAULT_CONFIG.autoStopIdleServersAfterMinutes).toBe(120);
      expect(DEFAULT_CONFIG.autoArchiveIdleSessionsAfterDays).toBe(7);
      expect(DEFAULT_CONFIG.maxActiveSessionsPerProject).toBe(20);
      expect(DEFAULT_CONFIG.showArchivedSessionsByDefault).toBe(false);
    });

    it('should validate HubConfig', () => {
      const config: HubConfig = {
        hubPort: 3000,
        autoRecoverOnBoot: true,
        autoStopIdleServersAfterMinutes: 60,
        autoArchiveIdleSessionsAfterDays: 14,
        maxActiveSessionsPerProject: 10,
        showArchivedSessionsByDefault: true,
        defaultTheme: 'tokyonight',
        defaultFont: 'monospace',
        defaultFontSize: 16,
      };

      expect(config.hubPort).toBe(3000);
      expect(config.autoRecoverOnBoot).toBe(true);
    });
  });
});

describe('Type Guards / Validation', () => {
  it('should identify valid InstanceStatus', () => {
    const isValidStatus = (status: string): status is InstanceStatus => {
      return ['starting', 'running', 'stopped', 'error'].includes(status);
    };

    expect(isValidStatus('running')).toBe(true);
    expect(isValidStatus('invalid')).toBe(false);
  });

  it('should identify valid SessionStatus', () => {
    const isValidStatus = (status: string): status is SessionStatus => {
      return ['active', 'idle', 'stopped', 'recoverable', 'archived', 'orphaned'].includes(status);
    };

    expect(isValidStatus('active')).toBe(true);
    expect(isValidStatus('unknown')).toBe(false);
  });
});
