import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then(r => r.data),
  register: (email: string, username: string, password: string) =>
    api.post('/auth/register', { email, username, password }).then(r => r.data),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }).then(r => r.data),
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
};

export const adminApi = {
  getUsers: () => api.get('/admin/users').then(r => r.data),
  getRoles: () => api.get('/admin/roles').then(r => r.data),
  assignRole: (userId: string, roleName: string) =>
    api.post('/admin/assign-role', { userId, roleName }).then(r => r.data),
  revokeRole: (userId: string, roleName: string) =>
    api.post('/admin/revoke-role', { userId, roleName }).then(r => r.data),
};

export const stationsApi = {
  getAll: () => api.get('/stations').then(r => r.data),
  get: (id: string) => api.get(`/stations/${id}`).then(r => r.data),
  create: (data: { name: string; description?: string; location?: string }) =>
    api.post('/stations', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/stations/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/stations/${id}`),
};

export const devicesApi = {
  create: (data: { deviceId: string; deviceName: string; stationId: string }) =>
    api.post('/devices', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/devices/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/devices/${id}`),
};

export const parametersApi = {
  getAll: () => api.get('/parameters').then(r => r.data),
  create: (data: { parameterId: string; parameterName: string; unit: string; deviceId: string }) =>
    api.post('/parameters', data).then(r => r.data),
  delete: (id: string) => api.delete(`/parameters/${id}`),
};

export const dataApi = {
  getLive: (parameterId: string, lastN = 100) =>
    api.get(`/data/live/${parameterId}`, { params: { lastN } }).then(r => r.data),
  getHistorical: (parameterId: string, from: string, to: string) =>
    api.get(`/data/historical/${parameterId}`, { params: { from, to } }).then(r => r.data),
  downloadCsv: async (data: {
    startDate: string; endDate: string;
    stationIds: string[]; deviceIds: string[];
  }) => {
    const resp = await api.post('/reports/csv', data, { responseType: 'blob' });
    const url = URL.createObjectURL(resp.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

export const dashboardsApi = {
  getAll: () => api.get('/dashboards').then(r => r.data),
  create: (name: string) => api.post('/dashboards', { name }).then(r => r.data),
  addWidget: (dashboardId: string, data: any) =>
    api.post(`/dashboards/${dashboardId}/widgets`, data).then(r => r.data),
  updateWidget: (dashboardId: string, widgetId: string, data: any) =>
    api.put(`/dashboards/${dashboardId}/widgets/${widgetId}`, data).then(r => r.data),
  deleteWidget: (dashboardId: string, widgetId: string) =>
    api.delete(`/dashboards/${dashboardId}/widgets/${widgetId}`),
};

export default api;

export const deviceKeysApi = {
  getAll: () => api.get('/device-keys').then(r => r.data),
  getForDevice: (deviceDbId: string) =>
    api.get(`/device-keys/device/${deviceDbId}`).then(r => r.data),
  generate: (deviceDbId: string, description?: string) =>
    api.post('/device-keys/generate', { deviceDbId, description }).then(r => r.data),
  revoke: (keyId: string) =>
    api.post(`/device-keys/${keyId}/revoke`).then(r => r.data),
};
