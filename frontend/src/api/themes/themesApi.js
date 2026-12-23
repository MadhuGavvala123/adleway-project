import axiosInstance from '../axiosInstance';

export function getIndustries() {
  return axiosInstance.get('/api/themes');
}

export function getTemplates() {
  return axiosInstance.get('/api/themes/templates/all');
}

export function getIndustryTheme(industry) {
  return axiosInstance.get(`/api/themes/${encodeURIComponent(industry)}`);
}
