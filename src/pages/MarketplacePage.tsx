import { useState, useEffect } from 'react';
import { Header, Footer } from '../components/layout';
import ProductGrid from '../components/marketplace/ProductGrid';
import ProductFilters from '../components/marketplace/ProductFilters';
import ProductSearch from '../components/marketplace/ProductSearch';
import { productsApi } from '../api/products.api';
import type { Product, ProductFilterRequest, ProductListResponse } from '../types/product.types';

const MarketplacePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  
  const [filters, setFilters] = useState<ProductFilterRequest>({
    page: 0,
    size: 12,
    sortBy: 'createdAt',
    sortDirection: 'DESC',
  });

  useEffect(() => {
    loadProducts();
  }, [filters]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response: ProductListResponse = await productsApi.getAllProducts(filters);
      setProducts(response.products);
      setTotalPages(response.totalPages);
      setCurrentPage(response.currentPage);
      setTotalElements(response.totalElements);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Не удалось загрузить товары. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (search: string) => {
    setFilters({ ...filters, search, page: 0 });
  };

  const handleFilterChange = (newFilters: Partial<ProductFilterRequest>) => {
    setFilters({ ...filters, ...newFilters, page: 0 });
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (sortBy: string, sortDirection: 'ASC' | 'DESC') => {
    setFilters({ ...filters, sortBy, sortDirection, page: 0 });
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16 pt-36">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-bold mb-4">Маркетплейс строительной техники</h1>
            <p className="text-xl text-orange-100 mb-8">
              Найдите необходимое оборудование от проверенных поставщиков
            </p>
            <ProductSearch onSearch={handleSearch} />
          </div>
        </section>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <aside className="w-full lg:w-64 flex-shrink-0">
              <ProductFilters 
                filters={filters} 
                onFilterChange={handleFilterChange}
              />
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {/* Results Header */}
              <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {loading ? 'Загрузка...' : `Найдено товаров: ${totalElements}`}
                    </h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-gray-600">Сортировка:</label>
                    <select
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      value={`${filters.sortBy}-${filters.sortDirection}`}
                      onChange={(e) => {
                        const [sortBy, sortDirection] = e.target.value.split('-');
                        handleSortChange(sortBy, sortDirection as 'ASC' | 'DESC');
                      }}
                    >
                      <option value="createdAt-DESC">Сначала новые</option>
                      <option value="createdAt-ASC">Сначала старые</option>
                      <option value="price-ASC">Цена: по возрастанию</option>
                      <option value="price-DESC">Цена: по убыванию</option>
                      <option value="viewCount-DESC">Популярные</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-800">{error}</p>
                </div>
              )}

              {/* Products */}
              {loading ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                </div>
              ) : products.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                  <svg 
                    className="mx-auto h-12 w-12 text-gray-400 mb-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" 
                    />
                  </svg>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Товары не найдены</h3>
                  <p className="text-gray-600">Попробуйте изменить параметры поиска или фильтры</p>
                </div>
              ) : (
                <>
                  <ProductGrid products={products} />
                  
                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex justify-center">
                      <nav className="flex items-center gap-2">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 0}
                          className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                          Назад
                        </button>
                        
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNumber;
                          if (totalPages <= 5) {
                            pageNumber = i;
                          } else if (currentPage < 3) {
                            pageNumber = i;
                          } else if (currentPage > totalPages - 3) {
                            pageNumber = totalPages - 5 + i;
                          } else {
                            pageNumber = currentPage - 2 + i;
                          }
                          
                          return (
                            <button
                              key={pageNumber}
                              onClick={() => handlePageChange(pageNumber)}
                              className={`px-4 py-2 border rounded-lg ${
                                currentPage === pageNumber
                                  ? 'bg-orange-500 text-white border-orange-500'
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              {pageNumber + 1}
                            </button>
                          );
                        })}
                        
                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages - 1}
                          className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                          Вперёд
                        </button>
                      </nav>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default MarketplacePage;



