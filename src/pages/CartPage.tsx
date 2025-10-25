import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { ordersApi } from '../api/orders.api';
import OrderSuccessNotification from '../components/common/OrderSuccessNotification';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft,
  Package,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const CartPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, removeFromCart, updateQuantity, getTotalPrice, getTotalItems, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{ orderNumber: string; totalAmount: number } | null>(null);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getDefaultImage = () => {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QndC10YIg0LjQt9C+0LHRgNCw0LbQtdC90LjRjzwvdGV4dD48L3N2Zz4=';
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      alert('Войдите в систему для оформления заказа');
      navigate('/login');
      return;
    }

    setIsProcessing(true);
    setOrderError('');

    try {
      const orderData = {
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      };

      const order = await ordersApi.createOrder(orderData);
      
      // Очистить корзину после успешного заказа
      clearCart();
      
      // Показать уведомление об успешном создании заказа
      setCreatedOrder({
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount
      });
      setShowSuccessNotification(true);
    } catch (err: any) {
      console.error('Ошибка оформления заказа:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Ошибка при оформлении заказа';
      setOrderError(errorMessage);
      alert(`Ошибка: ${errorMessage}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Пустая корзина (показываем только если нет активного уведомления)
  const emptyCartContent = (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-12 shadow-lg text-center"
          >
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Корзина пуста</h2>
            <p className="text-gray-600 mb-8 text-lg">
              Добавьте товары из маркетплейса, чтобы они появились здесь
            </p>
            <button
              onClick={() => navigate('/marketplace')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all font-semibold text-lg shadow-lg"
            >
              <Package className="w-6 h-6" />
              Перейти в маркетплейс
            </button>
          </motion.div>
        </div>
      </div>
      
      {/* Success Notification */}
      {createdOrder && (
        <OrderSuccessNotification
          isOpen={showSuccessNotification}
          onClose={() => {
            setShowSuccessNotification(false);
            setCreatedOrder(null);
          }}
          orderNumber={createdOrder.orderNumber}
          orderTotal={createdOrder.totalAmount}
        />
      )}
      
      <Footer />
    </>
  );

  if (items.length === 0) {
    return emptyCartContent;
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <button
              onClick={() => navigate('/marketplace')}
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Продолжить покупки
            </button>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Корзина</h1>
                <p className="text-gray-600">
                  {getTotalItems()} {getTotalItems() === 1 ? 'товар' : getTotalItems() < 5 ? 'товара' : 'товаров'}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600 mb-1">Итого:</div>
                <div className="text-3xl font-bold text-gray-900">
                  {formatPrice(getTotalPrice())}
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, index) => {
                const imageUrl = item.product.imageUrls && item.product.imageUrls.length > 0 
                  ? item.product.imageUrls[0] 
                  : getDefaultImage();
                
                return (
                  <motion.div
                    key={item.product.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <div className="flex gap-6">
                      {/* Image */}
                      <div 
                        className="w-32 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden cursor-pointer"
                        onClick={() => navigate(`/marketplace/${item.product.id}`)}
                      >
                        <img
                          src={imageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = getDefaultImage();
                          }}
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 
                              className="text-xl font-bold text-gray-900 mb-1 cursor-pointer hover:text-orange-600 transition-colors"
                              onClick={() => navigate(`/marketplace/${item.product.id}`)}
                            >
                              {item.product.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {item.product.categoryDisplayName}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Удалить из корзины"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Product details */}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                          {item.product.conditionDisplayName && (
                            <span>Состояние: {item.product.conditionDisplayName}</span>
                          )}
                          {item.product.manufacturer && (
                            <span>• {item.product.manufacturer}</span>
                          )}
                          {item.product.location && (
                            <span>• {item.product.location}</span>
                          )}
                        </div>

                        {/* Stock warning */}
                        {!item.product.inStock && (
                          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">
                            <AlertCircle className="w-4 h-4" />
                            Товар отсутствует в наличии
                          </div>
                        )}

                        {/* Quantity and Price */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-600">Количество:</span>
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                className="p-2 hover:bg-gray-100 transition-colors rounded-l-lg"
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                className="p-2 hover:bg-gray-100 transition-colors rounded-r-lg"
                                disabled={item.product.stockQuantity !== undefined && item.quantity >= item.product.stockQuantity}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-orange-600">
                              {formatPrice(item.product.price * item.quantity)}
                            </div>
                            {item.quantity > 1 && (
                              <div className="text-sm text-gray-500">
                                {formatPrice(item.product.price)} × {item.quantity}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl p-6 shadow-lg sticky top-24"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Итого</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Товары ({getTotalItems()}):</span>
                    <span className="font-semibold">{formatPrice(getTotalPrice())}</span>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-xl font-bold text-gray-900">
                      <span>Общая сумма:</span>
                      <span className="text-orange-600">{formatPrice(getTotalPrice())}</span>
                    </div>
                  </div>
                </div>

                {orderError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      {orderError}
                    </p>
                  </div>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={isProcessing || !isAuthenticated}
                  className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-semibold text-lg shadow-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-3 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Оформление...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Оформить заказ
                    </>
                  )}
                </button>
                
                {!isAuthenticated && (
                  <p className="text-xs text-center text-amber-600 bg-amber-50 p-2 rounded">
                    Войдите в систему для оформления заказа
                  </p>
                )}

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-3">Преимущества:</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Проверенные поставщики</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Гарантия качества</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Быстрая доставка</span>
                    </li>
                  </ul>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Success Notification */}
      {createdOrder && (
        <OrderSuccessNotification
          isOpen={showSuccessNotification}
          onClose={() => {
            setShowSuccessNotification(false);
            setCreatedOrder(null);
          }}
          orderNumber={createdOrder.orderNumber}
          orderTotal={createdOrder.totalAmount}
        />
      )}
      
      <Footer />
    </>
  );
};

export default CartPage;

