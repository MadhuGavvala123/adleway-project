import axiosInstance from '../axiosInstance';

export function getOrders() {
  return axiosInstance.get('/api/orders');
}

export function createRazorpayOrder(data) {
  return axiosInstance.post('/api/orders/create-razorpay-order', data);
}

export function verifyRazorpayPayment(data) {
  return axiosInstance.post('/api/orders/verify-payment', data);
}

export function markOrderFailed(data) {
  return axiosInstance.post('/api/orders/mark-failed', data);
}
