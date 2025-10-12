// Типы для работы с авторизацией и регистрацией

export enum UserRole {
  USER = 'USER',
  SELLER = 'SELLER',
  ADMIN = 'ADMIN'
}

export enum CompanyRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  EMPLOYEE = 'EMPLOYEE'
}

export enum JoinRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface UserCompanyInfo {
  companyId: string;
  legalName: string;
  inn: string;
  role: CompanyRole;
  isVerified: boolean;
}

export interface CompanyInfo {
  id: string;
  legalName: string;
  inn: string;
  kpp?: string;
  ogrn?: string;
  legalAddress?: string;
  actualAddress?: string;
  phone?: string;
  email?: string;
  website?: string;
  description?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface CompanySearchResult {
  id: string;
  legalName: string;
  inn: string;
  city?: string;
  isVerified: boolean;
  membersCount: number;
}

export interface CompanyMember {
  id: string;
  userId: string;
  userFullName: string;
  userEmail: string;
  role: CompanyRole;
  joinedAt: string;
}

export interface JoinRequest {
  id: string;
  userId: string;
  userFullName: string;
  userEmail: string;
  companyId: string;
  companyName: string;
  status: JoinRequestStatus;
  message?: string;
  createdAt: string;
  processedAt?: string;
  processedByName?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  companyName: string; // Deprecated
  phone: string;
  city: string;
  createdAt: string;
  isActive: boolean;
  role: UserRole;
  companies: UserCompanyInfo[]; // Список компаний пользователя с ролями
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  companyName: string;
  phone: string;
  city: string;
  userType: UserRole;
}

export interface LoginResponse {
  token: string;
  type: string;
  refreshToken: string;
  user: UserProfile;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ErrorResponse {
  message: string;
  status: number;
  timestamp: string;
  errors?: Record<string, string>;
}


