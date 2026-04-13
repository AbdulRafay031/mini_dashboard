import { useEffect, useMemo } from 'react';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import VehicleCard from './components/VehicleCard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorDisplay from './components/ErrorDisplay';
import Pagination from './components/Pagination';
import useFetch from './hooks/useFetch';
import useDebounce from './hooks/useDebounce';
import useSort from './hooks/useSort';

const API_URL = import.meta.env.VITE_API_URL || 'https://fakestoreapi.com';

const DashboardContent = () => {
  const {
    products,
    setProductsData,
    searchTerm,
    setSearchTerm,
    sortOption,
    setSortOption,
    loading,
    setLoadingState,
    error,
    setErrorState,
    clearError,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    resetPagination,
  } = useDashboard();

  const { data, loading: fetchLoading, error: fetchError, refetch } = useFetch(`${API_URL}/products`);

  // Sync fetched data with context
  useEffect(() => {
    if (data.length > 0) {
      setProductsData(data);
      setLoadingState(false);
    }
    if (fetchLoading) {
      setLoadingState(true);
    }
    if (fetchError) {
      setErrorState(fetchError);
      setLoadingState(false);
    }
  }, [data, fetchLoading, fetchError, setProductsData, setLoadingState, setErrorState]);

  // Debounced search term
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Filter products by debounced search term
  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [products, debouncedSearchTerm]);

  // Sort products using custom hook
  const sortedProducts = useSort(filteredProducts, sortOption);

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedProducts, currentPage, itemsPerPage]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    resetPagination();
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
    resetPagination();
  };

  const handleRetry = () => {
    clearError();
    refetch();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Vehicle Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Browse our collection of vehicles and products
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Sort Controls */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-8 flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <label htmlFor="search" className="sr-only">
              Search products
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search by product name..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              aria-label="Search products by name"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="sm:w-48">
            <label htmlFor="sort" className="sr-only">
              Sort products
            </label>
            <select
              id="sort"
              value={sortOption}
              onChange={handleSortChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              aria-label="Sort products"
            >
              <option value="name-asc">Name (A → Z)</option>
              <option value="name-desc">Name (Z → A)</option>
              <option value="price-asc">Price (Low → High)</option>
              <option value="price-desc">Price (High → Low)</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && <LoadingSpinner message="Loading products..." />}

        {/* Error State */}
        {error && !loading && <ErrorDisplay message={error} onRetry={handleRetry} />}

        {/* Product Grid */}
        {!loading && !error && (
          <>
            {paginatedProducts.length === 0 ? (
              <div className="text-center py-20">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  No products found
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  Try adjusting your search term
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-600 mb-4">
                  Showing {paginatedProducts.length} of {sortedProducts.length} products
                  {sortedProducts.length !== products.length && ` (filtered from ${products.length} total)`}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedProducts.map((product) => (
                    <VehicleCard
                      key={product.id}
                      title={product.title}
                      image={product.image}
                      price={product.price}
                      category={product.category}
                      description={product.description}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Vehicle Dashboard &copy; 2026 | Built with React, Tailwind CSS & Context API
          </p>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}

export default App;
