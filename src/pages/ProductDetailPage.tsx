import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header, Footer } from '../components/layout';
import { productsApi } from '../api/products.api';
import { useCart } from '../contexts/CartContext';
import { useUser } from '../hooks/useUser';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Package,
  CheckCircle,
  XCircle,
  Building,
  Phone,
  Mail,
  Eye,
  Share2,
  Heart,
  ShoppingCart,
  AlertCircle,
  Clock,
  Check
} from 'lucide-react';
import type { Product } from '../types/product.types';

const ProductDetailPage = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { addToCart, getItemQuantity } = useCart();
  const { user } = useUser();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  
  // Проверка: является ли это товаром компании пользователя
  const isOwnCompanyProduct = user?.companies?.some(company => 
    parseInt(company.companyId) === product?.companyId
  ) || false;

  useEffect(() => {
    if (productId) {
      loadProduct(parseInt(productId));
      incrementViewCount(parseInt(productId));
    }
  }, [productId]);

  const loadProduct = async (id: number) => {
    setIsLoading(true);
    setError('');

    try {
      const data = await productsApi.getProductById(id);
      setProduct(data);
    } catch (err: any) {
      console.error('Error loading product:', err);
      setError(err.message || 'Не удалось загрузить товар');
    } finally {
      setIsLoading(false);
    }
  };

  const incrementViewCount = async (id: number) => {
    try {
      await productsApi.incrementViewCount(id);
    } catch (err) {
      console.error('Error incrementing view count:', err);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getDefaultImage = () => {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QndC10YIg0LjQt9C+0LHRgNCw0LbQtdC90LjRjzwvdGV4dD48L3N2Zz4=';
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    if (isOwnCompanyProduct) {
      alert('Вы не можете купить товар своей компании');
      return;
    }
    
    addToCart(product);
    setIsAddedToCart(true);
    setTimeout(() => setIsAddedToCart(false), 2000);
  };

  const handleGoToCart = () => {
    navigate('/cart');
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Загрузка товара...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 pt-24 pb-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Товар не найден</h2>
              <p className="text-gray-600 mb-6">{error || 'Запрашиваемый товар не существует'}</p>
              <button
                onClick={() => navigate('/marketplace')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Вернуться в маркетплейс
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const images = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls : [getDefaultImage()];

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <button
              onClick={() => navigate('/marketplace')}
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Вернуться в каталог
            </button>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              {/* Main Image */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
                <div className="relative aspect-[4/3]">
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = getDefaultImage();
                    }}
                  />
                  {product.isFeatured && (
                    <div className="absolute top-4 right-4 bg-orange-500 text-white px-3 py-1 rounded-lg font-semibold">
                      Рекомендуем
                    </div>
                  )}
                  {isOwnCompanyProduct && (
                    <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-1 rounded-lg font-semibold shadow-lg">
                      🏢 Ваш товар
                    </div>
                  )}
                  {!product.inStock && (
                    <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-lg font-semibold shadow-lg">
                      Нет в наличии
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === index
                          ? 'border-orange-500 ring-2 ring-orange-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = getDefaultImage();
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Title and Price */}
              <div className={`bg-white rounded-2xl p-6 shadow-lg ${
                isOwnCompanyProduct 
                  ? 'ring-2 ring-blue-400 ring-offset-2' 
                  : !product.inStock 
                    ? 'ring-2 ring-gray-300 ring-offset-2' 
                    : ''
              }`}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="inline-block px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium">
                    {product.categoryDisplayName}
                  </div>
                  {isOwnCompanyProduct && (
                    <div className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                      <Building className="w-3 h-3" />
                      Ваша компания
                    </div>
                  )}
                </div>
                
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
                
                <div className="flex items-baseline gap-4 mb-4">
                  <div className="text-4xl font-bold text-orange-600">
                    {formatPrice(product.price)}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Eye className="w-4 h-4" />
                    {product.viewCount} просмотров
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-6">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg ${
                    product.inStock
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {product.inStock ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        В наличии
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        Нет в наличии
                      </>
                    )}
                  </div>
                  
                  {product.stockQuantity && product.stockQuantity > 0 && (
                    <div className="text-sm text-gray-600">
                      Количество: {product.stockQuantity} шт.
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {isOwnCompanyProduct ? (
                    <div className="w-full px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-xl text-center font-semibold border-2 border-blue-300 flex items-center justify-center gap-2">
                      <Building className="w-5 h-5" />
                      <span>Это товар вашей компании</span>
                    </div>
                  ) : product.inStock ? (
                    <>
                      {getItemQuantity(product.id) > 0 ? (
                        <button
                          onClick={handleGoToCart}
                          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all font-semibold"
                        >
                          <CheckCircle className="w-5 h-5" />
                          В корзине ({getItemQuantity(product.id)})
                        </button>
                      ) : (
                        <button
                          onClick={handleAddToCart}
                          className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all font-semibold ${
                            isAddedToCart
                              ? 'bg-green-500 text-white'
                              : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700'
                          }`}
                        >
                          {isAddedToCart ? (
                            <>
                              <Check className="w-5 h-5" />
                              Добавлено!
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-5 h-5" />
                              Добавить в корзину
                            </>
                          )}
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      disabled
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed font-semibold"
                    >
                      <XCircle className="w-5 h-5" />
                      Нет в наличии
                    </button>
                  )}
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-orange-500 text-orange-600 rounded-lg hover:bg-orange-50 transition-all font-semibold">
                      <Phone className="w-5 h-5" />
                      Связаться
                    </button>
                    <button className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold">
                      <Heart className="w-5 h-5" />
                      В избранное
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Info */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Основная информация</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-500">Состояние</div>
                      <div className="font-medium text-gray-900">{product.conditionDisplayName}</div>
                    </div>
                  </div>

                  {product.manufacturer && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Building className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-gray-500">Производитель</div>
                        <div className="font-medium text-gray-900">{product.manufacturer}</div>
                      </div>
                    </div>
                  )}

                  {product.yearManufactured && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-gray-500">Год выпуска</div>
                        <div className="font-medium text-gray-900">{product.yearManufactured}</div>
                      </div>
                    </div>
                  )}

                  {product.location && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-gray-500">Местоположение</div>
                        <div className="font-medium text-gray-900">{product.location}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tabs Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x">
              {/* Description */}
              <div className="p-6 lg:col-span-2">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Описание</h2>
                {product.description ? (
                  <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                    {product.description}
                  </p>
                ) : (
                  <p className="text-gray-500 italic">Описание отсутствует</p>
                )}

                {/* Technical Details */}
                <div className="mt-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Технические характеристики</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {product.modelNumber && (
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="text-gray-600">Модель</span>
                        <span className="font-medium text-gray-900">{product.modelNumber}</span>
                      </div>
                    )}
                    
                    {product.hoursUsed !== undefined && product.hoursUsed > 0 && (
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="text-gray-600">Моточасы</span>
                        <span className="font-medium text-gray-900">{product.hoursUsed} ч</span>
                      </div>
                    )}
                    
                    {product.weightKg && product.weightKg > 0 && (
                      <div className="flex justify-between py-3 border-b border-gray-200">
                        <span className="text-gray-600">Вес</span>
                        <span className="font-medium text-gray-900">{product.weightKg} кг</span>
                      </div>
                    )}

                    {product.specifications && Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-3 border-b border-gray-200">
                        <span className="text-gray-600">{key}</span>
                        <span className="font-medium text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Seller Info */}
              <div className="p-6 bg-gray-50">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Продавец</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {product.companyName ? product.companyName.charAt(0) : <Building className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        {product.companyName || `Компания #${product.companyId}`}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        {product.companyIsVerified ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-green-600">Проверенный продавец</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-4 h-4 text-yellow-500" />
                            <span className="text-yellow-600">На модерации</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {product.companyInn && (
                    <div className="pt-3 border-t border-gray-200">
                      <div className="text-xs text-gray-500">ИНН</div>
                      <div className="font-medium text-gray-900">{product.companyInn}</div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-200">
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold">
                      <Mail className="w-5 h-5" />
                      Написать продавцу
                    </button>
                  </div>

                  <div className="text-xs text-gray-500 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span>Опубликовано:</span>
                      <span className="font-medium">{formatDate(product.createdAt)}</span>
                    </div>
                    {product.updatedAt !== product.createdAt && (
                      <div className="flex items-center justify-between">
                        <span>Обновлено:</span>
                        <span className="font-medium">{formatDate(product.updatedAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Share Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center"
          >
            <button className="inline-flex items-center gap-2 px-6 py-3 text-gray-600 bg-white rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
              <Share2 className="w-5 h-5" />
              Поделиться
            </button>
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProductDetailPage;

