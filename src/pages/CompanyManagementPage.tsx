import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../hooks/useUser';
import { companiesAPI } from '../api/companies.api';
import { productsApi } from '../api/products.api';
import { ordersApi } from '../api/orders.api';
import { Header, Footer } from '../components/layout';
import ChangeRoleModal from '../components/common/ChangeRoleModal';
import AddProductModal from '../components/company/AddProductModal';
import UpdateOrderStatusModal from '../components/company/UpdateOrderStatusModal';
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
  User as UserIcon,
  Package,
  Plus,
  Edit,
  Eye,
  ShoppingBag,
  Settings
} from 'lucide-react';
import type { CompanyMember, CompanyJoinRequestResponse, UserCompanyInfo, CompanyRole } from '../types/auth.types';
import type { Product, CreateProductRequest } from '../types/product.types';
import type { Order } from '../types/order.types';

type Tab = 'members' | 'requests' | 'products' | 'orders';

const CompanyManagementPage = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();
  const { user } = useUser();
  
  const [activeTab, setActiveTab] = useState<Tab>('members');
  const [members, setMembers] = useState<CompanyMember[]>([]);
  const [requests, setRequests] = useState<CompanyJoinRequestResponse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentCompany, setCurrentCompany] = useState<UserCompanyInfo | null>(null);
  const [userRole, setUserRole] = useState<CompanyRole | null>(null);
  
  // Modal state
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CompanyMember | null>(null);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isOrderStatusModalOpen, setIsOrderStatusModalOpen] = useState(false);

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
      const numericCompanyId = parseInt(companyId);
      
      const [membersData, requestsData, productsData, ordersData] = await Promise.all([
        companiesAPI.getCompanyMembers(companyId),
        companiesAPI.getJoinRequests(companyId),
        productsApi.getAllProducts({ companyId: numericCompanyId, size: 100 }),
        ordersApi.getOrdersByCompany(companyId).catch(() => [])
      ]);
      
      setMembers(membersData);
      setRequests(requestsData);
      setProducts(productsData.products);
      setOrders(ordersData);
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

  const handleAddProduct = async (productData: CreateProductRequest) => {
    try {
      await productsApi.createProduct(productData);
      
      // Обновить список товаров
      await loadData();
      
      alert('Товар успешно добавлен!');
    } catch (err: any) {
      console.error('Ошибка создания товара:', err);
      throw err;
    }
  };

  const handleDeleteProduct = async (productId: number, productName: string) => {
    const confirmed = window.confirm(`Вы уверены, что хотите удалить "${productName}"?`);
    if (!confirmed) return;

    try {
      await productsApi.deleteProduct(productId);
      
      // Обновить список товаров
      setProducts(products.filter(p => p.id !== productId));
      
      alert('Товар удален');
    } catch (err: any) {
      console.error('Ошибка удаления товара:', err);
      alert(err.message || 'Ошибка при удалении товара');
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, currentStatus: string, orderNumber: string) => {
    const statusOptions = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    const statusNames = {
      PENDING: 'Ожидает обработки',
      CONFIRMED: 'Подтвержден',
      PROCESSING: 'В обработке',
      SHIPPED: 'Отправлен',
      DELIVERED: 'Доставлен',
      CANCELLED: 'Отменен'
    };

    // Создаем опции для выбора (исключаем текущий статус)
    const availableStatuses = statusOptions.filter(s => s !== currentStatus);
    
    const message = `Изменить статус заказа ${orderNumber}\n\nТекущий статус: ${statusNames[currentStatus as keyof typeof statusNames]}\n\nВыберите новый статус:\n${availableStatuses.map((s, i) => `${i + 1}. ${statusNames[s as keyof typeof statusNames]}`).join('\n')}`;
    
    const choice = prompt(message + '\n\nВведите номер (1-' + availableStatuses.length + '):');
    
    if (!choice) return;
    
    const index = parseInt(choice) - 1;
    if (index < 0 || index >= availableStatuses.length) {
      alert('Неверный выбор');
      return;
    }
    
    const newStatus = availableStatuses[index];
    
    try {
      await ordersApi.updateOrderStatus(orderId, newStatus);
      
      // Обновить список заказов
      await loadData();
      
      alert(`Статус заказа ${orderNumber} изменен на "${statusNames[newStatus as keyof typeof statusNames]}"`);
    } catch (err: any) {
      console.error('Ошибка изменения статуса:', err);
      alert(err.message || 'Ошибка при изменении статуса заказа');
    }
  };
  
  // Новая функция для открытия модального окна изменения статуса
  const handleUpdateOrderStatusModal = async (orderId: number, newStatus: string) => {
    try {
      await ordersApi.updateOrderStatus(orderId, newStatus);
      await loadData();
    } catch (err: any) {
      console.error('Ошибка обновления статуса заказа:', err);
      throw err;
    }
  };
  
  const openOrderStatusModal = (order: Order) => {
    setSelectedOrder(order);
    setIsOrderStatusModalOpen(true);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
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

  const getDefaultImage = () => {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QndC10YIg0YTQvtGC0L48L3RleHQ+PC9zdmc+';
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

              <button
                onClick={() => setActiveTab('products')}
                className={`pb-4 px-2 font-semibold transition-all relative ${
                  activeTab === 'products'
                    ? 'text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Товары ({products.length})
                </div>
                {activeTab === 'products' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"
                  />
                )}
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className={`pb-4 px-2 font-semibold transition-all relative ${
                  activeTab === 'orders'
                    ? 'text-purple-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  Заказы ({orders.length})
                  {orders.filter(o => o.status === 'PENDING').length > 0 && (
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-orange-500 rounded-full">
                      {orders.filter(o => o.status === 'PENDING').length}
                    </span>
                  )}
                </div>
                {activeTab === 'orders' && (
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

          {/* Products Tab */}
          {activeTab === 'products' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Add Product Button */}
              <div className="mb-6">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsAddProductModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Добавить товар
                </motion.button>
              </div>

              {/* Products Grid */}
              {products.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">У вас пока нет товаров</p>
                  <button
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Добавить первый товар
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all"
                    >
                      {/* Image */}
                      <div className="relative h-48 bg-gray-100">
                        {product.imageUrls && product.imageUrls.length > 0 ? (
                          <img
                            src={product.imageUrls[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QndC10YIg0YTQvtGC0L48L3RleHQ+PC9zdmc+';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-16 h-16 text-gray-300" />
                          </div>
                        )}
                        {product.isFeatured && (
                          <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-semibold px-2 py-1 rounded">
                            Рекомендуем
                          </div>
                        )}
                        {!product.inStock && (
                          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
                            Нет в наличии
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <div className="text-xs text-orange-600 font-medium mb-1">
                          {product.categoryDisplayName}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="text-2xl font-bold text-gray-900 mb-3">
                          {formatPrice(product.price)}
                        </div>

                        {/* Stats */}
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {product.viewCount}
                          </div>
                          <div className="text-xs">
                            {product.conditionDisplayName}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/marketplace/${product.id}`)}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-sm font-medium"
                          >
                            <Eye className="w-4 h-4" />
                            Просмотр
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                            className="flex items-center justify-center px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
                  <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Пока нет заказов</p>
                </div>
              ) : (
                orders.map((order, index) => {
                  const statusConfig = {
                    PENDING: { text: 'Ожидает обработки', color: 'yellow', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' },
                    CONFIRMED: { text: 'Подтвержден', color: 'blue', bgColor: 'bg-blue-100', textColor: 'text-blue-700' },
                    PROCESSING: { text: 'В обработке', color: 'indigo', bgColor: 'bg-indigo-100', textColor: 'text-indigo-700' },
                    SHIPPED: { text: 'Отправлен', color: 'purple', bgColor: 'bg-purple-100', textColor: 'text-purple-700' },
                    DELIVERED: { text: 'Доставлен', color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-700' },
                    CANCELLED: { text: 'Отменен', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-700' }
                  };

                  const status = statusConfig[order.status] || statusConfig.PENDING;

                  return (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">Заказ #{order.orderNumber}</h3>
                            <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${status.bgColor} ${status.textColor}`}>
                              {status.text}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center gap-2">
                              <UserIcon className="w-4 h-4 text-gray-400" />
                              {order.userFullName || 'Покупатель'} ({order.userEmail})
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              {formatDate(order.createdAt)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 mb-1">Сумма заказа</div>
                          <div className="text-2xl font-bold text-orange-600">
                            {formatPrice(order.totalAmount)}
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="border-t border-gray-200 pt-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3">Товары:</h4>
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3 flex-1">
                                {item.productImageUrl && (
                                  <img
                                    src={item.productImageUrl}
                                    alt={item.productName}
                                    className="w-12 h-12 object-cover rounded"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.src = getDefaultImage();
                                    }}
                                  />
                                )}
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900">{item.productName}</div>
                                  <div className="text-sm text-gray-500">
                                    {item.quantity} шт. × {formatPrice(item.priceAtPurchase)}
                                  </div>
                                </div>
                              </div>
                              <div className="font-semibold text-gray-900">
                                {formatPrice(item.totalPrice)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.notes && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm text-blue-800"><strong>Примечание:</strong> {order.notes}</p>
                        </div>
                      )}

                      {/* Кнопка изменения статуса */}
                      {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                        <div className="mt-4 flex gap-2">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => openOrderStatusModal(order)}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                          >
                            <Settings className="w-4 h-4" />
                            Изменить статус
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  );
                })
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

      {/* Add Product Modal */}
      {companyId && currentCompany && (
        <AddProductModal
          isOpen={isAddProductModalOpen}
          onClose={() => setIsAddProductModalOpen(false)}
          onSubmit={handleAddProduct}
          companyId={parseInt(companyId)}
          companyName={currentCompany.legalName}
          companyInn={currentCompany.inn}
          companyIsVerified={currentCompany.isVerified}
        />
      )}
      
      {/* Update Order Status Modal */}
      {selectedOrder && (
        <UpdateOrderStatusModal
          isOpen={isOrderStatusModalOpen}
          onClose={() => {
            setIsOrderStatusModalOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
          onUpdate={handleUpdateOrderStatusModal}
        />
      )}
      
      <Footer />
    </>
  );
};

export default CompanyManagementPage;
