import api from './axios';

export const authApi = {
  signup: (payload) => api.post('/auth/signup', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  changePassword: (payload) =>
    api.put('/auth/change-password', payload).then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => api.get('/dashboard').then((r) => r.data),
};

export const applicationsApi = {
  list: (params) => api.get('/applications', { params }).then((r) => r.data),
  getById: (id) => api.get(`/applications/${id}`).then((r) => r.data),
  create: (payload) => api.post('/applications', payload).then((r) => r.data),
  update: (id, payload) =>
    api.put(`/applications/${id}`, payload).then((r) => r.data),
  updateStatus: (id, currentStatus) =>
    api.patch(`/applications/${id}/status`, { currentStatus }).then((r) => r.data),
  updateNotes: (id, notes) =>
    api.patch(`/applications/${id}/notes`, { notes }).then((r) => r.data),
  togglePin: (id) => api.patch(`/applications/${id}/pin`).then((r) => r.data),
  toggleFavorite: (id) =>
    api.patch(`/applications/${id}/favorite`).then((r) => r.data),
  archive: (id) => api.patch(`/applications/${id}/archive`).then((r) => r.data),
  restore: (id) => api.patch(`/applications/${id}/restore`).then((r) => r.data),
  remove: (id) => api.delete(`/applications/${id}`).then((r) => r.data),
  checkDuplicate: (params) =>
    api.get('/applications/check-duplicate', { params }).then((r) => r.data),
  exportCsv: (archived = 'all') =>
    api.get('/applications/export/csv', {
      params: { archived },
      responseType: 'blob',
    }),
};

export const updatesApi = {
  listForApplication: (applicationId, order = 'asc') =>
    api
      .get(`/applications/${applicationId}/updates`, { params: { order } })
      .then((r) => r.data),
  create: (applicationId, payload) =>
    api
      .post(`/applications/${applicationId}/updates`, payload)
      .then((r) => r.data),
  edit: (updateId, payload) =>
    api.put(`/updates/${updateId}`, payload).then((r) => r.data),
  remove: (updateId) => api.delete(`/updates/${updateId}`).then((r) => r.data),
};

export const followUpsApi = {
  list: (params) => api.get('/follow-ups', { params }).then((r) => r.data),
  create: (applicationId, payload) =>
    api
      .post(`/applications/${applicationId}/follow-ups`, payload)
      .then((r) => r.data),
  update: (followUpId, payload) =>
    api.patch(`/follow-ups/${followUpId}`, payload).then((r) => r.data),
  remove: (followUpId) =>
    api.delete(`/follow-ups/${followUpId}`).then((r) => r.data),
};

export const activitiesApi = {
  list: (params) => api.get('/activities', { params }).then((r) => r.data),
};
