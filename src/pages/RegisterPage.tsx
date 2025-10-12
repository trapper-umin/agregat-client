import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types/auth.types';
import { 
  Building2, 
  ShoppingCart, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Building, 
  MapPin,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Zap,
  TrendingUp,
  Shield,
  Clock
} from 'lucide-react';
import { Header, Footer } from '../components/layout';

type UserType = 'buyer' | 'seller';

interface RegisterFormData {
  userType: UserType;
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  companyName: string;
  phone: string;
  city: string;
  agreeToTerms: boolean;
}

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuth();
  const [userType, setUserType] = useState<UserType>('buyer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterFormData>({
    defaultValues: {
      userType: 'buyer',
    }
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      // Преобразуем userType в UserRole для бэкенда
      const userRole = data.userType === 'buyer' ? UserRole.USER : UserRole.SELLER;

      await registerUser({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        companyName: data.companyName,
        phone: data.phone,
        city: data.city,
        userType: userRole,
      });

      // Успешная регистрация - перенаправляем в личный кабинет
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Ошибка регистрации:', error);
      setErrorMessage(error.message || 'Произошла ошибка при регистрации. Попробуйте снова.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const userTypes = [
    {
      type: 'buyer' as UserType,
      icon: ShoppingCart,
      title: 'Покупатель',
      description: 'Ищу строительную технику для своей компании',
      benefits: ['Доступ к каталогу', 'Сравнение цен', 'Быстрая покупка']
    },
    {
      type: 'seller' as UserType,
      icon: Building2,
      title: 'Поставщик',
      description: 'Хочу продавать технику и оборудование',
      benefits: ['Размещение товаров', 'Управление заказами', 'Аналитика продаж']
    }
  ];

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-32 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left Side - Registration Form */}
            <div className="lg:col-span-7">
              {/* Page Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-8"
              >
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-blue-500/10 border border-blue-500/20 rounded-full">
              <Zap className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-blue-700 font-medium">Присоединяйтесь к платформе</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Создать аккаунт
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Начните работу на платформе AGREGAT уже сегодня
            </p>

            {/* User Type Selection */}
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Выберите тип аккаунта
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userTypes.map((type) => (
                <motion.button
                  key={type.type}
                  type="button"
                  onClick={() => setUserType(type.type)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left ${
                    userType === type.type
                      ? 'border-blue-500 bg-blue-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {/* Selected indicator */}
                  {userType === type.type && (
                    <motion.div
                      layoutId="selected"
                      className="absolute top-4 right-4"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                    </motion.div>
                  )}

                  <div className={`inline-flex p-3 rounded-xl mb-4 ${
                    userType === type.type
                      ? 'bg-blue-500'
                      : 'bg-gray-100'
                  }`}>
                    <type.icon className={`w-8 h-8 ${
                      userType === type.type ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {type.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {type.description}
                  </p>

                  <ul className="space-y-2">
                    {type.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          userType === type.type ? 'bg-blue-500' : 'bg-gray-400'
                        }`} />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Registration Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white rounded-3xl shadow-xl p-8 lg:p-10"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-500" />
                  Личная информация
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ФИО <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('fullName', { required: 'Обязательное поле' })}
                        type="text"
                        placeholder="Иванов Иван Иванович"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    {errors.fullName && (
                      <p className="mt-1 text-sm text-red-500">{errors.fullName.message}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('email', { 
                          required: 'Обязательное поле',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Неверный формат email'
                          }
                        })}
                        type="email"
                        placeholder="email@company.com"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Телефон <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('phone', { required: 'Обязательное поле' })}
                        type="tel"
                        placeholder="+7 (999) 123-45-67"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>
                    )}
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Город <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('city', { required: 'Обязательное поле' })}
                        type="text"
                        placeholder="Москва"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    {errors.city && (
                      <p className="mt-1 text-sm text-red-500">{errors.city.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Company Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-500" />
                  Информация о компании
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Название компании <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      {...register('companyName', { required: 'Обязательное поле' })}
                      type="text"
                      placeholder="ООО «Строительная компания»"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                  {errors.companyName && (
                    <p className="mt-1 text-sm text-red-500">{errors.companyName.message}</p>
                  )}
                </div>
              </div>

              {/* Password Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-500" />
                  Пароль
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Пароль <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('password', { 
                          required: 'Обязательное поле',
                          minLength: {
                            value: 8,
                            message: 'Минимум 8 символов'
                          }
                        })}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Минимум 8 символов"
                        className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Подтвердите пароль <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('confirmPassword', { 
                          required: 'Обязательное поле',
                          validate: value => value === password || 'Пароли не совпадают'
                        })}
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Повторите пароль"
                        className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Terms Agreement */}
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <input
                  {...register('agreeToTerms', { required: true })}
                  type="checkbox"
                  id="terms"
                  className="mt-1 w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  Я согласен с{' '}
                  <a href="#" className="text-blue-500 hover:text-blue-600 font-medium">
                    условиями использования
                  </a>{' '}
                  и{' '}
                  <a href="#" className="text-blue-500 hover:text-blue-600 font-medium">
                    политикой конфиденциальности
                  </a>
                  <span className="text-red-500"> *</span>
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="text-sm text-red-500">Необходимо согласие с условиями</p>
              )}

              {/* Error Message */}
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-50 border border-red-200 rounded-lg"
                >
                  <p className="text-sm text-red-600">{errorMessage}</p>
                </motion.div>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting || isLoading}
                whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                className={`w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                  isSubmitting || isLoading ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isSubmitting || isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Создание аккаунта...
                  </>
                ) : (
                  <>
                    Создать аккаунт
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>

              {/* Login Link */}
              <p className="text-center text-gray-600">
                Уже есть аккаунт?{' '}
                <Link to="/login" className="text-blue-500 hover:text-blue-600 font-semibold">
                  Войти
                </Link>
              </p>
            </form>
          </motion.div>
            </div>

            {/* Right Side - Benefits */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:block lg:col-span-5"
            >
              <div className="sticky top-32 space-y-8">
                {/* Main Message */}
                <div>
                  <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                    Платформа для роста<br />
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                      вашего бизнеса
                    </span>
                  </h2>
                  <p className="text-lg text-gray-600 leading-relaxed">
                    Присоединяйтесь к тысячам компаний, которые уже используют AGREGAT для покупки и продажи строительной техники
                  </p>
                </div>

                {/* Benefits Cards */}
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                    className="group p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          Увеличение продаж
                        </h3>
                        <p className="text-gray-600">
                          До 50% рост для поставщиков
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 }}
                    className="group p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          Безопасность
                        </h3>
                        <p className="text-gray-600">
                          100% проверенные партнеры
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 }}
                    className="group p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          Экономия времени
                        </h3>
                        <p className="text-gray-600">
                          10x быстрее обработка заказов
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Stats */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  className="grid grid-cols-3 gap-6 p-6 bg-gradient-to-br from-slate-900 to-blue-900 rounded-2xl"
                >
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">
                      5000+
                    </div>
                    <div className="text-sm text-gray-300">
                      Компаний
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">
                      50K+
                    </div>
                    <div className="text-sm text-gray-300">
                      Сделок
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-1">
                      98%
                    </div>
                    <div className="text-sm text-gray-300">
                      Довольных
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default RegisterPage;

