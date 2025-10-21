import { useState } from 'react';
import type { ProductFilterRequest } from '../../types/product.types';
import { ProductCategory, ProductCondition, PRODUCT_CATEGORY_LABELS, PRODUCT_CONDITION_LABELS } from '../../types/product.types';

interface ProductFiltersProps {
  filters: ProductFilterRequest;
  onFilterChange: (filters: Partial<ProductFilterRequest>) => void;
}

const ProductFilters = ({ filters, onFilterChange }: ProductFiltersProps) => {
  const [minPrice, setMinPrice] = useState(filters.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice?.toString() || '');
  const [location, setLocation] = useState(filters.location || '');

  const handlePriceFilter = () => {
    onFilterChange({
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    });
  };

  const handleLocationFilter = () => {
    onFilterChange({ location: location || undefined });
  };

  const handleCategoryChange = (category: ProductCategory | '') => {
    onFilterChange({ category: category || undefined });
  };

  const handleConditionChange = (condition: ProductCondition | '') => {
    onFilterChange({ condition: condition || undefined });
  };

  const handleInStockChange = (inStock: boolean | undefined) => {
    onFilterChange({ inStock });
  };

  const resetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setLocation('');
    onFilterChange({
      category: undefined,
      condition: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      location: undefined,
      inStock: undefined,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Фильтры</h2>
        <button
          onClick={resetFilters}
          className="text-sm text-orange-600 hover:text-orange-700"
        >
          Сбросить
        </button>
      </div>

      <div className="space-y-6">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Категория
          </label>
          <select
            value={filters.category || ''}
            onChange={(e) => handleCategoryChange(e.target.value as ProductCategory | '')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Все категории</option>
            {Object.entries(PRODUCT_CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Condition Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Состояние
          </label>
          <select
            value={filters.condition || ''}
            onChange={(e) => handleConditionChange(e.target.value as ProductCondition | '')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Любое состояние</option>
            {Object.entries(PRODUCT_CONDITION_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Price Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Цена, ₽
          </label>
          <div className="space-y-2">
            <input
              type="number"
              placeholder="От"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <input
              type="number"
              placeholder="До"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              onClick={handlePriceFilter}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm transition-colors"
            >
              Применить
            </button>
          </div>
        </div>

        {/* Location Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Местоположение
          </label>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Город или регион"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              onClick={handleLocationFilter}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm transition-colors"
            >
              Применить
            </button>
          </div>
        </div>

        {/* In Stock Filter */}
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.inStock === true}
              onChange={(e) => handleInStockChange(e.target.checked ? true : undefined)}
              className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
            />
            <span className="text-sm text-gray-700">Только в наличии</span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;




