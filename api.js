// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Store authentication token
let authToken = localStorage.getItem('authToken');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

// API Helper Functions
const api = {
  // Set authorization header
  getHeaders: () => {
    const headers = {
      'Content-Type': 'application/json'
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  },

  // Authentication
  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return await response.json();
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (data.success) {
      authToken = data.token;
      currentUser = data.user;
      localStorage.setItem('authToken', authToken);
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    return data;
  },

  logout: () => {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  // Student APIs
  submitProject: async (formData) => {
    const response = await fetch(`${API_BASE_URL}/student/submit`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` },
      body: formData // multipart/form-data
    });
    return await response.json();
  },

  getMyProjects: async () => {
    const response = await fetch(`${API_BASE_URL}/student/projects`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  getProjectDetails: async (projectId) => {
    const response = await fetch(`${API_BASE_URL}/student/project/${projectId}`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  // Evaluator APIs
  getAllProjects: async () => {
    const response = await fetch(`${API_BASE_URL}/evaluator/projects`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  evaluateProject: async (projectId, evaluationData) => {
    const response = await fetch(`${API_BASE_URL}/evaluator/evaluate/${projectId}`, {
      method: 'POST',
      headers: api.getHeaders(),
      body: JSON.stringify(evaluationData)
    });
    return await response.json();
  },

  getMyEvaluations: async () => {
    const response = await fetch(`${API_BASE_URL}/evaluator/my-evaluations`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  // Admin APIs
  getDashboard: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  getAllUsers: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: api.getHeaders()
    });
    return await response.json();
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return await response.json();
    } catch (error) {
      return { status: 'ERROR', message: 'Backend server is not running' };
    }
  }
};

// Check if user is logged in
const isAuthenticated = () => !!authToken && !!currentUser;

// Get user role
const getUserRole = () => currentUser?.role || null;

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = api;
}
