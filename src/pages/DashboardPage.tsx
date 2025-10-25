import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../hooks/useUser';
import { ordersApi } from '../api/orders.api';
import { Header, Footer } from '../components/layout';
import {
  Building,
  Phone,
  MapPin,
  Calendar,
  ShoppingCart,
  Package,
  TrendingUp,
  Settings,
  LogOut,
  Shield,
  BarChart3,
  ShoppingBag,
  Truck,
  MessageSquare,
  Bell,
  CheckCircle2,
  ChevronRight,
  Crown,
  User as UserIcon,
  Clock,
  XCircle,
  Filter
} from 'lucide-react';
import { UserRole } from '../types/auth.types';
import type { Order } from '../types/order.types';
import { useState, useEffect } from 'react';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { user, isLoading: userLoading, error: userError } = useUser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const location = useLocation();

  useEffect(() => {
    if (user) {
      loadOrders();
      
      if (location.state?.orderCreated) {
        window.history.replaceState({}, document.title);
      }
    }
  }, [user, location.state]);

  const loadOrders = async () => {
    try {
      setOrdersLoading(true);
      const myOrders = await ordersApi.getMyOrders();
      setOrders(myOrders);
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    }
  };

  const handleBecomeSeller = () => {
    navigate('/become-seller');
  };

  const isSeller = user?.role === UserRole.SELLER;

  // Показываем загрузку, если данные пользователя еще загружаются
  if (userLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Загрузка данных пользователя...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // Показываем ошибку, если не удалось загрузить данные пользователя
  if (userError) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚠️</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ошибка загрузки</h2>
              <p className="text-gray-600 mb-6">{userError}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold"
              >
                Попробовать снова
              </motion.button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // Статистика для покупателя
  const ordersInProgress = orders.filter(o => ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status)).length;
  const ordersDelivered = orders.filter(o => o.status === 'DELIVERED').length;
  
  const buyerStats = [
    { icon: ShoppingBag, label: 'Заказов техники', value: orders.length.toString(), color: 'blue' },
    { icon: Package, label: 'В обработке', value: ordersInProgress.toString(), color: 'yellow' },
    { icon: Truck, label: 'Получено', value: ordersDelivered.toString(), color: 'green' },
    { icon: MessageSquare, label: 'Запросов', value: '0', color: 'purple' }
  ];

  // Статистика для продавца
  const sellerStats = [
    { icon: Package, label: 'Позиций в каталоге', value: '0', color: 'blue' },
    { icon: ShoppingCart, label: 'Сделок', value: '0', color: 'green' },
    { icon: TrendingUp, label: 'Оборот', value: '0 ₽', color: 'purple' },
    { icon: BarChart3, label: 'Просмотров', value: '0', color: 'yellow' }
  ];

  const stats = isSeller ? sellerStats : buyerStats;

  const quickActions = isSeller ? [
    { icon: Package, label: 'Добавить технику', href: '#', color: 'blue' },
    { icon: BarChart3, label: 'Аналитика продаж', href: '#', color: 'green' },
    { icon: MessageSquare, label: 'Запросы от B2B', href: '#', color: 'purple' },
    { icon: Settings, label: 'Настройки', href: '#', color: 'gray' }
  ] : [
    { icon: ShoppingCart, label: 'Каталог техники', href: '#', color: 'blue' },
    { icon: Package, label: 'Заказы компании', href: '#', color: 'green' },
    { icon: MessageSquare, label: 'Связь с продавцами', href: '#', color: 'purple' },
    { icon: Settings, label: 'Настройки', href: '#', color: 'gray' }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Фильтрация заказов
  const filteredOrders = orders.filter(order => {
    // Фильтр по статусу
    if (statusFilter !== 'ALL' && order.status !== statusFilter) {
      return false;
    }

    // Фильтр по дате
    if (dateFilter !== 'ALL') {
      const orderDate = new Date(order.createdAt);
      const now = new Date();
      const dayInMs = 24 * 60 * 60 * 1000;

      switch (dateFilter) {
        case 'TODAY':
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          if (orderDate < today) return false;
          break;
        case 'WEEK':
          const weekAgo = new Date(now.getTime() - 7 * dayInMs);
          if (orderDate < weekAgo) return false;
          break;
        case 'MONTH':
          const monthAgo = new Date(now.getTime() - 30 * dayInMs);
          if (orderDate < monthAgo) return false;
          break;
      }
    }

    return true;
  });

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Добро пожаловать, {user?.fullName?.split(' ')[1] || user?.fullName?.split(' ')[0] || 'Пользователь'}!
                </h1>
                <p className="text-lg text-gray-600">
                  {isSeller ? 'B2B панель управления поставщика' : 'Личный кабинет компании-покупателя'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-3 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Выйти</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Role Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-8"
          >
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
              isSeller 
                ? 'bg-purple-100 border border-purple-300' 
                : 'bg-blue-100 border border-blue-300'
            }`}>
              <Shield className={`w-4 h-4 ${isSeller ? 'text-purple-600' : 'text-blue-600'}`} />
              <span className={`text-sm font-semibold ${isSeller ? 'text-purple-700' : 'text-blue-700'}`}>
                {isSeller ? 'Поставщик техники' : 'Компания-покупатель'}
              </span>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-${stat.color}-100`}>
                    <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Profile Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="lg:col-span-2 flex flex-col gap-6"
            >
              {/* Quick Actions */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Быстрые действия</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {quickActions.map((action, index) => (
                    <motion.a
                      key={index}
                      href={action.href}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex flex-col items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all"
                    >
                      <div className={`p-3 rounded-xl bg-${action.color}-100`}>
                        <action.icon className={`w-6 h-6 text-${action.color}-600`} />
                      </div>
                      <span className="text-sm font-medium text-gray-700 text-center">
                        {action.label}
                      </span>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-2xl p-6 shadow-lg flex-1 flex flex-col">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Мои заказы
                    </h2>
                    {orders.length > 0 && (statusFilter !== 'ALL' || dateFilter !== 'ALL') && (
                      <span className="text-sm text-gray-500">
                        Показано: <span className="font-semibold text-purple-600">{filteredOrders.length}</span> из {orders.length}
                      </span>
                    )}
                  </div>
                  
                  {/* Фильтры */}
                  {orders.length > 0 && (
                    <div className="space-y-3">
                      {/* Заголовок фильтров */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-purple-600" />
                          <p className="text-sm font-semibold text-gray-700">Фильтры</p>
                        </div>
                        {(statusFilter !== 'ALL' || dateFilter !== 'ALL') && (
                          <button
                            onClick={() => {
                              setStatusFilter('ALL');
                              setDateFilter('ALL');
                            }}
                            className="text-xs font-medium text-purple-600 hover:text-purple-700 underline"
                          >
                            Сбросить всё
                          </button>
                        )}
                      </div>

                      {/* Фильтр по статусу */}
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Статус</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setStatusFilter('ALL')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'ALL'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Все ({orders.length})
                          </button>
                          <button
                            onClick={() => setStatusFilter('PENDING')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'PENDING'
                                ? 'bg-yellow-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Ожидает ({orders.filter(o => o.status === 'PENDING').length})
                          </button>
                          <button
                            onClick={() => setStatusFilter('CONFIRMED')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'CONFIRMED'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Подтвержден ({orders.filter(o => o.status === 'CONFIRMED').length})
                          </button>
                          <button
                            onClick={() => setStatusFilter('PROCESSING')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'PROCESSING'
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            В обработке ({orders.filter(o => o.status === 'PROCESSING').length})
                          </button>
                          <button
                            onClick={() => setStatusFilter('SHIPPED')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'SHIPPED'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Отправлен ({orders.filter(o => o.status === 'SHIPPED').length})
                          </button>
                          <button
                            onClick={() => setStatusFilter('DELIVERED')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'DELIVERED'
                                ? 'bg-green-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Доставлен ({orders.filter(o => o.status === 'DELIVERED').length})
                          </button>
                          <button
                            onClick={() => setStatusFilter('CANCELLED')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              statusFilter === 'CANCELLED'
                                ? 'bg-red-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Отменен ({orders.filter(o => o.status === 'CANCELLED').length})
                          </button>
                        </div>
                      </div>

                      {/* Фильтр по дате */}
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Период</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setDateFilter('ALL')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              dateFilter === 'ALL'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Все время
                          </button>
                          <button
                            onClick={() => setDateFilter('TODAY')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              dateFilter === 'TODAY'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Сегодня
                          </button>
                          <button
                            onClick={() => setDateFilter('WEEK')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              dateFilter === 'WEEK'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Неделя
                          </button>
                          <button
                            onClick={() => setDateFilter('MONTH')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              dateFilter === 'MONTH'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Месяц
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {ordersLoading ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Загрузка заказов...</p>
                    </div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">У вас пока нет заказов</p>
                      <p className="text-sm text-gray-400 mt-2">
                        Начните заказывать технику из каталога
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/marketplace')}
                        className="mt-4 px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold"
                      >
                        Перейти в каталог
                      </motion.button>
                    </div>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">Заказов не найдено</p>
                      <p className="text-sm text-gray-400 mt-2">
                        Попробуйте изменить фильтры
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setStatusFilter('ALL');
                          setDateFilter('ALL');
                        }}
                        className="mt-4 px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold"
                      >
                        Сбросить фильтры
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto overflow-x-hidden pr-2 max-h-[500px] [&::-webkit-scrollbar]:hidden">
                    {filteredOrders.map((order) => {
                      const statusConfig = {
                        PENDING: { text: 'Ожидает', color: 'yellow', icon: Clock },
                        CONFIRMED: { text: 'Подтвержден', color: 'blue', icon: CheckCircle2 },
                        PROCESSING: { text: 'В обработке', color: 'indigo', icon: Package },
                        SHIPPED: { text: 'Отправлен', color: 'purple', icon: Truck },
                        DELIVERED: { text: 'Доставлен', color: 'green', icon: CheckCircle2 },
                        CANCELLED: { text: 'Отменен', color: 'red', icon: XCircle }
                      };

                      const status = statusConfig[order.status] || statusConfig.PENDING;
                      const StatusIcon = status.icon;

                      return (
                        <motion.div
                          key={order.id}
                          className="p-4 border-2 border-gray-200 rounded-xl hover:border-purple-300 transition-all cursor-pointer"
                          onClick={() => navigate(`/orders/${order.id}`)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-gray-900">Заказ #{order.orderNumber}</p>
                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-${status.color}-100 text-${status.color}-700 text-xs font-semibold`}>
                                  <StatusIcon className="w-3 h-3" />
                                  {status.text}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500">
                                {new Date(order.createdAt).toLocaleDateString('ru-RU', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-gray-900">
                                {new Intl.NumberFormat('ru-RU', {
                                  style: 'currency',
                                  currency: 'RUB',
                                  minimumFractionDigits: 0,
                                }).format(order.totalAmount)}
                              </p>
                              <p className="text-xs text-gray-500">{order.items.length} товаров</p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Right Column - Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="space-y-6"
            >
              {/* Profile Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.fullName?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{user?.fullName}</h3>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Building className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Компания</p>
                      <p className="font-medium text-gray-900">{user?.companyName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Телефон</p>
                      <p className="font-medium text-gray-900">{user?.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Город</p>
                      <p className="font-medium text-gray-900">{user?.city}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Дата регистрации</p>
                      <p className="font-medium text-gray-900">
                        {user?.createdAt ? formatDate(user.createdAt) : 'Не указано'}
                      </p>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Редактировать профиль
                </motion.button>
              </div>

              {/* Companies Card (for sellers) or Upgrade Card (for buyers) */}
              {isSeller ? (
                user?.companies && user.companies.length > 0 ? (
                <div className="bg-white rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-purple-100 to-blue-100">
                      <Building className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {user.companies.length === 1 ? 'Ваша компания' : 'Ваши компании'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {user.companies.length === 1 ? 'B2B поставщик' : `${user.companies.length} компаний`}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {user.companies.map((company, index) => {
                      const canManage = company.role === 'OWNER' || company.role === 'ADMIN' || company.role === 'MANAGER';
                      const roleConfig = {
                        OWNER: { text: 'Владелец', icon: Crown, color: 'purple' },
                        ADMIN: { text: 'Админ', icon: Shield, color: 'blue' },
                        MANAGER: { text: 'Менеджер', icon: Shield, color: 'green' },
                        EMPLOYEE: { text: 'Сотрудник', icon: UserIcon, color: 'gray' }
                      }[company.role];

                      return (
                        <div
                          key={index}
                          className="p-3 border-2 border-gray-200 rounded-xl hover:border-purple-500 transition-all"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-gray-900">{company.legalName}</p>
                                {company.isVerified && (
                                  <CheckCircle2 className="w-3 h-3 text-green-600" />
                                )}
                              </div>
                              {company.inn && (
                                <p className="text-xs text-gray-500">ИНН: {company.inn}</p>
                              )}
                            </div>
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-${roleConfig.color}-100 text-${roleConfig.color}-700 text-xs font-semibold flex-shrink-0`}>
                              <roleConfig.icon className="w-3 h-3" />
                              {roleConfig.text}
                            </div>
                          </div>

                          {canManage && (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => navigate(`/company/${company.companyId}`)}
                              className="w-full mt-2 px-3 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-sm font-semibold hover:shadow-md transition-all flex items-center justify-center gap-2"
                            >
                              Управление компанией
                              <ChevronRight className="w-4 h-4" />
                            </motion.button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Company Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBecomeSeller}
                    className="w-full mt-4 py-3 border-2 border-purple-500 text-purple-600 rounded-xl font-semibold hover:bg-purple-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Building className="w-5 h-5" />
                    Добавить компанию
                  </motion.button>
                </div>
                ) : (
                  <div className="bg-white rounded-2xl p-6 shadow-lg">
                    <div className="text-center">
                      <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Нет компаний</h3>
                      <p className="text-sm text-gray-500 mb-4">
                        У вас пока нет зарегистрированных компаний
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleBecomeSeller}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-md transition-all"
                      >
                        Добавить компанию
                      </motion.button>
                    </div>
                  </div>
                )
              ) : !isSeller ? (
                <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-6 shadow-lg text-white">
                  <TrendingUp className="w-12 h-12 mb-4" />
                  <h3 className="text-xl font-bold mb-2">Станьте поставщиком</h3>
                  <p className="text-sm text-purple-100 mb-4">
                    Подключите вашу компанию к B2B-платформе и продавайте технику напрямую организациям
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBecomeSeller}
                    className="w-full py-3 bg-white text-purple-600 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  >
                    Подключиться
                  </motion.button>
                </div>
              ) : null}

              {/* Support Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Нужна помощь?</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Свяжитесь с нашей службой поддержки
                </p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 border-2 border-blue-500 text-blue-500 rounded-xl font-semibold hover:bg-blue-50 transition-all"
                >
                  Связаться с поддержкой
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default DashboardPage;

