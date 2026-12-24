import axiosInstance from '../axiosInstance';

export function getOrders() {
  return axiosInstance.get('/api/orders');
}

export function getOrderById(orderId) {
  return axiosInstance.get(`/api/orders/${orderId}`);
}

export function updateOrderSite(orderId, data) {
  return axiosInstance.put(`/api/orders/${orderId}/site`, data);
}

export function patchOrderTheme(orderId, themeOverrides) {
  return axiosInstance.patch(`/api/orders/${orderId}/theme`, {
    theme_overrides: themeOverrides,
  });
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
