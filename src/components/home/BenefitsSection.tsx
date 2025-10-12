import { motion } from 'framer-motion';
import { Percent, Briefcase, Shield, Clock } from 'lucide-react';

const benefits = [
  {
    category: 'Для покупателей',
    icon: Briefcase,
    items: [
      'Экономия до 30% на закупках',
      'Прямой доступ к производителям',
      'Прозрачные цены без наценок',
      'Быстрое оформление заказов',
      'Автоматизация документооборота'
    ],
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'from-blue-50 to-cyan-50'
  },
  {
    category: 'Для поставщиков',
    icon: TrendingUp,
    items: [
      'Прямой доступ к покупателям',
      'Увеличение продаж на 50%+',
      'Снижение расходов на маркетинг',
      'Автоматизация обработки заказов',
      'Расширение клиентской базы'
    ],
    color: 'from-purple-500 to-pink-500',
    bgColor: 'from-purple-50 to-pink-50'
  }
];

// Import TrendingUp for the second benefit
import { TrendingUp } from 'lucide-react';

const BenefitsSection = () => {
  return (
    <section id="benefits" className="py-20 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Выгода для вашего бизнеса
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Платформа создана для максимальной эффективности всех участников рынка
          </p>
        </motion.div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="group"
            >
              <div className={`relative p-8 lg:p-10 bg-gradient-to-br ${benefit.bgColor} rounded-3xl border-2 border-transparent hover:border-gray-200 transition-all duration-300 h-full`}>
                {/* Icon */}
                <div className={`inline-flex p-4 bg-gradient-to-br ${benefit.color} rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <benefit.icon className="w-10 h-10 text-white" />
                </div>

                {/* Category */}
                <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-6">
                  {benefit.category}
                </h3>

                {/* Items list */}
                <ul className="space-y-4">
                  {benefit.items.map((item, itemIndex) => (
                    <motion.li
                      key={itemIndex}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.2 + itemIndex * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br ${benefit.color} flex items-center justify-center mt-0.5`}>
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-lg text-gray-700">{item}</span>
                    </motion.li>
                  ))}
                </ul>

                {/* Decorative gradient blob */}
                <div className={`absolute -bottom-10 -right-10 w-40 h-40 bg-gradient-to-br ${benefit.color} rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity duration-300`} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-br from-slate-900 to-blue-900 rounded-3xl p-8 lg:p-12"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Percent, value: '30%', label: 'Экономия на закупках' },
              { icon: Clock, value: '10x', label: 'Быстрее обработка' },
              { icon: Shield, value: '100%', label: 'Проверенные партнеры' },
              { icon: TrendingUp, value: '50%+', label: 'Рост продаж' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                <div className="text-3xl lg:text-4xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-sm lg:text-base text-gray-300">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default BenefitsSection;

