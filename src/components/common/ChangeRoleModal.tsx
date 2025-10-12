import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Crown, User as UserIcon, Check, AlertCircle } from 'lucide-react';
import { CompanyRole } from '../../types/auth.types';

interface RoleOption {
  value: CompanyRole;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  textColor: string;
}

interface ChangeRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName: string;
  currentRole: CompanyRole;
  onRoleChange: (newRole: CompanyRole, reason?: string) => Promise<void>;
}

const ChangeRoleModal = ({ 
  isOpen, 
  onClose, 
  memberName, 
  currentRole, 
  onRoleChange 
}: ChangeRoleModalProps) => {
  const [selectedRole, setSelectedRole] = useState<CompanyRole | null>(null);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const roleOptions: RoleOption[] = [
    {
      value: CompanyRole.ADMIN,
      label: 'Администратор',
      description: 'Полные права управления компанией',
      icon: Shield,
      color: 'blue',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      value: CompanyRole.MANAGER,
      label: 'Менеджер',
      description: 'Права управления (как у владельца)',
      icon: Shield,
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      value: CompanyRole.EMPLOYEE,
      label: 'Сотрудник',
      description: 'Обычный сотрудник',
      icon: UserIcon,
      color: 'gray',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700'
    }
  ];

  const currentRoleConfig = roleOptions.find(role => role.value === currentRole) || {
    value: currentRole,
    label: 'Владелец',
    description: 'Владелец компании',
    icon: Crown,
    color: 'purple',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700'
  };

  const availableRoles = roleOptions.filter(role => role.value !== currentRole);

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(null);
      setReason('');
      setError('');
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!selectedRole) {
      setError('Пожалуйста, выберите новую роль');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onRoleChange(selectedRole, reason.trim() || undefined);
      onClose();
    } catch (err: any) {
      console.error('Ошибка изменения роли:', err);
      setError(err.response?.data?.message || 'Ошибка при изменении роли');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Изменить роль</h2>
                <p className="text-sm text-gray-500 mt-1">Выберите новую роль для {memberName}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                disabled={isSubmitting}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Current Role */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="p-2 rounded-lg bg-purple-100">
                  <currentRoleConfig.icon className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Текущая роль</p>
                  <p className="text-sm text-gray-500">{currentRoleConfig.label}</p>
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Выберите новую роль</h3>
              
              <div className="space-y-3 mb-6">
                {availableRoles.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.value;
                  
                  return (
                    <motion.button
                      key={role.value}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedRole(role.value)}
                      disabled={isSubmitting}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left disabled:opacity-50 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${role.bgColor}`}>
                          <Icon className={`w-5 h-5 ${role.textColor}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{role.label}</span>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="p-1 bg-blue-500 rounded-full"
                              >
                                <Check className="w-3 h-3 text-white" />
                              </motion.div>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Reason Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Причина изменения (необязательно)
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Укажите причину изменения роли..."
                  disabled={isSubmitting}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                  rows={3}
                />
              </div>

              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg"
                >
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-700">{error}</p>
                </motion.div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Отмена
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit}
                  disabled={!selectedRole || isSubmitting}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    selectedRole && !isSubmitting
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg'
                      : 'bg-gray-300 text-gray-500'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Изменение...
                    </div>
                  ) : (
                    'Изменить роль'
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChangeRoleModal;

