import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../hooks/useUser';
import { companiesAPI } from '../api/companies.api';
import { Header, Footer } from '../components/layout';
import ChangeRoleModal from '../components/common/ChangeRoleModal';
import {
  Building,
  Users,
  UserPlus,
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  AlertCircle,
  Mail,
  Calendar,
  ArrowLeft,
  Crown,
  User as UserIcon
} from 'lucide-react';
import type { CompanyMember, CompanyJoinRequestResponse, UserCompanyInfo, CompanyRole } from '../types/auth.types';

type Tab = 'members' | 'requests';

const CompanyManagementPage = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();
  const { user } = useUser();
  
  const [activeTab, setActiveTab] = useState<Tab>('members');
  const [members, setMembers] = useState<CompanyMember[]>([]);
  const [requests, setRequests] = useState<CompanyJoinRequestResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentCompany, setCurrentCompany] = useState<UserCompanyInfo | null>(null);
  const [userRole, setUserRole] = useState<CompanyRole | null>(null);
  
  // Modal state
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CompanyMember | null>(null);

  useEffect(() => {
    if (!companyId || !user) return;

    // Найти текущую компанию в списке компаний пользователя
    const company = user.companies?.find(c => c.companyId === companyId);
    if (company) {
      setCurrentCompany(company);
      setUserRole(company.role);

      // Проверить права доступа
      if (company.role !== 'OWNER' && company.role !== 'ADMIN' && company.role !== 'MANAGER') {
        setError('У вас нет прав для управления этой компанией');
        return;
      }
    } else {
      setError('Компания не найдена');
      return;
    }

    loadData();
  }, [companyId, user]);

  const loadData = async () => {
    if (!companyId) return;

    setIsLoading(true);
    setError('');

    try {
      const [membersData, requestsData] = await Promise.all([
        companiesAPI.getCompanyMembers(companyId),
        companiesAPI.getJoinRequests(companyId)
      ]);

      setMembers(membersData);
      setRequests(requestsData);
    } catch (err: any) {
      console.error('Ошибка загрузки данных:', err);
      setError(err.response?.data?.message || 'Ошибка загрузки данных');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveRequest = async (requestId: string) => {
    try {
      await companiesAPI.processJoinRequest(requestId, true);
      
      // Обновить списки
      await loadData();
      
      alert('Запрос одобрен! Пользователь добавлен в компанию.');
    } catch (err: any) {
      console.error('Ошибка одобрения:', err);
      alert(err.response?.data?.message || 'Ошибка при одобрении запроса');
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await companiesAPI.processJoinRequest(requestId, false);
      
      // Обновить список запросов
      setRequests(requests.filter(r => r.id !== requestId));
      
      alert('Запрос отклонен');
    } catch (err: any) {
      console.error('Ошибка отклонения:', err);
      alert(err.response?.data?.message || 'Ошибка при отклонении запроса');
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!companyId) return;

    const confirmed = window.confirm(`Вы уверены, что хотите удалить ${memberName} из компании?`);
    if (!confirmed) return;

    try {
      await companiesAPI.removeMember(companyId, memberId);
      
      // Обновить список членов
      setMembers(members.filter(m => m.id !== memberId));
      
      alert('Сотрудник удален из компании');
    } catch (err: any) {
      console.error('Ошибка удаления:', err);
      alert(err.response?.data?.message || 'Ошибка при удалении сотрудника');
    }
  };

  const handleOpenRoleModal = (member: CompanyMember) => {
    setSelectedMember(member);
    setIsRoleModalOpen(true);
  };

  const handleCloseRoleModal = () => {
    setIsRoleModalOpen(false);
    setSelectedMember(null);
  };

  const handleRoleChange = async (newRole: CompanyRole, reason?: string) => {
    if (!companyId || !selectedMember) return;

    try {
      await companiesAPI.updateMemberRole(companyId, selectedMember.id, newRole, reason);
      
      // Обновить список членов
      await loadData();
      
      // Закрыть модальное окно
      handleCloseRoleModal();
    } catch (err: any) {
      console.error('Ошибка изменения роли:', err);
      throw err; // Перебрасываем ошибку, чтобы модальное окно могло её обработать
    }
  };


  const getRoleBadge = (role: CompanyRole) => {
    const config = {
      OWNER: { text: 'Владелец', color: 'purple', icon: Crown },
      ADMIN: { text: 'Администратор', color: 'blue', icon: Shield },
      MANAGER: { text: 'Менеджер', color: 'green', icon: Shield },
      EMPLOYEE: { text: 'Сотрудник', color: 'gray', icon: UserIcon }
    };

    const { text, color, icon: Icon } = config[role];

    return (
      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-${color}-100 text-${color}-700 text-xs font-semibold`}>
        <Icon className="w-3 h-3" />
        {text}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Загрузка данных...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error && !currentCompany) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ошибка доступа</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold"
              >
                <ArrowLeft className="w-5 h-5" />
                Вернуться в личный кабинет
              </motion.button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Вернуться в личный кабинет
            </button>

            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold text-gray-900">Управление компанией</h1>
                  {userRole && getRoleBadge(userRole)}
                </div>
                <p className="text-lg text-gray-600">{currentCompany?.legalName}</p>
              </div>
            </div>
          </motion.div>

          {/* Company Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg mb-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <Building className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Название</p>
                  <p className="font-medium text-gray-900">{currentCompany?.legalName}</p>
                </div>
              </div>
              
              {currentCompany?.inn && (
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">ИНН</p>
                    <p className="font-medium text-gray-900">{currentCompany.inn}</p>
                  </div>
                </div>
              )}

              {currentCompany?.isVerified !== undefined && (
                <div className="flex items-start gap-3">
                  {currentCompany.isVerified ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-500 mt-1" />
                      <div>
                        <p className="text-sm text-gray-500">Статус</p>
                        <p className="font-medium text-green-700">Верифицирована</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Clock className="w-5 h-5 text-yellow-500 mt-1" />
                      <div>
                        <p className="text-sm text-gray-500">Статус</p>
                        <p className="font-medium text-yellow-700">На модерации</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex gap-4 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('members')}
                className={`pb-4 px-2 font-semibold transition-all relative ${
                  activeTab === 'members'
                    ? 'text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Сотрудники ({members.length})
                </div>
                {activeTab === 'members' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"
                  />
                )}
              </button>

              <button
                onClick={() => setActiveTab('requests')}
                className={`pb-4 px-2 font-semibold transition-all relative ${
                  activeTab === 'requests'
                    ? 'text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Запросы ({requests.length})
                  {requests.length > 0 && (
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                      {requests.length}
                    </span>
                  )}
                </div>
                {activeTab === 'requests' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"
                  />
                )}
              </button>
            </div>
          </motion.div>

          {/* Members Tab */}
          {activeTab === 'members' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              {members.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Нет сотрудников</p>
                </div>
              ) : (
                members.map((member, index) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                          {member.userFullName?.charAt(0) || 'U'}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-bold text-gray-900">{member.userFullName || 'Без имени'}</h3>
                            {getRoleBadge(member.role)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              {member.userEmail || 'Не указан'}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              Присоединился {member.joinedAt ? formatDate(member.joinedAt) : 'Недавно'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons - только если не OWNER */}
                      {member.role !== 'OWNER' && (
                        <div className="ml-4 flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleOpenRoleModal(member)}
                            className="flex items-center gap-2 px-3 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all"
                            title="Изменить роль"
                          >
                            <Shield className="w-4 h-4" />
                            <span className="text-sm font-medium">Изменить роль</span>
                          </motion.button>
                          
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleRemoveMember(member.id, member.userFullName || 'Пользователь')}
                            className="flex items-center gap-2 px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all"
                            title="Удалить из компании"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-sm font-medium">Удалить</span>
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}

          {/* Requests Tab */}
          {activeTab === 'requests' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              {requests.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
                  <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Нет новых запросов на присоединение</p>
                </div>
              ) : (
                requests.map((request, index) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                          {request.userFullName?.charAt(0) || 'U'}
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900 mb-1">{request.userFullName || 'Без имени'}</h3>
                          
                          <div className="space-y-2 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              {request.userEmail || 'Не указан'}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              Отправлен {request.createdAt ? formatDate(request.createdAt) : 'Недавно'}
                            </div>
                          </div>

                          {request.message && (
                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <p className="text-sm text-gray-700">{request.message}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="ml-4 flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleApproveRequest(request.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Одобрить
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleRejectRequest(request.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                        >
                          <XCircle className="w-4 h-4" />
                          Отклонить
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </div>
      </div>
      
      {/* Change Role Modal */}
      {selectedMember && (
        <ChangeRoleModal
          isOpen={isRoleModalOpen}
          onClose={handleCloseRoleModal}
          memberName={selectedMember.userFullName || 'Пользователь'}
          currentRole={selectedMember.role}
          onRoleChange={handleRoleChange}
        />
      )}
      
      <Footer />
    </>
  );
};

export default CompanyManagementPage;
