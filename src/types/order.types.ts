export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  id: number;
  productId: string; // UUID товара
  productName: string;
  productImageUrl?: string;
  quantity: number;
  priceAtPurchase: number;
  totalPrice: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: string;
  userFullName?: string;
  userEmail?: string;
  companyId: string; // UUID компании из user-management-service
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface CreateOrderRequest {
  items: {
    productId: string; // UUID товара
    quantity: number;
  }[];
  notes?: string;
}

export interface OrderListResponse {
  orders: Order[];
  totalPages: number;
  currentPage: number;
  totalElements: number;
}

export interface OrdersByCompanyResponse {
  [companyId: string]: {
    companyId: string;
    companyName: string;
    orders: Order[];
  };
}


