import api from './axios';

export async function getAdminStats() {
  const { data } = await api.get('/auth/admin/stats/');
  return data;
}

export async function getAdminUsers(params = {}) {
  const { data } = await api.get('/auth/admin/users/', { params });
  return data;
}

export async function getAdminUserDetail(userId) {
  const { data } = await api.get(`/auth/admin/users/${userId}/`);
  return data;
}

export async function patchAdminUser(userId, body) {
  const { data } = await api.patch(`/auth/admin/users/${userId}/`, body);
  return data;
}

export async function getAdminExamens(params = {}) {
  const { data } = await api.get('/detection/admin/examens/', { params });
  return data;
}

export async function getAdminDataset(params = {}) {
  const { data } = await api.get('/detection/admin/dataset/', { params });
  return data;
}
