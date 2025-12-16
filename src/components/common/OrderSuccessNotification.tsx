import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Package, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface OrderSuccessNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  orderTotal: number;
}

const OrderSuccessNotification = ({ isOpen, onClose, orderNumber, orderTotal }: OrderSuccessNotificationProps) => {
  const navigate = useNavigate();

  const handleViewOrders = () => {
    navigate('/dashboard');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black bg-opacity-50 z-50"
          />

          {/* Notification Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Success Header with Animation */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white relative overflow-hidden">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-10"
                >
                  <CheckCircle className="w-48 h-48" />
                </motion.div>
                
                <div className="relative flex flex-col items-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                  >
                    <CheckCircle className="w-16 h-16 mb-3" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-center">Заказ успешно создан!</h2>
                </div>
                
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Details */}
              <div className="p-6 space-y-4">
                {/* Order Number */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Номер заказа</p>
                      <p className="text-xl font-bold text-gray-900">#{orderNumber}</p>
                    </div>
                    <Package className="w-8 h-8 text-orange-500" />
                  </div>
                </div>

                {/* Order Total */}
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl p-4 border border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-700 mb-1">Сумма заказа</p>
                      <p className="text-2xl font-bold text-orange-900">
                        {orderTotal.toLocaleString('ru-RU')} ₽
                      </p>
                    </div>
                  </div>
                </div>

                {/* Success Message */}
                <div className="text-center space-y-2">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <p className="text-gray-700">
                      Ваш заказ принят в обработку. Продавец свяжется с вами в ближайшее время.
                    </p>
                  </motion.div>
                  
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-gray-500"
                  >
                    Вы можете отслеживать статус заказа в личном кабинете
                  </motion.div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={onClose}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                  >
                    Закрыть
                  </button>
                  <button
                    onClick={handleViewOrders}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <span>Мои заказы</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Decorative Bottom Border */}
              <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-green-500"></div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default OrderSuccessNotification;



