import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap, User, LogOut, LayoutDashboard, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const { getTotalItems } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  
  const cartItemsCount = getTotalItems();

  // Check if we're on the home page
  const isHomePage = location.pathname === '/';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    }
  };

  // Detect scroll and active section
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Detect active section only on home page
      if (isHomePage) {
        const sections = ['features', 'how-it-works', 'benefits', 'contacts'];
        const scrollPosition = window.scrollY + 150; // offset for header

        for (const sectionId of sections) {
          const element = document.getElementById(sectionId);
          if (element) {
            const offsetTop = element.offsetTop;
            const offsetHeight = element.offsetHeight;

            if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
              setActiveSection(sectionId);
              break;
            }
          }
        }
      }
    };

    handleScroll(); // Initial check
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  const navItems = [
    { label: 'Возможности', href: '#features', id: 'features' },
    { label: 'Как работает', href: '#how-it-works', id: 'how-it-works' },
    { label: 'Преимущества', href: '#benefits', id: 'benefits' },
    { label: 'Контакты', href: '#contacts', id: 'contacts' },
  ];

  // Header should be white on non-home pages or when scrolled
  const isHeaderWhite = !isHomePage || isScrolled;

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isHeaderWhite
          ? 'bg-white/95 backdrop-blur-lg shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/">
            <motion.div
              className="flex items-center gap-2 group cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow duration-300">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg blur opacity-0 group-hover:opacity-50 transition-opacity duration-300"
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </div>
            <span className={`text-2xl font-bold transition-colors duration-300 ${
              isHeaderWhite ? 'text-gray-900' : 'text-white'
            }`}>
              AGREGAT
            </span>
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {/* Marketplace link - always visible */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Link
                to="/marketplace"
                className={`font-medium transition-colors duration-300 relative group ${
                  location.pathname === '/marketplace'
                    ? 'text-orange-600'
                    : isHeaderWhite 
                      ? 'text-gray-700' 
                      : 'text-white/90'
                }`}
              >
                Маркетплейс
                <span className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-300 ease-out ${
                  location.pathname === '/marketplace' ? 'w-full' : 'w-0 group-hover:w-full'
                }`} />
              </Link>
            </motion.div>

            {/* Home page navigation items */}
            {isHomePage && navItems.map((item, index) => {
              const isActive = activeSection === item.id;
              return (
                <motion.a
                  key={index}
                  href={item.href}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: (index + 1) * 0.1 }}
                  whileHover={{ y: -2 }}
                  className={`font-medium transition-colors duration-300 relative group ${
                    isActive
                      ? 'text-blue-600'
                      : isHeaderWhite 
                        ? 'text-gray-700' 
                        : 'text-white/90'
                  }`}
                >
                  {item.label}
                  <span className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300 ease-out ${
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`} />
                  <span className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-to-r from-blue-400 to-purple-500 blur-sm transition-all duration-300 ease-out opacity-50 ${
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`} />
                </motion.a>
              );
            })}
          </nav>

          {/* Desktop User Menu or CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {/* Cart Button */}
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/cart')}
              className={`relative p-2.5 rounded-lg transition-all duration-300 ${
                location.pathname === '/cart'
                  ? 'bg-orange-100 text-orange-600'
                  : isHeaderWhite
                    ? 'text-gray-700 hover:bg-gray-100'
                    : 'text-white hover:bg-white/10'
              }`}
            >
              <ShoppingCart className="w-6 h-6" />
              {cartItemsCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
                >
                  {cartItemsCount > 9 ? '9+' : cartItemsCount}
                </motion.span>
              )}
            </motion.button>

            {isAuthenticated ? (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.5 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/dashboard')}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 ${
                  isHeaderWhite
                    ? 'bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                    : 'bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
                <div className="text-left">
                  <div className={`text-sm font-semibold ${isHeaderWhite ? 'text-gray-900' : 'text-white'}`}>
                    {user?.fullName || 'Пользователь'}
                  </div>
                  <div className={`text-xs ${isHeaderWhite ? 'text-gray-500' : 'text-white/70'}`}>
                    {user?.email || ''}
                  </div>
                </div>
              </motion.button>
            ) : (
              <>
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/login')}
                  className={`px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 ${
                    location.pathname === '/login'
                      ? 'bg-gray-900 text-white'
                      : isHeaderWhite
                        ? 'text-gray-700 hover:bg-gray-100'
                        : 'text-white hover:bg-white/10'
                  }`}
                >
                  Войти
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/register')}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Регистрация
                </motion.button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg transition-colors duration-300 ${
              isHeaderWhite
                ? 'text-gray-700 hover:bg-gray-100'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-white border-t border-gray-200 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {/* Mobile Marketplace Link - always visible */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Link
                  to="/marketplace"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`relative block py-3 px-4 font-medium rounded-lg transition-all duration-200 group overflow-hidden ${
                    location.pathname === '/marketplace'
                      ? 'bg-gradient-to-r from-orange-50 to-orange-100 text-orange-600'
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100'
                  }`}
                >
                  <span className="relative z-10">Маркетплейс</span>
                  <span className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-500 to-orange-600 transition-transform duration-300 rounded-l-lg ${
                    location.pathname === '/marketplace' ? 'translate-x-0' : '-translate-x-full group-hover:translate-x-0'
                  }`} />
                </Link>
              </motion.div>

              {/* Mobile Navigation Links - only show on home page */}
              {isHomePage && navItems.map((item, index) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.a
                    key={index}
                    href={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: (index + 1) * 0.1 }}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`relative block py-3 px-4 font-medium rounded-lg transition-all duration-200 group overflow-hidden ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50'
                    }`}
                  >
                    <span className="relative z-10">{item.label}</span>
                    <span className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-600 transition-transform duration-300 rounded-l-lg ${
                      isActive ? 'translate-x-0' : '-translate-x-full group-hover:translate-x-0'
                    }`} />
                  </motion.a>
                );
              })}

              {/* Mobile Cart Button */}
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
                onClick={() => {
                  navigate('/cart');
                  setIsMobileMenuOpen(false);
                }}
                className={`relative w-full flex items-center justify-between py-3 px-4 font-medium rounded-lg transition-all duration-200 ${
                  location.pathname === '/cart'
                    ? 'bg-gradient-to-r from-orange-50 to-orange-100 text-orange-600'
                    : 'text-gray-700 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <ShoppingCart className="w-5 h-5" />
                  Корзина
                </span>
                {cartItemsCount > 0 && (
                  <span className="px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded-full min-w-[1.5rem] text-center">
                    {cartItemsCount}
                  </span>
                )}
              </motion.button>

              {/* Mobile User Menu or CTA Buttons */}
              <div className={`space-y-3 ${isHomePage || cartItemsCount > 0 ? 'pt-4 border-t border-gray-200' : ''}`}>
                {isAuthenticated ? (
                  <>
                    <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {user?.fullName?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{user?.fullName}</p>
                          <p className="text-xs text-gray-600">{user?.email}</p>
                        </div>
                      </div>
                    </div>
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.4 }}
                      onClick={() => {
                        navigate('/dashboard');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 py-3 px-4 font-semibold rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      Личный кабинет
                    </motion.button>
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 }}
                      onClick={() => {
                        navigate('/profile');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 py-3 px-4 font-semibold rounded-lg text-gray-700 border-2 border-gray-300 hover:bg-gray-50"
                    >
                      <User className="w-5 h-5" />
                      Профиль
                    </motion.button>
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.6 }}
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 py-3 px-4 font-semibold rounded-lg text-red-600 border-2 border-red-300 hover:bg-red-50"
                    >
                      <LogOut className="w-5 h-5" />
                      Выйти
                    </motion.button>
                  </>
                ) : (
                  <>
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.4 }}
                      onClick={() => {
                        navigate('/login');
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full py-3 px-4 font-semibold rounded-lg transition-colors duration-200 ${
                        location.pathname === '/login'
                          ? 'bg-gray-900 text-white'
                          : 'text-gray-700 border-2 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Войти
                    </motion.button>
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 }}
                      onClick={() => {
                        navigate('/register');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      Регистрация
                    </motion.button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;

