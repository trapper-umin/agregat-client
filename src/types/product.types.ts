export enum ProductCategory {
  EXCAVATORS = 'EXCAVATORS',
  BULLDOZERS = 'BULLDOZERS',
  LOADERS = 'LOADERS',
  GRADERS = 'GRADERS',
  ROLLERS = 'ROLLERS',
  CRANES = 'CRANES',
  CONCRETE_MIXERS = 'CONCRETE_MIXERS',
  DUMP_TRUCKS = 'DUMP_TRUCKS',
  ATTACHMENTS_BUCKETS = 'ATTACHMENTS_BUCKETS',
  ATTACHMENTS_HAMMERS = 'ATTACHMENTS_HAMMERS',
  ATTACHMENTS_RIPPERS = 'ATTACHMENTS_RIPPERS',
  ATTACHMENTS_GRABS = 'ATTACHMENTS_GRABS',
  ATTACHMENTS_AUGERS = 'ATTACHMENTS_AUGERS',
  ATTACHMENTS_OTHER = 'ATTACHMENTS_OTHER',
}

export enum ProductCondition {
  NEW = 'NEW',
  USED_EXCELLENT = 'USED_EXCELLENT',
  USED_GOOD = 'USED_GOOD',
  USED_FAIR = 'USED_FAIR',
  REFURBISHED = 'REFURBISHED',
}

export interface Product {
  id: string; // UUID товара
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  categoryDisplayName: string;
  condition: ProductCondition;
  conditionDisplayName: string;
  companyId: string; // UUID компании
  companyName?: string;
  companyInn?: string;
  companyIsVerified?: boolean;
  manufacturer?: string;
  modelNumber?: string;
  yearManufactured?: number;
  hoursUsed?: number;
  location?: string;
  inStock: boolean;
  stockQuantity?: number;
  imageUrls: string[];
  weightKg?: number;
  specifications?: Record<string, string>;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponse {
  products: Product[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface ProductFilterRequest {
  search?: string;
  category?: ProductCategory;
  condition?: ProductCondition;
  minPrice?: number;
  maxPrice?: number;
  companyId?: string; // UUID компании
  inStock?: boolean;
  location?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  companyId: string; // UUID компании
  companyName?: string;
  companyInn?: string;
  companyIsVerified?: boolean;
  manufacturer?: string;
  modelNumber?: string;
  yearManufactured?: number;
  hoursUsed?: number;
  location?: string;
  inStock?: boolean;
  stockQuantity?: number;
  imageUrls?: string[];
  weightKg?: number;
  specifications?: Record<string, string>;
  isFeatured?: boolean;
}

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  [ProductCategory.EXCAVATORS]: 'Экскаваторы',
  [ProductCategory.BULLDOZERS]: 'Бульдозеры',
  [ProductCategory.LOADERS]: 'Погрузчики',
  [ProductCategory.GRADERS]: 'Грейдеры',
  [ProductCategory.ROLLERS]: 'Катки',
  [ProductCategory.CRANES]: 'Краны',
  [ProductCategory.CONCRETE_MIXERS]: 'Бетономешалки',
  [ProductCategory.DUMP_TRUCKS]: 'Самосвалы',
  [ProductCategory.ATTACHMENTS_BUCKETS]: 'Ковши',
  [ProductCategory.ATTACHMENTS_HAMMERS]: 'Гидромолоты',
  [ProductCategory.ATTACHMENTS_RIPPERS]: 'Рыхлители',
  [ProductCategory.ATTACHMENTS_GRABS]: 'Грейферы',
  [ProductCategory.ATTACHMENTS_AUGERS]: 'Буры',
  [ProductCategory.ATTACHMENTS_OTHER]: 'Другое навесное оборудование',
};

export const PRODUCT_CONDITION_LABELS: Record<ProductCondition, string> = {
  [ProductCondition.NEW]: 'Новое',
  [ProductCondition.USED_EXCELLENT]: 'Б/У в отличном состоянии',
  [ProductCondition.USED_GOOD]: 'Б/У в хорошем состоянии',
  [ProductCondition.USED_FAIR]: 'Б/У требует незначительного ремонта',
  [ProductCondition.REFURBISHED]: 'Восстановленное',
};


