import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useUser } from '../../hooks/useUser';
import type { Product } from '../../types/product.types';

interface ProductGridProps {
  products: Product[];
}

const ProductGrid = ({ products }: ProductGridProps) => {
  const navigate = useNavigate();
  const { addToCart, getItemQuantity } = useCart();
  const { user } = useUser();
  const [addedProductId, setAddedProductId] = useState<number | null>(null);
  
  // Проверка принадлежности товара компании пользователя
  const isOwnCompanyProduct = (productCompanyId: number) => {
    return user?.companies?.some(company => 
      parseInt(company.companyId) === productCompanyId
    ) || false;
  };
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getDefaultImage = () => {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7QndC10YIg0YTQvtGC0L48L3RleHQ+PC9zdmc+';
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOwnCompanyProduct(product.companyId)) {
      alert('Вы не можете купить товар своей компании');
      return;
    }
    
    addToCart(product);
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 2000);
  };

  const handleGoToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/cart');
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => {
        const isOwn = isOwnCompanyProduct(product.companyId);
        const isOutOfStock = !product.inStock;
        
        return (
        <Link
          key={product.id}
          to={`/marketplace/${product.id}`}
          className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-all overflow-hidden group ${
            isOwn 
              ? 'ring-2 ring-blue-400 ring-offset-2' 
              : isOutOfStock 
                ? 'ring-2 ring-gray-300 ring-offset-2 opacity-75' 
                : ''
          }`}
        >
          {/* Image */}
          <div className="relative h-48 bg-gray-100 overflow-hidden">
            <img
              src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : getDefaultImage()}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = getDefaultImage();
              }}
            />
            {product.isFeatured && (
              <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-semibold px-2 py-1 rounded">
                Рекомендуем
              </div>
            )}
            {isOwnCompanyProduct(product.companyId) && (
              <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs font-semibold px-2 py-1 rounded shadow-lg">
                🏢 Ваш товар
              </div>
            )}
            {!product.inStock && (
              <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded shadow-lg">
                Нет в наличии
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Category */}
            <div className="text-xs text-orange-600 font-medium mb-1">
              {product.categoryDisplayName}
            </div>

            {/* Name */}
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">
              {product.name}
            </h3>

            {/* Details */}
            <div className="space-y-1 mb-3 text-sm text-gray-600">
              {product.manufacturer && (
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  {product.manufacturer}
                </div>
              )}
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {product.conditionDisplayName}
              </div>
              {product.location && (
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {product.location}
                </div>
              )}
            </div>

            {/* Price and Views */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100 mb-3">
              <div className="text-2xl font-bold text-gray-900">
                {formatPrice(product.price)}
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                {product.viewCount}
              </div>
            </div>

            {/* Add to Cart Button */}
            {isOwnCompanyProduct(product.companyId) ? (
              <div className="w-full px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-lg text-center font-medium text-sm border-2 border-blue-300 flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                Товар вашей компании
              </div>
            ) : product.inStock ? (
              <>
                {getItemQuantity(product.id) > 0 ? (
                  <button
                    onClick={(e) => handleGoToCart(e)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm"
                  >
                    <Check className="w-4 h-4" />
                    В корзине ({getItemQuantity(product.id)})
                  </button>
                ) : (
                  <button
                    onClick={(e) => handleAddToCart(e, product)}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium text-sm ${
                      addedProductId === product.id
                        ? 'bg-green-500 text-white'
                        : 'bg-orange-500 text-white hover:bg-orange-600'
                    }`}
                  >
                    {addedProductId === product.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        Добавлено!
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        В корзину
                      </>
                    )}
                  </button>
                )}
              </>
            ) : (
              <button
                disabled
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed font-medium text-sm border-2 border-gray-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Нет в наличии
              </button>
            )}
          </div>
        </Link>
        );
      })}
    </div>
  );
};

export default ProductGrid;



