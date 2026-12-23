import axiosInstance from '../axiosInstance';

export function getPublicSite(slug) {
  return axiosInstance.get(`/api/public/site/${encodeURIComponent(slug)}`);
}
