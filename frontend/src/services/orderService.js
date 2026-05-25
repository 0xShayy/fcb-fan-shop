import api from './api';

export const placeOrder = async (orderData) => {
  const { data } = await api.post('/orders/checkout', orderData);
  return data;
};


export const getMyOrders = async () => {
  const { data } = await api.get('/orders/my-orders');
  return data.orders;
};


export const cancelOrder = async (orderId) => {
  const { data } = await api.put(`/orders/${orderId}/cancel`);
  return data;
};

export const adminGetAllOrders = async () => {
  const { data } = await api.get('/orders/admin/all');
  return data.orders;
};

export const adminUpdateOrderStatus = async (orderId, status) => {
  const { data } = await api.put(`/orders/admin/${orderId}/status`, { status });
  return data;
};