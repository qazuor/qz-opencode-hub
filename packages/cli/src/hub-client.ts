import axios, { AxiosInstance } from 'axios';

const HUB_URL = process.env.HUB_URL || 'http://localhost:3000';

class HubClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${HUB_URL}/api`,
      withCredentials: true,
    });
  }

  // Instance methods
  async listInstances() {
    const response = await this.client.get('/instances');
    return response.data;
  }

  async getInstance(id: string) {
    const response = await this.client.get(`/instances/${id}`);
    return response.data;
  }

  async createInstance(alias: string, cwd: string, sessionName?: string) {
    const response = await this.client.post('/instances', {
      alias,
      cwd,
      sessionName,
    });
    return response.data;
  }

  async deleteInstance(id: string) {
    const response = await this.client.delete(`/instances/${id}`);
    return response.data;
  }

  // Session methods
  async listSessions() {
    const response = await this.client.get('/sessions');
    return response.data;
  }

  async getSession(id: string) {
    const response = await this.client.get(`/sessions/${id}`);
    return response.data;
  }

  async sendPrompt(sessionId: string, prompt: string) {
    const response = await this.client.post(`/sessions/${sessionId}/prompt`, {
      prompt,
    });
    return response.data;
  }

  // Auth methods
  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  async logout() {
    const response = await this.client.post('/auth/logout');
    return response.data;
  }

  async getMe() {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  // Health
  async health() {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const hubClient = new HubClient();
