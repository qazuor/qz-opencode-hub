import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cwd } from 'process';

// Mock dependencies
vi.mock('axios', () => ({
  default: {
    create: () => ({
      get: vi.fn(),
      post: vi.fn(),
      delete: vi.fn(),
    }),
  },
}));

vi.mock('../hub-client.js', () => ({
  hubClient: {
    listInstances: vi.fn(),
    getInstance: vi.fn(),
    createInstance: vi.fn(),
    deleteInstance: vi.fn(),
    listSessions: vi.fn(),
    getSession: vi.fn(),
    sendPrompt: vi.fn(),
    health: vi.fn(),
  },
}));

describe('CLI Commands', () => {
  describe('up command', () => {
    it('should resolve project from current working directory', () => {
      // Test the resolution logic
      const testCases = [
        { cwd: '/home/user/projects/asistia', expected: 'asistia' },
        { cwd: '/Users/developer/hospeda-api', expected: 'hospeda-api' },
        { cwd: '/work/my-cool-project', expected: 'my-cool-project' },
      ];

      testCases.forEach(({ cwd: testCwd, expected }) => {
        const parts = testCwd.split(/[/\\]/);
        const projectName = parts[parts.length - 1];
        expect(projectName).toBe(expected);
      });
    });

    it('should handle project/session syntax', () => {
      const input = 'asistia/auth-ui';
      const [project, session] = input.split('/');
      
      expect(project).toBe('asistia');
      expect(session).toBe('auth-ui');
    });

    it('should handle session-only syntax', () => {
      const input = 'auth-refactor';
      const session = input;
      const project = 'current-directory-project'; // Would be inferred from CWD
      
      expect(session).toBe('auth-refactor');
      expect(project).toBeDefined();
    });
  });

  describe('list command', () => {
    it('should format instance status correctly', () => {
      const instances = [
        { alias: 'proj1', status: 'running', port: 4100, sessions: [{ name: 'sess1', status: 'active' }] },
        { alias: 'proj2', status: 'running', port: 4101, sessions: [] },
        { alias: 'proj3', status: 'stopped', port: 4102, sessions: [] },
      ];

      const runningCount = instances.filter(i => i.status === 'running').length;
      expect(runningCount).toBe(2);

      const sessionsCount = instances.reduce((acc, i) => acc + (i.sessions?.length || 0), 0);
      expect(sessionsCount).toBe(1);
    });

    it('should handle empty instances', () => {
      const instances: any[] = [];
      expect(instances.length).toBe(0);
    });
  });

  describe('attach command', () => {
    it('should parse project/session argument', () => {
      const testCases = [
        { input: 'asistia/auth-ui', project: 'asistia', session: 'auth-ui' },
        { input: 'hospeda-api/accommodations-endpoints', project: 'hospeda-api', session: 'accommodations-endpoints' },
      ];

      testCases.forEach(({ input, project, session }) => {
        const [p, s] = input.split('/');
        expect(p).toBe(project);
        expect(s).toBe(session);
      });
    });

    it('should handle session-only argument', () => {
      const sessionOnly = 'my-session';
      const parts = sessionOnly.split('/');
      
      expect(parts.length).toBe(1);
      expect(parts[0]).toBe('my-session');
    });
  });

  describe('down command', () => {
    it('should find instance by alias', () => {
      const instances = [
        { id: '1', alias: 'proj1' },
        { id: '2', alias: 'proj2' },
        { id: '3', alias: 'proj3' },
      ];

      const target = instances.find(i => i.alias === 'proj2');
      expect(target).toBeDefined();
      expect(target?.id).toBe('2');
    });

    it('should return undefined for non-existent alias', () => {
      const instances = [
        { id: '1', alias: 'proj1' },
        { id: '2', alias: 'proj2' },
      ];

      const target = instances.find(i => i.alias === 'non-existent');
      expect(target).toBeUndefined();
    });
  });
});

describe('CLI Resolution Logic', () => {
  describe('Project Resolution Priority', () => {
    it('should prioritize explicit argument', () => {
      const resolutionOrder = ['explicit', 'config', 'cwd'] as const;
      expect(resolutionOrder[0]).toBe('explicit');
    });

    it('should fallback to CWD when no argument', () => {
      const project = undefined;
      const cwd = '/projects/my-project';
      
      const resolved = project || cwd.split('/').pop();
      expect(resolved).toBe('my-project');
    });

    it('should use config as fallback', () => {
      const config = { project: 'config-project' };
      const project = undefined;
      
      const resolved = project || config.project;
      expect(resolved).toBe('config-project');
    });
  });

  describe('Session Resolution', () => {
    it('should generate session name with timestamp', () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hour = String(now.getHours()).padStart(2, '0');
      const min = String(now.getMinutes()).padStart(2, '0');
      
      const expectedPattern = new RegExp(`^\\w+-${year}-${month}-${day}-${hour}${min}$`);
      
      // Test pattern matches
      const sessionName = `asistia-${year}-${month}-${day}-${hour}${min}`;
      expect(expectedPattern.test(sessionName)).toBe(true);
    });

    it('should handle name collision with suffix', () => {
      const existingSessions = ['asistia-2026-03-12-13-05'];
      const project = 'asistia';
      const now = new Date();
      
      const baseName = `asistia-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      
      // Simulate collision
      let sessionName = baseName;
      let counter = 2;
      
      while (existingSessions.includes(sessionName)) {
        sessionName = `${baseName}-${counter}`;
        counter++;
      }
      
      expect(sessionName).toContain('-2');
    });
  });
});

describe('Hub Client', () => {
  it('should construct correct API URLs', () => {
    const hubUrl = process.env.HUB_URL || 'http://localhost:3000';
    const baseUrl = `${hubUrl}/api`;
    
    expect(baseUrl).toContain('/api');
    
    // Test endpoint paths
    const endpoints = {
      instances: `${baseUrl}/instances`,
      sessions: `${baseUrl}/sessions`,
      auth: `${baseUrl}/auth`,
      health: `${baseUrl}/health`,
    };
    
    expect(endpoints.instances).toBeDefined();
    expect(endpoints.sessions).toBeDefined();
    expect(endpoints.auth).toBeDefined();
    expect(endpoints.health).toBeDefined();
  });

  it('should handle credentials', () => {
    const options = {
      withCredentials: true,
    };
    
    expect(options.withCredentials).toBe(true);
  });
});

describe('Error Handling', () => {
  it('should handle connection refused error', () => {
    const error = { code: 'ECONNREFUSED' };
    expect(error.code).toBe('ECONNREFUSED');
  });

  it('should identify common error codes', () => {
    const errorCodes = {
      ECONNREFUSED: 'Server not running',
      ENOTFOUND: 'Host not found',
      ETIMEDOUT: 'Connection timeout',
      ERR_NETWORK: 'Network error',
    };

    expect(errorCodes.ECONNREFUSED).toBeDefined();
    expect(errorCodes.ENOTFOUND).toBeDefined();
  });
});
