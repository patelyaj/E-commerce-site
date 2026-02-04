import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../features/product/productSlice';
import { Star, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

function HomePage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.product.products);
  const filterOptions = useSelector((state) => state.product.filterOptions);

  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || ''; 

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9; 

  useEffect(() => {
    dispatch(fetchProducts(searchQuery));
    // If the user searches for something new, they should start back on page 1
    setCurrentPage(1); 
  }, [dispatch, searchQuery]);

  
  const filteredProducts = useMemo(() => {
      return products.filter(product => {
          
          const isFilterMatch = (paramKey, productValue) => {
              const param = searchParams.get(paramKey);
              if (!param) return true; 
              
              const selectedValues = param.split(',');

              // // Ignore invalid values from URL
              const validOptions = filterOptions[paramKey] || [];
              const actualValidSelections = selectedValues.filter(val => 
                  validOptions.map(String).includes(String(val))
              );

              // If the URL value isn't real, just ignore the filter and show the product
              if (actualValidSelections.length === 0) return true;
              return actualValidSelections.includes(String(productValue));
          };

          if (!isFilterMatch('categories', product.category)) return false;
          if (!isFilterMatch('brands', product.brand)) return false;
          if (!isFilterMatch('availability', product.availabilityStatus)) return false;

          const tagParam = searchParams.get('tags');
          if (tagParam) {
              const selectedTags = tagParam.split(',');
              const validTags = filterOptions.tags || [];
              const actualValidTags = selectedTags.filter(val => validTags.includes(val));

              if (actualValidTags.length > 0) {
                  const hasTag = product.tags && product.tags.some(t => actualValidTags.includes(t));
                  if (!hasTag) return false;
              }
          }

          const ratingParam = searchParams.get('ratings');
          if (ratingParam) {
              const selectedRatings = ratingParam.split(',').map(Number);
              const productRating = Math.round(product.rating);
              if (!selectedRatings.some(r => productRating >= r)) return false; 
          }

          const priceParam = searchParams.get('priceRange');
          if (priceParam) {
              const selectedRanges = priceParam.split(',');
              const currentPrice = product.price;
              
              const matchesAnyRange = selectedRanges.some(range => {
                  if (range === "1000+") return currentPrice >= 1000;
                  const [min, max] = range.split('-').map(Number);
                  return currentPrice >= min && currentPrice <= max;
              });
              
              if (!matchesAnyRange) return false;
          }

          return true;
      });
  }, [products, searchParams, filterOptions]);

  // Figuress out which slice of the array to show based on the current page
  const { currentItems, totalPages } = useMemo(() => {
    const lastIndex = currentPage * itemsPerPage;
    const firstIndex = lastIndex - itemsPerPage;
    return {
      currentItems: filteredProducts.slice(firstIndex, lastIndex),
      totalPages: Math.ceil(filteredProducts.length / itemsPerPage)
    };
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // scrolll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={14}
        className={`${
          i < Math.round(rating)-1 ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-100 text-gray-200'
        }`}
      />
    ));
  };

  return (
    <div className="bg-gray-100 py-5">
      <div className="mx-auto px-4">

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {currentItems.map((product) => {
            // Math to get the original price before the discount was applied 
            const originalPrice = (product.price / (1 - product.discountPercentage / 100)).toFixed(2);  

            return (
              <div
                key={product.id}
                className="bg-white rounded border-gray-100 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-30 sm:h-42 bg-gray-50 p-2">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="w-full h-full object-contain hover:scale-110 transition-all duration-200"
                  />
                  
                  <span className={`absolute top-3 left-3 p-1.5 rounded text-xs font-bold uppercase border ${
                     product.availabilityStatus == 'In Stock' 
                     ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                     : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {product.availabilityStatus}
                  </span>

                  <span className="absolute top-3 right-3 bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded">
                    {-product.discountPercentage}%
                  </span>
                </div>

                <div className="p-4 flex flex-col flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {product.brand || "GENERIC"}
                    </span>
                    <span className="text-xs text-gray-400 capitalize">{product.category}</span>
                  </div>

                  <h3 className="text-gray-900 font-semibold text-lg leading-tight mb-2" title={product.title}>
                    {product.title}
                  </h3>

                  <div className="flex items-center gap-1 mb-4">
                    {renderStars(product.rating)}
                    <span className="text-xs text-gray-400 m-1">({product.rating})</span>
                  </div>

                  <p className="text-gray-500 text-xs  mb-4 h-10">
                    {product.description}
                  </p>

                  <div className="flex items-end justify-between flex-row">
                    <div className='flex flex-row justify-center items-center gap-2'>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-400 line-through">${originalPrice}</span>
                      </div>

                      <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                    </div>

                    <button className="bg-gray-900 hover:bg-white hover:text-gray-900 border hover:border-gray-300 text-white text-sm p-2 rounded shadow-lg shadow-gray-200 active:scale-90">
                      <span className='flex justify-center item-center gap-2'>
                        <div>ADD TO CART</div><ShoppingCart size={20} /></span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Don't show the  pagination if everything fits on one page */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10 pb-5">
            <button
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="p-2 rounded border bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => handlePageChange(i + 1)}
                className={`px-4 py-2 rounded border text-sm font-bold transition-all ${
                  currentPage === i + 1
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="p-2 rounded border bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default HomePage;