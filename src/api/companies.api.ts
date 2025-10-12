import axiosInstance from './axios.config';
import type { CompanySearchResult, CompanyInfo, JoinRequest, CompanyMember } from '../types/auth.types';

/**
 * API сервис для работы с компаниями
 */
class CompaniesAPI {
  private readonly baseURL = '/api/v1/companies';

  /**
   * Поиск компаний по ИНН или названию
   */
  async searchCompanies(query: string): Promise<CompanySearchResult[]> {
    const response = await axiosInstance.get<CompanySearchResult[]>(
      `${this.baseURL}/search`,
      { params: { query } }
    );
    return response.data;
  }

  /**
   * Отправить запрос на присоединение к компании
   */
  async joinCompany(companyId: string, message?: string): Promise<JoinRequest> {
    const response = await axiosInstance.post<JoinRequest>(
      `${this.baseURL}/join`,
      { companyId, message }
    );
    return response.data;
  }

  /**
   * Получить мои компании
   */
  async getMyCompanies(): Promise<CompanyInfo[]> {
    const response = await axiosInstance.get<CompanyInfo[]>(
      `${this.baseURL}/my`
    );
    return response.data;
  }

  /**
   * Получить запросы на присоединение для компании
   */
  async getJoinRequests(companyId: string): Promise<JoinRequest[]> {
    const response = await axiosInstance.get<JoinRequest[]>(
      `${this.baseURL}/${companyId}/requests`
    );
    return response.data;
  }

  /**
   * Обработать запрос на присоединение (одобрить/отклонить)
   */
  async processJoinRequest(requestId: string, approved: boolean): Promise<JoinRequest> {
    const response = await axiosInstance.post<JoinRequest>(
      `${this.baseURL}/requests/${requestId}/process`,
      { approved }
    );
    return response.data;
  }

  /**
   * Получить членов компании
   */
  async getCompanyMembers(companyId: string): Promise<CompanyMember[]> {
    const response = await axiosInstance.get<CompanyMember[]>(
      `${this.baseURL}/${companyId}/members`
    );
    return response.data;
  }

  /**
   * Удалить члена компании
   */
  async removeMember(companyId: string, memberId: string): Promise<void> {
    await axiosInstance.delete(
      `${this.baseURL}/${companyId}/members/${memberId}`
    );
  }

  /**
   * Изменить роль участника компании
   */
  async updateMemberRole(companyId: string, memberId: string, newRole: string, reason?: string): Promise<CompanyMember> {
    const response = await axiosInstance.put<CompanyMember>(
      `${this.baseURL}/${companyId}/members/${memberId}/role`,
      { newRole, reason }
    );
    return response.data;
  }
}

// Экспортируем единственный экземпляр API
export const companiesAPI = new CompaniesAPI();
