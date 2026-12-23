import axiosInstance from '../axiosInstance';

export function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  return axiosInstance.post('/api/upload', formData);
}

export function uploadMultipleImages(files) {
  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append('images', file));
  return axiosInstance.post('/api/upload', formData);
}
