import axios from 'axios';

const API_BASE = '/api';

export const api = {
  // Instances
  async getInstances() {
    const response = await axios.get(`${API_BASE}/instances`);
    return response.data;
  },

  async getInstance(id: string) {
    const response = await axios.get(`${API_BASE}/instances/${id}`);
    return response.data;
  },

  async createInstance(alias: string, cwd: string, sessionName?: string) {
    const response = await axios.post(`${API_BASE}/instances`, {
      alias,
      cwd,
      sessionName,
    });
    return response.data;
  },

  async deleteInstance(id: string) {
    const response = await axios.delete(`${API_BASE}/instances/${id}`);
    return response.data;
  },

  // Sessions
  async getSessions() {
    const response = await axios.get(`${API_BASE}/sessions`);
    return response.data;
  },

  async getSession(id: string) {
    const response = await axios.get(`${API_BASE}/sessions/${id}`);
    return response.data;
  },

  async sendPrompt(sessionId: string, prompt: string) {
    const response = await axios.post(`${API_BASE}/sessions/${sessionId}/prompt`, {
      prompt,
    });
    return response.data;
  },

  // Auth
  async login(email: string, password: string) {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email,
      password,
    });
    return response.data;
  },

  async logout() {
    const response = await axios.post(`${API_BASE}/auth/logout`);
    return response.data;
  },

  async getMe() {
    const response = await axios.get(`${API_BASE}/auth/me`);
    return response.data;
  },

  // Health
  async health() {
    const response = await axios.get(`${API_BASE}/health`);
    return response.data;
  },
};
