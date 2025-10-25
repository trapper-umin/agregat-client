import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Truck, CheckCircle, XCircle, Clock, CheckCircle2 } from 'lucide-react';
import type { Order, OrderStatus } from '../../types/order.types';

interface UpdateOrderStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onUpdate: (orderId: number, newStatus: OrderStatus) => Promise<void>;
}

const UpdateOrderStatusModal = ({ isOpen, onClose, order, onUpdate }: UpdateOrderStatusModalProps) => {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(order.status);
  const [isUpdating, setIsUpdating] = useState(false);

  const statusOptions: { value: OrderStatus; label: string; icon: any; color: string; description: string }[] = [
    {
      value: 'PENDING',
      label: 'Ожидает обработки',
      icon: Clock,
      color: 'yellow',
      description: 'Заказ получен и ожидает подтверждения'
    },
    {
      value: 'CONFIRMED',
      label: 'Подтверждён',
      icon: CheckCircle2,
      color: 'cyan',
      description: 'Заказ подтверждён и принят в работу'
    },
    {
      value: 'PROCESSING',
      label: 'В обработке',
      icon: Package,
      color: 'blue',
      description: 'Заказ обрабатывается и готовится к отправке'
    },
    {
      value: 'SHIPPED',
      label: 'Отправлен',
      icon: Truck,
      color: 'purple',
      description: 'Заказ отправлен покупателю'
    },
    {
      value: 'DELIVERED',
      label: 'Доставлен',
      icon: CheckCircle,
      color: 'green',
      description: 'Заказ успешно доставлен'
    },
    {
      value: 'CANCELLED',
      label: 'Отменён',
      icon: XCircle,
      color: 'red',
      description: 'Заказ отменён'
    }
  ];

  const getColorClasses = (color: string, selected: boolean) => {
    const colors = {
      yellow: selected ? 'bg-yellow-100 border-yellow-500 ring-2 ring-yellow-300' : 'border-yellow-300 hover:bg-yellow-50',
      cyan: selected ? 'bg-cyan-100 border-cyan-500 ring-2 ring-cyan-300' : 'border-cyan-300 hover:bg-cyan-50',
      blue: selected ? 'bg-blue-100 border-blue-500 ring-2 ring-blue-300' : 'border-blue-300 hover:bg-blue-50',
      purple: selected ? 'bg-purple-100 border-purple-500 ring-2 ring-purple-300' : 'border-purple-300 hover:bg-purple-50',
      green: selected ? 'bg-green-100 border-green-500 ring-2 ring-green-300' : 'border-green-300 hover:bg-green-50',
      red: selected ? 'bg-red-100 border-red-500 ring-2 ring-red-300' : 'border-red-300 hover:bg-red-50',
    };
    return colors[color as keyof typeof colors] || '';
  };

  const getIconColor = (color: string) => {
    const colors = {
      yellow: 'text-yellow-600',
      cyan: 'text-cyan-600',
      blue: 'text-blue-600',
      purple: 'text-purple-600',
      green: 'text-green-600',
      red: 'text-red-600',
    };
    return colors[color as keyof typeof colors] || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedStatus === order.status) {
      onClose();
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdate(order.id, selectedStatus);
      onClose();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Ошибка при обновлении статуса заказа');
    } finally {
      setIsUpdating(false);
    }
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

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-hide"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Изменить статус заказа</h2>
                  <p className="text-sm text-gray-500 mt-1">Заказ #{order.orderNumber}</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <form onSubmit={handleSubmit} className="p-6">
                {/* Current Status Info */}
                <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-600 mb-2">Текущий статус заказа:</p>
                  <div className="flex items-center gap-2">
                    {(() => {
                      const currentOption = statusOptions.find(opt => opt.value === order.status);
                      const Icon = currentOption?.icon;
                      return (
                        <>
                          {Icon && <Icon className={`w-5 h-5 ${getIconColor(currentOption.color)}`} />}
                          <span className="font-semibold text-gray-900">{currentOption?.label}</span>
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Status Options */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Выберите новый статус:
                  </label>
                  
                  {statusOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = selectedStatus === option.value;
                    
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setSelectedStatus(option.value)}
                        className={`w-full p-4 border-2 rounded-xl transition-all ${
                          getColorClasses(option.color, isSelected)
                        } cursor-pointer`}
                      >
                        <div className="flex items-start gap-3">
                          <Icon className={`w-6 h-6 mt-0.5 ${getIconColor(option.color)}`} />
                          <div className="flex-1 text-left">
                            <div className="font-semibold text-gray-900 mb-1">{option.label}</div>
                            <div className="text-sm text-gray-600">{option.description}</div>
                          </div>
                          {isSelected && (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Order Details */}
                <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-2">Детали заказа</h3>
                  <div className="space-y-1 text-sm text-blue-800">
                    <p>• Покупатель: {order.userFullName}</p>
                    <p>• Email: {order.userEmail}</p>
                    <p>• Позиций в заказе: {order.items.length}</p>
                    <p>• Общая сумма: {order.totalAmount.toLocaleString('ru-RU')} ₽</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating || selectedStatus === order.status}
                    className={`flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold transition-all ${
                      isUpdating || selectedStatus === order.status
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl'
                    }`}
                  >
                    {isUpdating ? 'Обновление...' : 'Обновить статус'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default UpdateOrderStatusModal;

