import axiosInstance from '../axiosInstance';

export function getMyWebsites() {
  return axiosInstance.get('/api/website/mine');
}

export function getWebsiteById(id) {
  return axiosInstance.get(`/api/website/${id}`);
}

export function createWebsite(data) {
  return axiosInstance.post('/api/website', data);
}

export function updateWebsite(id, data) {
  return axiosInstance.put(`/api/website/${id}`, data);
}

export function patchWebsite(id, data) {
  return axiosInstance.patch(`/api/website/${id}`, data);
}

export function deleteWebsite(id) {
  return axiosInstance.delete(`/api/website/${id}`);
}

export function addSectionItem(id, section, item) {
  return axiosInstance.post(`/api/website/${id}/${section}`, item);
}

export function removeSectionItem(id, section, itemId) {
  return axiosInstance.delete(`/api/website/${id}/${section}/${itemId}`);
}
