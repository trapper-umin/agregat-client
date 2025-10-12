import { motion } from 'framer-motion';
import { 
  Search, 
  BarChart3, 
  Clock, 
  FileCheck, 
  DollarSign, 
  Users 
} from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'Умный поиск техники',
    description: 'Находите нужную строительную технику за секунды с помощью интеллектуального поиска и фильтров.',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: BarChart3,
    title: 'Сравнение предложений',
    description: 'Сравнивайте характеристики, цены и условия от разных поставщиков в одном месте.',
    color: 'from-purple-500 to-pink-500'
  },
  {
    icon: Clock,
    title: 'Мгновенные сделки',
    description: 'Автоматизация документооборота и быстрое заключение сделок без длительных согласований.',
    color: 'from-orange-500 to-red-500'
  },
  {
    icon: FileCheck,
    title: 'Проверенные поставщики',
    description: 'Работайте только с верифицированными компаниями с подтвержденной репутацией.',
    color: 'from-green-500 to-emerald-500'
  },
  {
    icon: DollarSign,
    title: 'Прозрачные цены',
    description: 'Актуальные цены от производителей без скрытых наценок и посреднических комиссий.',
    color: 'from-yellow-500 to-orange-500'
  },
  {
    icon: Users,
    title: 'B2B платформа',
    description: 'Специализированное решение для работы между юридическими лицами со всеми необходимыми документами.',
    color: 'from-indigo-500 to-purple-500'
  }
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Всё для эффективной работы
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Мощные инструменты для автоматизации закупок и продаж строительной техники
          </p>
        </motion.div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="group relative p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-transparent hover:shadow-2xl transition-all duration-300"
            >
              {/* Gradient border on hover */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10`} 
                   style={{ padding: '2px' }}>
                <div className="w-full h-full bg-white rounded-2xl" />
              </div>

              {/* Icon */}
              <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${feature.color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-8 h-8 text-white" />
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>

              {/* Decorative element */}
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.color} rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 -z-20`} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

