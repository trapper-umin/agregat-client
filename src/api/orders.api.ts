import apiClient from './axios.config';
import type { Order, CreateOrderRequest, OrderListResponse } from '../types/order.types';

export const ordersApi = {
  // Создать заказ
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    const response = await apiClient.post<Order>('/api/orders', orderData);
    return response.data;
  },

  // Получить все заказы пользователя
  getMyOrders: async (): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>('/api/orders/my');
    return response.data;
  },

  // Получить заказ по ID
  getOrderById: async (orderId: number): Promise<Order> => {
    const response = await apiClient.get<Order>(`/api/orders/${orderId}`);
    return response.data;
  },

  // Получить заказы по компании (для продавца)
  // companyId должен быть числовым ID из product-management-service
  getOrdersByCompany: async (companyId: string | number): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>(`/api/orders/company/${companyId}`);
    return response.data;
  },

  // Обновить статус заказа (для продавца)
  updateOrderStatus: async (orderId: number, status: string): Promise<Order> => {
    const response = await apiClient.patch<Order>(`/api/orders/${orderId}/status`, { status });
    return response.data;
  },

  // Отменить заказ
  cancelOrder: async (orderId: number): Promise<Order> => {
    const response = await apiClient.delete<Order>(`/api/orders/${orderId}`);
    return response.data;
  },
};

