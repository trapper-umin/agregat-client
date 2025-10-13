import axiosInstance from './axios.config';
import type {
  Product,
  ProductListResponse,
  ProductFilterRequest,
  CreateProductRequest,
} from '../types/product.types';

const PRODUCTS_API_BASE = '/api/v1/products';

export const productsApi = {
  /**
   * Получить список всех продуктов с фильтрацией
   */
  getAllProducts: async (filter?: ProductFilterRequest): Promise<ProductListResponse> => {
    const params = new URLSearchParams();
    
    if (filter?.search) params.append('search', filter.search);
    if (filter?.category) params.append('category', filter.category);
    if (filter?.condition) params.append('condition', filter.condition);
    if (filter?.minPrice !== undefined) params.append('minPrice', filter.minPrice.toString());
    if (filter?.maxPrice !== undefined) params.append('maxPrice', filter.maxPrice.toString());
    if (filter?.companyId !== undefined) params.append('companyId', filter.companyId.toString());
    if (filter?.inStock !== undefined) params.append('inStock', filter.inStock.toString());
    if (filter?.location) params.append('location', filter.location);
    if (filter?.page !== undefined) params.append('page', filter.page.toString());
    if (filter?.size !== undefined) params.append('size', filter.size.toString());
    if (filter?.sortBy) params.append('sortBy', filter.sortBy);
    if (filter?.sortDirection) params.append('sortDirection', filter.sortDirection);

    const response = await axiosInstance.get<ProductListResponse>(
      `${PRODUCTS_API_BASE}?${params.toString()}`
    );
    return response.data;
  },

  /**
   * Получить продукт по ID
   */
  getProductById: async (id: number): Promise<Product> => {
    const response = await axiosInstance.get<Product>(`${PRODUCTS_API_BASE}/${id}`);
    return response.data;
  },

  /**
   * Получить популярные продукты
   */
  getPopularProducts: async (): Promise<Product[]> => {
    const response = await axiosInstance.get<Product[]>(`${PRODUCTS_API_BASE}/popular`);
    return response.data;
  },

  /**
   * Получить избранные продукты
   */
  getFeaturedProducts: async (): Promise<Product[]> => {
    const response = await axiosInstance.get<Product[]>(`${PRODUCTS_API_BASE}/featured`);
    return response.data;
  },

  /**
   * Создать новый продукт
   */
  createProduct: async (product: CreateProductRequest): Promise<Product> => {
    const response = await axiosInstance.post<Product>(PRODUCTS_API_BASE, product);
    return response.data;
  },

  /**
   * Обновить продукт
   */
  updateProduct: async (id: number, product: CreateProductRequest): Promise<Product> => {
    const response = await axiosInstance.put<Product>(`${PRODUCTS_API_BASE}/${id}`, product);
    return response.data;
  },

  /**
   * Удалить продукт
   */
  deleteProduct: async (id: number): Promise<void> => {
    await axiosInstance.delete(`${PRODUCTS_API_BASE}/${id}`);
  },

  /**
   * Увеличить счетчик просмотров
   */
  incrementViewCount: async (id: number): Promise<Product> => {
    const response = await axiosInstance.post<Product>(`${PRODUCTS_API_BASE}/${id}/view`);
    return response.data;
  },
};

