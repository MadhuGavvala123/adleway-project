import axiosInstance from '../axiosInstance';

export function registerUser(data) {
  return axiosInstance.post('/api/auth/register', data);
}

export function loginUser(data) {
  return axiosInstance.post('/api/auth/login', data);
}

export function getCurrentUser() {
  return axiosInstance.get('/api/auth/me');
}
