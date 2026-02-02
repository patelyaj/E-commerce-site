import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../features/product/productSlice';
import { Star, ShoppingCart} from 'lucide-react';
import { useSearchParams } from 'react-router-dom'; // 1. Added Import

function HomePage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.product.products);

  // 2. Added: Get the search term from the URL
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || ''; 

  // 3. Updated: Pass 'searchQuery' to the fetch action
  useEffect(() => {
    dispatch(fetchProducts(searchQuery));
  }, [dispatch, searchQuery]);

  // Helper: Render Stars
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
          {products.map((product) => {
            // Original price
            const originalPrice = (product.price / (1 - product.discountPercentage / 100)).toFixed(2);  

            return (
              <div
                key={product.id}
                className="bg-white rounded border-gray-100 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                {/* --- 1. IMAGE AREA --- */}
                <div className="relative h-30 sm:h-42 bg-gray-50 p-2">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="w-full h-full object-contain hover:scale-110 transition-all duration-200"
                  />
                  
                  {/* Badge: Availability */}
                  <span className={`absolute top-3 left-3 p-1.5 rounded text-xs font-bold uppercase border ${
                     product.availabilityStatus == 'In Stock' 
                     ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                     : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {product.availabilityStatus}
                  </span>

                  {/* Badge: Discount */}
                  {(
                     <span className="absolute top-3 right-3 bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded">
                        {-product.discountPercentage}%
                     </span>
                  )}

                </div>

                {/* --- 2. CONTENT AREA --- */}
                <div className="p-4 flex flex-col flex-grow">
                  
                  {/* Meta: Brand & Category */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {product.brand || "Generic"}
                    </span>
                    <span className="text-xs text-gray-400 capitalize">{product.category}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-gray-900 font-semibold text-lg leading-tight mb-2" title={product.title}>
                    {product.title}
                  </h3>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-4">
                    {renderStars(product.rating)}
                    <span className="text-xs text-gray-400 m-1">({product.rating})</span>
                  </div>

                  {/* Description (Truncated) */}
                  <p className="text-gray-500 text-xs  mb-4 h-10">
                    {product.description}
                  </p>

                  {/* --- 3. TRUST SIGNALS (Policies) --- */}
                  {/* <div className="flex items-center gap-4 py-3 border-t border-b border-gray-50 mb-4">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Truck size={14} className="text-gray-400"/>
                        <span className="truncate max-w-[80px]">{product.shippingInformation}</span>
                      </div>
                      <div className="w-px h-3 bg-gray-200"></div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <ShieldCheck size={14} className="text-gray-400"/>
                        <span className="truncate max-w-[80px]">{product.warrantyInformation}</span>
                      </div>
                  </div> */}

                  {/* --- 4. FOOTER: Price & Action --- */}
                  <div className="flex items-end justify-between flex-row">
                    <div className='flex flex-row justify-center items-center gap-2'>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-400 line-through">${originalPrice}</span>
                      </div>

                      <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                    </div>

                    <button className="bg-gray-900 hover:bg-white hover:text-gray-900 border hover:border-gray-300 text-white text-sm p-2 rounded shadow-lg shadow-gray-200 active:scale-90">
                      <span className='flex justify-center item-center gap-2'>
                        <div>add to cart</div><ShoppingCart size={20} /></span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default HomePage;