const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'reachout_workspace_token';

export function getStoredWorkspaceToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredWorkspaceToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

async function request(path, options = {}) {
  const token = getStoredWorkspaceToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { 'x-workspace-token': token } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code;
    err.details = data?.details;
    throw err;
  }

  return data;
}

export const api = {
  // Health & Workspace
  getHealth: () => request('/health'),
  initWorkspace: async () => {
    const data = await request('/workspace/init', { method: 'POST' });
    if (data.workspaceToken) setStoredWorkspaceToken(data.workspaceToken);
    return data;
  },
  resetWorkspace: async () => {
    const data = await request('/workspace/reset', { method: 'POST' });
    if (data.workspaceToken) setStoredWorkspaceToken(data.workspaceToken);
    return data;
  },
  exportWorkspace: () => request('/workspace/export'),

  // Candidate Profile & Resume
  getProfile: () => request('/profile'),
  saveProfile: (payload) =>
    request('/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  uploadResume: (file) => {
    const form = new FormData();
    form.append('resume', file);
    return request('/profile/resume', {
      method: 'POST',
      body: form,
    });
  },

  // Companies & Discovery
  getCompanies: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/companies${suffix}`);
  },
  getCompany: (slugOrId) => request(`/companies/${encodeURIComponent(slugOrId)}`),
  addCompany: (payload) =>
    request('/companies', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  saveCompany: (id) => request(`/companies/${id}/save`, { method: 'POST' }),
  unsaveCompany: (id) => request(`/companies/${id}/save`, { method: 'DELETE' }),

  // Founders & Domain Verification
  getFounder: (idOrSlug) => request(`/founders/${encodeURIComponent(idOrSlug)}`),
  addFounder: (payload) =>
    request('/founders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  checkFounderDomain: (id) => request(`/founders/${id}/check-domain`, { method: 'POST' }),

  // Email Drafts & Demo Test Send
  getDrafts: (includeDiscarded = false) =>
    request(`/drafts?includeDiscarded=${includeDiscarded ? 'true' : 'false'}`),
  generateDraft: (payload) =>
    request('/drafts/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  saveDraft: (payload) =>
    request('/drafts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDraft: (id, payload) =>
    request(`/drafts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  testSendDraft: (id, payload) =>
    request(`/drafts/${id}/test-send`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Outreach Pipeline
  getOutreach: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/outreach${suffix}`);
  },
  createOutreach: (payload) =>
    request('/outreach', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOutreach: (id, payload) =>
    request(`/outreach/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Dashboard
  getDashboard: () => request('/dashboard'),
};
