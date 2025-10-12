import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../api/auth.api';
import { companiesAPI } from '../api/companies.api';
import { 
  Building2, 
  CheckCircle2,
  TrendingUp,
  Shield,
  Package,
  BarChart3,
  Users,
  DollarSign,
  Clock,
  Award,
  ChevronRight,
  AlertCircle,
  FileText,
  MapPin,
  Phone as PhoneIcon,
  Mail,
  Globe,
  Search,
  Send,
  Building,
  UserPlus
} from 'lucide-react';
import { Header, Footer } from '../components/layout';
import type { CompanySearchResult } from '../types/auth.types';

interface BecomeSellerFormData {
  isLegalEntity: boolean;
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
  agreeToTerms: boolean;
}

interface JoinRequestFormData {
  message: string;
}

type Mode = 'create' | 'join';

const BecomeSellerPage = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [mode, setMode] = useState<Mode>('create');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Для режима создания
  const { register: registerCreate, handleSubmit: handleSubmitCreate, formState: { errors: errorsCreate } } = useForm<BecomeSellerFormData>({
    defaultValues: {
      isLegalEntity: false,
      agreeToTerms: false,
    }
  });

  // Для режима присоединения
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CompanySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<CompanySearchResult | null>(null);
  const { register: registerJoin, handleSubmit: handleSubmitJoin } = useForm<JoinRequestFormData>();

  const onSubmitCreate = async (data: BecomeSellerFormData) => {
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const updatedUser = await authAPI.becomeSeller({
        isLegalEntity: data.isLegalEntity,
        legalName: data.legalName,
        inn: data.inn,
        kpp: data.kpp,
        ogrn: data.ogrn,
        legalAddress: data.legalAddress,
        actualAddress: data.actualAddress,
        phone: data.phone,
        email: data.email,
        website: data.website,
        description: data.description,
      });

      updateUser(updatedUser);
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Ошибка при регистрации компании:', error);
      setErrorMessage(error.response?.data?.message || 'Произошла ошибка. Проверьте правильность данных и попробуйте снова.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setErrorMessage('Введите ИНН или название компании');
      return;
    }

    setIsSearching(true);
    setErrorMessage('');

    try {
      const results = await companiesAPI.searchCompanies(searchQuery);
      setSearchResults(results);
      
      if (results.length === 0) {
        setErrorMessage('Компании не найдены. Проверьте ИНН или название.');
      }
    } catch (error) {
      console.error('Ошибка поиска:', error);
      setErrorMessage('Ошибка при поиске компаний');
    } finally {
      setIsSearching(false);
    }
  };

  const onSubmitJoinRequest = async (data: JoinRequestFormData) => {
    if (!selectedCompany) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await companiesAPI.joinCompany(selectedCompany.id, data.message);
      
      // Показываем успех и перенаправляем
      alert('Запрос на присоединение отправлен! Ожидайте подтверждения от администратора компании.');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Ошибка отправки запроса:', error);
      setErrorMessage(error.response?.data?.message || 'Ошибка при отправке запроса');
    } finally {
      setIsSubmitting(false);
    }
  };

  const benefits = [
    {
      icon: Package,
      title: 'Прямой доступ к B2B клиентам',
      description: 'Продавайте напрямую строительным компаниям без посредников'
    },
    {
      icon: Users,
      title: 'Автоматизация продаж',
      description: 'Онлайн-заказы без менеджеров и долгих согласований'
    },
    {
      icon: BarChart3,
      title: 'Прозрачная аналитика',
      description: 'Отслеживайте спрос, конкурентов и популярность позиций'
    },
    {
      icon: DollarSign,
      title: 'Быстрые сделки',
      description: 'Моментальная обработка заказов и оплата между юр.лицами'
    },
    {
      icon: Shield,
      title: 'Юридическая защита',
      description: 'Договоры, безопасные платежи и защита интересов B2B'
    },
    {
      icon: Clock,
      title: 'Экономия времени',
      description: 'Каталог работает 24/7, клиенты заказывают сами'
    }
  ];

  const steps = mode === 'create' ? [
    'Подтвердите статус юридического лица',
    'Укажите данные вашей компании',
    'Примите условия B2B соглашения',
    'Начните размещать технику'
  ] : [
    'Найдите компанию по ИНН или названию',
    'Выберите нужную компанию из списка',
    'Отправьте запрос администратору',
    'Ожидайте подтверждения'
  ];

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-full mb-6">
              <Award className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-700">B2B маркетплейс строительной техники</span>
            </div>
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Станьте поставщиком техники
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {mode === 'create' 
                ? 'Подключите свою компанию к B2B-платформе и продавайте строительную технику напрямую другим организациям'
                : 'Присоединитесь к существующей компании на платформе в качестве сотрудника'}
            </p>
          </motion.div>

          {/* Mode Selector */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex justify-center mb-12"
          >
            <div className="inline-flex bg-white rounded-2xl p-2 shadow-lg">
              <button
                onClick={() => {
                  setMode('create');
                  setErrorMessage('');
                  setSearchResults([]);
                  setSelectedCompany(null);
                }}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  mode === 'create'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Building className="w-5 h-5" />
                Создать компанию
              </button>
              <button
                onClick={() => {
                  setMode('join');
                  setErrorMessage('');
                }}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  mode === 'join'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <UserPlus className="w-5 h-5" />
                Присоединиться к компании
              </button>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {mode === 'create' ? (
              <motion.div
                key="create"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Left Column - Benefits */}
                <div className="space-y-6">
                  {/* Benefits Grid */}
                  <div className="bg-white rounded-2xl p-8 shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                      Почему выбирают нашу платформу
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {benefits.map((benefit, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                          className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 hover:shadow-md transition-all"
                        >
                          <div className="p-2 rounded-lg bg-purple-100">
                            <benefit.icon className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-1">{benefit.title}</h3>
                            <p className="text-sm text-gray-600">{benefit.description}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-8 shadow-lg text-white">
                    <h3 className="text-2xl font-bold mb-6">Как подключиться к платформе?</h3>
                    <div className="space-y-4">
                      {steps.map((step, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-white/90">{step}</span>
                            <ChevronRight className="w-5 h-5 text-white/70" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column - Create Company Form */}
                <div className="bg-white rounded-2xl p-8 shadow-lg">
                  <div className="flex items-center gap-3 mb-6">
                    <Building2 className="w-8 h-8 text-purple-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Подключение компании</h2>
                  </div>

                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
                    >
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{errorMessage}</p>
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmitCreate(onSubmitCreate)} className="space-y-6">
                    {/* Legal Entity Checkbox */}
                    <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-purple-200">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...registerCreate('isLegalEntity', {
                            required: 'Необходимо подтвердить статус юридического лица'
                          })}
                          className="mt-1 w-5 h-5 text-purple-600 bg-white border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
                        />
                        <div>
                          <span className="font-semibold text-gray-900 block mb-1">
                            Я представляю юридическое лицо или ИП
                          </span>
                          <span className="text-sm text-gray-600">
                            Платформа работает только с организациями. Для работы необходима регистрация как юр.лицо или ИП
                          </span>
                        </div>
                      </label>
                      {errorsCreate.isLegalEntity && (
                        <p className="text-sm text-red-500 mt-2">{errorsCreate.isLegalEntity.message}</p>
                      )}
                    </div>

                    {/* Legal Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Название компании <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          {...registerCreate('legalName', {
                            required: 'Укажите название вашей компании'
                          })}
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          placeholder="Например: ООО СтройТехСнаб"
                        />
                      </div>
                      {errorsCreate.legalName && (
                        <p className="text-sm text-red-500 mt-2">{errorsCreate.legalName.message}</p>
                      )}
                    </div>

                    {/* INN and KPP */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          ИНН <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          {...registerCreate('inn', {
                            required: 'ИНН обязателен для заполнения',
                            pattern: {
                              value: /^\d{10}$|^\d{12}$/,
                              message: 'ИНН должен содержать 10 или 12 цифр'
                            }
                          })}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          placeholder="1234567890"
                          maxLength={12}
                        />
                        {errorsCreate.inn && (
                          <p className="text-sm text-red-500 mt-2">{errorsCreate.inn.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          КПП (для ООО)
                        </label>
                        <input
                          type="text"
                          {...registerCreate('kpp', {
                            pattern: {
                              value: /^\d{9}$/,
                              message: 'КПП должен содержать 9 цифр'
                            }
                          })}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          placeholder="123456789"
                          maxLength={9}
                        />
                        {errorsCreate.kpp && (
                          <p className="text-sm text-red-500 mt-2">{errorsCreate.kpp.message}</p>
                        )}
                      </div>
                    </div>

                    {/* OGRN */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ОГРН/ОГРНИП
                      </label>
                      <input
                        type="text"
                        {...registerCreate('ogrn')}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        placeholder="1234567890123"
                        maxLength={15}
                      />
                    </div>

                    {/* Addresses */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Юридический адрес
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          {...registerCreate('legalAddress')}
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          placeholder="г. Москва, ул. Примерная, д. 1"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Фактический адрес
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          {...registerCreate('actualAddress')}
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          placeholder="г. Москва, ул. Фактическая, д. 2"
                        />
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Телефон компании
                        </label>
                        <div className="relative">
                          <PhoneIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                          <input
                            type="tel"
                            {...registerCreate('phone')}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                            placeholder="+7 (999) 123-45-67"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email компании
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                          <input
                            type="email"
                            {...registerCreate('email')}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                            placeholder="info@company.ru"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Website */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Веб-сайт компании
                      </label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                          type="url"
                          {...registerCreate('website')}
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          placeholder="https://company.ru"
                        />
                      </div>
                    </div>

                    {/* Business Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ассортимент техники (необязательно)
                      </label>
                      <textarea
                        {...registerCreate('description')}
                        rows={4}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                        placeholder="Например: Экскаваторы, бульдозеры, погрузчики. Широкий выбор навесного оборудования для спецтехники..."
                      />
                    </div>

                    {/* Terms Agreement */}
                    <div>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...registerCreate('agreeToTerms', {
                            required: 'Необходимо согласиться с условиями'
                          })}
                          className="mt-1 w-5 h-5 text-purple-600 bg-white border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
                        />
                        <span className="text-sm text-gray-600">
                          Я согласен с{' '}
                          <a href="#" className="text-purple-600 hover:text-purple-700 font-medium">
                            договором оферты B2B
                          </a>{' '}
                          и{' '}
                          <a href="#" className="text-purple-600 hover:text-purple-700 font-medium">
                            правилами работы на платформе
                          </a>
                        </span>
                      </label>
                      {errorsCreate.agreeToTerms && (
                        <p className="text-sm text-red-500 mt-2">{errorsCreate.agreeToTerms.message}</p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Обработка...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5" />
                          Подключить компанию
                        </>
                      )}
                    </motion.button>

                    {/* Info Box */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm text-blue-900 font-medium mb-1">
                            Безопасность B2B-сделок
                          </p>
                          <p className="text-sm text-blue-700">
                            Юридическая защита, прозрачные договоры и безопасные платежи между компаниями
                          </p>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="join"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Left Column - Info */}
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl p-8 shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <UserPlus className="w-6 h-6 text-purple-600" />
                      Присоединение к компании
                    </h2>
                    <div className="space-y-4 text-gray-600">
                      <p>
                        Если ваша компания уже зарегистрирована на платформе, вы можете отправить запрос на присоединение.
                      </p>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-gray-900">Найдите компанию</p>
                            <p className="text-sm">Используйте ИНН или название для поиска</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-gray-900">Отправьте запрос</p>
                            <p className="text-sm">Администратор компании рассмотрит вашу заявку</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-gray-900">Начните работать</p>
                            <p className="text-sm">После одобрения получите доступ к функциям поставщика</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-8 shadow-lg text-white">
                    <h3 className="text-2xl font-bold mb-6">Как это работает?</h3>
                    <div className="space-y-4">
                      {steps.map((step, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-white/90">{step}</span>
                            <ChevronRight className="w-5 h-5 text-white/70" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column - Search & Join */}
                <div className="bg-white rounded-2xl p-8 shadow-lg">
                  <div className="flex items-center gap-3 mb-6">
                    <Search className="w-8 h-8 text-purple-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Поиск компании</h2>
                  </div>

                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
                    >
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{errorMessage}</p>
                    </motion.div>
                  )}

                  {/* Search Input */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ИНН или название компании
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        placeholder="Например: 1234567890 или ООО СтройТех"
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSearch}
                        disabled={isSearching}
                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2"
                      >
                        {isSearching ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Search className="w-5 h-5" />
                        )}
                      </motion.button>
                    </div>
                  </div>

                  {/* Search Results */}
                  {searchResults.length > 0 && !selectedCompany && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3 mb-6"
                    >
                      <p className="text-sm font-medium text-gray-700">Найдено компаний: {searchResults.length}</p>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {searchResults.map((company) => (
                          <motion.div
                            key={company.id}
                            className="p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 transition-all cursor-pointer"
                            onClick={() => setSelectedCompany(company)}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-bold text-gray-900">{company.legalName}</h3>
                                  {company.isVerified && (
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                  )}
                                </div>
                                <p className="text-sm text-gray-600">ИНН: {company.inn}</p>
                                {company.city && (
                                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                    <MapPin className="w-3 h-3" />
                                    {company.city}
                                  </p>
                                )}
                                <p className="text-xs text-gray-400 mt-2">
                                  Сотрудников: {company.membersCount}
                                </p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Join Request Form */}
                  {selectedCompany && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-gray-900">{selectedCompany.legalName}</h3>
                          <button
                            onClick={() => setSelectedCompany(null)}
                            className="text-sm text-purple-600 hover:text-purple-700"
                          >
                            Изменить
                          </button>
                        </div>
                        <p className="text-sm text-gray-600">ИНН: {selectedCompany.inn}</p>
                      </div>

                      <form onSubmit={handleSubmitJoin(onSubmitJoinRequest)} className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Сообщение администратору (необязательно)
                          </label>
                          <textarea
                            {...registerJoin('message')}
                            rows={4}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                            placeholder="Расскажите, почему вы хотите присоединиться к этой компании..."
                          />
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              Отправка...
                            </>
                          ) : (
                            <>
                              <Send className="w-5 h-5" />
                              Отправить запрос
                            </>
                          )}
                        </motion.button>

                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                          <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm text-blue-900 font-medium mb-1">
                                Запрос на рассмотрении
                              </p>
                              <p className="text-sm text-blue-700">
                                Администратор компании получит ваш запрос и примет решение о присоединении
                              </p>
                            </div>
                          </div>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default BecomeSellerPage;